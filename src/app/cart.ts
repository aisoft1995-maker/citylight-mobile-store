import { cartDefs } from './catalog'
import { VAT_RATE } from './config'
import { useStore, useT } from './store'
import type { CartCustom, CartItem } from './types'

export interface CartRow { c: CartItem; d: CartCustom }

/** Resolves cart line items + totals (subtotal, VAT, total) — shared by Cart & Checkout. */
export function useCartData() {
  const cart = useStore((s) => s.cart)
  const t = useT()
  const defs = cartDefs(t)
  const rows: CartRow[] = cart.map((c) => ({
    c,
    d: c.custom || defs[c.key] || { name: c.key, price: 0, sub: '', img: '' },
  }))
  const count = cart.reduce((a, c) => a + c.qty, 0)
  const subtotal = rows.reduce((a, { c, d }) => a + d.price * c.qty, 0)
  const vat = (subtotal * VAT_RATE) / 100
  const total = subtotal + vat
  return { rows, count, subtotal, vat, total }
}
