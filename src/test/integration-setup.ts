// Vitest globalSetup of the integration lane: recreates the empty `lojinha_test` database,
// applies every migration to it and sets APP_ENV and DATABASE_URL before any test file loads. Image
// tests use their own bucket (`lojinha-test`) on the local storage, created by the tests.
import pg from 'pg'
import { runMigrations } from '@/db/migrate'
import { adminUrl, databaseUrl } from './database'

const testDatabase = 'lojinha_test'

/** Runs once before the integration lane. */
export default async function setup(): Promise<void> {
  const admin = new pg.Client({ connectionString: adminUrl })
  await admin.connect()
  try {
    await admin.query(`DROP DATABASE IF EXISTS ${testDatabase} WITH (FORCE)`)
    await admin.query(`CREATE DATABASE ${testDatabase}`)
  } finally {
    await admin.end()
  }
  const url = databaseUrl(testDatabase)
  await runMigrations(url)
  process.env.APP_ENV = 'local'
  process.env.DATABASE_URL = url
  process.env.S3_BUCKET = 'lojinha-test'
}
