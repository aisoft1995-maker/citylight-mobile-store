import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { ApiError } from '../../lib/apiError.js'

const REPAIR_STATUSES = ['received', 'diagnosing', 'repairing', 'ready', 'completed', 'cancelled'] as const

export default async function adminRepairRoutes(app: FastifyInstance): Promise<void> {
  app.get('/admin/repairs', { preHandler: [app.adminGuard] }, async (req) => {
    const { status } = z.object({ status: z.enum(REPAIR_STATUSES).optional() }).parse(req.query)
    return prisma.repairRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { email: true } } },
    })
  })

  app.patch('/admin/repairs/:id', { preHandler: [app.adminGuard] }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    const { status } = z.object({ status: z.enum(REPAIR_STATUSES) }).parse(req.body)
    const repair = await prisma.repairRequest.findUnique({ where: { id } })
    if (!repair) throw new ApiError(404, 'Repair request not found')

    const updated = await prisma.repairRequest.update({ where: { id }, data: { status } })
    if (repair.userId) {
      // Same convention as orders: title = ticket, body = raw status key.
      await prisma.notification.create({
        data: { userId: repair.userId, kind: 'repair', title: repair.ticket, body: status },
      })
    }
    return updated
  })
}
