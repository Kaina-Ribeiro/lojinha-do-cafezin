// Every hover changes smoothly, nothing jumps (owner, 11/12/2026: "tudo q tem hover deveria ter um transition
// padrão pra n ficar abrupto"; the home's "Mais buscados" chips switched at once). With a real mouse, on each page:
// every CSS rule with :hover is turned into the element it paints, the mouse goes onto that element, and whatever
// changed on it, on its children or on their ::before/::after must be in that node's `transition`, with a duration
// above 0. A gradient (background-image) or an underline that appears (text-decoration-line) never animates, so a
// change of either always fails. How to write a hover: docs/ARCHITECTURE.md, "Hover".
import { expect, test, type Page } from '@playwright/test'
import pg from 'pg'
import { openPanel } from './open-panel'

const site = 'http://127.0.0.1:3101'
// The demo mode fills the cards (rating, sales), as the owner sees them.
test.use({ baseURL: site })
test.skip(
  ({ viewport, hasTouch }) => hasTouch || (viewport?.width ?? 0) < 1000,
  'a hover needs a mouse: the desktop project only',
)
test.describe.configure({ mode: 'parallel' })

/** Elements probed for each rule: the first ones on screen are enough to find a rule that jumps. */
const PER_RULE = 2

type Probe = { id: number; rule: string }
type Point = { x: number; y: number }

/** Marks the elements the page's :hover rules paint, and gives each the rule that found it. */
function markTargets(perRule: number): Probe[] {
  const still = /:not\(:where\(html\[data-scrolling\]\s*\*\)\)/g
  const hover = /:hover(?![\w-])/g
  /** A selector list cut at its commas, leaving the ones inside parentheses. */
  const split = (list: string) => {
    const parts: string[] = []
    let depth = 0
    let start = 0
    for (let at = 0; at < list.length; at++) {
      if (list[at] === '(') depth++
      else if (list[at] === ')') depth--
      else if (list[at] === ',' && depth === 0) {
        parts.push(list.slice(start, at))
        start = at + 1
      }
    }
    return [...parts, list.slice(start)].map((part) => part.trim())
  }
  const rules = new Set<string>()
  const walk = (list: CSSRuleList) => {
    for (const rule of list) {
      if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) continue
      if (rule instanceof CSSStyleRule)
        for (const selector of split(rule.selectorText))
          if (selector.match(hover) && !selector.includes(':not(:hover')) rules.add(selector)
      if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules)
    }
  }
  for (const sheet of document.styleSheets) walk(sheet.cssRules)

  const probes: Probe[] = []
  for (const rule of rules) {
    // the element the rule paints: without :hover, the build's "page is still" and a closing ::before/::after
    const target = rule
      .replace(still, '')
      .replace(hover, '')
      .replace(/::?(before|after)$/, '')
      .trim()
    let found: Element[] = []
    try {
      found = [...document.querySelectorAll(target)]
    } catch {
      continue
    }
    const shown = found.filter(
      (element) =>
        !element.hasAttribute('data-hover-probe') &&
        element.checkVisibility({ visibilityProperty: true }) &&
        element.getBoundingClientRect().width > 0 &&
        element.getBoundingClientRect().height > 0,
    )
    for (const element of shown.slice(0, perRule)) {
      element.setAttribute('data-hover-probe', String(probes.length))
      probes.push({ id: probes.length, rule: rule.replace(still, '') })
    }
  }
  // the mouse waits here between probes: on top of everything, outside <body>, over no rule
  const rest = document.createElement('div')
  rest.id = 'hover-rest'
  rest.style.cssText =
    'position:fixed;left:0;bottom:0;width:4px;height:4px;z-index:2147483647;pointer-events:auto'
  document.documentElement.append(rest)
  return probes
}

