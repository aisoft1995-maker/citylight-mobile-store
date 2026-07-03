import type { FastifyInstance } from 'fastify'
import adminStatsRoutes from './stats.js'
import adminProductRoutes from './products.js'
import adminOrderRoutes from './orders.js'
import adminRepairRoutes from './repairs.js'
import adminPromoRoutes from './promos.js'
import adminContactRoutes from './contact.js'
import adminSettingsRoutes from './settings.js'

// Aggregates the admin sub-routes into one plugin so app.ts registers a single
// entry (still a static import graph — no autoload). Prefix comes from app.ts.
export default async function adminRoutes(app: FastifyInstance): Promise<void> {
  await app.register(adminStatsRoutes)
  await app.register(adminProductRoutes)
  await app.register(adminOrderRoutes)
  await app.register(adminRepairRoutes)
  await app.register(adminPromoRoutes)
  await app.register(adminContactRoutes)
  await app.register(adminSettingsRoutes)
}
