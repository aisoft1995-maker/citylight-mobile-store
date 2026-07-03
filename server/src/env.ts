import { config } from 'dotenv'
import { z } from 'zod'

// tsx does not auto-load .env; dotenv reads server/.env (does not override
// vars already set in the environment, which lets tests inject their own DB).
config()

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(8),
  PORT: z.coerce.number().int().positive().default(3001),
})

export const env = schema.parse(process.env)
