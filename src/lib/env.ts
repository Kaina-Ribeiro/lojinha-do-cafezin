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
  /** Which stage this is (required); drives HSTS, demo rules and the site URL check. */
  appEnv: AppEnv
  /** Demo data and shortcuts on (`DEMO_MODE=1`); refused in production. */
  demoMode: boolean
  /** Public base URL of the site, without a trailing slash. */
  siteUrl: string
  /** Postgres connection string. */
  databaseUrl: string
  /** Apply pending migrations when the server starts (the Docker image sets it). */
  runMigrationsOnBoot: boolean
  /** Write the demo seed when the server starts (`SEED_ON_BOOT=1`, itodev); refused in production. */
  seedOnBoot: boolean
  /** S3-compatible object storage for item images (features/media/server only). */
  storage: StorageEnv
}

/** Where item images are stored and served from. Local defaults match docker-compose.yml. */
export type StorageEnv = {
  /** S3 API base URL, without a trailing slash. */
  endpoint: string
  /** Signing region; S3-compatible stores accept any value, `us-east-1` by default. */
  region: string
  /** Bucket that holds every image. */
  bucket: string
  /** Access key with read and write rights on the bucket. */
  accessKeyId: string
  /** Secret of that access key. */
  secretAccessKey: string
  /**
   * Public base URL of the bucket, no trailing slash. Unused since task 1.5 (images go through the
   * site's /imagens route), so it is optional everywhere and itodev does not set it; the field
   * stays until local and the tests stop reading it.
   */
  publicUrl: string
  /** Address the bucket as `<endpoint>/<bucket>` instead of `<bucket>.<endpoint>`. */
  forcePathStyle: boolean
}

/** Storage defaults used only when APP_ENV=local: the RustFS container of docker-compose.yml. */
const localStorageDefaults = {
  S3_ENDPOINT: 'http://127.0.0.1:9435',
  S3_BUCKET: 'lojinha-images',
  S3_ACCESS_KEY_ID: 'lojinha',
  S3_SECRET_ACCESS_KEY: 'lojinha-secret',
} as const

/** Storage variables without a default outside local, in the order errors list them. */
const remoteStorageNames = [
  'S3_ENDPOINT',
  'S3_BUCKET',
  'S3_ACCESS_KEY_ID',
  'S3_SECRET_ACCESS_KEY',
] as const

/** A `0`/`1` switch; unset means off. */
const flag = z
  .enum(['0', '1'], { error: 'must be 0 or 1' })
  .default('0')
  .transform((value) => value === '1')

/** An optional http(s) URL with its trailing slashes removed. */
const optionalUrl = z
  .url({ protocol: /^https?$/, error: 'must be an http(s) URL' })
  .transform((url) => url.replace(/\/+$/, ''))
  .optional()

const schema = z
  .object({
    DATABASE_URL: z
      .string({ error: 'is required' })
      .regex(/^postgres(ql)?:\/\//, 'must start with postgres:// or postgresql://'),
    // No default on purpose: a deploy that forgets APP_ENV must fail to boot, not run with the
    // local rules (http allowed, storage on 127.0.0.1, no HSTS).
    APP_ENV: z.enum(['local', 'itodev', 'production'], {
      error: (issue) =>
        issue.input === undefined
          ? 'is required (local, itodev or production)'
          : 'must be local, itodev or production',
    }),
    DEMO_MODE: flag,
    NEXT_PUBLIC_SITE_URL: z
      .url({ protocol: /^https?$/, error: 'must be an http(s) URL' })
      .default('http://localhost:3000')
      .transform((url) => url.replace(/\/+$/, '')),
    RUN_MIGRATIONS_ON_BOOT: flag,
    SEED_ON_BOOT: flag,
    S3_ENDPOINT: optionalUrl,
    S3_REGION: z.string().default('us-east-1'),
    S3_BUCKET: z
      .string()
      .regex(/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/, 'must be a valid S3 bucket name')
      .optional(),
    S3_ACCESS_KEY_ID: z.string().optional(),
    S3_SECRET_ACCESS_KEY: z.string().optional(),
    S3_PUBLIC_URL: optionalUrl,
    // Path style (`<endpoint>/<bucket>`) works with every S3-compatible store we may use.
    S3_FORCE_PATH_STYLE: z
      .enum(['0', '1'], { error: 'must be 0 or 1' })
      .default('1')
      .transform((value) => value === '1'),
  })
  .superRefine((value, ctx) => {
    if (value.APP_ENV === 'production' && value.DEMO_MODE) {
      ctx.addIssue({
        code: 'custom',
        path: ['DEMO_MODE'],
        message: 'DEMO_MODE=1 is not allowed when APP_ENV=production',
      })
    }
    if (value.APP_ENV === 'production' && value.SEED_ON_BOOT) {
      ctx.addIssue({
        code: 'custom',
        path: ['SEED_ON_BOOT'],
        message: 'SEED_ON_BOOT=1 is not allowed when APP_ENV=production',
      })
    }
    if (value.APP_ENV !== 'local' && !value.NEXT_PUBLIC_SITE_URL.startsWith('https://')) {
      ctx.addIssue({
        code: 'custom',
        path: ['NEXT_PUBLIC_SITE_URL'],
        message: `must use https when APP_ENV=${value.APP_ENV}`,
      })
    }
    if (value.APP_ENV !== 'local') {
      // No storage default is safe outside a developer machine: each stage sets its own.
      for (const name of remoteStorageNames) {
        if (!value[name]) {
          ctx.addIssue({
            code: 'custom',
            path: [name],
            message: `is required when APP_ENV=${value.APP_ENV}`,
          })
        }
      }
      // An http image on an https page is blocked as mixed content.
      if (value.S3_PUBLIC_URL && !value.S3_PUBLIC_URL.startsWith('https://')) {
        ctx.addIssue({
          code: 'custom',
          path: ['S3_PUBLIC_URL'],
          message: `must use https when APP_ENV=${value.APP_ENV}`,
        })
      }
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
  // Outside local every storage variable was checked above; in local the defaults fill gaps.
  const endpoint = value.S3_ENDPOINT ?? localStorageDefaults.S3_ENDPOINT
  const bucket = value.S3_BUCKET ?? localStorageDefaults.S3_BUCKET
  return {
    appEnv: value.APP_ENV,
    demoMode: value.DEMO_MODE,
    siteUrl: value.NEXT_PUBLIC_SITE_URL,
    databaseUrl: value.DATABASE_URL,
    runMigrationsOnBoot: value.RUN_MIGRATIONS_ON_BOOT,
    seedOnBoot: value.SEED_ON_BOOT,
    storage: {
      endpoint,
      region: value.S3_REGION,
      bucket,
      accessKeyId: value.S3_ACCESS_KEY_ID ?? localStorageDefaults.S3_ACCESS_KEY_ID,
      secretAccessKey: value.S3_SECRET_ACCESS_KEY ?? localStorageDefaults.S3_SECRET_ACCESS_KEY,
      publicUrl: value.S3_PUBLIC_URL ?? `${endpoint}/${bucket}`,
      forcePathStyle: value.S3_FORCE_PATH_STYLE,
    },
  }
}

/** The app's configuration, validated once when this module is first imported. */
export const env: Env = parseEnv(process.env)
