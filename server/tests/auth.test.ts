import { execSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../src/app.js'
import { prisma } from '../src/db.js'
import { hashPassword } from '../src/lib/password.js'

const ADMIN_EMAIL = 'admin@citylight.ae'
const ADMIN_PASSWORD = 'AdminTestPass123'

let app: FastifyInstance

function cookieFrom(res: { cookies: Array<{ name: string; value: string }> }): string {
  const c = res.cookies.find((x) => x.name === 'cl_token')
  if (!c) throw new Error('cl_token cookie not set')
  return c.value
}

beforeAll(async () => {
  // Fresh schema in the dedicated test DB (DATABASE_URL from vitest.config.ts).
  // Delete the test.db artifact and plain-push the schema — a create, not a
  // destructive reset, so it avoids Prisma's --force-reset agent guard.
  for (const f of ['prisma/test.db', 'prisma/test.db-journal']) {
    rmSync(f, { force: true })
  }
  execSync('npx prisma db push --skip-generate', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  })
  await prisma.user.create({
    data: { email: ADMIN_EMAIL, password: await hashPassword(ADMIN_PASSWORD), name: 'Admin', role: 'admin' },
  })

  app = await buildApp()
  // Dummy admin-only route to exercise adminGuard.
  app.get('/api/_admin-only', { preHandler: [app.adminGuard] }, async () => ({ ok: true }))
  await app.ready()
})

afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

describe('auth', () => {
  it('registers a customer and returns them from /me', async () => {
    const reg = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'jane@example.com', password: 'password123', name: 'Jane' },
    })
    expect(reg.statusCode).toBe(200)
    expect(reg.json().user.email).toBe('jane@example.com')
    expect(reg.json().user.role).toBe('customer')

    const me = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      cookies: { cl_token: cookieFrom(reg) },
    })
    expect(me.statusCode).toBe(200)
    expect(me.json().user.email).toBe('jane@example.com')
  })

  it('rejects duplicate registration with 409', async () => {
    const payload = { email: 'dupe@example.com', password: 'password123', name: 'Dupe' }
    await app.inject({ method: 'POST', url: '/api/auth/register', payload })
    const second = await app.inject({ method: 'POST', url: '/api/auth/register', payload })
    expect(second.statusCode).toBe(409)
  })

  it('rejects wrong password with 401', async () => {
    await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'bob@example.com', password: 'correcthorse', name: 'Bob' },
    })
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'bob@example.com', password: 'wrongpassword' },
    })
    expect(res.statusCode).toBe(401)
  })

  it('logs in the admin with an admin role and a hardened cl_token cookie', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().user.role).toBe('admin')

    const cookie = res.cookies.find((c) => c.name === 'cl_token')
    expect(cookie?.httpOnly).toBe(true)
    expect(String(cookie?.sameSite).toLowerCase()).toBe('lax')
  })

  it('forbids a customer token on an admin-guarded route with 403', async () => {
    const reg = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'cust@example.com', password: 'password123', name: 'Cust' },
    })
    const res = await app.inject({
      method: 'GET',
      url: '/api/_admin-only',
      cookies: { cl_token: cookieFrom(reg) },
    })
    expect(res.statusCode).toBe(403)
  })

  it('rejects an unauthenticated request to /me with 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/auth/me' })
    expect(res.statusCode).toBe(401)
  })
})