/** Brings a probe on screen and waits for the page to be still; then a point where the mouse lands on it. */
async function aimAt(id: number): Promise<Point | null> {
  const element = document.querySelector(`[data-hover-probe="${id}"]`)
  if (!element?.isConnected) return null
  const box = element.getBoundingClientRect()
  if (box.top < 0 || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth)
    element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
  const frame = () => new Promise((done) => requestAnimationFrame(done))
  await frame()
  await frame()
  const since = performance.now()
  while (
    performance.now() - since < 2000 &&
    (document.documentElement.hasAttribute('data-scrolling') ||
      document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running'))
  )
    await frame()
  const area = element.getBoundingClientRect()
  for (const [across, down] of [
    [0.5, 0.5],
    [0.3, 0.5],
    [0.7, 0.5],
    [0.5, 0.3],
    [0.5, 0.7],
    [0.15, 0.5],
    [0.85, 0.5],
  ] as const) {
    const x = Math.round(area.left + area.width * across)
    const y = Math.round(area.top + area.height * down)
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue
    const hit = document.elementFromPoint(x, y)
    if (hit && element.contains(hit)) return { x, y }
  }
  return null
}

/**
 * Takes the look of a probe, its children and their ::before/::after. The first call keeps it; the second one
 * compares and answers what changed without a transition to carry it.
 */
function look(id: number): string[] {
  const WATCH = [
    'color',
    'background-color',
    'background-image',
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'box-shadow',
    'opacity',
    'transform',
    'translate',
    'scale',
    'filter',
    'outline-color',
    'text-decoration-line',
    'text-decoration-color',
    'fill',
    'stroke',
  ]
  /** Never animate: the change is always a jump. */
  const NEVER = ['background-image', 'text-decoration-line']
  /** Inherited: a child that only follows its parent moves with the parent's own transition. */
  const INHERITED = ['color', 'fill', 'stroke']
  /** What a shorthand in `transition-property` covers. */
  const SIDES = ['top', 'right', 'bottom', 'left'].map((side) => `border-${side}-color`)
  const SHORTHANDS: Record<string, string[]> = {
    border: SIDES,
    'border-color': SIDES,
    'border-top': ['border-top-color'],
    'border-right': ['border-right-color'],
    'border-bottom': ['border-bottom-color'],
    'border-left': ['border-left-color'],
    'border-block': ['border-top-color', 'border-bottom-color'],
    'border-inline': ['border-left-color', 'border-right-color'],
    'border-block-color': ['border-top-color', 'border-bottom-color'],
    'border-inline-color': ['border-left-color', 'border-right-color'],
    background: ['background-color', 'background-image'],
    outline: ['outline-color'],
    'text-decoration': ['text-decoration-line', 'text-decoration-color'],
  }
  type Shot = {
    node: string
    svg: boolean
    values: Record<string, string>
    parent: Record<string, string>
    moving: Map<string, boolean>
    all: boolean
    seen: Record<string, boolean>
  }
  const element = document.querySelector(`[data-hover-probe="${id}"]`)
  if (!element) return []
  const name = (node: Element) =>
    node.tagName.toLowerCase() +
    [...node.classList]
      .slice(0, 2)
      .map((c) => `.${c}`)
      .join('')
  const nodes = [element, ...element.querySelectorAll('*')].slice(0, 400)
  const shots = new Map<string, Shot>()
  nodes.forEach((node, index) => {
    for (const pseudo of ['', '::before', '::after']) {
      const style = getComputedStyle(node, pseudo || null)
      if (pseudo && (style.content === 'none' || style.content === 'normal')) continue
      const holder = pseudo ? node : node.parentElement
      const parentStyle = holder ? getComputedStyle(holder) : null
      const moving = new Map<string, boolean>()
      let all = false
      const names = style.transitionProperty.split(',').map((part) => part.trim())
      const times = style.transitionDuration.split(',').map((part) => parseFloat(part) || 0)
      names.forEach((property, at) => {
        const moves = (times[at % times.length] ?? 0) > 0
        if (property === 'all') {
          all = moves
          moving.clear()
        } else
          for (const longhand of SHORTHANDS[property] ?? [property]) moving.set(longhand, moves)
      })
      shots.set(`${index}${pseudo}`, {
        node: (node === element ? '' : `${name(node)} in `) + name(element) + pseudo,
        svg: node instanceof SVGElement,
        values: Object.fromEntries(WATCH.map((p) => [p, style.getPropertyValue(p)])),
        parent: Object.fromEntries(
          INHERITED.map((p) => [p, parentStyle?.getPropertyValue(p) ?? '']),
        ),
        moving,
        all,
        // what is not drawn cannot jump: a border of 0 px, an outline of no style, an underline that is not there
        seen: {
          'border-top-color': parseFloat(style.borderTopWidth) > 0,
          'border-right-color': parseFloat(style.borderRightWidth) > 0,
          'border-bottom-color': parseFloat(style.borderBottomWidth) > 0,
          'border-left-color': parseFloat(style.borderLeftWidth) > 0,
          'outline-color': style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0,
          'text-decoration-color': style.textDecorationLine !== 'none',
        },
      })
    }
  })
  const kept = (window as unknown as { hoverLook?: Map<string, Shot> }).hoverLook
  ;(window as unknown as { hoverLook?: Map<string, Shot> }).hoverLook = shots
  if (!kept) return []

  const jumps = new Set<string>()
  for (const [key, after] of shots) {
    const before = kept.get(key)
    if (!before || before.node !== after.node) continue
    for (const property of WATCH) {
      const shown = SIDES.includes(property) ? 'border-color' : property
      const from = before.values[property]
      const to = after.values[property]
      if (from === to) continue
      // a layer that fades in: what changes while it is still transparent is not seen
      if (property !== 'opacity' && before.values.opacity === '0') continue
      if ((property === 'fill' || property === 'stroke') && !after.svg) continue
      if (property in before.seen && !before.seen[property] && !after.seen[property]) continue
      // follows the text colour (currentColor): the colour itself is checked
      if (property !== 'color' && from === before.values.color && to === after.values.color)
        continue
      if (
        INHERITED.includes(property) &&
        from === before.parent[property] &&
        to === after.parent[property]
      )
        continue
      if (NEVER.includes(property)) {
        jumps.add(`${after.node} · ${shown} never animates`)
        continue
      }
      // the mouse coming in takes the transition of the hover's look, going out the one of the rest
      const carried = (shot: Shot) => shot.moving.get(property) ?? shot.all
      const ways = [!carried(after) && 'in', !carried(before) && 'out'].filter(Boolean)
      if (ways.length) jumps.add(`${after.node} · ${shown} jumps ${ways.join(' and ')}`)
    }
  }
  delete (window as unknown as { hoverLook?: Map<string, Shot> }).hoverLook
  return [...jumps]
}

/** Every hover of the page that is not carried by a transition, as "page · rule · node · property". */
async function abruptHovers(page: Page, path: string): Promise<string[]> {
  // once to the bottom and back: the pictures load and what enters on view has entered
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((done) => setTimeout(done, 60))
    }
    scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForLoadState('networkidle')
  // endless animations hold still, so what they move is not taken for a hover
  await page.addStyleTag({
    content: '*, *::before, *::after { animation-play-state: paused !important; }',
  })
  const probes = await page.evaluate(markTargets, PER_RULE)
  expect(probes.length, `${path} has rules with :hover`).toBeGreaterThan(0)
  const rest = page.locator('#hover-rest')
  const jumps = new Set<string>()
  for (const { id, rule } of probes) {
    await rest.hover()
    const point = await page.evaluate(aimAt, id)
    if (!point) continue
    await page.evaluate(look, id)
    await page.mouse.move(point.x, point.y)
    await page.waitForTimeout(400)
    for (const jump of await page.evaluate(look, id)) jumps.add(`${path} · ${rule} · ${jump}`)
  }
  await rest.hover()
  return [...jumps]
}

