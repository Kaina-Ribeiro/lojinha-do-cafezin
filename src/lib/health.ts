import 'server-only'

// Database health probe used by /api/health (and so by the Docker HEALTHCHECK and the
// release-kit deploy check).
import type { Pool } from 'pg'
import { pool } from '@/db/client'

/**
 * Says whether Postgres answers `SELECT 1` within `timeoutMs`. Never throws and never hangs:
 * any error or a timeout means `false`, so the health route can answer 503 in about two
 * seconds even when the database is down.
 */
export async function checkDatabase(target: Pool = pool, timeoutMs = 2000): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(false), timeoutMs)
  })
  const probe = target.query('SELECT 1').then(
    () => true,
    () => false,
  )
  try {
    return await Promise.race([probe, timeout])
  } finally {
    clearTimeout(timer)
  }
}
