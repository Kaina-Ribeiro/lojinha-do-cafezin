// Each role on itodev, as a person does it (plan task 6.2), on a freshly seeded site: the buyer buys up to the
// Pix, then talks in the demo order that was shipped, confirms it and reviews it; the seller sends the demo
// order that was paid; the owner changes the store's city and sees it in the footer. Paying the Pix waits for
// task 3.4. The seed has one paid order for the seller, so each device needs a seed of its own:
// scripts/e2e-itodev.mjs redeploys itodev before each one.
import { expect, test, type Browser, type Page } from '@playwright/test'

const password = process.env.ITODEV_PASSWORD
if (!password) throw new Error('Set ITODEV_PASSWORD to the DEMO_PASSWORD of itodev (.env.example).')

const people = {
  buyer: 'comprador@lojinha.test',
  seller: 'neru@lojinha.test',
  owner: 'dona@lojinha.test',
} as const
type Role = keyof typeof people

const PEARL = { slug: 'perola-de-dano-nivel-4', name: 'Pérola de Dano nível 4' }
/** What the owner writes in the city: also how a run knows the site was not seeded again after the last one. */
const CITY_MARK = 'teste e2e'

const footerParts = (page: Page) => page.locator('footer .it-ft-parts')
const chip = (page: Page) => page.locator('.pd-head .pd-chip')
const log = (page: Page) => page.getByRole('log')
const toast = (page: Page) => page.locator('.pn-toast.on')
/** The panel's menu of this width: in the header, or the bar of the phone. */
const panelMenu = (page: Page) =>
  page.getByRole('navigation', { name: 'Painel', exact: true }).filter({ visible: true })

/** A word of this run, so what one device writes is not taken for another's. */
const stamp = () => `${test.info().project.name} ${new Date().toISOString().slice(11, 19)}`

async function logIn(page: Page, role: Role) {
  await page.goto('/entrar')
  await page.getByLabel('E-mail').fill(people[role])
  await page.getByLabel('Senha').fill(password!)
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click()
  await expect(page).toHaveURL(role === 'buyer' ? '/' : '/painel')
}

/** Someone else, in a browser of their own of the same device. */
async function openAs(browser: Browser, role: Role): Promise<Page> {
  const { viewport, userAgent, hasTouch, isMobile, deviceScaleFactor, baseURL } =
    test.info().project.use
  const context = await browser.newContext({
    baseURL,
    viewport,
    userAgent,
    hasTouch,
    isMobile,
    deviceScaleFactor,
  })
  const page = await context.newPage()
  await logIn(page, role)
  return page
}

async function expectToFit(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(extra, `${page.url()} scrolls sideways`).toBeLessThanOrEqual(0)
}

/** The units the item page says are left. */
async function unitsLeft(page: Page, slug: string): Promise<number> {
  await page.goto(`/item/${slug}`)
  // The number and the word are two elements of one box: "3" and "disponíveis".
  const said = await page
    .locator('main')
    .getByRole('listitem')
    .filter({ hasText: /^\s*\d+\s*disponíve(l|is)\s*$/ })
    .first()
    .textContent()
  return Number(said!.match(/\d+/)![0])
}

/**
 * One order waiting for the Pix per account, and the seed does not take back the order of the run before:
 * wait until its time is over (at most the 15 minutes of a Pix).
 */
async function waitForOpenPix(page: Page) {
  await page.goto('/minhas-compras')
  const waiting = page.locator('.mc-row').filter({ hasText: 'Aguardando pagamento' })
  if ((await waiting.count()) === 0) return
  await waiting.first().click()
  await expect(page).toHaveURL(/\/pedido\/\d+\/pix$/)
  const [, minutes, seconds] = (await page.locator('.px-time').textContent())!
    .match(/^(\d+):(\d+)$/)!
    .map(Number)
  const ms = (minutes! * 60 + seconds! + 5) * 1000
  console.log(`[itodev] the Pix of the run before is still open: waiting ${Math.ceil(ms / 1000)} s`)
  test.setTimeout(test.info().timeout + ms)
  await page.waitForTimeout(ms)
}

test.beforeAll(async ({ request }) => {
  const health = await request.get('/api/health')
  expect(health.status(), '/api/health').toBe(200)
  expect(await health.json(), '/api/health').toMatchObject({ ok: true })
  const home = await request.get('/')
  expect(
    await home.text(),
    'itodev was not seeded again since the last run: redeploy it first (docs/ITODEV.md)',
  ).not.toContain(CITY_MARK)
})

