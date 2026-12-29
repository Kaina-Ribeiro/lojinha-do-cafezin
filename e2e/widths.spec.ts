// The widths between the phone and the desktop, where a page can break with nobody looking: a narrow
// phone, the tablets and a small laptop. The site cuts what goes past its side (`overflow: clip`), so
// "no sideways scroll" does not see it: here the boxes themselves are measured.
import { expect, test, type Page } from '@playwright/test'
import { openPanel } from './open-panel'

const WIDTHS = [320, 390, 431, 600, 700, 768, 820, 900, 1000, 1024, 1100, 1199, 1280, 1920]

// The demo mode fills the cards (rating, sales), their widest state.
test.use({ baseURL: 'http://127.0.0.1:3101', contextOptions: { reducedMotion: 'reduce' } })
test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'it sets its own widths: once is enough')

async function atEachWidth(page: Page, path: string, check: (width: number) => Promise<void>) {
  await page.goto(path)
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 })
    await check(width)
  }
}

for (const path of ['/', '/itens'])
  test(`the header of ${path} fits every width`, async ({ page }) => {
    await atEachWidth(page, path, async (width) => {
      const cut = await page
        .locator('header')
        .first()
        .locator('a:visible, button:visible')
        .evaluateAll((controls) =>
          controls
            .map((control) => ({ text: control.textContent, box: control.getBoundingClientRect() }))
            .filter(({ box }) => box.left < 0 || box.right > innerWidth)
            .map(({ text }) => text),
        )
      expect(cut, `${width} px`).toEqual([])
    })
  })

for (const path of ['/', '/itens'])
  test(`the theme menu of ${path} opens inside the screen at every width`, async ({ page }) => {
    await atEachWidth(page, path, async (width) => {
      await page.getByRole('button', { name: /^Tema:/ }).click()
      const menu = page.getByRole('menu', { name: 'Tema' })
      await expect(menu).toBeVisible()
      const out = await menu.evaluate((box) => {
        const side = box.getBoundingClientRect()
        const rows = [...box.querySelectorAll('[role=menuitemradio]')].map((row) =>
          row.getBoundingClientRect(),
        )
        return (
          side.left < 0 ||
          side.right > innerWidth ||
          rows.some((row) => row.height < 44 || row.left < side.left || row.right > side.right)
        )
      })
      expect(out, `${width} px`).toBe(false)
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
    })
  })

for (const [path, grid] of [
  ['/', '#vitrine .vgrid'],
  ['/itens', '.ct-grid'],
  // its row keeps a card 214 px wide on every phone: "Excelente" beside "Por unidade" left only "Por" on 10/12/2026
  ['/item/cupons-pacote-com-1000', '.it-more'],
] as const)
  test(`what a card of ${path} says stays inside it, and its badges meet neither each other nor the picture`, async ({
    page,
  }) => {
    await atEachWidth(page, path, async (width) => {
      const broken = await page.locator(`${grid} .vr:visible`).evaluateAll((cards) =>
        cards.flatMap((card) => {
          const side = card.getBoundingClientRect()
          const out = [...card.querySelectorAll('.vr-body *')]
            .map((part) => part.getBoundingClientRect())
            .some((box) => box.width > 0 && (box.left < side.left || box.right > side.right))
          const [quality, tag, picture] = ['.vr-q', '.vr-tag', '.vr-tile .islot'].map((part) =>
            card.querySelector(part)?.getBoundingClientRect(),
          )
          const met =
            quality &&
            tag &&
            quality.right > tag.left &&
            quality.bottom > tag.top &&
            tag.bottom > quality.top
          // The picture sits between the badges: on 10/12/2026 it slid under the tag and cut "×1.000" to ".000".
          const covered =
            picture &&
            [quality, tag].some(
              (badge) =>
                badge &&
                badge.left < picture.right &&
                picture.left < badge.right &&
                badge.top < picture.bottom &&
                picture.top < badge.bottom,
            )
          // A tag keeps one line and ends in "…" when its words do not fit: none of the shop's may.
          const cut = [...card.querySelectorAll('.vr-tag')].some(
            (badge) =>
              badge.scrollHeight > badge.clientHeight || badge.scrollWidth > badge.clientWidth,
          )
          return out || met || covered || cut ? [card.textContent.slice(0, 40)] : []
        }),
      )
      expect(broken, `${width} px`).toEqual([])
    })
  })

