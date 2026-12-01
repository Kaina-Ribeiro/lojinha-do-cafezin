import 'server-only'

// Environment variables: the only module in src/ that reads process.env (design D3.6).
// Every variable is trimmed, validated and typed here, once, when the server boots
// (src/instrumentation.ts imports this module). A bad value stops the boot with one readable
// message listing every problem. Later phases add their variables to the same schema.
import { z } from 'zod'

/** Where the app runs: a developer machine, the itodev test stage, or production. */
export type AppEnv = 'local' | 'itodev' | 'production'

/** The validated configuration the rest of the code reads instead of process.env. */
export type Env = {
  /** Which stage this is; drives HSTS, demo rules and the site URL check. */
  appEnv: AppEnv
  /** Demo data and shortcuts on (`DEMO_MODE=1`); refused in production. */
  demoMode: boolean
  /** Public base URL of the site, without a trailing slash. */
  siteUrl: string
  /** Postgres connection string. */
  databaseUrl: string
  /** Apply pending migrations when the server starts (the Docker image sets it). */
  runMigrationsOnBoot: boolean
}

/** A `0`/`1` switch; unset means off. */
const flag = z
  .enum(['0', '1'], { error: 'must be 0 or 1' })
  .default('0')
  .transform((value) => value === '1')

const schema = z
  .object({
    DATABASE_URL: z
      .string({ error: 'is required' })
      .regex(/^postgres(ql)?:\/\//, 'must start with postgres:// or postgresql://'),
    APP_ENV: z
      .enum(['local', 'itodev', 'production'], { error: 'must be local, itodev or production' })
      .default('local'),
    DEMO_MODE: flag,
    NEXT_PUBLIC_SITE_URL: z
      .url({ protocol: /^https?$/, error: 'must be an http(s) URL' })
      .default('http://localhost:3000')
      .transform((url) => url.replace(/\/+$/, '')),
    RUN_MIGRATIONS_ON_BOOT: flag,
  })
  .superRefine((value, ctx) => {
    if (value.APP_ENV === 'production' && value.DEMO_MODE) {
      ctx.addIssue({
        code: 'custom',
        path: ['DEMO_MODE'],
        message: 'DEMO_MODE=1 is not allowed when APP_ENV=production',
      })
    }
    if (value.APP_ENV !== 'local' && !value.NEXT_PUBLIC_SITE_URL.startsWith('https://')) {
      ctx.addIssue({
        code: 'custom',
        path: ['NEXT_PUBLIC_SITE_URL'],
        message: `must use https when APP_ENV=${value.APP_ENV}`,
      })
    }
  })

/** Trims every value and drops empty ones, so `DEMO_MODE=` behaves like an unset variable. */
function normalize(source: Record<string, string | undefined>): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [name, raw] of Object.entries(source)) {
    const value = raw?.trim()
    if (value) result[name] = value
  }
  return result
}

/**
 * Validates raw environment variables and returns the typed configuration.
 *
 * Pure (takes the source as an argument) so tests never touch process.env. Throws one `Error`
 * starting with `Invalid environment:` and listing each problem as `- NAME: reason`.
 */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schema.safeParse(normalize(source))
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
    throw new Error(`Invalid environment:\n${lines.join('\n')}`)
  }
  const value = result.data
  return {
    appEnv: value.APP_ENV,
    demoMode: value.DEMO_MODE,
    siteUrl: value.NEXT_PUBLIC_SITE_URL,
    databaseUrl: value.DATABASE_URL,
    runMigrationsOnBoot: value.RUN_MIGRATIONS_ON_BOOT,
  }
}

/** The app's configuration, validated once when this module is first imported. */
export const env: Env = parseEnv(process.env)
