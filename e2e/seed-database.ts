// Playwright globalSetup: writes the demo data into `lojinha_e2e` once the app is up. Playwright
// starts the web server before its globalSetup, so by now the app has booted on the EMPTY
// database and migrated it itself (smoke.spec.ts); the home tests then need the seeded items.
import { execSync } from 'node:child_process'

const adminBase = (process.env.DATABASE_URL_ADMIN ?? 'postgres://lojinha:lojinha@127.0.0.1:5435')
  .trim()
  .replace(/\/+$/, '')

export default function seedDatabase() {
  // A variable already set wins over .env, so the seed goes to the e2e database, never `lojinha`.
  const env = { ...process.env, APP_ENV: 'local', DATABASE_URL: `${adminBase}/lojinha_e2e` }
  execSync('pnpm storage:setup && pnpm seed', { env, stdio: 'inherit' })
}
