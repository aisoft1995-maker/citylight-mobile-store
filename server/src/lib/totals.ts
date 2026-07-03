// Order money math. All values are integers in AED (whole dirhams).

export interface Promo {
  type: 'percent' | 'fixed'
  value: number
  minSpend: number
}

export interface Totals {
  subtotal: number
  discount: number
  vat: number
  total: number
}

// Discount is only granted once subtotal reaches the promo's minSpend.
// percent -> rounded share of subtotal; fixed -> capped at subtotal so a large
// fixed promo can never drive the line negative.
export function discountFor(subtotal: number, promo?: Promo): number {
  if (!promo || subtotal < promo.minSpend) return 0
  return promo.type === 'percent'
    ? Math.round((subtotal * promo.value) / 100)
    : Math.min(promo.value, subtotal)
}

export function computeTotals(
  items: { price: number; qty: number }[],
  vatRate: number,
  promo?: Promo,
): Totals {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const discount = discountFor(subtotal, promo)
  const vat = Math.round(((subtotal - discount) * vatRate) / 100)
  return { subtotal, discount, vat, total: subtotal - discount + vat }
}
