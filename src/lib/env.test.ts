// Unit tests for parseEnv. They pass plain objects and never touch process.env.
import { describe, expect, it } from 'vitest'
import { parseEnv } from './env'

const ok = { DATABASE_URL: 'postgres://u:p@localhost:5435/lojinha', APP_ENV: 'local' }

/** Storage variables that itodev and production must set (local has defaults). */
const storage = {
  S3_ENDPOINT: 'https://s3.example.test',
  S3_BUCKET: 'images',
  S3_ACCESS_KEY_ID: 'key',
  S3_SECRET_ACCESS_KEY: 'secret',
}

describe('parseEnv', () => {
  it('applies the local defaults', () => {
    expect(parseEnv(ok)).toEqual({
      appEnv: 'local',
      demoMode: false,
      siteUrl: 'http://localhost:3000',
      databaseUrl: ok.DATABASE_URL,
      runMigrationsOnBoot: false,
      seedOnBoot: false,
      storage: {
        endpoint: 'http://127.0.0.1:9435',
        region: 'us-east-1',
        bucket: 'lojinha-images',
        accessKeyId: 'lojinha',
        secretAccessKey: 'lojinha-secret',
        publicUrl: 'http://127.0.0.1:9435/lojinha-images',
        forcePathStyle: true,
      },
    })
  })

  it('requires DATABASE_URL', () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/)
  })

  it('accepts only Postgres URLs', () => {
    expect(() => parseEnv({ ...ok, DATABASE_URL: 'mysql://x' })).toThrow(/DATABASE_URL/)
    expect(parseEnv({ ...ok, DATABASE_URL: 'postgresql://u:p@h/db' }).databaseUrl).toBe(
      'postgresql://u:p@h/db',
    )
  })

  it('requires APP_ENV: a deploy that forgets it must not boot with the local rules', () => {
    expect(() => parseEnv({ DATABASE_URL: ok.DATABASE_URL })).toThrow(
      '- APP_ENV: is required (local, itodev or production)',
    )
    expect(() => parseEnv({ ...ok, APP_ENV: ' ' })).toThrow(/APP_ENV: is required/)
  })

  it('rejects an unknown APP_ENV', () => {
    expect(() => parseEnv({ ...ok, APP_ENV: 'staging' })).toThrow(
      '- APP_ENV: must be local, itodev or production',
    )
  })

  it('refuses DEMO_MODE=1 in production', () => {
    expect(() =>
      parseEnv({
        ...ok,
        APP_ENV: 'production',
        DEMO_MODE: '1',
        NEXT_PUBLIC_SITE_URL: 'https://x.com',
      }),
    ).toThrow('DEMO_MODE=1 is not allowed when APP_ENV=production')
  })

  it('allows DEMO_MODE=1 on itodev', () => {
    const env = parseEnv({
      ...ok,
      ...storage,
      APP_ENV: 'itodev',
      DEMO_MODE: '1',
      NEXT_PUBLIC_SITE_URL: 'https://x.com',
    })
    expect(env.demoMode).toBe(true)
  })

  it('turns SEED_ON_BOOT on outside production', () => {
    expect(parseEnv({ ...ok, SEED_ON_BOOT: '1' }).seedOnBoot).toBe(true)
    const itodev = { ...ok, ...storage, APP_ENV: 'itodev', NEXT_PUBLIC_SITE_URL: 'https://x.com' }
    expect(parseEnv({ ...itodev, SEED_ON_BOOT: '1' }).seedOnBoot).toBe(true)
    expect(() => parseEnv({ ...ok, SEED_ON_BOOT: 'yes' })).toThrow(/SEED_ON_BOOT/)
  })

  it('refuses SEED_ON_BOOT=1 in production: demo data never reaches real customers', () => {
    expect(() =>
      parseEnv({
        ...ok,
        ...storage,
        APP_ENV: 'production',
        SEED_ON_BOOT: '1',
        NEXT_PUBLIC_SITE_URL: 'https://x.com',
      }),
    ).toThrow('SEED_ON_BOOT=1 is not allowed when APP_ENV=production')
  })

  it('requires an https site URL outside local', () => {
    expect(() => parseEnv({ ...ok, APP_ENV: 'itodev' })).toThrow(/NEXT_PUBLIC_SITE_URL.*https/)
  })

  it('trims values and drops the trailing slash of the site URL', () => {
    const env = parseEnv({
      ...ok,
      ...storage,
      NEXT_PUBLIC_SITE_URL: ' https://x.com/ ',
      APP_ENV: ' itodev ',
    })
    expect(env.siteUrl).toBe('https://x.com')
    expect(env.appEnv).toBe('itodev')
  })

  it('treats an empty flag as unset and rejects anything but 0 or 1', () => {
    expect(parseEnv({ ...ok, DEMO_MODE: '' }).demoMode).toBe(false)
    expect(() => parseEnv({ ...ok, DEMO_MODE: 'yes' })).toThrow(/DEMO_MODE/)
  })

  it('reports every problem in one error', () => {
    let message = ''
    try {
      parseEnv({ APP_ENV: 'staging' })
    } catch (error) {
      message = (error as Error).message
    }
    expect(message).toMatch(/^Invalid environment:/)
    expect(message).toContain('DATABASE_URL')
    expect(message).toContain('APP_ENV')
  })

  it('derives the local public image URL from the endpoint and bucket', () => {
    const env = parseEnv({ ...ok, S3_ENDPOINT: 'http://localhost:9999/', S3_BUCKET: 'bkt' })
    expect(env.storage.endpoint).toBe('http://localhost:9999')
    expect(env.storage.publicUrl).toBe('http://localhost:9999/bkt')
  })

  it('requires every storage variable outside local', () => {
    let message = ''
    try {
      parseEnv({ ...ok, APP_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://x.com' })
    } catch (error) {
      message = (error as Error).message
    }
    for (const name of Object.keys(storage)) {
      expect(message).toContain(`${name}: is required when APP_ENV=production`)
    }
  })

  it('does not require S3_PUBLIC_URL outside local: pages load images from this site', () => {
    const env = parseEnv({
      ...ok,
      ...storage,
      APP_ENV: 'itodev',
      NEXT_PUBLIC_SITE_URL: 'https://x.com',
    })
    expect(env.storage.publicUrl).toBe('https://s3.example.test/images')
  })

  it('accepts the storage of a remote stage and drops trailing slashes', () => {
    const env = parseEnv({
      ...ok,
      ...storage,
      S3_PUBLIC_URL: 'https://images.example.test/',
      S3_REGION: 'sa-east-1',
      S3_FORCE_PATH_STYLE: '0',
      APP_ENV: 'production',
      NEXT_PUBLIC_SITE_URL: 'https://x.com',
    })
    expect(env.storage).toEqual({
      endpoint: 'https://s3.example.test',
      region: 'sa-east-1',
      bucket: 'images',
      accessKeyId: 'key',
      secretAccessKey: 'secret',
      publicUrl: 'https://images.example.test',
      forcePathStyle: false,
    })
  })

  it('requires an https public image URL outside local', () => {
    expect(() =>
      parseEnv({
        ...ok,
        ...storage,
        S3_PUBLIC_URL: 'http://images.example.test',
        APP_ENV: 'itodev',
        NEXT_PUBLIC_SITE_URL: 'https://x.com',
      }),
    ).toThrow(/S3_PUBLIC_URL: must use https/)
  })

  it('rejects a bucket name S3 would refuse', () => {
    expect(() => parseEnv({ ...ok, S3_BUCKET: 'Bad_Bucket' })).toThrow(/S3_BUCKET/)
  })
})
