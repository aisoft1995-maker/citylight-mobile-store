import { describe, expect, it } from 'vitest'
import { computeTotals } from '../src/lib/totals.js'

describe('computeTotals', () => {
  it('sums line items and applies 5% VAT with no promo', () => {
    const t = computeTotals([{ price: 100, qty: 2 }], 5)
    expect(t).toEqual({ subtotal: 200, discount: 0, vat: 10, total: 210 })
  })

  it('applies a percent promo before VAT', () => {
    const t = computeTotals([{ price: 100, qty: 2 }], 5, { type: 'percent', value: 10, minSpend: 0 })
    // subtotal 200, discount 20, vat round(180*0.05)=9, total 189
    expect(t).toEqual({ subtotal: 200, discount: 20, vat: 9, total: 189 })
  })

  it('applies a fixed promo and caps it at subtotal', () => {
    const t = computeTotals([{ price: 100, qty: 2 }], 5, { type: 'fixed', value: 500, minSpend: 0 })
    expect(t).toEqual({ subtotal: 200, discount: 200, vat: 0, total: 0 })
  })

  it('honours minSpend as an inclusive boundary', () => {
    const at = computeTotals([{ price: 200, qty: 1 }], 5, { type: 'fixed', value: 50, minSpend: 200 })
    expect(at.discount).toBe(50)
    const under = computeTotals([{ price: 200, qty: 1 }], 5, { type: 'fixed', value: 50, minSpend: 201 })
    expect(under.discount).toBe(0)
  })

  it('rounds VAT to the nearest dirham', () => {
    const t = computeTotals([{ price: 199, qty: 1 }], 5)
    // 199 * 0.05 = 9.95 -> 10
    expect(t.vat).toBe(10)
    expect(t.total).toBe(209)
  })
})
