// Smoke test of the built app booted against an empty database (task 1.1's test): migrations
// apply on boot, the health check answers, and the placeholder page is served safely.
import { expect, test } from '@playwright/test'

test('GET /api/health answers ok with the database up', async ({ request }) => {
  const response = await request.get('/api/health')
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ ok: true, db: true })
  expect(response.headers()['cache-control']).toContain('no-store')
})

test('an unknown page answers 404', async ({ request }) => {
  const response = await request.get('/nao-existe')
  expect(response.status()).toBe(404)
})

test('the home page is served with security headers and fits the screen', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  const headers = response?.headers() ?? {}
  expect(headers['content-security-policy']).toBeTruthy()
  expect(headers['x-powered-by']).toBeUndefined()
  await expect(page.getByRole('heading', { name: 'Lojinha do Cafezin' })).toBeVisible()
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  expect(fits).toBe(true)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
})