test('what the panel says stays inside its box at every width', async ({ page }) => {
  await openPanel(page)
  const order = await page.getByRole('link', { name: 'Abrir o chat' }).getAttribute('href')
  const items = ['/painel/itens', '/painel/itens/novo-kit']
  const store = ['', '/textos', '/mais-vendidos', '/pessoas'].map((path) => `/painel/loja${path}`)
  const orders = ['/painel', '/painel?ver=enviados', '/painel?ver=todos', order!]
  for (const path of [...orders, ...items, ...store])
    await atEachWidth(page, path, async (width) => {
      const out = await page
        .locator(
          `.pn-letter, .pn-next, .pn-own, .pn-tabs, .pn-hd .it-hd-in, .pn-stamp, .pn-save,
           .pn-btabs, .pn-sheet, .pn-piece, .pn-deal, .pn-photo,
           .pn-side, .pn-hd .pn-sub, .pn-promise, .pn-rules, .pn-firm, .pn-write, .pn-rank li, .pn-team li, .pn-ppl li`,
        )
        .filter({ visible: true })
        .evaluateAll((boxes) =>
          boxes.flatMap((box) => {
            const side = box.getBoundingClientRect()
            // On a phone the bar that saves is no box: its parts belong to the page.
            if (side.width === 0) return []
            // The tabs of "Loja" are a row that scrolls on a phone; the open one is in sight (next test).
            if (box.matches('.pn-side') && getComputedStyle(box).overflowX === 'auto') return []
            return [...box.querySelectorAll('p, strong, b, span, a, button, dd')]
              .filter((part) => !part.closest('.sr-only, .pn-hd .fl-acc-n, .pn-copy span'))
              .filter((part) => {
                const { width, left, right } = part.getBoundingClientRect()
                return width > 1 && (left < side.left - 1 || right > side.right + 1)
              })
              .map((part) => `${box.className}: ${part.textContent.slice(0, 40)}`)
          }),
        )
      expect(out, `${path} at ${width} px`).toEqual([])
    })
})

test('the menu of the panel is beside the page from 1024 px on, with the pages of "Loja" in it', async ({
  page,
}) => {
  await openPanel(page)
  await atEachWidth(page, '/painel/loja/textos', async (width) => {
    const beside = width >= 1024
    // One of the two at a time: in the menu, or the tabs on top of the page.
    await expect(page.locator('.pn-hd .pn-sub')).toBeVisible({ visible: beside })
    await expect(page.locator('.pn-side')).toBeVisible({ visible: !beside })
    const pages = page.getByRole('navigation', { name: 'Loja', exact: true })
    await expect(pages.getByRole('link')).toHaveCount(4)
    const open = pages.getByRole('link', { name: 'Textos' })
    await expect(open).toHaveAttribute('aria-current', 'page')
    await expect(open).toBeInViewport({ ratio: 1 })
    const [menu, main] = await Promise.all(
      ['.pn-hd', '.pn-main'].map((part) => page.locator(part).boundingBox()),
    )
    if (beside) expect(main!.x, `${width} px`).toBeGreaterThanOrEqual(menu!.x + menu!.width)
    else expect(menu!.width, `${width} px`).toBe(width)
  })
})

// Beside the menu the page is in the middle of what is left of the window (28/12/2026: it was against the menu,
// with 48 px on its left and 80 on its right at 1440 px, and 560 on a wide monitor).
test('beside the menu, the page of the panel has the same room on its two sides', async ({
  page,
}) => {
  await openPanel(page)
  for (const path of ['/painel', '/painel/itens', '/painel/loja'])
    await atEachWidth(page, path, async (width) => {
      if (width < 1024) return
      const sides = await page.locator('.pn-main').evaluate((main) => {
        const box = main.getBoundingClientRect()
        const style = getComputedStyle(main)
        const menu = document.querySelector('.pn-hd')!.getBoundingClientRect()
        return {
          left: Math.round(box.left + parseFloat(style.paddingLeft) - menu.right),
          right: Math.round(innerWidth - (box.right - parseFloat(style.paddingRight))),
        }
      })
      expect(Math.abs(sides.left - sides.right), `${path} at ${width} px`).toBeLessThanOrEqual(1)
      expect(sides.left, `${path} at ${width} px`).toBeGreaterThanOrEqual(32)
    })
})

