import 'server-only'

// The database client: one shared pg Pool and the Drizzle instance on top of it. Only
// server-only modules import this file (design D3.2; ESLint enforces it).
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { env } from '@/lib/env'
import * as schema from './schema'

/** Keeps one pool across dev hot reloads, which re-evaluate this module on every change. */
const globalForDb = globalThis as typeof globalThis & { lojinhaPool?: Pool }

/**
 * The app's one Postgres connection pool (max 10 connections). Exported for the few places
 * that need raw SQL or a health probe; everything else uses `db`.
 */
export const pool: Pool =
  globalForDb.lojinhaPool ??
  new Pool({
    connectionString: env.databaseUrl,
    max: 10,
    // Fail fast when Postgres is unreachable instead of queueing requests forever.
    connectionTimeoutMillis: 5_000,
    // Notice a connection whose other end is gone. Without it a query could wait forever, and with
    // it the routine that expires the orders (features/orders/server/expire.ts).
    keepAlive: true,
  })

if (!globalForDb.lojinhaPool) {
  // An idle connection that breaks (Postgres restarted, network blip) emits 'error' on the
  // pool. Without a listener Node would crash the whole server; log it and let the pool
  // reconnect on the next query.
  pool.on('error', (error) => console.error('[db] idle connection error:', error.message))
  globalForDb.lojinhaPool = pool
}

/** Typed Drizzle client: camelCase in TypeScript, snake_case in Postgres. */
export const db = drizzle(pool, { schema, casing: 'snake_case' })

/** What `db.transaction()` gives: writes through it happen all together or not at all. */
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]
