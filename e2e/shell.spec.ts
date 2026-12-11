// The site header and the theme button (task 1.4), at a phone width (375 px) and a desktop width
// (1440 px): the nav is in the header on desktop and behind the three-line button on the phone, a
// section link scrolls every time (also with its address already in the bar), the theme button works
// with the keyboard, and the chosen theme survives a reload.
import { expect, test } from '@playwright/test'

const sections = ['Mais vendidos', 'Categorias', 'Como funciona']

test('the header shows the nav on desktop and in the menu on a phone', async ({ page }) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  await expect(header.getByRole('link', { name: 'Lojinha do Cafezin' })).toBeVisible()
  const menuButton = header.getByRole('button', { name: 'Abrir o menu' })
  const isPhone = (page.viewportSize()?.width ?? 0) < 1000

  if (!isPhone) {
    await expect(menuButton).toBeHidden()
    const nav = header.getByRole('navigation', { name: 'Menu principal' })
    for (const name of sections) await expect(nav.getByRole('link', { name })).toBeVisible()
    // The row of the header (the closed menu holds the same words, hidden).
    const row = header.locator('.it-hd-in')
    await expect(row.getByText('Minhas compras')).toBeVisible()
    await expect(row.getByText('Entrar com Discord')).toBeVisible()
    return
  }

  await expect(header.getByRole('navigation', { name: 'Menu principal' })).toBeHidden()
  await menuButton.click()
  const menu = header.getByRole('navigation', { name: 'Menu', exact: true })
  await expect(header.getByRole('button', { name: 'Fechar o menu' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
  for (const name of sections) await expect(menu.getByRole('link', { name })).toBeVisible()
  await expect(menu.getByText('Minhas compras')).toBeVisible()
  await expect(menu.getByText('Entrar com Discord')).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(header.getByRole('button', { name: 'Abrir o menu' })).toBeFocused()
})

test('a home section scrolls to it every time, even with its address already in the bar', async ({
  page,
}) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  const isPhone = (page.viewportSize()?.width ?? 0) < 1000
  const nav = isPhone
    ? header.getByRole('navigation', { name: 'Menu', exact: true })
    : header.getByRole('navigation', { name: 'Menu principal' })
  // How far the top of "Como funciona" is from where it lands (its scroll margin): under half a pixel when
  // it landed, and not the height of the phone's menu, which closes with the click (Safari has no scroll
  // anchoring).
  const offLanding = () =>
    page.evaluate(() => {
      const section = document.getElementById('como')!
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop)
      return section.getBoundingClientRect().top - margin
    })

  for (let click = 0; click < 2; click++) {
    await page.evaluate(() => window.scrollTo(0, 0))
    if (isPhone) await header.getByRole('button', { name: 'Abrir o menu' }).click()
    await nav.getByRole('link', { name: 'Como funciona' }).click()
    await expect(page).toHaveURL('/#como')
    await expect.poll(offLanding).toBeCloseTo(0, 0)
    if (isPhone) await expect(nav).toBeHidden()
  }

  // The footer's link, from the bottom of the page, with the same address.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.getByRole('contentinfo').getByRole('link', { name: 'Como funciona' }).click()
  await expect.poll(offLanding).toBeCloseTo(0, 0)

  // The brand with "/" already in the bar, the page a little scrolled, goes back to the top. (From "/#como"
  // it is a Next.js navigation, which leaves the page where it is while its content's top is on the screen.)
  const brand = header.getByRole('link', { name: 'Lojinha do Cafezin' })
  await brand.click()
  await expect(page).toHaveURL('/')
  await page.evaluate(() => window.scrollTo(0, 40))
  await brand.click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('the theme menu works with the keyboard and the choice survives a reload', async ({
  page,
}) => {
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')

  const button = page.getByRole('button', { name: 'Tema: Claro' })
  await button.focus()
  await page.keyboard.press('Enter')
  const menu = page.getByRole('menu', { name: 'Tema' })
  await expect(menu).toBeVisible()
  const row = (name: string) => menu.getByRole('menuitemradio', { name })
  await expect(row('Claro')).toBeFocused()
  await expect(row('Claro')).toHaveAttribute('aria-checked', 'true')

  // Esc closes and gives the focus back to the button.
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(button).toBeFocused()

  // The arrows move and wrap around; Enter chooses.
  await page.keyboard.press('ArrowDown')
  await expect(row('Claro')).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(row('OLED')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(row('Claro')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(row('Escuro')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(row('OLED')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(html).toHaveAttribute('data-tone', 'oled')
  const oled = page.getByRole('button', { name: 'Tema: OLED' })
  await expect(oled).toBeFocused()

  await page.reload()
  await expect(html).toHaveAttribute('data-tone', 'oled')
  const black = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(black).toBe('rgb(0, 0, 0)') // surface-page, OLED

  await oled.press('Space')
  await expect(row('OLED')).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(row('Escuro')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(html).not.toHaveAttribute('data-tone', 'oled')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Tema: Escuro' })).toBeVisible()
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(background).toBe('rgb(20, 14, 10)') // surface-page, dark café

  // With the mouse: a click opens, a click on a row chooses, a click outside closes.
  await page.getByRole('button', { name: 'Tema: Escuro' }).click()
  await row('Claro').click()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Tema: Claro' }).click()
  await expect(menu).toBeVisible()
  await page.mouse.click(5, 400)
  await expect(menu).toBeHidden()
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
})

test('header and footer fit the screen in the three themes', async ({ page }) => {
  for (const theme of ['light', 'dark', 'oled']) {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      theme === 'light' ? 'light' : 'dark',
    )
    await expect(page.getByRole('contentinfo')).toContainText('Quer vender seus itens aqui?')
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    expect(fits).toBe(true)
  }
})
