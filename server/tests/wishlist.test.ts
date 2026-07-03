import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../src/app.js'
import { prisma } from '../src/db.js'
import { resetAndSeed } from './helpers.js'

let app: FastifyInstance
let token: string

function cookieFrom(res: { cookies: Array<{ name: string; value: string }> }): string {
  const c = res.cookies.find((x) => x.name === 'cl_token')
  if (!c) throw new Error('cl_token cookie not set')
  return c.value
}

beforeAll(async () => {
  resetAndSeed()
  app = await buildApp()
  await app.ready()
  const reg = await app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { email: 'wish@example.com', password: 'password123', name: 'Wish' },
  })
  token = cookieFrom(reg)
})

afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

function putWishlist(productIds: string[]) {
  return app.inject({ method: 'PUT', url: '/api/wishlist', cookies: { cl_token: token }, payload: { productIds } })
}

describe('wishlist', () => {
  it('rejects an unauthenticated PUT with 401', async () => {
    const res = await app.inject({ method: 'PUT', url: '/api/wishlist', payload: { productIds: ['p1'] } })
    expect(res.statusCode).toBe(401)
  })

  it('round-trips a two-item wishlist', async () => {
    const put = await putWishlist(['p1', 'p2'])
    expect(put.statusCode).toBe(200)
    expect([...put.json()].sort()).toEqual(['p1', 'p2'])

    const get = await app.inject({ method: 'GET', url: '/api/wishlist', cookies: { cl_token: token } })
    expect([...get.json()].sort()).toEqual(['p1', 'p2'])
  })

  it('replaces the whole set on PUT', async () => {
    await putWishlist(['p1', 'p2'])
    const put = await putWishlist(['p1'])
    expect(put.json()).toEqual(['p1'])

    const get = await app.inject({ method: 'GET', url: '/api/wishlist', cookies: { cl_token: token } })
    expect(get.json()).toEqual(['p1'])
  })

  it('filters out unknown product ids', async () => {
    const put = await putWishlist(['p1', 'does-not-exist'])
    expect(put.json()).toEqual(['p1'])
  })
})
