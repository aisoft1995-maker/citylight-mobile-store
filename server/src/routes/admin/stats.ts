import type { FastifyInstance } from 'fastify'
import { prisma } from '../../db.js'

// Repair statuses that count as "still open" for the dashboard pending tile.
const REPAIR_PENDING = ['received', 'diagnosing', 'repairing']

function countByStatus(rows: { status: string; _count: number }[]): Record<string, number> {
  const map: Record<string, number> = {}
  for (const r of rows) map[r.status] = r._count
  return map
}

export default async function adminStatsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/admin/stats', { preHandler: [app.adminGuard] }, async () => {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    const [
      ordersTotal,
      ordersToday,
      revenue,
      ordersByStatus,
      repairsTotal,
      repairsPending,
      repairsByStatus,
      productsTotal,
      productsActive,
      messagesTotal,
      messagesUnhandled,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.order.aggregate({ _sum: { total: true } }),
      prisma.order.groupBy({ by: ['status'], _count: true }),
      prisma.repairRequest.count(),
      prisma.repairRequest.count({ where: { status: { in: REPAIR_PENDING } } }),
      prisma.repairRequest.groupBy({ by: ['status'], _count: true }),
      prisma.product.count(),
      prisma.product.count({ where: { active: true } }),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { handled: false } }),
    ])

    return {
      orders: {
        total: ordersTotal,
        today: ordersToday,
        revenue: revenue._sum.total ?? 0,
        byStatus: countByStatus(ordersByStatus),
      },
      repairs: {
        total: repairsTotal,
        pending: repairsPending,
        byStatus: countByStatus(repairsByStatus),
      },
      products: { total: productsTotal, active: productsActive },
      messages: { total: messagesTotal, unhandled: messagesUnhandled },
    }
  })
}
