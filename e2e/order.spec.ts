// The order after the payment and "Minhas compras" (task 4.2): the buyer and the seller talk inside the
// order, each logged in with the demo account. These tests change the demo orders, so they run in projects
// of their own, one width after the other (playwright.config.ts), and each one starts with the orders as
// the seed leaves them. They use the second server, which has the demo login.
import { expect, test, type Browser, type Page } from '@playwright/test'
import pg from 'pg'
import { runOnE2eDatabase } from './seed-database'

const site = 'http://127.0.0.1:3101'
test.use({ baseURL: site })

const adminBase = (process.env.DATABASE_URL_ADMIN ?? 'postgres://lojinha:lojinha@127.0.0.1:5435')
  .trim()
  .replace(/\/+$/, '')
const db = new pg.Pool({ connectionString: `${adminBase}/lojinha_e2e`, max: 1 })

const BUYER = 'comprador@lojinha.test'
const SELLER = 'neru@lojinha.test'
const PEARL = 'Pérola de Dano nível 4'

/** The number of the demo order in this state; the demo has one shipped and one paid. */
const numberOf = async (status: 'shipped' | 'paid'): Promise<number> =>
  (await db.query('SELECT number FROM orders WHERE status = $1', [status])).rows[0].number

const setHours = (opens: number, closes: number) =>
  db.query('UPDATE settings SET opens_at_hour = $1, closes_at_hour = $2', [opens, closes])

test.beforeEach(async () => {
  await db.query('TRUNCATE orders, rate_limits CASCADE')
  runOnE2eDatabase('pnpm seed')
  // The store is open at any time the tests run.
  await setHours(0, 24)
})
test.afterAll(async () => {
  await setHours(9, 23)
  await db.end()
})

const header = (page: Page) => page.getByRole('banner')
const log = (page: Page) => page.getByRole('log')
const field = (page: Page) => page.getByLabel(/^Mensagem para o/)
const confirm = (page: Page) => page.getByRole('button', { name: 'Confirmar que recebi' })
const chip = (page: Page) => page.locator('.pd-head .pd-chip')

async function openPhoneMenu(page: Page) {
  const button = header(page).getByRole('button', { name: 'Abrir o menu' })
  if (await button.isVisible()) await button.click()
}

async function fillLogin(page: Page, email: string) {
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill('cafezin-e2e')
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click()
}

/** Logs in from the home and opens "Minhas compras" by the menu, as a person does. */
async function openPurchases(page: Page, email: string) {
  await page.goto('/')
  await openPhoneMenu(page)
  await header(page).getByRole('link', { name: 'Entrar com Discord' }).click()
  await fillLogin(page, email)
  await expect(page).toHaveURL('/')
  await openPhoneMenu(page)
  await header(page).getByRole('link', { name: 'Minhas compras' }).click()
  await expect(page).toHaveURL('/minhas-compras')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minhas compras')
}

/** The seller in a browser of their own. Until the panel (4.3) they open the order by its address. */
async function openAsSeller(browser: Browser, size: Page, path: string) {
  const context = await browser.newContext({ baseURL: site, viewport: size.viewportSize() })
  const page = await context.newPage()
  await page.goto(path)
  await fillLogin(page, SELLER)
  await expect(page).toHaveURL(path)
  return page
}

async function expectToFit(page: Page) {
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  expect(fits, page.url()).toBe(true)
}

test('the buyer writes, the seller answers, and the buyer confirms the delivery', async ({
  page,
  browser,
}) => {
  const path = `/pedido/${await numberOf('shipped')}`
  await openPurchases(page, BUYER)
  await expect(page.getByText('4 pedidos')).toBeAttached()
  await expectToFit(page)
  await page.getByRole('link', { name: PEARL }).click()
  await expect(page).toHaveURL(path)
  await expect(chip(page)).toHaveText('Enviado no correio do jogo')
  await expectToFit(page)

  // Text stays text: what looks like HTML is shown as typed.
  await field(page).fill('Chegou <b>certinho</b>?')
  await page.getByRole('button', { name: 'Enviar mensagem' }).click()
  await expect(log(page)).toContainText('Chegou <b>certinho</b>?')
  await expect(log(page)).toContainText(/Você · \d\d:\d\d/)
  await expect(field(page)).toHaveValue('')

  const seller = await openAsSeller(browser, page, path)
  await expect(log(seller)).toContainText('Chegou <b>certinho</b>?')
  await expect(log(seller)).toContainText(/Rafa_DD · \d\d:\d\d/)
  // The confirmation is the buyer's.
  await expect(confirm(seller)).toHaveCount(0)
  await field(seller).fill('Chegou sim, pode abrir o correio.')
  await field(seller).press('Enter')

  // Nobody reloads: each page asks for what is new.
  await expect(log(page)).toContainText('Chegou sim, pode abrir o correio.', { timeout: 10_000 })
  await expect(log(page).getByText('Chegou <b>certinho</b>?')).toHaveCount(1)

  await confirm(page).click()
  await expect(chip(page)).toHaveText('Entregue')
  await expect(confirm(page)).toHaveCount(0)
  await expect(page.getByText('Item entregue no correio')).toBeVisible()
  await expect(log(page).getByText('Entregue', { exact: true })).toHaveCount(1)
  await expect(chip(seller)).toHaveText('Entregue', { timeout: 10_000 })
  await expect(log(seller).getByText('Entregue', { exact: true })).toHaveCount(1)
  await seller.context().close()
})

