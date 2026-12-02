// Integration tests for the home page reads, on the real Postgres with the demo data of the
// prototype (`pnpm seed`): the showcase, the category row, the ranking and the kit, each scoped
// to one game server. Numbers with no source yet (ratings: phase 5; weekly sales and the up/down
// marker: phase 3) come back as null instead of being invented.
import { eq } from 'drizzle-orm'
import { beforeAll, describe, expect, it } from 'vitest'
import { db } from '@/db/client'
import { categories, gameServers, items } from '@/db/schema'
import { seedDemo } from '@/features/demo/server/seed'
import { demoGameServer, demoShowcaseItems } from '@/features/demo/domain/demo-data'
import { createGameServer, createItem, createSeller, resetCatalog } from '@/test/catalog'
import { ensureTestBucket } from '@/test/storage'
import { getHomeCategories, getHomeKit, getHomeRanking, getHomeShowcase } from './home'

let gameServerId: number

beforeAll(async () => {
  await ensureTestBucket()
  await resetCatalog()
  await seedDemo()
  const [row] = await db
    .select({ id: gameServers.id })
    .from(gameServers)
    .where(eq(gameServers.slug, demoGameServer.slug))
  gameServerId = row!.id

  // An item of another game server, in a shown category: it must never reach this home.
  const other = await createGameServer('outro')
  const [perolas] = await db.select().from(categories).where(eq(categories.slug, 'perolas'))
  await createItem(
    { gameServer: other, seller: await createSeller('Outra'), category: perolas! },
    { slug: 'perola-do-outro-servidor', rankingPosition: 1 },
  )
}, 60_000)

describe('getHomeShowcase', () => {
  it('lists the 23 active items and the kit of the game server, in showcase order', async () => {
    const showcase = await getHomeShowcase(gameServerId)
    expect(showcase).toHaveLength(24)
    expect(showcase.slice(0, 23).map((entry) => entry.slug)).toEqual(
      demoShowcaseItems.map((item) => item.slug),
    )
    expect(showcase.map((entry) => entry.slug)).not.toContain('roupa-bakufu-feminino')
    expect(showcase.map((entry) => entry.slug)).not.toContain('perola-do-outro-servidor')
  })

  it('carries what a card shows', async () => {
    const showcase = await getHomeShowcase(gameServerId)
    const pearl = showcase.find((entry) => entry.slug === 'perola-de-super-dano-nivel-3')!
    expect(pearl).toMatchObject({
      kind: 'item',
      name: 'Pérola de Super Dano nível 3',
      quality: 'epic',
      level: 3,
      priceCents: 1200,
      availableStock: 1,
      separatePriceCents: null,
      category: { slug: 'perolas', name: 'Pérolas' },
      sellerName: 'Neru',
      pieceRoles: [],
      rating: null,
    })
    expect(pearl.image?.thumb).toMatch(/^\/imagens\/[0-9a-f-]{36}\/thumb\.webp$/)
    expect(pearl.image?.full).toMatch(/^\/imagens\/[0-9a-f-]{36}\/full\.webp$/)

    const kit = showcase.find((entry) => entry.kind === 'kit')!
    expect(kit).toMatchObject({
      priceCents: 6999,
      availableStock: 1,
      separatePriceCents: 9000,
      pieceRoles: ['outfit', 'hat', 'weapon'],
    })
  })

  it('shows a changed price on the next read (no cache across requests)', async () => {
    await db.update(items).set({ priceCents: 1234 }).where(eq(items.slug, 'dom-de-anjo'))
    const showcase = await getHomeShowcase(gameServerId)
    expect(showcase.find((entry) => entry.slug === 'dom-de-anjo')!.priceCents).toBe(1234)
    await db.update(items).set({ priceCents: 990 }).where(eq(items.slug, 'dom-de-anjo'))
  })

  it('leaves out what cannot be bought now (no stock left)', async () => {
    await db.update(items).set({ stock: 0 }).where(eq(items.slug, 'bugou-mistico'))
    const showcase = await getHomeShowcase(gameServerId)
    expect(showcase.map((entry) => entry.slug)).not.toContain('bugou-mistico')
    await db.update(items).set({ stock: 2 }).where(eq(items.slug, 'bugou-mistico'))
  })
})

describe('getHomeCategories', () => {
  it('lists the 9 categories with an active item, in their order, with their icon', async () => {
    const rows = await getHomeCategories(gameServerId)
    expect(rows.map((row) => row.name)).toEqual([
      'Cupons',
      'Pérolas',
      'Pets',
      'Figuras',
      'Armas',
      'Pedras',
      'Evolução',
      'Cartas',
      'Kits',
    ])
    expect(rows[0]!.icon).toMatch(/^\/imagens\/[0-9a-f-]{36}\/thumb\.webp$/)
  })
})

describe('getHomeRanking', () => {
  it("is the owner's 8 picks in their order while there are no sales (decision 52)", async () => {
    const ranking = await getHomeRanking(gameServerId)
    expect(ranking.mode).toBe('picks')
    expect(ranking.entries.map((entry) => [entry.position, entry.slug])).toEqual([
      [1, 'cupons-pacote-com-1000'],
      [2, 'perola-de-dano-nivel-4'],
      [3, 'pet-bugou-pequeno-3-estrelas'],
      [4, 'coroa-de-penas-feminino'],
      [5, 'super-faca-do-bakufu'],
      [6, 'pedra-de-fortalecimento-nivel-5'],
      [7, 'dom-de-anjo'],
      [8, 'kit-bakufu-feminino-completo'],
    ])
    for (const entry of ranking.entries) {
      expect(entry.weeklySales).toBeNull()
      expect(entry.movement).toBeNull()
      expect(entry.rating).toBeNull()
    }
  })
})

describe('getHomeKit', () => {
  it('is the Kit Bakufu with its three pieces in order', async () => {
    const kit = await getHomeKit(gameServerId)
    expect(kit).toMatchObject({
      slug: 'kit-bakufu-feminino-completo',
      name: 'Kit Bakufu Feminino Completo',
      priceCents: 6999,
      separatePriceCents: 9000,
      availableStock: 1,
    })
    expect(kit!.pieces.map((piece) => [piece.role, piece.image === null])).toEqual([
      ['outfit', true],
      ['hat', true],
      ['weapon', false],
    ])
  })

  it('is null in a game server without a kit', async () => {
    const [other] = await db.select().from(gameServers).where(eq(gameServers.slug, 'outro'))
    expect(await getHomeKit(other!.id)).toBeNull()
  })
})