// The row of "Loja" scrolls on a phone. What is still to come fades on the right; what went by fades on the left
// (28/12/2026: with "Pessoas" open the first tab was cut flat by the screen, "a loja").
test('a tab of "Loja" that went past the left side of a phone fades there', async ({ page }) => {
  await openPanel(page)
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 900 })
    for (const [path, past] of [
      ['/painel/loja/pessoas', true],
      ['/painel/loja', false],
    ] as const) {
      await page.goto(path)
      const tabs = page.locator('.pn-side')
      await expect(tabs.locator('[aria-current]')).toBeInViewport({ ratio: 1 })
      await expect
        .poll(
          () =>
            tabs.evaluate((row) => {
              const first = row.querySelector('a')!.getBoundingClientRect()
              const fade = getComputedStyle(row).maskImage.replace(/\s/g, '')
              return {
                cut: first.left < 0,
                fades: /^linear-gradient\(90deg,(transparent|rgba\(0,0,0,0\))/.test(fade),
              }
            }),
          { message: `${path} at ${width} px` },
        )
        .toEqual({ cut: past, fades: past })
    }
  }
})

// A name in the bag has four lines, enough for the longest of the shop (28/12/2026: with three, "Pedra de
// Composição Dragão Verde nível 5" was "Pedra de Com… nível 5", the same as the Suzaku one). One that still does not
// fit loses the end of its start, with the three dots whole, and keeps its own end on the last line.
test('a name in the bag of the panel is whole in four lines, and a longer one is cut in its start', async ({
  page,
}) => {
  await openPanel(page)
  await page.goto('/painel/itens')
  await page.evaluate(() => document.fonts.ready)
  const named = (name: string) => page.locator('.pn-cell-n').filter({ hasText: name })
  const whole = named('Pedra de Composição Dragão Verde nível 5')
  // The page answers its clicks, so nothing of it is drawn again over what follows.
  for (const name of [/^Estoque baixo/, /^Todos/]) {
    const tab = page.locator('.pn-btabs button').filter({ hasText: name })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-pressed', 'true')
  }
  // On the page only: the start of another name grows until the whole has 79 letters.
  await named('Pedra de Composição Suzaku nível 5').evaluate((name) => {
    name.setAttribute('data-long', '')
    name.querySelector('span')!.textContent =
      'Pedra de Composição Grande Dragão Verde Ancestral das Montanhas Geladas'
  })
  const long = page.locator('.pn-cell-n[data-long]')
  const seen = () =>
    long.evaluate((name) => {
      const [start, end] = [name.querySelector('span')!, name.querySelector<HTMLElement>('.e')!]
      const cut = name.classList.contains('is-cut')
      return {
        cut,
        rows: Math.round(
          name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).lineHeight),
        ),
        // Whole or cut in its start: never with its end out of sight.
        endGone:
          (!cut && name.scrollHeight > name.clientHeight + 2) ||
          end.scrollWidth > end.clientWidth + 1,
        // Chrome hangs the "…" of a centred line past the words' own room: no further than the room kept for it.
        dotsOut:
          start.scrollWidth - start.clientWidth > parseFloat(getComputedStyle(start).paddingRight),
      }
    })
  const cutAt: number[] = []
  for (const width of WIDTHS) {
    // The names are measured again when the window changes.
    await page.setViewportSize({ width, height: 900 })
    await expect
      .poll(seen, { message: `${width} px` })
      .toMatchObject({ endGone: false, dotsOut: false })
    const { cut, rows } = await seen()
    expect(rows, `${width} px`).toBeLessThanOrEqual(4)
    if (cut) cutAt.push(width)
    expect(
      await whole.evaluate(
        (name) => name.classList.contains('is-cut') || name.scrollHeight > name.clientHeight + 2,
      ),
      `${width} px`,
    ).toBe(false)
  }
  // In two columns of a wide phone the 79 letters fit; in the five of a desktop they never do.
  expect(cutAt).toEqual(expect.arrayContaining([320, 768, 1920]))
})

