// The panel of the seller and the owner (task 4.3), by the way a person takes: the login, where it lands, the
// menu, the order. On a computer and, by touch, on an iPhone (WebKit) and an Android phone. These tests change
// orders and stock, so their projects run last, one after the other (playwright.config.ts).
import { expect, test, type Browser, type Page } from '@playwright/test'
import pg from 'pg'
import { runOnE2eDatabase } from './seed-database'

test.use({ baseURL: 'http://127.0.0.1:3101' })

const adminBase = (process.env.DATABASE_URL_ADMIN ?? 'postgres://lojinha:lojinha@127.0.0.1:5435')
  .trim()
  .replace(/\/+$/, '')
const db = new pg.Pool({ connectionString: `${adminBase}/lojinha_e2e`, max: 1 })

const people = {
  buyer: { email: 'comprador@lojinha.test', name: 'Rafa_DD' },
  seller: { email: 'neru@lojinha.test', name: 'Neru' },
  owner: { email: 'dona@lojinha.test', name: 'Café' },
} as const

/** Back to the demo: one order to send (a stone, 10 units), one sent, two delivered and 355 reviewed ones. */
async function reset() {
  await db.query('TRUNCATE orders, last_nicks, rate_limits CASCADE')
  runOnE2eDatabase('pnpm seed')
}
test.beforeEach(reset)
test.afterAll(async () => {
  await reset()
  await db.end()
})

const numberOf = async (status: string): Promise<number> =>
  (await db.query('SELECT number FROM orders WHERE status = $1 ORDER BY number DESC', [status]))
    .rows[0].number

const stockOfStone = async (): Promise<number> =>
  (await db.query(`SELECT stock FROM items WHERE slug = 'pedra-de-fortalecimento-nivel-5'`)).rows[0]
    .stock

const header = (page: Page) => page.getByRole('banner')
const pile = (page: Page) => page.locator('.pn-pile')
const toast = (page: Page) => page.locator('.pn-toast.on')
const tabs = (page: Page) => page.getByRole('navigation', { name: 'Mostrar' })
const dialog = (page: Page) => page.getByRole('dialog')
const log = (page: Page) => page.getByRole('log')
/** The menu of this width: in the header, or the bar of the phone. */
const menu = (page: Page) =>
  page.getByRole('navigation', { name: 'Painel', exact: true }).filter({ visible: true })

async function openSiteMenu(page: Page) {
  const button = header(page).getByRole('button', { name: 'Abrir o menu' })
  if (await button.isVisible()) await button.click()
}

/** Logs in from the home, by the menu. */
async function logIn(page: Page, who: keyof typeof people) {
  await page.goto('/')
  await openSiteMenu(page)
  await header(page).getByRole('link', { name: 'Entrar com Discord' }).click()
  await page.getByLabel('E-mail').fill(people[who].email)
  await page.getByLabel('Senha').fill('cafezin-e2e')
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click()
  await expect(page).toHaveURL(who === 'buyer' ? '/' : '/painel')
}

/** Somebody else, in a browser of their own of the same kind. */
async function openAs(browser: Browser, who: keyof typeof people): Promise<Page> {
  const { viewport, userAgent, hasTouch, isMobile, deviceScaleFactor } = test.info().project.use
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:3101',
    viewport,
    userAgent,
    hasTouch,
    isMobile,
    deviceScaleFactor,
  })
  const page = await context.newPage()
  await logIn(page, who)
  return page
}

/** How far the words of the postmark are from its circle, in pixels of the page. */
const stampRoom = (page: Page) =>
  page
    .locator('.pn-stamp')
    .first()
    .evaluate((stamp) => {
      const { left, top, width } = stamp.getBoundingClientRect()
      const inside = (width * (60 - 3.5)) / 138
      const corners: number[] = []
      const texts = document.createTreeWalker(stamp.querySelector('p')!, NodeFilter.SHOW_TEXT)
      while (texts.nextNode()) {
        const range = document.createRange()
        range.selectNodeContents(texts.currentNode)
        for (const box of range.getClientRects()) {
          // Half of the line's height: letters don't fill it.
          const y = (box.top + box.bottom) / 2 - top - width / 2
          const high = Math.abs(y) + box.height / 4
          const x = Math.max(width / 2 - (box.left - left), box.right - left - width / 2)
          if (box.width > 1) corners.push(inside - Math.hypot(x, high))
        }
      }
      return Math.min(...corners)
    })

