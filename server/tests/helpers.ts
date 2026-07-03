import { execSync } from 'node:child_process'
import { rmSync } from 'node:fs'

// Rebuilds the dedicated test DB from a clean schema and runs the seed so
// commerce tests have products, promos, settings and counters. Mirrors the
// non-destructive db push used by auth.test (avoids Prisma's --force-reset guard).
export function resetAndSeed(): void {
  for (const f of ['prisma/test.db', 'prisma/test.db-journal']) {
    rmSync(f, { force: true })
  }
  const env = { ...process.env, DATABASE_URL: 'file:./test.db' }
  execSync('npx prisma db push --skip-generate', { env, stdio: 'ignore' })
  execSync('npx tsx prisma/seed.ts', { env, stdio: 'ignore' })
}