// "Sair" opens between the theme and the account (28/12/2026: it lay over the lower third of the theme's button).
test('beside the page, "Sair" covers neither the theme nor the account', async ({ page }) => {
  await openPanel(page)
  await page.goto('/painel/loja')
  for (const [width, height] of [
    [1024, 900],
    [1440, 900],
    [1440, 560],
  ] as const) {
    await page.setViewportSize({ width, height })
    const account = page.locator('.pn-hd .fl-acc')
    await account.click()
    const out = page.getByRole('button', { name: 'Sair' })
    await expect(out).toBeVisible()
    const [menu, theme, chip] = await Promise.all(
      [
        page.locator('.pn-hd .fl-acc-drop'),
        page.getByRole('button', { name: /^Tema:/ }),
        account,
      ].map((part) => part.boundingBox()),
    )
    const size = `${width} x ${height} px`
    expect(menu!.y, size).toBeGreaterThanOrEqual(theme!.y + theme!.height + 4)
    expect(menu!.y + menu!.height, size).toBeLessThanOrEqual(chip!.y - 4)
    expect((await out.boundingBox())!.height, size).toBeGreaterThanOrEqual(44)
    await page.keyboard.press('Escape')
  }
})

for (const height of [900, 560])
  test(`the theme and the account open inside the screen of the panel, ${height} px high`, async ({
    page,
  }) => {
    await openPanel(page)
    await page.goto('/painel/loja')
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height })
      for (const [button, entry] of [
        [page.getByRole('button', { name: /^Tema:/ }), page.getByRole('menuitemradio')],
        [page.locator('.pn-hd .fl-acc'), page.getByRole('button', { name: 'Sair' })],
      ] as const) {
        await button.click()
        for (const each of await entry.all()) {
          await expect(each, `${width} px`).toBeInViewport({ ratio: 1 })
          // Nothing over it: a click that only tries.
          await each.click({ trial: true })
        }
        await page.keyboard.press('Escape')
      }
    }
  })

for (const path of [
  '/',
  '/itens',
  '/kit/kit-bakufu-feminino-completo',
  '/painel',
  '/painel?ver=todos',
  '/painel/pedido',
  '/painel/itens',
  '/painel/itens/novo-kit',
  '/painel/loja',
  '/painel/loja/textos',
  '/painel/loja/mais-vendidos',
  '/painel/loja/pessoas',
])
  test(`nothing lies over a link or a button of ${path}`, async ({ page }) => {
    if (path.startsWith('/painel')) await openPanel(page)
    if (path === '/painel/pedido') {
      await page.getByRole('link', { name: 'Abrir o chat' }).click()
      await expect(page).toHaveURL(/\/painel\/pedido\/\d+$/)
    }
    await atEachWidth(page, path === '/painel/pedido' ? page.url() : path, async (width) => {
      expect(await coveredControls(page), `${width} px`).toEqual([])
    })
  })

/** The links and buttons of the page that something else lies over, by their words. */
function coveredControls(page: Page) {
  return page.locator('main :is(a, button):visible').evaluateAll((controls) =>
    controls
      .filter((control) => {
        // The buying bar of a phone is fixed over the page on purpose.
        if (control.closest('.it-bar')) return false
        control.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
        const box = control.getClientRects()[0]!
        const at = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
        return !control.contains(at)
      })
      .map((control) => control.textContent),
  )
}

/**
 * The words of the page that go past the box they are drawn in: the nearest one with a fill, a border or a
 * shadow, or the screen. A word cut by its box is past it too. Text that ends in "…" on purpose is left out.
 */
function wordsOutOfTheirBox(page: Page) {
  return page.locator('main').evaluate((main) => {
    const drawn = (element: Element) => {
      const style = getComputedStyle(element)
      return (
        style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
        style.backgroundImage !== 'none' ||
        parseFloat(style.borderLeftWidth) > 0 ||
        parseFloat(style.borderRightWidth) > 0 ||
        style.boxShadow !== 'none'
      )
    }
    const out: string[] = []
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!
      const text = node.textContent!.trim()
      if (
        !text ||
        parent.closest('.sr-only') ||
        getComputedStyle(parent).textOverflow === 'ellipsis'
      )
        continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const words = [...range.getClientRects()].filter((word) => word.width > 1)
      if (words.length === 0) continue
      let box: Element = parent
      while (box !== main && !drawn(box)) box = box.parentElement!
      const side = box.getBoundingClientRect()
      const left = Math.min(...words.map((word) => word.left))
      const right = Math.max(...words.map((word) => word.right))
      if (left < Math.max(side.left, 0) - 1 || right > Math.min(side.right, innerWidth) + 1)
        out.push(`${box.className || box.tagName}: ${text.slice(0, 40)}`)
    }
    return out
  })
}

