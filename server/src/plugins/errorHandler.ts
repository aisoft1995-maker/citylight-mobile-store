import type { FastifyError, FastifyInstance } from 'fastify'
import { ZodError } from 'zod'
import { ApiError } from '../lib/apiError.js'

// Central error handler: zod validation -> 400 with field issues, known
// ApiError -> its status, everything else -> 500 (logged, message hidden).
export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((err: FastifyError, _req, reply) => {
    if (err instanceof ZodError) {
      return reply.status(400).send({ error: 'Validation failed', issues: err.issues })
    }
    if (err instanceof ApiError) {
      return reply.status(err.status).send({ error: err.message })
    }
    // Fastify's own validation errors carry a statusCode.
    if (typeof err.statusCode === 'number' && err.statusCode < 500) {
      return reply.status(err.statusCode).send({ error: err.message })
    }
    app.log.error(err)
    return reply.status(500).send({ error: 'Internal server error' })
  })
}
