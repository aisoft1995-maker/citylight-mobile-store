import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'

const contactSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email().max(200),
  subject: z.string().max(200).optional(),
  message: z.string().min(5).max(2000),
})

export default async function contactRoutes(app: FastifyInstance): Promise<void> {
  app.post('/contact', { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } }, async (req, reply) => {
    const body = contactSchema.parse(req.body)
    await prisma.contactMessage.create({ data: body })
    return reply.status(201).send({ ok: true })
  })
}
