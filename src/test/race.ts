// Test helper for races: makes several calls meet at the same locked rows, so the test does not
// depend on luck. Integration tests only.
import { sql } from 'drizzle-orm'
import { expect } from 'vitest'
import { db, pool } from '@/db/client'

/**
 * Locks the rows of `table` with these ids, starts every call, waits until all of them wait for a
 * lock in Postgres, then lets them race. Returns each call's result.
 */
export async function race<T>(
  table: 'orders' | 'items' | 'users' | 'settings' | 'game_servers',
  ids: (number | string)[],
  calls: (() => Promise<T>)[],
): Promise<T[]> {
  const holder = await pool.connect()
  try {
    await holder.query('BEGIN')
    await holder.query(`SELECT 1 FROM ${table} WHERE id = ANY($1) ORDER BY id FOR UPDATE`, [ids])
    const results = Promise.all(calls.map((call) => call()))
    await expect
      .poll(async () => {
        const { rows } = await db.execute<{ waiting: number }>(
          sql`SELECT count(*)::int AS waiting FROM pg_stat_activity
              WHERE datname = current_database() AND wait_event_type = 'Lock'`,
        )
        return rows[0]!.waiting
      })
      .toBe(calls.length)
    await holder.query('COMMIT')
    return await results
  } finally {
    holder.release()
  }
}
