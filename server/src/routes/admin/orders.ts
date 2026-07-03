import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { ApiError } from '../../lib/apiError.js'

const ORDER_STATUSES = ['placed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'] as const

export default async function adminOrderRoutes(app: FastifyInstance): Promise<void> {
  app.get('/admin/orders', { preHandler: [app.adminGuard] }, async (req) => {
    const { status } = z.object({ status: z.enum(ORDER_STATUSES).optional() }).parse(req.query)
    return prisma.order.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { items: true, user: { select: { email: true } } },
    })
  })

  app.patch('/admin/orders/:id', { preHandler: [app.adminGuard] }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    const { status } = z.object({ status: z.enum(ORDER_STATUSES) }).parse(req.body)
    const order = await prisma.order.findUnique({ where: { id } })
    if (!order) throw new ApiError(404, 'Order not found')

    const updated = await prisma.order.update({ where: { id }, data: { status } })
    if (order.userId) {
      // Store is i18n-agnostic: title carries the order number, body the raw
      // status key. The SPA maps kind + body to the reader's localized copy.
      await prisma.notification.create({
        data: { userId: order.userId, kind: 'order', title: order.num, body: status },
      })
    }
    return updated
  })
}
