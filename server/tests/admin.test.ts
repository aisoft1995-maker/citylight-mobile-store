import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../src/app.js'
import { prisma } from '../src/db.js'
import { hashPassword } from '../src/lib/password.js'
import { resetAndSeed } from './helpers.js'

// A throwaway admin with a known password (the seeded admin's creds live in a
// deny-ruled .env, so we mint our own for the session).
const ADMIN_EMAIL = 'admintest@citylight.ae'
const ADMIN_PASSWORD = 'AdminTestPass123'

let app: FastifyInstance
let adminCookie: string
let customerCookie: string

function cookieFrom(res: { cookies: Array<{ name: string; value: string }> }): string {
  const c = res.cookies.find((x) => x.name === 'cl_token')
  if (!c) throw new Error('cl_token cookie not set')
  return c.value
}

function adminGet(url: string) {
  return app.inject({ method: 'GET', url, cookies: { cl_token: adminCookie } })
}
function adminSend(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, payload?: unknown) {
  return app.inject({ method, url, cookies: { cl_token: adminCookie }, payload })
}

beforeAll(async () => {
  resetAndSeed()
  await prisma.user.create({
    data: { email: ADMIN_EMAIL, password: await hashPassword(ADMIN_PASSWORD), name: 'Admin Test', role: 'admin' },
  })
  app = await buildApp()
  await app.ready()

  const adminLogin = await app.inject({
    method: 'POST',
    url: '/api/auth/login',
    payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  })
  adminCookie = cookieFrom(adminLogin)

  const custReg = await app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { email: 'cust-admin-test@example.com', password: 'password123', name: 'Cust' },
  })
  customerCookie = cookieFrom(custReg)
})

afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

describe('admin/stats', () => {
  it('returns the stats shape for an admin', async () => {
    const res = await adminGet('/api/admin/stats')
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(body.orders).toHaveProperty('total')
    expect(body.orders).toHaveProperty('today')
    expect(body.orders).toHaveProperty('revenue')
    expect(body.orders).toHaveProperty('byStatus')
    expect(body.repairs).toHaveProperty('pending')
    expect(body.products).toHaveProperty('active')
    expect(body.messages).toHaveProperty('unhandled')
    expect(typeof body.orders.revenue).toBe('number')
  })

  it('forbids a customer with 403', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/admin/stats', cookies: { cl_token: customerCookie } })
    expect(res.statusCode).toBe(403)
  })

  it('rejects an unauthenticated request with 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/admin/stats' })
    expect(res.statusCode).toBe(401)
  })
})

describe('admin/products CRUD', () => {
  it('creates, updates, then soft-deletes a product', async () => {
    const create = await adminSend('POST', '/api/admin/products', {
      id: 'admtest1',
      type: 'phones',
      brand: 'TestBrand',
      name: 'Test Phone',
      price: 1999,
      bnpl: 'tabby',
      mo: 167,
      img: 'test',
      revs: 0,
      sp: ['spec one', 'spec two'],
    })
    expect(create.statusCode).toBe(201)
    expect(create.json().id).toBe('admtest1')
    expect(create.json().sp).toEqual(['spec one', 'spec two'])
    expect(create.json().active).toBe(true)

    const update = await adminSend('PUT', '/api/admin/products/admtest1', { price: 2499, name: 'Test Phone Pro' })
    expect(update.statusCode).toBe(200)
    expect(update.json().price).toBe(2499)
    expect(update.json().name).toBe('Test Phone Pro')

    const del = await adminSend('DELETE', '/api/admin/products/admtest1')
    expect(del.statusCode).toBe(200)
    const row = await prisma.product.findUnique({ where: { id: 'admtest1' } })
    expect(row?.active).toBe(false)
  })

  it('rejects a duplicate product id with 409', async () => {
    const dup = await adminSend('POST', '/api/admin/products', {
      id: 'admtest1',
      type: 'phones',
      brand: 'X',
      name: 'Y',
      price: 1,
      bnpl: 't',
      mo: 1,
      img: 'i',
      revs: 0,
    })
    expect(dup.statusCode).toBe(409)
  })
})

describe('admin/orders status transition', () => {
  it('patches an order status and creates a notification for the owner', async () => {
    const list = await adminGet('/api/admin/orders')
    expect(list.statusCode).toBe(200)
    const owned = list.json().find((o: { userId: string | null }) => o.userId)
    expect(owned).toBeTruthy()

    const before = await prisma.notification.count({ where: { userId: owned.userId } })
    const patch = await adminSend('PATCH', `/api/admin/orders/${owned.id}`, { status: 'shipped' })
    expect(patch.statusCode).toBe(200)
    expect(patch.json().status).toBe('shipped')

    const after = await prisma.notification.count({ where: { userId: owned.userId } })
    expect(after).toBe(before + 1)
    const notif = await prisma.notification.findFirst({
      where: { userId: owned.userId, kind: 'order', title: owned.num },
      orderBy: { createdAt: 'desc' },
    })
    expect(notif?.body).toBe('shipped')
  })

  it('rejects an invalid status with 400', async () => {
    const list = await adminGet('/api/admin/orders')
    const first = list.json()[0]
    const res = await adminSend('PATCH', `/api/admin/orders/${first.id}`, { status: 'teleported' })
    expect(res.statusCode).toBe(400)
  })
})

describe('admin/settings roundtrip', () => {
  it('saves settings via PUT and reads them back via GET', async () => {
    const put = await adminSend('PUT', '/api/admin/settings', {
      vatRate: 7,
      showBnpl: false,
      locations: 'Dubai, Sharjah',
      storeCards: 'Dubai Mall | Level 2 | 10-22',
    })
    expect(put.statusCode).toBe(200)
    expect(put.json().vatRate).toBe(7)

    const get = await adminGet('/api/admin/settings')
    expect(get.json().vatRate).toBe(7)
    expect(get.json().showBnpl).toBe(false)
    expect(get.json().locations).toBe('Dubai, Sharjah')
    expect(get.json().storeCards).toBe('Dubai Mall | Level 2 | 10-22')
  })
})

describe('admin/promos CRUD', () => {
  it('creates, updates, lists, then deletes a promo', async () => {
    const create = await adminSend('POST', '/api/admin/promos', {
      code: 'admtest25',
      type: 'percent',
      value: 25,
      minSpend: 500,
    })
    expect(create.statusCode).toBe(201)
    expect(create.json().code).toBe('ADMTEST25')
    const promoId = create.json().id

    const update = await adminSend('PATCH', `/api/admin/promos/${promoId}`, { active: false, value: 30 })
    expect(update.statusCode).toBe(200)
    expect(update.json().active).toBe(false)
    expect(update.json().value).toBe(30)

    const list = await adminGet('/api/admin/promos')
    expect(list.json().some((p: { id: string }) => p.id === promoId)).toBe(true)

    const del = await adminSend('DELETE', `/api/admin/promos/${promoId}`)
    expect(del.statusCode).toBe(200)
    const row = await prisma.promoCode.findUnique({ where: { id: promoId } })
    expect(row).toBeNull()
  })
})
