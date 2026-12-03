import 'server-only'

// Boot checks, run once by src/instrumentation.ts when the Node.js server starts:
// 1. validate the environment (a bad value stops the boot with an "Invalid environment:" list);
// 2. apply pending migrations when RUN_MIGRATIONS_ON_BOOT=1 (the Docker image sets it).
// Any failure exits the process: a broken deploy must crash, so the release-kit health check
// sees it instead of a half-working site.

/** Validates the environment and migrates the database; exits with code 1 on any failure. */
export async function runBootChecks(): Promise<void> {
  try {
    const { env } = await import('@/lib/env')
    if (env.runMigrationsOnBoot) {
      const { runMigrations } = await import('@/db/migrate')
      await runMigrations(env.databaseUrl)
      console.log('[boot] migrations are up to date')
    }
  } catch (error) {
    console.error('[boot] startup check failed:', error instanceof Error ? error.message : error)
    process.exit(1)
  }
}

/** Starts what the server does by itself while it lives: the expiry of unpaid orders (task 3.3). */
export async function startRoutines(): Promise<void> {
  const { startOrderExpiry } = await import('@/features/orders/server/expire')
  startOrderExpiry()
}