/** Opens the demo order that was shipped, as its buyer. */
async function openOrder(page: Page): Promise<number> {
  await openPurchases(page, BUYER)
  await page.getByRole('link', { name: PEARL }).click()
  await expect(chip(page)).toHaveText('Enviado no correio do jogo')
  return numberOf('shipped')
}

async function write(page: Page, text: string) {
  await field(page).fill(text)
  await field(page).press('Enter')
}

const bubble = (page: Page, text: string) => log(page).getByText(text, { exact: true })
const problem = (page: Page) => log(page).getByRole('alert')
const retry = (page: Page) => log(page).getByRole('button', { name: 'Tentar de novo' })
const storedTexts = async (like: string): Promise<string[]> =>
  (await db.query('SELECT text FROM messages WHERE text LIKE $1 ORDER BY id', [like])).rows.map(
    (row) => row.text,
  )
/** The seller writes in the order's chat, as appendMessage does: one at a time. */
const writeAsSeller = (number: number, text: string) =>
  db.query(
    `INSERT INTO messages (order_id, author, author_id, text)
     SELECT orders.id, 'seller', sellers.user_id, $2
     FROM orders JOIN sellers ON sellers.id = orders.seller_id WHERE number = $1`,
    [number, text],
  )

test('a message that did not go stays on the screen until it goes or is given up', async ({
  page,
  context,
}) => {
  await openOrder(page)
  await context.setOffline(true)
  await write(page, 'Recebi, obrigado!')
  await expect(bubble(page, 'Recebi, obrigado!')).toBeVisible()
  await expect(problem(page)).toHaveText('Não deu para enviar. Confira a internet e tente de novo.')
  await expect(field(page)).toHaveValue('')
  await expectToFit(page)

  // Still without internet: it fails again and nothing is lost.
  await retry(page).click()
  await expect(problem(page)).toBeVisible()
  await context.setOffline(false)

  // Not even by reloading the page.
  await page.reload()
  await expect(problem(page)).toBeVisible()
  await retry(page).click()
  await expect(problem(page)).toHaveCount(0)
  await expect(log(page)).toContainText(/Você · \d\d:\d\d/)
  await expect(bubble(page, 'Recebi, obrigado!')).toHaveCount(1)
  expect(await storedTexts('Recebi%')).toHaveLength(1)

  await context.setOffline(true)
  await write(page, 'Deixa pra lá')
  await log(page).getByRole('button', { name: 'Descartar' }).click()
  await expect(bubble(page, 'Deixa pra lá')).toHaveCount(0)
  await context.setOffline(false)
  await page.reload()
  await expect(bubble(page, 'Recebi, obrigado!')).toHaveCount(1)
  await expect(bubble(page, 'Deixa pra lá')).toHaveCount(0)
})

test('the message arrived but its answer was lost: trying again does not repeat it', async ({
  page,
}) => {
  await openOrder(page)
  let lose = true
  await page.route('**/api/orders/*/messages*', async (route) => {
    if (!lose) return route.continue()
    if (route.request().method() === 'POST') await route.fetch()
    await route.abort()
  })
  await write(page, 'Chegou?')
  await expect(problem(page)).toBeVisible()
  expect(await storedTexts('Chegou?')).toHaveLength(1)
  lose = false
  await retry(page).click()
  await expect(problem(page)).toHaveCount(0)
  await expect(log(page)).toContainText(/Você · \d\d:\d\d/)
  await expect(bubble(page, 'Chegou?')).toHaveCount(1)
  expect(await storedTexts('Chegou?')).toHaveLength(1)
})

test('a poll that brings the message before its own answer does not show it twice', async ({
  page,
}) => {
  await openOrder(page)
  let answer = () => {}
  const held = new Promise<void>((resolve) => (answer = resolve))
  await page.route('**/api/orders/*/messages', async (route) => {
    const response = await route.fetch()
    await held
    await route.fulfill({ response })
  })
  await write(page, 'Vou ver agora')
  await expect(log(page)).toContainText('Você · Enviando…')
  // The poll has it: no longer on its way.
  await expect(log(page)).not.toContainText('Enviando…', { timeout: 10_000 })
  await expect(bubble(page, 'Vou ver agora')).toHaveCount(1)
  answer()
  await page.waitForTimeout(500)
  await expect(bubble(page, 'Vou ver agora')).toHaveCount(1)
})