/**
 * At each size of the stamp: the small ones on the iPhone, the big one on the computer. Chromium on Linux rounds
 * each letter to a whole pixel, also when it plays an Android, and the words come out wider than on any phone.
 */
async function expectStampRoom(page: Page) {
  const size = page.viewportSize()!
  const isPhone = test.info().project.use.isMobile
  if (isPhone && page.context().browser()!.browserType().name() !== 'webkit') return
  const widths = isPhone ? [320, 390, 768, 899] : [1440]
  for (const width of widths) {
    await page.setViewportSize({ width, height: size.height })
    expect(await stampRoom(page), `${width} px`).toBeGreaterThanOrEqual(4)
  }
  await page.setViewportSize(size)
}

async function expectToFit(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(extra, `${page.url()} scrolls sideways`).toBeLessThanOrEqual(0)
}

test('the seller lands on the panel and sends an order, and the buyer sees it', async ({
  page,
  browser,
}) => {
  await logIn(page, 'seller')
  await expect(page).toHaveTitle('Pedidos | Painel da Lojinha')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pedidos')
  await expect(menu(page).getByRole('link', { name: /Pedidos/ })).toHaveText(/1 para enviar/)
  // Every entry leads somewhere, and there is none of a screen that does not exist yet.
  await expect(menu(page).getByRole('link')).toHaveCount(1)
  await expectToFit(page)

  const letter = pile(page).getByRole('article')
  await expect(letter).toContainText('Rafa_DD')
  await expect(letter).toContainText('(10 unidades)')
  await expect(letter.getByText(/^Enviar até/)).toBeVisible()

  // The question, whole on the screen, and not answered by the same click.
  const mark = letter.getByRole('button', { name: 'Marcar como enviado no correio do jogo' })
  await mark.click()
  const question = letter.getByText('Você já mandou 10 unidades para Rafa_DD?')
  await expect(question).toBeFocused()
  const no = letter.getByRole('button', { name: 'Ainda não' })
  for (const part of [question, letter.getByRole('button', { name: 'Sim, já mandei' }), no]) {
    await expect(part).toBeInViewport({ ratio: 1 })
    const covered = await part.evaluate((element) => {
      const box = element.getBoundingClientRect()
      return !element.contains(document.elementFromPoint(box.left + box.width / 2, box.bottom - 4))
    })
    expect(covered).toBe(false)
  }
  await no.click()
  await expect(mark).toBeFocused()

  await mark.click()
  await letter.getByRole('button', { name: 'Sim, já mandei' }).click()
  await expect(letter).toContainText('Enviado às')
  await expect(toast(page)).toHaveText(/Pedido \d+ enviado para Rafa_DD\./)
  await expect(pile(page)).toContainText('Nada para enviar agora.')
  await expect(menu(page).getByRole('link', { name: /Pedidos/ })).not.toContainText('para enviar')

  await tabs(page)
    .getByRole('link', { name: /Enviados/ })
    .click()
  await expect(page).toHaveURL('/painel?ver=enviados')
  await expect(page.getByText(/Depois de 3 dias o pedido vira entregue sozinho/)).toBeVisible()
  await expect(page.locator('.pn-list li')).toHaveCount(2)
  await page.getByRole('link', { name: /Pedra de fortalecimento/ }).click()
  await expect(page).toHaveURL(/\/painel\/pedido\/\d+$/)
  await expect(log(page)).toContainText('Enviado no correio do jogo')
  await expect(page.getByText('Só a dona vê')).toHaveCount(0)
  await expect(page.getByText(people.buyer.email)).toHaveCount(0)
  await expectToFit(page)
  const number = page.url().match(/\d+$/)![0]

  const buyer = await openAs(browser, 'buyer')
  await buyer.goto(`/pedido/${number}`)
  await expect(buyer.locator('.pd-head .pd-chip')).toHaveText('Enviado no correio do jogo')
  await expect(log(buyer)).toContainText('Enviado no correio do jogo')
})

