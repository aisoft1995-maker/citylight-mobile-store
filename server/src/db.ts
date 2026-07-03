import { PrismaClient } from '@prisma/client'

// Singleton PrismaClient. Reads DATABASE_URL from the environment at
// construction time, so tests can point it at a separate test.db.
export const prisma = new PrismaClient()
