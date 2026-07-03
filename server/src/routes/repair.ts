import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'
import { ApiError } from '../lib/apiError.js'
import { nextNumber } from '../lib/sequence.js'

const createRepairSchema = z.object({
  deviceType: z.enum(['phone', 'tablet', 'acc']),
  deviceModel: z.string().min(2).max(120),
  issue: z.string().min(5).max(2000),
  serviceMethod: z.enum(['store', 'mail']),
  location: z.string().max(200).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  timeSlot: z.enum(['morning', 'afternoon', 'evening']).optional(),
})

export default async function repairRoutes(app: FastifyInstance): Promise<void> {
  app.post('/repair-requests', { preHandler: [app.optionalAuth] }, async (req, reply) => {
    const body = createRepairSchema.parse(req.body)
    const ticket = await nextNumber('ticket')
    const created = await prisma.repairRequest.create({
      data: { ticket, userId: req.user?.id ?? null, ...body },
    })
    return reply.status(201).send({ ticket: created.ticket, status: created.status })
  })

  app.get('/repair-requests/:ticket', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } }, preHandler: [app.optionalAuth] }, async (req) => {
    const { ticket } = z.object({ ticket: z.string() }).parse(req.params)
    const request = await prisma.repairRequest.findUnique({ where: { ticket } })
    if (!request) throw new ApiError(404, 'Repair request not found')
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- destructure-to-omit userId
    const { userId: _userId, ...rest } = request
    return rest
  })
}
