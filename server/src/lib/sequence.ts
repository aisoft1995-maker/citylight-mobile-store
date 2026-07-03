import { prisma } from '../db.js'

// Atomically bumps the named counter and returns the new value as `CL-<n>`.
// A single Prisma increment update maps to one SQL `UPDATE ... value = value + 1`
// statement; SQLite serialises writes, so concurrent callers each get a distinct
// value with no lost updates.
// ponytail: single-statement increment, no app-level lock — SQLite's write
// serialisation is the ceiling; move to SELECT ... FOR UPDATE if we ever swap DBs.
export async function nextNumber(name: 'order' | 'ticket'): Promise<string> {
  const row = await prisma.counter.update({
    where: { name },
    data: { value: { increment: 1 } },
  })
  return `CL-${row.value}`
}