test('the chat is the same one for both sides, and the list says there is a new message', async ({
  page,
  browser,
}) => {
  const number = await numberOf('paid')
  const buyer = await openAs(browser, 'buyer')
  await buyer.goto(`/pedido/${number}`)
  await buyer.getByLabel('Mensagem para o vendedor').fill('Já posso abrir o correio?')
  await buyer.getByRole('button', { name: 'Enviar mensagem' }).click()
  await expect(log(buyer)).toContainText(/Você · \d\d:\d\d/)

  await logIn(page, 'seller')
  await expect(pile(page)).toContainText('Rafa_DD escreveu: Já posso abrir o correio?')
  const all = tabs(page).getByRole('link', { name: 'Todos' })
  await all.click()
  const row = page.locator(`.pn-list a[href='/painel/pedido/${number}']`)
  await expect(row).toContainText('Mensagem nova')
  await row.click()
  await page.getByLabel('Mensagem para o comprador').fill('Vou mandar agora.')
  await page.getByRole('button', { name: 'Enviar mensagem' }).click()
  await expect(log(buyer)).toContainText('Vou mandar agora.')

  // Read: the way back shows it, without a reload.
  await page.getByRole('link', { name: 'Pedidos', exact: true }).first().click()
  await all.click()
  await expect(row).toBeVisible()
  await expect(page.getByText('Mensagem nova')).toHaveCount(0)

  // For the owner, what the seller wrote is on the side of the store, with the seller's name.
  const owner = await openAs(browser, 'owner')
  await owner.goto(`/painel/pedido/${number}`)
  await expect(log(owner).locator('.is-me').last()).toContainText(
    /Vou mandar agora\..*Neru · \d\d:\d\d/,
  )
  await expect(log(owner).locator('.is-them').last()).toContainText('Já posso abrir o correio?')
})

