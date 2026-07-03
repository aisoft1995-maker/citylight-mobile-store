import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'
import { ApiError } from '../lib/apiError.js'
import { nextNumber } from '../lib/sequence.js'
import { computeTotals, type Promo } from '../lib/totals.js'
import { evaluatePromo } from '../lib/promo.js'

// Canonical fulfilment sequence. Tracking steps are derived from where the
// order's status sits in this list; keys are stable strings the SPA maps to i18n.
const FLOW = ['placed', 'processing', 'shipped', 'out_for_delivery', 'delivered'] as const

// price is intentionally absent: every line is re-priced from the DB, so a
// client-sent price is never trusted (zod strips it if present).
const itemSchema = z.object({
  productId: z.string().min(1).max(200),
  name: z.string().max(200),
  sub: z.string().max(200),
  qty: z.number().int().min(1).max(99),
  img: z.string().max(500),
})

const createOrderSchema = z.object({
  items: z.array(itemSchema).min(1).max(50),
  address: z.object({
    fullName: z.string().min(2).max(200),
    phone: z.string().min(6).max(200),
    emirate: z.enum(['Dubai', 'Abu Dhabi', 'Sharjah']),
    area: z.string().min(1).max(200),
    street: z.string().min(1).max(200),
  }),
  payMethod: z.enum(['card', 'tabby', 'tamara', 'cod']),
  promoCode: z.string().max(32).optional(),
})

async function vatRate(): Promise<number> {
  const setting = await prisma.setting.findUnique({ where: { key: 'VAT_RATE' } })
  return setting ? Number(JSON.parse(setting.value)) : 5
}

export default async function orderRoutes(app: FastifyInstance): Promise<void> {
  app.post('/orders', { preHandler: [app.optionalAuth] }, async (req, reply) => {
    const body = createOrderSchema.parse(req.body)

    // Every line is re-priced from the DB by its productId — the client price is
    // never trusted. Lookup is NOT filtered on `active`, so hidden catalog
    // entries (e.g. the seeded custom-cart products) still price for checkout.
    const lines = await Promise.all(
      body.items.map(async (i) => {
        const product = await prisma.product.findUnique({ where: { id: i.productId } })
        if (!product) throw new ApiError(400, 'unknown_product')
        return { name: i.name, sub: i.sub, price: product.price, qty: i.qty, img: i.img }
      }),
    )

    const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0)

    let promo: Promo | undefined
    let promoCode: string | null = null
    if (body.promoCode) {
      const result = await evaluatePromo(body.promoCode, subtotal)
      if (!result.valid) throw new ApiError(400, 'invalid_promo')
      promo = result.promo
      promoCode = result.code
    }

    const totals = computeTotals(lines, await vatRate(), promo)
    const num = await nextNumber('order')

    // Nested create writes the order and its items in a single atomic statement.
    const order = await prisma.order.create({
      data: {
        num,
        userId: req.user?.id ?? null,
        payMethod: body.payMethod,
        shipName: body.address.fullName,
        shipPhone: body.address.phone,
        shipEmirate: body.address.emirate,
        shipArea: body.address.area,
        shipStreet: body.address.street,
        subtotal: totals.subtotal,
        vat: totals.vat,
        total: totals.total,
        promoCode,
        discount: totals.discount,
        items: { create: lines },
      },
      include: { items: true },
    })

    return reply.status(201).send({
      order: {
        num: order.num,
        status: order.status,
        subtotal: order.subtotal,
        discount: order.discount,
        vat: order.vat,
        total: order.total,
        createdAt: order.createdAt,
        items: order.items,
      },
    })
  })

  app.get('/orders', { preHandler: [app.authGuard] }, async (req) => {
    return prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    })
  })

  const lookupLimit = { config: { rateLimit: { max: 20, timeWindow: '1 minute' } }, preHandler: [app.optionalAuth] }

  app.get('/orders/:num', lookupLimit, async (req) => {
    const { num } = z.object({ num: z.string() }).parse(req.params)
    const order = await prisma.order.findUnique({ where: { num }, include: { items: true } })
    if (!order) throw new ApiError(404, 'Order not found')

    // Capability-based: the order number is the secret, so anyone with it can
    // view the order — but a stranger looking up someone else's order sees no
    // shipping PII, only status/emirate/items/totals for guest tracking.
    // ponytail: order numbers are sequential and guessable today; blanking PII
    // is the ceiling — upgrade to random-suffix order numbers to stop enumeration.
    const isOwner = Boolean(order.userId) && req.user?.id === order.userId
    const isAdmin = req.user?.role === 'admin'
    if (order.userId && !isOwner && !isAdmin) {
      return { ...order, shipName: '', shipPhone: '', shipArea: '', shipStreet: '' }
    }
    return order
  })

  app.get('/orders/:num/tracking', lookupLimit, async (req) => {
    const { num } = z.object({ num: z.string() }).parse(req.params)
    const order = await prisma.order.findUnique({ where: { num } })
    if (!order) throw new ApiError(404, 'Order not found')

    if (order.status === 'cancelled') {
      return { num, status: order.status, steps: [{ key: 'cancelled', done: true, current: true }] }
    }
    const idx = FLOW.indexOf(order.status as (typeof FLOW)[number])
    const steps = FLOW.map((key, i) => ({ key, done: i <= idx, current: i === idx }))
    return { num, status: order.status, steps }
  })
}