test('messages written one after the other arrive in that order, even on a slow line', async ({
  page,
}) => {
  await openOrder(page)
  let first = true
  await page.route('**/api/orders/*/messages', async (route) => {
    if (first) {
      first = false
      await new Promise((resolve) => setTimeout(resolve, 1_000))
    }
    await route.continue()
  })
  for (const text of ['seq 1', 'seq 2', 'seq 3']) await write(page, text)
  await expect(log(page).locator('.pd-bub').filter({ hasText: 'seq' })).toHaveText([
    'seq 1',
    'seq 2',
    'seq 3',
  ])
  await expect.poll(() => storedTexts('seq %')).toEqual(['seq 1', 'seq 2', 'seq 3'])
})

test('a new message pulls down only who is at the end of the chat', async ({ page }) => {
  const number = await numberOf('shipped')
  for (let line = 1; line <= 20; line += 1) await writeAsSeller(number, `linha ${line}`)
  await openOrder(page)
  const distance = () =>
    log(page).evaluate((box) => box.scrollHeight - box.scrollTop - box.clientHeight)
  const top = () => log(page).evaluate((box) => box.scrollTop)
  expect(await distance()).toBeLessThan(2)

  await log(page).evaluate((box) => (box.scrollTop = 120))
  await writeAsSeller(number, 'chegou enquanto lia')
  await expect(bubble(page, 'chegou enquanto lia')).toBeAttached({ timeout: 10_000 })
  expect(await top()).toBe(120)

  await log(page).evaluate((box) => (box.scrollTop = box.scrollHeight))
  await writeAsSeller(number, 'chegou no fim')
  await expect(bubble(page, 'chegou no fim')).toBeAttached({ timeout: 10_000 })
  expect(await distance()).toBeLessThan(2)

  // Who writes goes to the end, wherever they were.
  await log(page).evaluate((box) => (box.scrollTop = 0))
  await write(page, 'minha')
  await expect(bubble(page, 'minha')).toBeVisible()
  expect(await distance()).toBeLessThan(2)
})

test('with the keyboard open, the field and the last message are above it', async ({ page }) => {
  await openOrder(page)
  const size = page.viewportSize()!
  // The worst place: the field at the bottom edge of the screen.
  await field(page).evaluate((input) => input.scrollIntoView({ block: 'end' }))
  await field(page).focus()
  // What the keyboard does to the part of the page one can see.
  await page.setViewportSize({ width: size.width, height: size.height - 340 })
  await expect(page.getByRole('button', { name: 'Enviar mensagem' })).toBeInViewport({ ratio: 1 })
  await expect(field(page)).toBeInViewport({ ratio: 1 })
  await expect(bubble(page, 'Pronto, já está no correio. Confere aí?')).toBeInViewport({ ratio: 1 })
})

test('the chat asks for news only while the page is visible', async ({ page }) => {
  await openPurchases(page, BUYER)
  await page.getByRole('link', { name: PEARL }).click()
  let questions = 0
  page.on('request', (request) => {
    if (request.method() === 'GET' && request.url().includes('/messages?after=')) questions += 1
  })
  await expect.poll(() => questions, { timeout: 10_000 }).toBeGreaterThan(0)

  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await setHidden(true)
  questions = 0
  await page.waitForTimeout(6_000)
  expect(questions).toBe(0)

  await setHidden(false)
  await expect.poll(() => questions, { timeout: 2_000 }).toBeGreaterThan(0)
})

test('outside the hours of the store, the chat says when the answer comes', async ({ page }) => {
  // One hour of the day that is not now.
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(),
  )
  if (hour < 12) await setHours(22, 23)
  else await setHours(0, 1)
  await openPurchases(page, BUYER)
  await page.getByRole('link', { name: PEARL }).click()
  await expect(page.getByText('Respondemos a partir das 9h')).toBeVisible()
  // The message goes anyway.
  await field(page).fill('Boa noite')
  await field(page).press('Enter')
  await expect(log(page)).toContainText('Boa noite')
})

test('who never bought sees the way to the items', async ({ page }) => {
  await openPurchases(page, SELLER)
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Você ainda não comprou nada.')
  await expectToFit(page)
  await page.getByRole('main').getByRole('link', { name: 'Ver itens à venda' }).click()
  await expect(page).toHaveURL('/itens')
})

test('an order is closed to who is not in it', async ({ page }) => {
  const number = await numberOf('paid')
  // A visitor goes to the login and comes back.
  await page.goto(`/pedido/${number}`)
  await expect(page).toHaveURL(`/entrar?voltar=%2Fpedido%2F${number}`)
  await page.goto('/minhas-compras')
  await expect(page).toHaveURL('/entrar?voltar=%2Fminhas-compras')

  await db.query(
    `UPDATE orders SET buyer_id = (SELECT id FROM users WHERE email = 'dona@lojinha.test')
     WHERE number = $1`,
    [number],
  )
  await fillLogin(page, BUYER)
  await expect(page).toHaveURL('/minhas-compras')
  await expect(page.getByText(`Pedido ${number}`)).toHaveCount(0)
  for (const path of [`/pedido/${number}`, '/pedido/999999', '/pedido/abc']) {
    expect((await page.goto(path))?.status(), path).toBe(404)
  }
  expect((await page.request.get(`/api/orders/${number}/messages`)).status()).toBe(403)
})