// The buyer's pages change their layout on a desktop (the chat beside the summary, the checkout in two
// columns); the flows themselves run at 375 px only (order.spec.ts, checkout.spec.ts).
test("the buyer's pages keep their words in their boxes and nothing over a button, at every width", async ({
  page,
}) => {
  await page.goto('/entrar')
  await page.getByLabel('E-mail').fill('comprador@lojinha.test')
  await page.getByLabel('Senha').fill('cafezin-e2e')
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/minhas-compras')
  const order = await page
    .getByRole('link', { name: /Enviado no correio do jogo/ })
    .getAttribute('href')
  for (const path of ['/comprar/perola-de-dano-nivel-4', '/minhas-compras', order!])
    await atEachWidth(page, path, async (width) => {
      await page.evaluate(() => document.fonts.ready)
      expect(await wordsOutOfTheirBox(page), `${path} at ${width} px`).toEqual([])
      expect(await coveredControls(page), `${path} at ${width} px`).toEqual([])
    })
})

// "As letras encostam nas bordas" (Gabriel, 10/12/2026). From 375 px on, words keep the minimums of
// that day (tokens `pad-chip`, `pad-tile`, `pad-card`) from the edge one sees: the chosen tab's own pill,
// the bar or bag around the tabs, a fact tile, a badge, a card. At 320 px, 8 px. Only text counts, not an
// icon beside it.
for (const [path, boxes, own, around, least] of [
  ['/termos', '.lg-tabs a', "[aria-current='page']", '.lg-tabs', 12],
  ['/', '.hm-facts > span', '*', '', 12],
  ['/', '.vr .vr-q, .vr .vr-tag', '*', '', 12],
  ['/', '.vgrid .vr .vr-body', ':not(*)', '.vr', 16],
  ['/itens', '.vr .vr-q, .vr .vr-tag', '*', '', 12],
  ['/itens', '.ct-grid .vr .vr-body', ':not(*)', '.vr', 16],
  ['/painel/itens', '.pn-btabs button', "[aria-pressed='true']", '.pn-bag', 12],
] as const)
  test(`the words of ${boxes} on ${path} keep away from the edges one sees`, async ({ page }) => {
    if (path.startsWith('/painel')) await openPanel(page)
    await atEachWidth(page, path, async (width) => {
      await page.evaluate(() => document.fonts.ready)
      const tight = await page.locator(`${boxes}:visible`).evaluateAll(
        (all, [own, around, least]) =>
          all.flatMap((box) => {
            const words: DOMRect[] = []
            const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              const range = document.createRange()
              range.selectNodeContents(node)
              words.push(...[...range.getClientRects()].filter((word) => word.width > 1))
            }
            const left = Math.min(...words.map((word) => word.left))
            const right = Math.max(...words.map((word) => word.right))
            const edges = [
              box.matches(own) ? box : null,
              around ? box.closest(around) : null,
            ].flatMap((edge) => (edge ? [edge.getBoundingClientRect()] : []))
            const gap = Math.min(
              ...edges.map((edge) => Math.min(left - edge.left, edge.right - right)),
            )
            return gap < least ? [`${box.textContent}: ${Math.round(gap)} px`] : []
          }),
        [own, around, width < 375 ? 8 : least] as const,
      )
      expect(tight, `${width} px`).toEqual([])
    })
  })

// On the phone the panel's cards keep 16 px from the screen (token `gutter-phone`), like its text.
test('the boxes of the panel keep 16 px from the sides of a phone', async ({ page }) => {
  await openPanel(page)
  await atEachWidth(page, '/painel/itens', async (width) => {
    if (width >= 700) return
    const bag = await page.locator('.pn-bag').evaluate((box) => {
      const side = box.getBoundingClientRect()
      return Math.round(Math.min(side.left, innerWidth - side.right))
    })
    expect(bag, `${width} px`).toBeGreaterThanOrEqual(16)
  })
})

