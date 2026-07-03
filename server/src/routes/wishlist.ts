import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'

const putSchema = z.object({ productIds: z.array(z.string()) })

export default async function wishlistRoutes(app: FastifyInstance): Promise<void> {
  app.get('/wishlist', { preHandler: [app.authGuard] }, async (req) => {
    const items = await prisma.wishlistItem.findMany({ where: { userId: req.user.id } })
    return items.map((i) => i.productId)
  })

  // Replace-set semantics: the sent list becomes the whole wishlist. Unknown
  // product ids are filtered out so a stale SPA cache can't orphan rows.
  app.put('/wishlist', { preHandler: [app.authGuard] }, async (req) => {
    const { productIds } = putSchema.parse(req.body)
    const userId = req.user.id

    const existing = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true },
    })
    const validSet = new Set(existing.map((p) => p.id))
    const validIds = productIds.filter((id) => validSet.has(id))

    await prisma.$transaction([
      prisma.wishlistItem.deleteMany({ where: { userId } }),
      prisma.wishlistItem.createMany({ data: validIds.map((productId) => ({ userId, productId })) }),
    ])
    return validIds
  })
}
