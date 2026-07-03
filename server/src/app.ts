import Fastify, { type FastifyInstance } from 'fastify'
import cookie from '@fastify/cookie'
import jwt from '@fastify/jwt'
import rateLimit from '@fastify/rate-limit'
import { env } from './env.js'
import { registerErrorHandler } from './plugins/errorHandler.js'
import { registerAuthGuards } from './plugins/auth.js'
import healthRoutes from './routes/health.js'
import configRoutes from './routes/config.js'
import catalogRoutes from './routes/catalog.js'
import authRoutes from './routes/auth.js'
import orderRoutes from './routes/orders.js'
import promoRoutes from './routes/promo.js'
import repairRoutes from './routes/repair.js'
import contactRoutes from './routes/contact.js'
import wishlistRoutes from './routes/wishlist.js'
import adminRoutes from './routes/admin/index.js'

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? 'info' } })

  await app.register(cookie)
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: { cookieName: 'cl_token', signed: false },
  })

  // 200/min per IP globally; tighter per-route limits live on the route configs.
  // Skipped under test so app.inject bursts don't trip the limiter (per-route
  // config.rateLimit is inert without the plugin registered).
  if (process.env.NODE_ENV !== 'test') {
    await app.register(rateLimit, { global: true, max: 200, timeWindow: '1 minute' })
  }

  registerErrorHandler(app)
  registerAuthGuards(app)

  // Explicit registration (not autoload) keeps every route import in the static
  // module graph, so tsc/tsx/vitest all resolve the NodeNext `.js` specifiers.
  const routes = [
    healthRoutes,
    configRoutes,
    catalogRoutes,
    authRoutes,
    orderRoutes,
    promoRoutes,
    repairRoutes,
    contactRoutes,
    wishlistRoutes,
    adminRoutes,
  ]
  for (const route of routes) {
    await app.register(route, { prefix: '/api' })
  }

  return app
}
