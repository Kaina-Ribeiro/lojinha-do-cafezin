// The site header and the theme button (task 1.4), at a phone width (375 px) and a desktop width
// (1440 px): the nav is in the header on desktop and behind the three-line button on the phone,
// the theme button works with the keyboard, and the chosen theme survives a reload.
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

test('the theme button switches with the keyboard and the choice survives a reload', async ({
  page,
}) => {
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')

  const toDark = page.getByRole('button', { name: 'Mudar para o modo escuro' })
  await toDark.focus()
  await page.keyboard.press('Enter')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  const toLight = page.getByRole('button', { name: 'Mudar para o modo claro' })
  await expect(toLight).toBeFocused()

  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Mudar para o modo claro' })).toBeVisible()
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(background).toBe('rgb(14, 15, 44)') // surface-page, dark

  await page.getByRole('button', { name: 'Mudar para o modo claro' }).press('Space')
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
})

test('header and footer fit the screen in both themes', async ({ page }) => {
  for (const theme of ['light', 'dark']) {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    await expect(page.getByRole('contentinfo')).toContainText('Quer vender seus itens aqui?')
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    expect(fits).toBe(true)
  }
})
