// `pnpm e2e:itodev [desktop] [iphone] [android]`: the end-to-end check of itodev (plan task 6.2,
// playwright.itodev.config.ts), one device after the other, each on a freshly seeded site.
//
// Needs, from outside (never written in the repo):
//   ITODEV_URL          the address of itodev (docs/ITODEV.md)
//   ITODEV_PASSWORD     its DEMO_PASSWORD (the one of .env.example)
//   ITODEV_DEPLOY_HOOK  the deploy hook of the Cubeship app `web` (a secret: whoever has it deploys the app).
//                       With it, the script redeploys itodev before each device (every boot writes the demo
//                       seed again) and once more at the end, so the site is left as the seed has it.
//                       Without it, only one device runs, on a site you have just redeployed yourself.
import { spawnSync } from 'node:child_process'

const ALL = ['desktop', 'iphone', 'android']
const devices = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ALL
const site = process.env.ITODEV_URL?.trim().replace(/\/+$/, '')
const hook = process.env.ITODEV_DEPLOY_HOOK?.trim()

function fail(message) {
  console.error(`[itodev] ${message}`)
  process.exit(1)
}

if (!site) fail('Set ITODEV_URL (docs/ITODEV.md).')
if (!process.env.ITODEV_PASSWORD) fail('Set ITODEV_PASSWORD (the DEMO_PASSWORD of .env.example).')
for (const device of devices) {
  if (!ALL.includes(device)) fail(`"${device}" is not a device: ${ALL.join(', ')}.`)
}
if (!hook && devices.length > 1) {
  fail(
    'Each device needs a fresh seed: set ITODEV_DEPLOY_HOOK, or redeploy by hand and name one device.',
  )
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Redeploys itodev, which writes the demo seed again when it boots, and waits until it answers. */
async function reseed() {
  const url = new URL(hook)
  url.searchParams.set('wait', 'true')
  console.log('[itodev] redeploying, to seed it again…')
  const started = Date.now()
  // A network that drops (a laptop waking up) gets two more tries; a deploy asked twice only seeds twice.
  let answer = null
  for (let tries = 1; !answer; tries += 1) {
    answer = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(15 * 60_000) }).catch(
      (error) => {
        if (tries === 3) fail(`the deploy hook did not answer: ${error.cause?.code ?? error.name}`)
        return null
      },
    )
    if (!answer) await sleep(10_000)
  }
  const body = await answer.text()
  // The hook's address holds its token: never print it.
  if (!answer.ok) fail(`the deploy hook answered ${answer.status}: ${body.slice(0, 300)}`)
  if (/"status"\s*:\s*"(failed|cancelled)"/.test(body))
    fail(`the deploy failed: ${body.slice(0, 300)}`)
  for (let tries = 0; tries < 60; tries += 1) {
    const health = await fetch(`${site}/api/health`).catch(() => null)
    if (health?.ok && (await health.json()).ok) {
      console.log(`[itodev] seeded again in ${Math.round((Date.now() - started) / 1000)} s`)
      return
    }
    await sleep(5_000)
  }
  fail('itodev did not answer /api/health with ok after the deploy.')
}

let failed = false
for (const device of devices) {
  if (hook) await reseed()
  console.log(`[itodev] ${device}`)
  // One string: `device` is one of ALL, and Windows needs the shell to find pnpm.
  const run = spawnSync(
    `pnpm exec playwright test -c playwright.itodev.config.ts --project=${device}`,
    { stdio: 'inherit', shell: true },
  )
  if (run.status !== 0) {
    failed = true
    console.error(`[itodev] ${device} failed: the report is in test-results/itodev`)
    break
  }
}
// Leaves the demo as the seed has it, without what the tests wrote (the city in the footer, the review).
if (hook) await reseed()
process.exit(failed ? 1 : 0)
