// Playwright end-to-end tests (e2e/): builds the app, boots it like production against an
// empty database (it migrates itself), then writes the demo data (e2e/seed-database.ts) and
// checks it at a phone width (375 px) and a desktop width (1440 px).
import { defineConfig, devices } from '@playwright/test'

const port = 3100
const adminBase = (process.env.DATABASE_URL_ADMIN ?? 'postgres://lojinha:lojinha@127.0.0.1:5435')
  .trim()
  .replace(/\/+$/, '')

export default defineConfig({
  testDir: 'e2e',
  // Runs after the web server booted on the empty database: the demo data for the home tests.
  globalSetup: './e2e/seed-database.ts',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [
    {
      name: 'mobile',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    // Fresh empty database first (see e2e/reset-database.ts), then build and boot like production.
    command: 'tsx e2e/reset-database.ts && pnpm build && pnpm start',
    url: `http://127.0.0.1:${port}/api/health`,
    reuseExistingServer: false,
    timeout: 300_000,
    stdout: 'pipe',
    env: {
      PORT: String(port),
      HOSTNAME: '127.0.0.1',
      APP_ENV: 'local',
      DEMO_MODE: '0',
      NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${port}`,
      RUN_MIGRATIONS_ON_BOOT: '1',
      DATABASE_URL: `${adminBase}/lojinha_e2e`,
    },
  },
})
