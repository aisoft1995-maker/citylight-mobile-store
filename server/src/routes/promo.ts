import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { evaluatePromo } from '../lib/promo.js'

const validateSchema = z.object({
  code: z.string().max(32),
  subtotal: z.number().int(),
})

export default async function promoRoutes(app: FastifyInstance): Promise<void> {
  // Always 200: this reports a validation result, not an error condition.
  app.post('/promo/validate', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req) => {
    const { code, subtotal } = validateSchema.parse(req.body)
    const r = await evaluatePromo(code, subtotal)
    return r.valid
      ? { valid: true, discount: r.discount, code: r.code }
      : { valid: false, discount: 0, code: r.code, reason: r.reason }
  })
}
