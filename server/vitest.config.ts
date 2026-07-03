import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

// NodeNext source uses explicit `.js` extensions that point at `.ts` files
// (required by tsc/tsx). Vitest's resolver does not remap them, so rewrite
// relative `.js` specifiers to `.ts` at resolve time.
function jsToTs(): Plugin {
  return {
    name: 'js-to-ts',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (importer && source.startsWith('.') && source.endsWith('.js')) {
        const resolved = await this.resolve(source.slice(0, -3) + '.ts', importer, { skipSelf: true })
        if (resolved) return resolved
      }
      return null
    },
  }
}

// Tests run against a dedicated SQLite file so they never touch dev.db.
// dotenv (loaded in src/env.ts) does not override vars already set here.
export default defineConfig({
  plugins: [jsToTs()],
  test: {
    env: { DATABASE_URL: 'file:./test.db', LOG_LEVEL: 'silent', NODE_ENV: 'test' },
    fileParallelism: false,
  },
})
