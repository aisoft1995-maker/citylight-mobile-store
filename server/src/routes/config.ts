import type { FastifyInstance } from 'fastify'
import { prisma } from '../db.js'

// Settings are stored as JSON-encoded strings under stable keys.
function parseSetting(raw: string | undefined, fallback: unknown): unknown {
  if (raw === undefined) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export default async function configRoutes(app: FastifyInstance): Promise<void> {
  app.get('/config', async () => {
    const rows = await prisma.setting.findMany()
    const map = new Map(rows.map((r) => [r.key, r.value]))
    return {
      vatRate: Number(parseSetting(map.get('VAT_RATE'), 5)),
      showBnpl: Boolean(parseSetting(map.get('SHOW_BNPL'), true)),
      locations: (parseSetting(map.get('LOCATIONS'), null) as string | null) ?? null,
      storeCards: (parseSetting(map.get('STORE_CARDS'), null) as string | null) ?? null,
    }
  })
}
