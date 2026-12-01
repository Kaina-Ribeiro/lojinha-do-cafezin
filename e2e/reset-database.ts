// Drops and recreates the EMPTY database `lojinha_e2e`, so every e2e run proves the app boots
// and migrates itself from nothing. Run as the first step of the Playwright web server command
// (`tsx e2e/reset-database.ts && pnpm build && pnpm start`): Playwright starts the web server
// before its globalSetup, so a globalSetup would run too late.
import pg from 'pg'

const adminBase = (process.env.DATABASE_URL_ADMIN ?? 'postgres://lojinha:lojinha@127.0.0.1:5435')
  .trim()
  .replace(/\/+$/, '')

const admin = new pg.Client({ connectionString: `${adminBase}/postgres` })
await admin.connect()
try {
  await admin.query('DROP DATABASE IF EXISTS lojinha_e2e WITH (FORCE)')
  await admin.query('CREATE DATABASE lojinha_e2e')
  console.log('e2e: empty database lojinha_e2e is ready')
} finally {
  await admin.end()
}
