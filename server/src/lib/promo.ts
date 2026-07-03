import { prisma } from '../db.js'
import { discountFor, type Promo } from './totals.js'

export interface PromoResult {
  valid: boolean
  discount: number
  code: string
  reason?: 'not_found' | 'expired' | 'min_spend'
  promo?: Promo
}

// Looks up a promo code (case-insensitive) and evaluates it against a subtotal.
// Never throws: callers decide whether an invalid result is a 400 (checkout) or
// a plain validation response (/promo/validate). Discount math is delegated to
// totals.discountFor so the formula lives in exactly one place.
export async function evaluatePromo(rawCode: string, subtotal: number): Promise<PromoResult> {
  const code = rawCode.trim().toUpperCase()
  const row = await prisma.promoCode.findUnique({ where: { code } })
  if (!row || !row.active) return { valid: false, discount: 0, code, reason: 'not_found' }
  if (row.expiresAt && row.expiresAt.getTime() < Date.now()) {
    return { valid: false, discount: 0, code, reason: 'expired' }
  }
  const promo: Promo = { type: row.type as 'percent' | 'fixed', value: row.value, minSpend: row.minSpend }
  if (subtotal < row.minSpend) return { valid: false, discount: 0, code, reason: 'min_spend' }
  return { valid: true, discount: discountFor(subtotal, promo), code, promo }
}
