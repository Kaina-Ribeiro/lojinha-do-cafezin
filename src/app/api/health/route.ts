// GET /api/health: liveness and database check for the Docker HEALTHCHECK, the release-kit
// deploy check and uptime monitors. Public on purpose; it reveals only up/down.
import { checkDatabase } from '@/lib/health'

/** Always run on request: a cached health answer would hide an outage. */
export const dynamic = 'force-dynamic'

/** 200 `{ ok: true, db: true }` when Postgres answers, otherwise 503 `{ ok: false, db: false }`. */
export async function GET(): Promise<Response> {
  const db = await checkDatabase()
  return Response.json(
    { ok: db, db },
    { status: db ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