test('the owner corrects a nick, confirms a delivery and gives a Pix back', async ({ page }) => {
  await logIn(page, 'owner')
  const paid = await numberOf('paid')
  const before = await stockOfStone()
  await page.goto(`/painel/pedido/${paid}`)
  const own = page.getByRole('region', { name: 'Só a dona vê' })
  await expect(own).toContainText(people.buyer.email)
  await expect(own).toContainText('R$ 25,00')

  await own.getByRole('button', { name: 'Corrigir o nick' }).click()
  const [nick, again] = [
    dialog(page).getByLabel('Nick no DDTank'),
    dialog(page).getByLabel('Digite o nick de novo'),
  ]
  await expect(nick).toBeFocused()
  await nick.fill('Rafa_D2')
  await dialog(page).getByRole('button', { name: 'Salvar o nick' }).click()
  await expect(again).toBeFocused()
  await expect(dialog(page).getByRole('alert')).toHaveText(
    'Digite o nick de novo, igual ao de cima.',
  )
  await again.fill('Rafa_D2')
  await expect(dialog(page)).toContainText('Os dois nicks estão iguais.')
  await again.press('Enter')
  await expect(toast(page)).toHaveText(`Nick do pedido ${paid} salvo.`)
  await expect(page.getByRole('article').locator('.pn-nick')).toContainText('Rafa_D2')
  await expect(log(page)).toContainText('Nick corrigido de Rafa_DD para Rafa_D2')

  // Cancelled only after she says the Pix went back; the 10 units return to the stock.
  const cancel = own.getByRole('button', { name: 'Cancelar e devolver o Pix' })
  // By the keyboard: Safari gives no focus to a button that was touched, so there is none to give back.
  await cancel.press('Enter')
  const yes = dialog(page).getByRole('button', { name: 'Cancelar o pedido' })
  await expect(yes).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
  await expect(cancel).toBeFocused()
  await cancel.click()
  await dialog(page).getByText('Já devolvi R$ 25,00 pelo Mercado Pago').click()
  await yes.click()
  await expect(toast(page)).toHaveText(`Pedido ${paid} cancelado.`)
  await expect(page.getByRole('article')).toContainText('cancelado')
  await expect(cancel).toHaveCount(0)
  expect(await stockOfStone()).toBe(before + 10)

  const shipped = await numberOf('shipped')
  await page.goto(`/painel/pedido/${shipped}`)
  await own.getByRole('button', { name: 'Marcar como entregue' }).click()
  await expect(dialog(page).getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await dialog(page).getByRole('button', { name: 'Marcar como entregue' }).click()
  await expect(toast(page)).toHaveText(`Pedido ${shipped} entregue.`)
  await expect(log(page)).toContainText('Entregue')
})

test('a Pix of an item that was gone is on top of the list of the owner, and only there', async ({
  page,
  browser,
}) => {
  const number = await numberOf('paid')
  await db.query(`UPDATE orders SET status = 'paid_out_of_stock' WHERE number = $1`, [number])
  await logIn(page, 'owner')
  const card = page.getByRole('region', { name: 'Pix para devolver' })
  await expect(card).toContainText('Devolva R$ 25,00 para Rafa_DD')
  await expect(pile(page)).toContainText('Nada para enviar agora.')

  const seller = await openAs(browser, 'seller')
  await expect(pile(seller)).toContainText('Nada para enviar agora.')
  await expect(seller.getByRole('region', { name: 'Pix para devolver' })).toHaveCount(0)
  expect((await seller.goto(`/painel/pedido/${number}`))!.status()).toBe(404)

  await card.getByRole('link', { name: `Ver o pedido ${number}` }).click()
  await expect(page.getByRole('article')).toContainText('Não enviar. Comprado por')
  await expectStampRoom(page)
  await page.getByRole('article').getByRole('button', { name: 'Cancelar e devolver o Pix' }).click()
  await dialog(page)
    .getByText(/Já devolvi/)
    .click()
  await dialog(page).getByRole('button', { name: 'Cancelar o pedido' }).click()
  await expect(toast(page)).toHaveText(`Pedido ${number} cancelado.`)
  await page.goto('/painel')
  await expect(card).toHaveCount(0)
})

test('the owner hides a review from the store and shows it again', async ({ page }) => {
  const { rows } = await db.query(
    `SELECT o.number, i.slug, r.comment FROM reviews r
     JOIN orders o ON o.id = r.order_id JOIN items i ON i.id = r.item_id
     WHERE r.comment IS NOT NULL ORDER BY r.created_at DESC LIMIT 1`,
  )
  const { number, slug, comment } = rows[0]
  await logIn(page, 'owner')
  await page.goto(`/painel/pedido/${number}`)
  const own = page.getByRole('region', { name: 'Só a dona vê' })
  await expect(own).toContainText(comment)
  await expectStampRoom(page) // the date of a sent order
  await expect(own).toContainText('Aparece na página do item.')
  await own.getByRole('button', { name: 'Esconder da loja' }).click()
  await expect(own).toContainText('Escondida. Só o comprador vê.')
  await page.goto(`/item/${slug}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByText(comment)).toHaveCount(0)
  await page.goto(`/painel/pedido/${number}`)
  await own.getByRole('button', { name: 'Mostrar na loja' }).click()
  await expect(own).toContainText('Aparece na página do item.')
})

test('every order is found by the nick or the number, and the list grows in place', async ({
  page,
}) => {
  await logIn(page, 'seller')
  await tabs(page).getByRole('link', { name: 'Todos' }).click()
  const rows = page.locator('.pn-list a')
  await expect(rows).toHaveCount(50)
  await page.getByRole('link', { name: 'Mostrar mais pedidos' }).click()
  await expect(rows).toHaveCount(100)
  await expect(rows.nth(50)).toBeFocused()

  const search = page.getByRole('searchbox', { name: 'Buscar pedido' })
  const number = await numberOf('paid')
  await search.fill(String(number))
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('Rafa_DD')
  await expect(page).toHaveURL(`/painel?ver=todos&busca=${number}`)
  await search.fill('nick que nao existe')
  await expect(page.getByText('Nenhum pedido com esse nick ou número.')).toBeVisible()
  await search.fill('')
  await expect(rows).toHaveCount(50)
})

test('the way between the store and the panel, for each one', async ({ page, browser }) => {
  // A visitor logs in and comes back to the address they asked for.
  await page.goto('/painel?ver=enviados')
  await expect(page).toHaveURL(/\/entrar\?/)
  await page.getByLabel('E-mail').fill(people.seller.email)
  await page.getByLabel('Senha').fill('cafezin-e2e')
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click()
  await expect(page).toHaveURL('/painel?ver=enviados')

  await page.goto('/')
  await openSiteMenu(page)
  await expect(header(page).getByRole('link', { name: 'Minhas compras' })).toHaveCount(0)
  await header(page)
    .getByRole('link', { name: /^Painel/ })
    .filter({ visible: true })
    .click()
  await expect(page).toHaveURL('/painel')
  await header(page)
    .getByRole('button', { name: /^Neru ?, sua conta$/ })
    .click()
  const toStore = header(page).getByRole('link', { name: 'Ver a loja' }).filter({ visible: true })
  await toStore.first().click()
  await expect(page).toHaveURL('/')

  // The owner also buys, so she has both.
  const owner = await openAs(browser, 'owner')
  await owner.goto('/')
  await openSiteMenu(owner)
  await expect(
    header(owner).getByRole('link', { name: 'Minhas compras' }).filter({ visible: true }),
  ).toBeVisible()
  const account = header(owner).getByRole('button', { name: /^Café ?, sua conta$/ })
  if (await account.isVisible()) await account.click()
  await header(owner)
    .getByRole('link', { name: /^Painel/ })
    .filter({ visible: true })
    .click()
  await expect(owner).toHaveURL('/painel')

  // For a buyer it does not exist.
  const buyer = await openAs(browser, 'buyer')
  await openSiteMenu(buyer)
  await expect(header(buyer).getByRole('link', { name: /^Painel/ })).toHaveCount(0)
  for (const path of ['/painel', `/painel/pedido/${await numberOf('paid')}`]) {
    expect((await buyer.goto(path))!.status(), path).toBe(404)
    await expect(buyer.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada')
  }
})

test('with the keyboard of the phone open, the bar is gone and the field is in sight', async ({
  page,
}) => {
  test.skip(!test.info().project.use.isMobile, 'only a phone has one')
  // No engine opens a real one: the part of the screen that is left says it is open.
  await page.addInitScript(() => {
    const screen = window.visualViewport!
    const own = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'height')!
    let keyboard = 0
    Object.defineProperty(screen, 'height', {
      get: () => (own.get!.call(screen) as number) - keyboard,
    })
    Object.assign(window, {
      openKeyboard: (height: number) => {
        keyboard = height
        screen.dispatchEvent(new Event('resize'))
      },
    })
  })
  const KEYBOARD = 300
  const keyboard = (height: number) =>
    page.evaluate(
      (tall) => (window as unknown as { openKeyboard: (tall: number) => void }).openKeyboard(tall),
      height,
    )
  await logIn(page, 'owner')
  await page.goto(`/painel/pedido/${await numberOf('paid')}`)
  const bar = page.locator('.pn-bar')
  await expect(bar).toBeVisible()
  await page.getByRole('button', { name: 'Corrigir o nick' }).tap()
  await keyboard(KEYBOARD)
  await expect(bar).toBeHidden()
  const left = await page.evaluate(() => innerHeight)
  for (const label of ['Nick no DDTank', 'Digite o nick de novo']) {
    const field = dialog(page).getByLabel(label)
    await field.tap()
    const box = (await field.boundingBox())!
    expect(box.y, label).toBeGreaterThan(0)
    expect(box.y + box.height, label).toBeLessThanOrEqual(left - KEYBOARD)
  }
  // The buttons are reached by scrolling inside the question.
  const save = dialog(page).getByRole('button', { name: 'Salvar o nick' })
  await save.scrollIntoViewIfNeeded()
  const box = (await save.boundingBox())!
  expect(box.y + box.height).toBeLessThanOrEqual(left - KEYBOARD)
  await keyboard(0)
  await page.keyboard.press('Escape')
  await expect(bar).toBeVisible()

  const small = await page
    .locator('input:visible')
    .evaluateAll((fields) =>
      fields
        .filter((field) => parseFloat(getComputedStyle(field).fontSize) < 16)
        .map((field) => field.outerHTML),
    )
  expect(small, 'the iPhone zooms into a field with smaller text').toEqual([])
})