test('the buyer buys up to the Pix, talks in the shipped order, confirms it and reviews it', async ({
  page,
}) => {
  const words = `Chegou? (${stamp()})`

  await test.step('signs in and lands on the home', async () => {
    await logIn(page, 'buyer')
  })

  await test.step('buys a pearl up to the Pix page, and the stock is held', async () => {
    await waitForOpenPix(page)
    const before = await unitsLeft(page, PEARL.slug)
    await page.locator('main').getByRole('link', { name: 'Comprar agora' }).click()
    await expect(page).toHaveURL(new RegExp(`/comprar/${PEARL.slug}(\\?|$)`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Finalizar compra')
    await page.getByLabel('Nick no DDTank').fill('Rafa_DD')
    await page.getByLabel('Digite o nick de novo').fill('Rafa_DD')
    await page.getByRole('checkbox', { name: /LV 20/ }).check()
    await page.getByRole('checkbox', { name: /Li e aceito/ }).check()
    await expectToFit(page)
    await page.getByRole('button', { name: 'Pagar com Pix' }).click()
    await expect(page).toHaveURL(/\/pedido\/\d+\/pix$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pague com Pix')
    await expect(page.getByRole('status')).toHaveText('Aguardando pagamento')
    await expect(page.locator('.px-time')).toHaveText(/^1[45]:\d{2}$/)
    await expect(page.getByRole('complementary')).toContainText('Rafa_DD')
    await expectToFit(page)
    expect(await unitsLeft(page, PEARL.slug)).toBe(before - 1)
  })

  await test.step('writes in the shipped demo order and confirms it arrived', async () => {
    await page.goto('/minhas-compras')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minhas compras')
    const shipped = page
      .locator('.mc-row')
      .filter({ hasText: PEARL.name })
      .filter({ hasText: 'Enviado no correio do jogo' })
    await expect(shipped, 'the shipped demo order of a fresh seed').toHaveCount(1)
    await expectToFit(page)
    await shipped.click()
    await expect(page).toHaveURL(/\/pedido\/\d+$/)
    await expect(chip(page)).toHaveText('Enviado no correio do jogo')

    await page.getByLabel(/^Mensagem para o/).fill(words)
    await page.getByRole('button', { name: 'Enviar mensagem' }).click()
    await expect(log(page)).toContainText(words)
    await expect(log(page)).toContainText(/Você · \d\d:\d\d/)
    await expectToFit(page)

    await page.getByRole('button', { name: 'Confirmar que recebi' }).click()
    await expect(chip(page)).toHaveText('Entregue')
    await expect(page.getByRole('button', { name: 'Confirmar que recebi' })).toHaveCount(0)
  })

  await test.step('reviews it and sees the review on the item page', async () => {
    const comment = `Chegou certinho (${stamp()})`
    await page.getByRole('button', { name: 'Avaliar o item' }).click()
    const form = page.getByRole('form', { name: /^Avaliar o item/ })
    await expect(form).toContainText(PEARL.name)
    await form.getByText('★').nth(4).click()
    await expect(page.getByRole('radio', { name: '5 estrelas de 5' })).toBeChecked()
    await page.getByLabel('Comentário').fill(comment)
    await expectToFit(page)
    await page.getByRole('button', { name: 'Enviar avaliação' }).click()
    await expect(page.getByText('Obrigado pela avaliação!')).toBeVisible()

    await page.getByRole('link', { name: 'Avaliações' }).click()
    const newest = page.getByRole('region', { name: 'Avaliações' }).getByRole('listitem').first()
    await expect(newest).toContainText('Rafa_DD')
    await expect(newest).toContainText(comment)
    await expect(newest.getByRole('img', { name: '5 de 5 estrelas' })).toBeVisible()
    await expect(page.locator('body')).not.toContainText('@lojinha.test')
    await expectToFit(page)
  })
})

test('the seller sends the paid demo order, and the buyer sees it shipped', async ({
  page,
  browser,
}) => {
  await logIn(page, 'seller')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pedidos')
  await expect(panelMenu(page).getByRole('link', { name: /Pedidos/ })).toHaveText(/1 para enviar/)
  await expectToFit(page)

  const letter = page.locator('.pn-pile').getByRole('article')
  await expect(letter).toContainText('Rafa_DD')
  await expect(letter).toContainText('(10 unidades)')
  await letter.getByRole('button', { name: 'Marcar como enviado no correio do jogo' }).click()
  await expect(letter.getByText('Você já mandou 10 unidades para Rafa_DD?')).toBeVisible()
  await letter.getByRole('button', { name: 'Sim, já mandei' }).click()
  await expect(letter).toContainText('Enviado às')
  await expect(toast(page)).toHaveText(/Pedido \d+ enviado para Rafa_DD\./)
  const number = (await toast(page).textContent())!.match(/Pedido (\d+)/)![1]
  await expect(page.locator('.pn-pile')).toContainText('Nada para enviar agora.')

  const buyer = await openAs(browser, 'buyer')
  await buyer.goto(`/pedido/${number}`)
  await expect(chip(buyer)).toHaveText('Enviado no correio do jogo')
  await expect(log(buyer)).toContainText('Enviado no correio do jogo')
  await buyer.context().close()
})

test('the owner changes the city of the store in "Loja", and the footer shows it', async ({
  page,
}) => {
  const city = `Niterói (${CITY_MARK} ${stamp()})`
  await logIn(page, 'owner')
  await panelMenu(page).getByRole('link', { name: 'Loja', exact: true }).click()
  await expect(page).toHaveURL('/painel/loja')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dados da loja')
  const field = page.getByLabel('Cidade', { exact: true })
  await expect(field).not.toHaveValue(city)
  await field.fill(city)
  await page.getByRole('button', { name: 'Salvar dados da loja' }).click()
  await expect(toast(page)).toHaveText('Dados da loja salvos.')
  await expectToFit(page)

  await page.goto('/')
  await expect(footerParts(page)).toContainText(city)
  await page.goto('/termos')
  await expect(footerParts(page)).toContainText(city)
})