/** The first link of a list page whose address starts with `prefix`, other than the ones left out. */
async function firstLink(page: Page, prefix: string, leaveOut: RegExp): Promise<string> {
  const hrefs = await page
    .locator(`a[href^="${prefix}"]`)
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  const href = hrefs.find((candidate) => !leaveOut.test(candidate))
  expect(href, `a link to ${prefix}…`).toBeTruthy()
  return href!
}

const publicPages = [
  '/',
  '/itens',
  '/item/perola-de-dano-nivel-4',
  '/kit/kit-bakufu-feminino-completo',
  '/entrar',
  '/termos',
]

for (const path of publicPages)
  test(`every hover of ${path} changes smoothly`, async ({ page }) => {
    test.setTimeout(240_000)
    await page.goto(path)
    const jumps = await abruptHovers(page, path)
    console.log(jumps.length ? `Abrupt hovers on ${path}:\n${jumps.join('\n')}` : `${path}: none`)
    expect(jumps).toEqual([])
  })

const panelPages = [
  '/painel',
  '/painel?ver=todos',
  '/painel/pedido/',
  '/painel/itens',
  '/painel/itens/',
  '/painel/itens/novo',
  '/painel/itens/novo-kit',
  '/painel/loja',
  '/painel/loja/textos',
  '/painel/loja/mais-vendidos',
  '/painel/loja/pessoas',
]

