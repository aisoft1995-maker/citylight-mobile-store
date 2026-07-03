import type { FastifyInstance } from 'fastify'
import type { Prisma, Product } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../db.js'
import { ApiError } from '../lib/apiError.js'

const querySchema = z.object({
  type: z.string().optional(),
  sort: z.enum(['newest', 'priceLow', 'priceHigh', 'popular']).optional(),
  offers: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
})

const sortOrder: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  priceLow: { price: 'asc' },
  priceHigh: { price: 'desc' },
  popular: { revs: 'desc' },
  newest: { id: 'asc' },
}

// sp/gallery are stored as JSON strings; expose them as arrays to clients.
function serialize(p: Product) {
  return {
    ...p,
    sp: p.sp ? (JSON.parse(p.sp) as string[]) : null,
    gallery: p.gallery ? (JSON.parse(p.gallery) as string[]) : null,
  }
}

export default async function catalogRoutes(app: FastifyInstance): Promise<void> {
  app.get('/catalog', async (req) => {
    const q = querySchema.parse(req.query)
    const where: Prisma.ProductWhereInput = { active: true }
    if (q.type) where.type = q.type
    if (q.offers) where.was = { not: null }

    const products = await prisma.product.findMany({
      where,
      orderBy: q.sort ? sortOrder[q.sort] : sortOrder.newest,
    })
    return products.map(serialize)
  })

  app.get('/catalog/:id', async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    const product = await prisma.product.findFirst({ where: { id, active: true } })
    if (!product) throw new ApiError(404, 'Product not found')
    return serialize(product)
  })
}
