import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../src/app.js'
import { prisma } from '../src/db.js'
import { resetAndSeed } from './helpers.js'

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

describe('repair requests', () => {
  it('creates a request with an incrementing CL ticket', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/repair-requests',
      payload: {
        deviceType: 'phone',
        deviceModel: 'iPhone 13',
        issue: 'Cracked screen needs replacement',
        serviceMethod: 'store',
      },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().ticket).toBe('CL-89218')
    expect(res.json().status).toBe('received')
  })

  it('fetches a request by ticket without leaking userId', async () => {
    const create = await app.inject({
      method: 'POST',
      url: '/api/repair-requests',
      payload: {
        deviceType: 'tablet',
        deviceModel: 'iPad Air',
        issue: 'Battery drains within an hour',
        serviceMethod: 'mail',
      },
    })
    const ticket = create.json().ticket
    const res = await app.inject({ method: 'GET', url: `/api/repair-requests/${ticket}` })
    expect(res.statusCode).toBe(200)
    expect(res.json().ticket).toBe(ticket)
    expect(res.json().deviceModel).toBe('iPad Air')
    expect(res.json()).not.toHaveProperty('userId')
  })

  it('rejects an invalid deviceType with 400', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/repair-requests',
      payload: {
        deviceType: 'laptop',
        deviceModel: 'MacBook',
        issue: 'Will not power on at all',
        serviceMethod: 'store',
      },
    })
    expect(res.statusCode).toBe(400)
  })
})
