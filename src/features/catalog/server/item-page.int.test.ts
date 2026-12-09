// Integration tests for the item and kit page reads, on the real Postgres with the demo data:
// what the page shows, when the address answers 404, and the row of other items.
import { eq } from 'drizzle-orm'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/db/client'
import { categories, gameServers, items } from '@/db/schema'
import { demoGameServer } from '@/features/demo/domain/demo-data'
import { seedDemo } from '@/features/demo/server/seed'
import { env } from '@/lib/env'
import { createGameServer, createItem, createSeller, resetCatalog } from '@/test/catalog'
import { ensureTestBucket } from '@/test/storage'
import { getItemPage, getItemPaths, getMoreItems } from './item-page'

let gameServerId: number

beforeEach(() => {
  env.demoMode = false
})

beforeAll(async () => {
  await ensureTestBucket()
  await resetCatalog()
  await seedDemo()
  const [gameServer] = await db
    .select()
    .from(gameServers)
    .where(eq(gameServers.slug, demoGameServer.slug))
  gameServerId = gameServer!.id
  const [perolas] = await db.select().from(categories).where(eq(categories.slug, 'perolas'))
  await createItem(
    {
      gameServer: await createGameServer('outro'),
      seller: await createSeller('Outra'),
      category: perolas!,
    },
    { slug: 'perola-do-outro-servidor' },
  )
}, 60_000)

const setStock = (slug: string, stock: number) =>
  db.update(items).set({ stock }).where(eq(items.slug, slug))

describe('getItemPage', () => {
  it('reads an item with its category and seller', async () => {
    expect(await getItemPage(gameServerId, 'item', 'perola-de-dano-nivel-4')).toMatchObject({
      name: 'Pérola de Dano nível 4',
      quality: 'excellent',
      level: 4,
      priceCents: 1800,
      availableStock: 3,
      separatePriceCents: null,
      category: { slug: 'perolas', name: 'Pérolas' },
      sellerName: 'Neru',
      pieces: [],
    })
  })

  it('reads a kit with its pieces, their attributes and the separate price', async () => {
    const kit = await getItemPage(gameServerId, 'kit', 'kit-bakufu-feminino-completo')
    expect(kit).toMatchObject({ availableStock: 1, priceCents: 6999, separatePriceCents: 9000 })
    expect(kit!.pieces.map((piece) => piece.role)).toEqual(['outfit', 'hat', 'weapon'])
    expect(kit!.pieces[2]).toMatchObject({
      name: 'Super Faca do Bakufu',
      quality: 'epic',
      attributes: [
        { label: 'Tipo', value: 'Arma' },
        { label: 'Dano', value: '1.181' },
      ],
    })
  })

  it("has the prototype's rating in demo mode, and none outside it", async () => {
    const rating = async (kind: 'item' | 'kit', slug: string) =>
      (await getItemPage(gameServerId, kind, slug))!.rating
    expect(await rating('item', 'perola-de-dano-nivel-4')).toBeNull()
    expect(await rating('kit', 'kit-bakufu-feminino-completo')).toBeNull()
    env.demoMode = true
    expect(await rating('item', 'perola-de-dano-nivel-4')).toEqual({ average: 5, count: 21 })
    expect(await rating('kit', 'kit-bakufu-feminino-completo')).toEqual({ average: 5, count: 6 })
  })

  it('has the weekly sales of the prototype in demo mode, and none outside it', async () => {
    const weeklySales = async (kind: 'item' | 'kit', slug: string) =>
      (await getItemPage(gameServerId, kind, slug))!.weeklySales
    expect(await weeklySales('item', 'perola-de-dano-nivel-4')).toBeNull()
    expect(await weeklySales('kit', 'kit-bakufu-feminino-completo')).toBeNull()
    env.demoMode = true
    expect(await weeklySales('item', 'perola-de-dano-nivel-4')).toBe(23)
    expect(await weeklySales('kit', 'kit-bakufu-feminino-completo')).toBe(6)
    // Rated in the prototype, but outside its ranking: no weekly number.
    expect(await weeklySales('item', 'princesa-risonha-feminino')).toBeNull()
  })

  it('is null for an unknown, inactive or foreign slug and for the wrong kind of page', async () => {
    for (const [kind, slug] of [
      ['item', 'nao-existe'],
      ['item', 'roupa-bakufu-feminino'],
      ['item', 'perola-do-outro-servidor'],
      ['item', 'kit-bakufu-feminino-completo'],
      ['kit', 'perola-de-dano-nivel-4'],
      // A null byte makes Postgres fail, and an empty slug can never exist.
      ['item', 'perola\u0000'],
      ['item', ''],
    ] as const)
      expect(await getItemPage(gameServerId, kind, slug), slug).toBeNull()
  })

  it('still opens a sold-out item, with no units', async () => {
    await setStock('super-faca-do-bakufu', 0)
    expect(await getItemPage(gameServerId, 'item', 'super-faca-do-bakufu')).toMatchObject({
      availableStock: 0,
    })
    // The knife is a piece of the kit, so the kit is sold out too.
    expect(await getItemPage(gameServerId, 'kit', 'kit-bakufu-feminino-completo')).toMatchObject({
      availableStock: 0,
    })
    await setStock('super-faca-do-bakufu', 1)
  })
})

describe('getMoreItems', () => {
  const more = async (slug: string, kind: 'item' | 'kit' = 'item') => {
    const item = await getItemPage(gameServerId, kind, slug)
    const { categoryName, cards } = await getMoreItems(gameServerId, item!)
    return { categoryName, slugs: cards.map((card) => card.slug) }
  }

  it('shows the others of the same category', async () => {
    expect(await more('perola-de-dano-nivel-4')).toEqual({
      categoryName: 'Pérolas',
      slugs: ['perola-de-super-dano-nivel-3', 'perola-de-super-dano-nivel-2'],
    })
  })

  it('shows 4 best sellers when the category has nothing else, never the item itself', async () => {
    expect(await more('kit-bakufu-feminino-completo', 'kit')).toEqual({
      categoryName: null,
      slugs: [
        'cupons-pacote-com-1000',
        'perola-de-dano-nivel-4',
        'pet-bugou-pequeno-3-estrelas',
        'coroa-de-penas-feminino',
      ],
    })
    expect((await more('cupons-pacote-com-1000')).slugs).not.toContain('cupons-pacote-com-1000')
  })
})

describe('getItemPaths', () => {
  it('lists every active item and kit of the game server, sold out too, and no hidden one', async () => {
    await setStock('perola-de-dano-nivel-4', 0)
    await db
      .update(items)
      .set({ active: false })
      .where(eq(items.slug, 'perola-de-super-dano-nivel-3'))
    try {
      const paths = await getItemPaths(gameServerId)
      expect(paths).toContainEqual({ kind: 'item', slug: 'perola-de-dano-nivel-4' })
      expect(paths).toContainEqual({ kind: 'kit', slug: 'kit-bakufu-feminino-completo' })
      expect(paths.map((path) => path.slug)).not.toContain('perola-de-super-dano-nivel-3')
      expect(paths.map((path) => path.slug)).not.toContain('perola-do-outro-servidor')
    } finally {
      await setStock('perola-de-dano-nivel-4', 3)
      await db
        .update(items)
        .set({ active: true })
        .where(eq(items.slug, 'perola-de-super-dano-nivel-3'))
    }
  })
})
