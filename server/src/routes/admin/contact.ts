import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { ApiError } from '../../lib/apiError.js'

export default async function adminContactRoutes(app: FastifyInstance): Promise<void> {
  app.get('/admin/messages', { preHandler: [app.adminGuard] }, async () => {
    return prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })
  })

  app.patch('/admin/messages/:id', { preHandler: [app.adminGuard] }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    const { handled } = z.object({ handled: z.boolean() }).parse(req.body)
    const message = await prisma.contactMessage.update({ where: { id }, data: { handled } }).catch(() => {
      throw new ApiError(404, 'Message not found')
    })
    return message
  })
}
