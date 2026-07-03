import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../../db.js'

// Settings are stored as JSON-encoded strings under stable keys (mirrors the
// public /config route). Admin PUT upserts the same keys.
function parseSetting(raw: string | undefined, fallback: unknown): unknown {
  if (raw === undefined) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

async function readMap() {
  const rows = await prisma.setting.findMany()
  const map = new Map(rows.map((r) => [r.key, r.value]))
  return {
    vatRate: Number(parseSetting(map.get('VAT_RATE'), 5)),
    showBnpl: Boolean(parseSetting(map.get('SHOW_BNPL'), true)),
    locations: (parseSetting(map.get('LOCATIONS'), null) as string | null) ?? null,
    storeCards: (parseSetting(map.get('STORE_CARDS'), null) as string | null) ?? null,
  }
}

const putSchema = z.object({
  vatRate: z.number().min(0).max(100).optional(),
  showBnpl: z.boolean().optional(),
  locations: z.string().nullable().optional(),
  storeCards: z.string().nullable().optional(),
})

export default async function adminSettingsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/admin/settings', { preHandler: [app.adminGuard] }, async () => readMap())

  app.put('/admin/settings', { preHandler: [app.adminGuard] }, async (req) => {
    const body = putSchema.parse(req.body)
    const updates: [string, unknown][] = []
    if (body.vatRate !== undefined) updates.push(['VAT_RATE', body.vatRate])
    if (body.showBnpl !== undefined) updates.push(['SHOW_BNPL', body.showBnpl])
    if (body.locations !== undefined) updates.push(['LOCATIONS', body.locations])
    if (body.storeCards !== undefined) updates.push(['STORE_CARDS', body.storeCards])
    for (const [key, value] of updates) {
      const encoded = JSON.stringify(value)
      await prisma.setting.upsert({ where: { key }, create: { key, value: encoded }, update: { value: encoded } })
    }
    return readMap()
  })
}
