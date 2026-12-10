// `pnpm load:itodev`: the load test of itodev (plan task 6.3, load/itodev.k6.js), in k6 inside Docker.
//
// Needs, from outside (never written in the repo):
//   ITODEV_URL       the address of itodev (docs/ITODEV.md)
//   ITODEV_PASSWORD  its DEMO_PASSWORD (the one of .env.example)
// Optional:
//   PEAK             people at once at the top (500)
//   STEP             how long each step of the ramp holds (1m); 500 in steps of 50 is 13 steps
//   NEIGHBOURS       required: addresses of other projects on the same server, comma separated, each a light
//                    read (a health route or a home). The script measures each before the test, and the test stops
//                    by itself when one fails or takes twice as long. `none` only where nothing else runs.
//   STEP_SIZE        people added at each step (50)
//
// It logs the demo buyer in once (the site takes 20 password logins in 5 minutes, so the people of the test share
// that one login), finds an order of each kind, and hands them to k6. The summary goes to test-results/load/.
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from '@playwright/test'

const K6_IMAGE = 'grafana/k6:2.4.0'
const site = process.env.ITODEV_URL?.trim().replace(/\/+$/, '')
const password = process.env.ITODEV_PASSWORD

function fail(message) {
  console.error(`[load] ${message}`)
  process.exit(1)
}
if (!site) fail('Set ITODEV_URL (docs/ITODEV.md).')
if (!password) fail('Set ITODEV_PASSWORD (the DEMO_PASSWORD of .env.example).')
if (!process.env.NEIGHBOURS)
  fail('Set NEIGHBOURS: the server is shared (docs/ITODEV.md, "Load test").')
const neighbours = process.env.NEIGHBOURS === 'none' ? [] : process.env.NEIGHBOURS.split(',')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Each neighbour's usual time: the median of 10 reads, 2 s apart, before the test. */
async function baselines() {
  const times = []
  for (const address of neighbours) {
    const tries = []
    const ask = () => fetch(address, { redirect: 'manual', signal: AbortSignal.timeout(15_000) })
    for (let read = 0; read < 10; read += 1) {
      const started = performance.now()
      // One more try on a network error of this side (sslip.io's DNS fails now and then).
      const answer = await ask().catch(() => sleep(2_000).then(ask))
      await answer.arrayBuffer()
      if (answer.status !== 200)
        fail(`${address} answered ${answer.status} before the test: not starting.`)
      tries.push(performance.now() - started)
      await sleep(2_000)
    }
    const usual = Math.round(tries.sort((a, b) => a - b)[5])
    console.log(`[load] ${address}: ${usual} ms before the test`)
    times.push(usual)
  }
  return times
}

/** The buyer's cookies and the numbers of the orders the test reads. */
async function logIn() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ baseURL: site })
    await page.goto('/entrar')
    await page.getByLabel('E-mail').fill('comprador@lojinha.test')
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click()
    await page.waitForURL(`${site}/`)
    await page.goto('/minhas-compras')
    const links = await page
      .locator('a.mc-row')
      .evaluateAll((rows) => rows.map((row) => row.getAttribute('href')))
    const pix = links.find((href) => /^\/pedido\/\d+\/pix$/.test(href))
    const chat = links.find((href) => /^\/pedido\/\d+$/.test(href))
    if (!pix) fail('the buyer has no order with a Pix page: buy one on itodev first (any item).')
    if (!chat) fail('the buyer has no paid order with a chat: redeploy itodev to seed it again.')
    const cookies = await page.context().cookies()
    return {
      cookie: cookies.map(({ name, value }) => `${name}=${value}`).join('; '),
      pixOrder: pix.match(/\d+/)[0],
      chatOrder: chat.match(/\d+/)[0],
    }
  } finally {
    await browser.close()
  }
}

const { cookie, pixOrder, chatOrder } = await logIn()
const usual = await baselines()
const out = resolve('test-results/load')
mkdirSync(out, { recursive: true })
console.log(`[load] Pix page of order ${pixOrder}, chat of order ${chatOrder}; k6 ${K6_IMAGE}`)

const env = {
  SITE: site,
  BUYER_COOKIE: cookie,
  PIX_ORDER: pixOrder,
  CHAT_ORDER: chatOrder,
  PEAK: process.env.PEAK ?? '500',
  STEP: process.env.STEP ?? '1m',
  STEP_SIZE: process.env.STEP_SIZE ?? '50',
  NEIGHBOURS: neighbours.join(','),
  BASELINES: usual.join(','),
}
const run = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    // A name to stop it by from another terminal: `docker stop lojinha-load`.
    '--name',
    'lojinha-load',
    '-i',
    ...Object.keys(env).flatMap((name) => ['-e', name]),
    '-v',
    `${resolve('load')}:/load:ro`,
    '-v',
    `${out}:/out`,
    K6_IMAGE,
    'run',
    '--summary-export=/out/summary.json',
    '/load/itodev.k6.js',
  ],
  // The cookie goes to Docker by name, from this process's environment: never on a command line.
  { stdio: 'inherit', env: { ...process.env, ...env } },
)
process.exit(run.status ?? 1)
