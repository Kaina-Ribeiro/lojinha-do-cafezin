// Integration tests for the database health probe behind /api/health.
import { Pool } from 'pg'
import { describe, expect, it } from 'vitest'
import { checkDatabase } from './health'

describe('checkDatabase', () => {
  it('reports a reachable database', async () => {
    expect(await checkDatabase()).toBe(true)
  })

  it('reports an unreachable database quickly instead of hanging (Review Focus 1)', async () => {
    const unreachable = new Pool({ connectionString: 'postgres://x:x@127.0.0.1:1/x' })
    const started = Date.now()
    expect(await checkDatabase(unreachable, 2000)).toBe(false)
    expect(Date.now() - started).toBeLessThan(3000)
    await unreachable.end()
  })
})
