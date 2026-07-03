import type { FastifyInstance } from 'fastify'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { ApiError } from '../../lib/apiError.js'

const promoSchema = z.object({
  code: z.string().min(1).max(32),
  type: z.enum(['percent', 'fixed']),
  value: z.number().int().min(0),
  minSpend: z.number().int().min(0).optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  active: z.boolean().optional(),
})

export default async function adminPromoRoutes(app: FastifyInstance): Promise<void> {
  app.get('/admin/promos', { preHandler: [app.adminGuard] }, async () => {
    return prisma.promoCode.findMany({ orderBy: { code: 'asc' } })
  })

  app.post('/admin/promos', { preHandler: [app.adminGuard] }, async (req, reply) => {
    const body = promoSchema.parse(req.body)
    const code = body.code.trim().toUpperCase()
    const existing = await prisma.promoCode.findUnique({ where: { code } })
    if (existing) throw new ApiError(409, 'Promo code already exists')
    const promo = await prisma.promoCode.create({
      data: {
        code,
        type: body.type,
        value: body.value,
        minSpend: body.minSpend ?? 0,
        active: body.active ?? true,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
      },
    })
    return reply.status(201).send(promo)
  })

  app.patch('/admin/promos/:id', { preHandler: [app.adminGuard] }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    const body = promoSchema.partial().parse(req.body)
    const data: Prisma.PromoCodeUpdateInput = {}
    if (body.code !== undefined) data.code = body.code.trim().toUpperCase()
    if (body.type !== undefined) data.type = body.type
    if (body.value !== undefined) data.value = body.value
    if (body.minSpend !== undefined) data.minSpend = body.minSpend
    if (body.active !== undefined) data.active = body.active
    if (body.expiresAt !== undefined) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null
    const promo = await prisma.promoCode.update({ where: { id }, data }).catch(() => {
      throw new ApiError(404, 'Promo not found')
    })
    return promo
  })

  // Hard delete: promo codes carry no historical foreign keys (orders store the
  // code as a plain string), so removal is safe.
  app.delete('/admin/promos/:id', { preHandler: [app.adminGuard] }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    await prisma.promoCode.delete({ where: { id } }).catch(() => {
      throw new ApiError(404, 'Promo not found')
    })
    return { id, deleted: true }
  })
}
