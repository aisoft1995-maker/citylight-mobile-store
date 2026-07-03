import type { FastifyInstance, FastifyReply } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'
import { ApiError } from '../lib/apiError.js'
import { hashPassword, verifyPassword } from '../lib/password.js'

const COOKIE = 'cl_token'
const SEVEN_DAYS = 7 * 24 * 60 * 60

const registerSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
  name: z.string().min(1).max(200),
  phone: z.string().max(200).optional(),
})

const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
})

// Brute-force ceiling on the credential endpoints.
const authLimit = { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } }

function setAuthCookie(app: FastifyInstance, reply: FastifyReply, id: string, role: string): void {
  const token = app.jwt.sign({ id, role }, { expiresIn: '7d' })
  reply.setCookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SEVEN_DAYS,
  })
}

export default async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/auth/register', authLimit, async (req, reply) => {
    const body = registerSchema.parse(req.body)
    const existing = await prisma.user.findUnique({ where: { email: body.email } })
    if (existing) throw new ApiError(409, 'Email already registered')

    const user = await prisma.user.create({
      data: {
        email: body.email,
        password: await hashPassword(body.password),
        name: body.name,
        phone: body.phone,
        role: 'customer',
      },
    })
    setAuthCookie(app, reply, user.id, user.role)
    return { user: { id: user.id, email: user.email, name: user.name, role: user.role } }
  })

  app.post('/auth/login', authLimit, async (req, reply) => {
    const body = loginSchema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { email: body.email } })
    // Same message whether the email is unknown or the password is wrong.
    if (!user || !(await verifyPassword(user.password, body.password))) {
      throw new ApiError(401, 'Invalid email or password')
    }
    setAuthCookie(app, reply, user.id, user.role)
    return { user: { id: user.id, email: user.email, name: user.name, role: user.role } }
  })

  app.post('/auth/logout', async (_req, reply) => {
    reply.clearCookie(COOKIE, { path: '/' })
    return reply.status(204).send()
  })

  app.get('/auth/me', { preHandler: [app.authGuard] }, async (req) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } })
    if (!user) throw new ApiError(401, 'Authentication required')
    return { user: { id: user.id, email: user.email, name: user.name, role: user.role, phone: user.phone } }
  })

  // Stub: never reveals whether the email exists.
  app.post('/auth/forgot-password', async (req) => {
    z.object({ email: z.string().email() }).parse(req.body)
    return { ok: true }
  })
}