test('the whole chip under the home search answers the click', async ({ page }) => {
  await atEachWidth(page, '/', async (width) => {
    const covered = await page.locator('.hm-chips .chip').evaluateAll((chips) =>
      chips
        .filter((chip) => {
          const box = chip.getBoundingClientRect()
          const at = document.elementFromPoint(box.left + box.width / 2, box.bottom - 3)
          return !chip.contains(at)
        })
        .map((chip) => chip.textContent),
    )
    expect(covered, `${width} px`).toEqual([])
  })
})

// From 431 px on "Mais buscados" is one row of chips: where the label and the four do not fit side by side, the
// label goes above them (28/12/2026: at 768 px "Pets" and "Kit Bakufu" fell alone to a second row). The phone keeps
// the two rows of its artboard.
test('the chips under the home search keep one row from 431 px on', async ({ page }) => {
  await atEachWidth(page, '/', async (width) => {
    if (width < 431) return
    await page.evaluate(() => document.fonts.ready)
    const rows = await page
      .locator('.hm-chips .chip')
      .evaluateAll(
        (chips) => new Set(chips.map((chip) => Math.round(chip.getBoundingClientRect().top))).size,
      )
    expect(rows, `${width} px`).toBe(1)
  })
})

// The trust strip under the hero: a title is one line, the titles of a row start at the same height and the words
// keep 12 px from the side of their item (28/12/2026: at 1024 px "Nunca pedimos senha" took two lines and its item
// four, with the other titles at three different heights). Up to 430 px it is the phone's, as drawn.
test('the titles of the home trust strip keep one line, level with each other', async ({
  page,
}) => {
  await atEachWidth(page, '/', async (width) => {
    if (width < 431) return
    await page.evaluate(() => document.fonts.ready)
    const items = await page.locator('.hm-trust-i').evaluateAll((all) =>
      all.map((item) => {
        const side = item.getBoundingClientRect()
        const title = item.querySelector('strong')!
        const lines = (part: Element) => {
          const range = document.createRange()
          range.selectNodeContents(part)
          return [...range.getClientRects()].filter((line) => line.width > 1)
        }
        const words = lines(item.querySelector('.hm-trust-t')!)
        return {
          text: title.textContent,
          lines: new Set(lines(title).map((line) => Math.round(line.top))).size,
          row: Math.round(side.top),
          top: Math.round(title.getBoundingClientRect().top),
          room: Math.round(side.right - Math.max(...words.map((word) => word.right))),
        }
      }),
    )
    const broken = items.filter(
      (item) =>
        item.lines > 1 ||
        item.room < 12 ||
        items.some((other) => other.row === item.row && other.top !== item.top),
    )
    expect(broken, `${width} px`).toEqual([])
  })
})

// "Lojinha do Cafezin" beside its mark, in the footer: one line (28/12/2026: on the home at 768 px it broke after
// "do", its column being 201 px wide).
for (const path of ['/', '/itens'])
  test(`the store's name in the footer of ${path} keeps one line`, async ({ page }) => {
    await atEachWidth(page, path, async (width) => {
      await page.evaluate(() => document.fonts.ready)
      const name = await page.locator('.it-ft-brand strong').evaluate((strong) => {
        const range = document.createRange()
        range.selectNodeContents(strong)
        const lines = [...range.getClientRects()].filter((line) => line.width > 1)
        const column = strong.closest('.it-ft-brand')!.getBoundingClientRect()
        return {
          lines: new Set(lines.map((line) => Math.round(line.top))).size,
          out: Math.max(...lines.map((line) => line.right)) > column.right + 1,
        }
      })
      expect(name, `${width} px`).toEqual({ lines: 1, out: false })
    })
  })