for (const path of panelPages)
  test(`every hover of the panel's ${path} changes smoothly`, async ({ page }) => {
    test.setTimeout(240_000)
    await openPanel(page)
    let address = path
    // an order and an item of the panel: the first ones its lists show
    if (path === '/painel/pedido/') {
      await page.goto('/painel?ver=todos')
      address = await firstLink(page, '/painel/pedido/', /^$/)
    }
    if (path === '/painel/itens/') {
      await page.goto('/painel/itens')
      address = await firstLink(page, '/painel/itens/', /\/(novo|novo-kit)$|\/painel\/itens\/$/)
    }
    await page.goto(address)
    const jumps = await abruptHovers(page, address)
    console.log(
      jumps.length ? `Abrupt hovers on ${address}:\n${jumps.join('\n')}` : `${address}: none`,
    )
    expect(jumps).toEqual([])
  })

/** Logs in as the demo buyer (the site takes 20 logins in 5 minutes, from all the tests together). */
async function openAsBuyer(page: Page) {
  const admin = (process.env.DATABASE_URL_ADMIN ?? 'postgres://lojinha:lojinha@127.0.0.1:5435')
    .trim()
    .replace(/\/+$/, '')
  const db = new pg.Client({ connectionString: `${admin}/lojinha_e2e` })
  await db.connect()
  await db.query('DELETE FROM rate_limits')
  await db.end()
  await page.goto('/entrar')
  await page.getByLabel('E-mail').fill('comprador@lojinha.test')
  await page.getByLabel('Senha').fill('cafezin-e2e')
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click()
  await expect(page).toHaveURL(`${site}/`)
}

const buyerPages = ['/comprar/perola-de-dano-nivel-4', '/minhas-compras', '/pedido/']

for (const path of buyerPages)
  test(`every hover of the buyer's ${path} changes smoothly`, async ({ page }) => {
    test.setTimeout(240_000)
    await openAsBuyer(page)
    let address = path
    // an order of the buyer: the first one the list shows
    if (path === '/pedido/') {
      await page.goto('/minhas-compras')
      address = await firstLink(page, '/pedido/', /^$/)
    }
    await page.goto(address)
    const jumps = await abruptHovers(page, address)
    console.log(
      jumps.length ? `Abrupt hovers on ${address}:\n${jumps.join('\n')}` : `${address}: none`,
    )
    expect(jumps).toEqual([])
  })
