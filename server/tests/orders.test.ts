import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../src/app.js'
import { prisma } from '../src/db.js'
import { resetAndSeed } from './helpers.js'

// Seeded catalog prices used to hand-compute expected totals.
const P1 = 4299 // iPhone 15 Pro Max
const P2 = 3849 // Galaxy S24 Ultra
const ADDRESS = {
  fullName: 'Jane Doe',
  phone: '+971501234567',
  emirate: 'Dubai' as const,
  area: 'Downtown',
  street: 'Blvd 1',
}

let app: FastifyInstance

beforeAll(async () => {
  resetAndSeed()
  app = await buildApp()
  await app.ready()
})

afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

function place(body: unknown) {
  return app.inject({ method: 'POST', url: '/api/orders', payload: body })
}

describe('orders', () => {
  it('creates orders with incrementing CL numbers and correct 5% VAT', async () => {
    const items = [
      { productId: 'p1', name: 'iPhone', sub: 'x', price: P1, qty: 1, img: 'i' },
      { productId: 'p2', name: 'Galaxy', sub: 'x', price: P2, qty: 1, img: 'g' },
    ]
    const first = await place({ items, address: ADDRESS, payMethod: 'card' })
    expect(first.statusCode).toBe(201)
    const o1 = first.json().order
    expect(o1.num).toBe('CL-99282')
    const subtotal = P1 + P2 // 8148
    expect(o1.subtotal).toBe(subtotal)
    expect(o1.vat).toBe(Math.round((subtotal * 5) / 100)) // 407
    expect(o1.total).toBe(subtotal + o1.vat)
    expect(o1.items).toHaveLength(2)

    const second = await place({ items, address: ADDRESS, payMethod: 'cod' })
    expect(second.json().order.num).toBe('CL-99283')
  })

  it('re-prices productId items from the DB (ignores a spoofed price)', async () => {
    const res = await place({
      items: [{ productId: 'p1', name: 'iPhone', sub: 'x', price: 1, qty: 1, img: 'i' }],
      address: ADDRESS,
      payMethod: 'card',
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().order.subtotal).toBe(P1)
  })

  it('rejects an unknown productId with 400', async () => {
    const res = await place({
      items: [{ productId: 'nope', name: 'x', sub: 'x', price: 100, qty: 1, img: 'i' }],
      address: ADDRESS,
      payMethod: 'card',
    })
    expect(res.statusCode).toBe(400)
  })

  it('rejects a line with no productId with 400', async () => {
    const res = await place({
      items: [{ name: 'Custom', sub: 'x', price: 500, qty: 1, img: 'c' }],
      address: ADDRESS,
      payMethod: 'card',
    })
    expect(res.statusCode).toBe(400)
  })

  it('ignores a spoofed price on every line (server re-prices all)', async () => {
    const res = await place({
      items: [
        { productId: 'p1', name: 'iPhone', sub: 'x', price: 1, qty: 1, img: 'i' },
        { productId: 'p2', name: 'Galaxy', sub: 'x', price: 2, qty: 1, img: 'g' },
      ],
      address: ADDRESS,
      payMethod: 'card',
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().order.subtotal).toBe(P1 + P2)
  })

  it('applies a percent promo (WELCOME10) to the totals', async () => {
    const subtotal = P1 + P2 // 8148
    const discount = Math.round((subtotal * 10) / 100) // 815
    const vat = Math.round(((subtotal - discount) * 5) / 100) // 367
    const res = await place({
      items: [
        { productId: 'p1', name: 'iPhone', sub: 'x', price: P1, qty: 1, img: 'i' },
        { productId: 'p2', name: 'Galaxy', sub: 'x', price: P2, qty: 1, img: 'g' },
      ],
      address: ADDRESS,
      payMethod: 'card',
      promoCode: 'welcome10', // lower-case: normalisation is tested here too
    })
    expect(res.statusCode).toBe(201)
    const o = res.json().order
    expect(o.discount).toBe(discount)
    expect(o.vat).toBe(vat)
    expect(o.total).toBe(subtotal - discount + vat)
  })

  it('rejects a promo under its minSpend with 400 invalid_promo', async () => {
    // CITY50 requires minSpend 1000; Galaxy Buds2 Pro (a2) re-prices to 549, short.
    const res = await place({
      items: [{ productId: 'a2', name: 'Buds', sub: 'x', price: 549, qty: 1, img: 'b' }],
      address: ADDRESS,
      payMethod: 'card',
      promoCode: 'CITY50',
    })
    expect(res.statusCode).toBe(400)
    expect(res.json().error).toBe('invalid_promo')
  })

  it('derives tracking step flags from order status', async () => {
    const created = await place({
      items: [{ productId: 'p1', name: 'iPhone', sub: 'x', price: P1, qty: 1, img: 'i' }],
      address: ADDRESS,
      payMethod: 'card',
    })
    const num = created.json().order.num
    await prisma.order.update({ where: { num }, data: { status: 'shipped' } })

    const res = await app.inject({ method: 'GET', url: `/api/orders/${num}/tracking` })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.status).toBe('shipped')
    const byKey = Object.fromEntries(body.steps.map((s: { key: string }) => [s.key, s]))
    expect(byKey.placed.done).toBe(true)
    expect(byKey.processing.done).toBe(true)
    expect(byKey.shipped.done).toBe(true)
    expect(byKey.shipped.current).toBe(true)
    expect(byKey.out_for_delivery.done).toBe(false)
    expect(byKey.delivered.done).toBe(false)
  })
})