// "Como funciona": side by side, the texts of the steps of a row start at the same height, and from 768 px a
// title has two lines at most (28/12/2026: at 768 px the four titles had 3, 2, 1 and 2 lines, so the four texts
// started at four heights; at 1024 px the first one started lower than the other three).
test('the steps of "Como funciona" are level with each other', async ({ page }) => {
  await atEachWidth(page, '/', async (width) => {
    if (width < 431) return
    await page.evaluate(() => document.fonts.ready)
    const steps = await page.locator('.hm-step').evaluateAll((all) =>
      all.map((step) => {
        const title = step.querySelector('strong')!
        const range = document.createRange()
        range.selectNodeContents(title)
        const lines = [...range.getClientRects()].filter((line) => line.width > 1)
        return {
          title: title.textContent,
          lines: new Set(lines.map((line) => Math.round(line.top))).size,
          row: Math.round(step.getBoundingClientRect().top),
          text: Math.round(
            step.querySelector(':scope > span:last-child')!.getBoundingClientRect().top,
          ),
        }
      }),
    )
    expect(steps.length, `${width} px`).toBe(4)
    const uneven = steps.filter(
      (step) =>
        (width >= 768 && step.lines > 2) ||
        steps.some((other) => other.row === step.row && other.text !== step.text),
    )
    expect(uneven, `${width} px`).toEqual([])
  })
})

// The home's footer from 768 px on: a link has two lines at most and the store's sentence three (28/12/2026: at
// 768 px, in four columns, the sentence took four lines and "Nunca chamamos você no privado primeiro" three).
test('the footer of the home keeps its sentence and its links in few lines', async ({ page }) => {
  await atEachWidth(page, '/', async (width) => {
    if (width < 768) return
    await page.evaluate(() => document.fonts.ready)
    const long = await page
      .locator('.it-ft-b')
      .locator('.it-ft-txt, .it-ft-col .lnk')
      .evaluateAll((parts) =>
        parts
          .map((part) => {
            const range = document.createRange()
            range.selectNodeContents(part)
            const lines = [...range.getClientRects()].filter((line) => line.width > 1)
            return {
              text: part.textContent,
              lines: new Set(lines.map((line) => Math.round(line.top))).size,
              most: part.matches('.it-ft-txt') ? 3 : 2,
            }
          })
          .filter((part) => part.lines > part.most),
      )
    expect(long, `${width} px`).toEqual([])
  })
})

// The badges under an item's name: a phone has no room for the four in one row, and "Correio do jogo" was left
// alone on the second line, like a badge that fell there (audit of 10/12/2026, finding 18). On a phone it is a
// line of text under the badges; a badge, with its fill, is never alone on a row under the others.
test('no badge of an item is left alone on a second row', async ({ page }) => {
  await atEachWidth(page, '/item/pedra-de-composicao-dragao-verde-nivel-5', async (width) => {
    await page.evaluate(() => document.fonts.ready)
    const rows = await page.locator('.it-badges > li').evaluateAll((badges) => {
      const rows = new Map<number, { text: string | null; filled: boolean }[]>()
      for (const badge of badges) {
        const top = Math.round(badge.getBoundingClientRect().top)
        const { backgroundColor, backgroundImage } = getComputedStyle(badge)
        const filled = backgroundImage !== 'none' || !/, 0\)$|^transparent$/.test(backgroundColor)
        rows.set(top, [...(rows.get(top) ?? []), { text: badge.textContent, filled }])
      }
      return [...rows.values()]
    })
    expect(rows.flat().length, `${width} px`).toBe(4)
    const alone = rows.slice(1).filter((row) => row.length === 1 && row[0]!.filled)
    expect(alone, `${width} px`).toEqual([])
  })
})

// The pieces of a kit: a name has two lines at most (audit of 10/12/2026, finding 23: in three columns, beside
// its picture, a name had 106 px and took three lines).
test('the name of a piece of the kit has two lines at most', async ({ page }) => {
  await atEachWidth(page, '/kit/kit-bakufu-feminino-completo', async (width) => {
    await page.evaluate(() => document.fonts.ready)
    const names = await page.locator('.kt-piece .at-name').evaluateAll((all) =>
      all.map((name) => {
        const range = document.createRange()
        range.selectNodeContents(name)
        const lines = [...range.getClientRects()].filter((line) => line.width > 1)
        return {
          text: name.textContent,
          lines: new Set(lines.map((line) => Math.round(line.top))).size,
        }
      }),
    )
    expect(names.length, `${width} px`).toBe(3)
    expect(
      names.filter((name) => name.lines > 2),
      `${width} px`,
    ).toEqual([])
  })
})

