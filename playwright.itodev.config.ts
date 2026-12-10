// The end-to-end check of itodev (plan task 6.2): each role on the real demo site, on a desktop, an iPhone
// (WebKit) and an Android. It writes to a shared server, so it is not part of `pnpm e2e` nor of the CI: run it
// with `pnpm e2e:itodev` (scripts/e2e-itodev.mjs), which re-seeds itodev before each device. The address and
// the demo password come from outside (ITODEV_URL, ITODEV_PASSWORD); nothing of itodev is written here.
import { defineConfig, devices } from '@playwright/test'

const site = process.env.ITODEV_URL?.trim().replace(/\/+$/, '')
if (!site) throw new Error('Set ITODEV_URL to the address of itodev (docs/ITODEV.md).')

export default defineConfig({
  testDir: 'e2e-itodev',
  // One test at a time: the buyer, the seller and the owner share the demo orders of one seed.
  workers: 1,
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  // A real server across the internet; the buyer may also wait for the Pix of the run before to expire.
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: 'list',
  outputDir: 'test-results/itodev',
  use: { baseURL: site, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'iphone', use: devices['iPhone 14'] },
    { name: 'android', use: devices['Pixel 7'] },
  ],
})
