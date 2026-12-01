// Unit tests for parseEnv. They pass plain objects and never touch process.env.
import { describe, expect, it } from 'vitest'
import { parseEnv } from './env'

const ok = { DATABASE_URL: 'postgres://u:p@localhost:5435/lojinha' }

describe('parseEnv', () => {
  it('applies the local defaults', () => {
    expect(parseEnv(ok)).toEqual({
      appEnv: 'local',
      demoMode: false,
      siteUrl: 'http://localhost:3000',
      databaseUrl: ok.DATABASE_URL,
      runMigrationsOnBoot: false,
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

  it('rejects an unknown APP_ENV', () => {
    expect(() => parseEnv({ ...ok, APP_ENV: 'staging' })).toThrow(/APP_ENV/)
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
      APP_ENV: 'itodev',
      DEMO_MODE: '1',
      NEXT_PUBLIC_SITE_URL: 'https://x.com',
    })
    expect(env.demoMode).toBe(true)
  })

  it('requires an https site URL outside local', () => {
    expect(() => parseEnv({ ...ok, APP_ENV: 'itodev' })).toThrow(/NEXT_PUBLIC_SITE_URL.*https/)
  })

  it('trims values and drops the trailing slash of the site URL', () => {
    const env = parseEnv({ ...ok, NEXT_PUBLIC_SITE_URL: ' https://x.com/ ', APP_ENV: ' itodev ' })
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
})
