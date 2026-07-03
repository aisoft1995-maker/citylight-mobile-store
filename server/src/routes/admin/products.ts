import type { FastifyInstance } from 'fastify'
import type { Prisma, Product } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { ApiError } from '../../lib/apiError.js'

// sp/gallery are stored as JSON strings; expose them as arrays to clients
// (mirrors the public catalog route's serialize()).
function serialize(p: Product) {
  return {
    ...p,
    sp: p.sp ? (JSON.parse(p.sp) as string[]) : null,
    gallery: p.gallery ? (JSON.parse(p.gallery) as string[]) : null,
  }
}

const productSchema = z.object({
  id: z.string().min(1).max(200),
  type: z.string().min(1).max(200),
  brand: z.string().min(1).max(200),
  name: z.string().min(1).max(200),
  price: z.number().int().min(0),
  was: z.number().int().min(0).nullable().optional(),
  badge: z.string().max(200).nullable().optional(),
  bnpl: z.string().max(200),
  mo: z.number().int().min(0),
  img: z.string().max(500),
  revs: z.number().int().min(0),
  sp: z.array(z.string().max(200)).max(50).nullable().optional(),
  gallery: z.array(z.string().max(500)).max(50).nullable().optional(),
  active: z.boolean().optional(),
})

export default async function adminProductRoutes(app: FastifyInstance): Promise<void> {
  app.get('/admin/products', { preHandler: [app.adminGuard] }, async () => {
    const products = await prisma.product.findMany({ orderBy: { id: 'asc' } })
    return products.map(serialize)
  })

  app.post('/admin/products', { preHandler: [app.adminGuard] }, async (req, reply) => {
    const body = productSchema.parse(req.body)
    const existing = await prisma.product.findUnique({ where: { id: body.id } })
    if (existing) throw new ApiError(409, 'Product id already exists')
    const product = await prisma.product.create({
      data: {
        ...body,
        sp: body.sp ? JSON.stringify(body.sp) : null,
        gallery: body.gallery ? JSON.stringify(body.gallery) : null,
      },
    })
    return reply.status(201).send(serialize(product))
  })

  app.put('/admin/products/:id', { preHandler: [app.adminGuard] }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    const body = productSchema.omit({ id: true }).partial().parse(req.body)
    const { sp, gallery, ...rest } = body
    const data: Prisma.ProductUpdateInput = { ...rest }
    // Re-encode array fields to JSON only when the caller sent them.
    if ('sp' in body) data.sp = sp ? JSON.stringify(sp) : null
    if ('gallery' in body) data.gallery = gallery ? JSON.stringify(gallery) : null
    const product = await prisma.product.update({ where: { id }, data }).catch(() => {
      throw new ApiError(404, 'Product not found')
    })
    return serialize(product)
  })

  // Soft delete: catalog reads filter on active, so this hides it from the store
  // without dropping order-item history.
  app.delete('/admin/products/:id', { preHandler: [app.adminGuard] }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    await prisma.product.update({ where: { id }, data: { active: false } }).catch(() => {
      throw new ApiError(404, 'Product not found')
    })
    return { id, active: false }
  })
}