// The legal text: a line has 75 characters at most, here 78 for the type of another system (audit of 10/12/2026,
// finding 30: with `max-width: 66ch` the line took the whole card and had 81 to 88 characters at 1440 px).
test('a line of the legal text is not longer than one reads well', async ({ page }) => {
  await atEachWidth(page, '/termos', async (width) => {
    await page.evaluate(() => document.fonts.ready)
    const longest = await page.locator('.lg-sec > p').evaluateAll((paragraphs) => {
      let longest = 0
      for (const paragraph of paragraphs) {
        const lines = new Map<number, number>()
        const texts = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
        while (texts.nextNode()) {
          const text = texts.currentNode as Text
          for (let at = 0; at < text.length; at++) {
            const range = document.createRange()
            range.setStart(text, at)
            range.setEnd(text, at + 1)
            const box = range.getClientRects()[0]
            if (!box) continue
            const top = Math.round(box.top)
            lines.set(top, (lines.get(top) ?? 0) + 1)
          }
        }
        longest = Math.max(longest, ...lines.values())
      }
      return longest
    })
    expect(longest, `${width} px`).toBeGreaterThan(20)
    expect(longest, `${width} px`).toBeLessThanOrEqual(78)
  })
})

test('no star of the home lies behind a word', async ({ page }) => {
  await atEachWidth(page, '/', async (width) => {
    const touched = await page.evaluate(() => {
      const words: DOMRect[] = []
      for (const part of document.querySelectorAll('header, .rs-ht')) {
        const texts = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
        while (texts.nextNode()) {
          const range = document.createRange()
          range.selectNodeContents(texts.currentNode)
          words.push(...[...range.getClientRects()].filter((box) => box.width > 2))
        }
      }
      return [...document.querySelectorAll('.hm-stars span')]
        .map((star) => star.getBoundingClientRect())
        .filter((star) => star.width > 0)
        .filter((star) =>
          words.some(
            (word) =>
              star.right > word.left &&
              star.left < word.right &&
              star.bottom > word.top + 2 &&
              star.top < word.bottom - 2,
          ),
        )
        .map((star) => `${Math.round(star.left)}, ${Math.round(star.top)}`)
    })
    expect(touched, `${width} px`).toEqual([])
  })
})

// The chosen quality's check never meets its name: 12 px from the edge, 8 px to the check, one line, and choosing
// another quality moves no name nor changes a height (11/12/2026: at 320 px the check lay over "Excelente").
for (const path of ['/painel/itens/novo', '/painel/itens/novo-kit'])
  test(`the names of the qualities on ${path} keep away from the check`, async ({ page }) => {
    await openPanel(page)
    await atEachWidth(page, path, async (width) => {
      await page.evaluate(() => document.fonts.ready)
      let before = ''
      for (const quality of ['Comum', 'Raro', 'Excelente', 'Épico']) {
        await page.getByRole('radio', { name: quality, exact: true }).check({ force: true })
        const options = await page.locator('.pn-q').evaluateAll((labels) =>
          labels.map((label) => {
            const box = label.getBoundingClientRect()
            const range = document.createRange()
            range.selectNodeContents([...label.childNodes].find((node) => node.nodeType === 3)!)
            const name = range.getBoundingClientRect()
            const lines = [...range.getClientRects()].filter((line) => line.width > 1).length
            const check = getComputedStyle(label, '::after')
            const checkLeft = box.right - parseFloat(check.right) - parseFloat(check.width)
            return {
              text: label.textContent,
              place: `${Math.round(name.left - box.left)},${Math.round(box.height)}`,
              tight:
                name.left - box.left < 12 ||
                (label.querySelector('input')!.checked && checkLeft - name.right < 8) ||
                lines > 1 ||
                label.scrollWidth > label.clientWidth + 1,
            }
          }),
        )
        const tight = options.filter((option) => option.tight).map((option) => option.text)
        expect(tight, `${width} px, ${quality} chosen`).toEqual([])
        const now = options.map((option) => option.place).join(' ')
        expect(
          new Set(options.map((option) => option.place.split(',')[1])).size,
          `${width} px`,
        ).toBe(1)
        if (before) expect(now, `${width} px, ${quality} chosen`).toBe(before)
        before = now
      }
    })
  })
