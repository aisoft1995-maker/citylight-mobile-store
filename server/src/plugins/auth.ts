import type { FastifyInstance, FastifyRequest } from 'fastify'
import { ApiError } from '../lib/apiError.js'

// JWT payload / decoded user shape. req.user is populated by @fastify/jwt on
// jwtVerify() with exactly this object.
declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { id: string; role: string }
    user: { id: string; role: string }
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    authGuard: (req: FastifyRequest) => Promise<void>
    adminGuard: (req: FastifyRequest) => Promise<void>
    optionalAuth: (req: FastifyRequest) => Promise<void>
  }
}

// Decorates the three guards. Call on the root instance (not via register) so
// the decorations are visible to autoloaded routes.
export function registerAuthGuards(app: FastifyInstance): void {
  app.decorate('authGuard', async (req: FastifyRequest) => {
    try {
      await req.jwtVerify()
    } catch {
      throw new ApiError(401, 'Authentication required')
    }
  })

  app.decorate('adminGuard', async (req: FastifyRequest) => {
    try {
      await req.jwtVerify()
    } catch {
      throw new ApiError(401, 'Authentication required')
    }
    if (req.user.role !== 'admin') {
      throw new ApiError(403, 'Admin access required')
    }
  })

  // Never rejects: attaches req.user when a valid cookie is present, ignores it otherwise.
  app.decorate('optionalAuth', async (req: FastifyRequest) => {
    try {
      await req.jwtVerify()
    } catch {
      // guest request — leave req.user undefined
    }
  })
}
