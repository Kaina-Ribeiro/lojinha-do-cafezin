// The demo seed kept open for one Playwright worker (`reseed()` in e2e/seed-database.ts). The tests that write
// orders put the demo back before each test: `pnpm seed` took 1.5 s each time, of which 0.2 s was the seed and
// the rest the start of Node and TypeScript. Each line read on stdin runs `seedDemo()` once and answers one
// line on stdout, `seed:ok` or `seed:error …`. It ends when stdin closes, that is, when its worker ends.
// Runs with the `react-server` condition, like `pnpm seed`, so the 'server-only' import resolves.
import { createInterface } from 'node:readline'
import { pool } from '../src/db/client'
import { seedDemo } from '../src/features/demo/server/seed'

for await (const line of createInterface({ input: process.stdin })) {
  if (!line.trim()) continue
  try {
    await seedDemo()
    process.stdout.write('seed:ok\n')
  } catch (error) {
    process.stdout.write(`seed:error ${String(error).replaceAll('\n', ' ')}\n`)
  }
}
await pool.end()
