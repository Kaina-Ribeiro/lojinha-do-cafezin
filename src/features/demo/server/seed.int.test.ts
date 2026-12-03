// Integration tests for `pnpm seed` against the real Postgres and the local image storage: what
// an empty database holds after the seed, and that a second run changes nothing.
import { verifyPassword } from 'better-auth/crypto'
import { eq, sql } from 'drizzle-orm'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { db } from '@/db/client'
import {
  accounts,
  categories,
  gameServers,
  items,
  kitPieces,
  messages,
  orders,
  sellers,
  settings,
  users,
} from '@/db/schema'
import { findItemBySlug } from '@/features/catalog/server/queries'
import { expireOrders } from '@/features/orders/server/expire'
import { env } from '@/lib/env'
import { resetCatalog } from '@/test/catalog'
import { createOrder } from '@/test/orders'
import { ensureTestBucket } from '@/test/storage'
import { demoGameServer, demoKit, demoSettings } from '../domain/demo-data'
import { seedDemo } from './seed'

/** Row count of every table the seed writes. */
async function counts() {
  const tables = { gameServers, sellers, categories, items, kitPieces, settings, users }
  const result: Record<string, number> = {}
  for (const [name, table] of Object.entries(tables)) {
    const [row] = await db.select({ n: sql<number>`count(*)::integer` }).from(table)
    result[name] = row!.n
  }
  return result
}

/** Image keys of every item and category, by slug. */
async function imageKeys() {
  const itemRows = await db.select({ slug: items.slug, key: items.imageKey }).from(items)
  const categoryRows = await db
    .select({ slug: categories.slug, key: categories.icon })
    .from(categories)
  return { items: itemRows, categories: categoryRows }
}

async function demoGameServerId(): Promise<number> {
  const [row] = await db
    .select({ id: gameServers.id })
    .from(gameServers)
    .where(eq(gameServers.slug, demoGameServer.slug))
  return row!.id
}

beforeAll(async () => {
  await ensureTestBucket()
  await resetCatalog()
  await db.delete(settings)
  await seedDemo()
}, 60_000)

describe('seedDemo on an empty database', () => {
  it('writes the game server, Neru, 10 categories and the accounts', async () => {
    expect(await counts()).toEqual({
      gameServers: 1,
      sellers: 1,
      categories: 10,
      items: 26,
      kitPieces: 3,
      settings: 1,
      users: 3,
    })
    const [gameServer] = await db.select().from(gameServers)
    expect(gameServer).toMatchObject({ name: 'DD Clássico', active: true })

    const [neru] = await db
      .select({ seller: sellers.name, email: users.email, role: users.role })
      .from(sellers)
      .innerJoin(users, eq(users.id, sellers.userId))
    expect(neru).toEqual({ seller: 'Neru', email: 'neru@lojinha.test', role: 'seller' })

    const accounts = await db
      .select({ email: users.email, role: users.role })
      .from(users)
      .orderBy(users.email)
    expect(accounts).toEqual([
      { email: 'comprador@lojinha.test', role: 'buyer' },
      { email: 'dona@lojinha.test', role: 'owner' },
      { email: 'neru@lojinha.test', role: 'seller' },
    ])
  })

  it('gives an icon to the 9 prototype categories, not to "Roupas"', async () => {
    const rows = await db.select().from(categories).orderBy(categories.sortOrder)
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
      'Roupas',
    ])
    expect(rows.filter((row) => row.icon !== null)).toHaveLength(9)
    expect(rows.at(-1)!.icon).toBeNull()
  })

  it('lists 23 active items and the kit, and hides the Roupa and the Chapéu', async () => {
    const rows = await db
      .select({ kind: items.kind, active: items.active, n: sql<number>`count(*)::integer` })
      .from(items)
      .groupBy(items.kind, items.active)
      .orderBy(items.kind, items.active)
    expect(rows).toEqual([
      { kind: 'item', active: false, n: 2 },
      { kind: 'item', active: true, n: 23 },
      { kind: 'kit', active: true, n: 1 },
    ])
    const withoutImage = await db
      .select({ slug: items.slug })
      .from(items)
      .where(sql`${items.imageKey} IS NULL`)
      .orderBy(items.slug)
    expect(withoutImage.map((row) => row.slug)).toEqual([
      'chapeu-bakufu-feminino',
      'roupa-bakufu-feminino',
    ])
  })

  it('makes the kit cost R$ 69,99, R$ 90,00 apart, with 1 left', async () => {
    const kit = await findItemBySlug(await demoGameServerId(), demoKit.slug)
    expect(kit).toMatchObject({
      kind: 'kit',
      priceCents: 6999,
      availableStock: 1,
      separatePriceCents: 9000,
    })
    expect(kit!.pieces.map((piece) => [piece.role, piece.slug])).toEqual([
      ['outfit', 'roupa-bakufu-feminino'],
      ['hat', 'chapeu-bakufu-feminino'],
      ['weapon', 'super-faca-do-bakufu'],
    ])
  })

  it('stores the agreed store values in the one settings row', async () => {
    const rows = await db.select().from(settings)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ id: 1, ...demoSettings })
  })
})

describe('seedDemo run again', () => {
  it('changes no row count and keeps every image key', async () => {
    const before = { counts: await counts(), images: await imageKeys() }
    await seedDemo()
    expect(await counts()).toEqual(before.counts)
    expect(await imageKeys()).toEqual(before.images)
  }, 60_000)

  it('restores the demo values over changed rows', async () => {
    await db.update(items).set({ stock: 0 }).where(eq(items.slug, 'super-faca-do-bakufu'))
    const gameServerId = await demoGameServerId()
    // Selling the Super Faca alone leaves the kit sold out (decision 45).
    expect(await findItemBySlug(gameServerId, demoKit.slug)).toMatchObject({ availableStock: 0 })

    await seedDemo()
    expect(await findItemBySlug(gameServerId, demoKit.slug)).toMatchObject({ availableStock: 1 })
  }, 60_000)

  it('leaves out of the stock what an unpaid order holds, so its expiry invents nothing', async () => {
    const pearl = eq(items.slug, 'perola-de-dano-nivel-4')
    const [item] = await db.select().from(items).where(pearl)
    const [buyer] = await db.select().from(users).where(eq(users.email, 'comprador@lojinha.test'))
    await createOrder(buyer!.id, item!, { quantity: 2, expiresAt: new Date(Date.now() - 1000) })
    const stock = async () => (await db.select().from(items).where(pearl))[0]!.stock

    await seedDemo()
    expect(await stock()).toBe(item!.stock - 2)
    await expireOrders()
    expect(await stock()).toBe(item!.stock)
    await db.delete(messages)
    await db.delete(orders)
  }, 60_000)
})

describe('the password of the demo accounts (DEMO_PASSWORD)', () => {
  const initial = env.auth.demoPassword
  afterEach(() => {
    env.auth.demoPassword = initial
  })

  /** The three password logins in the database, by e-mail. */
  const logins = () =>
    db
      .select({ email: users.email, provider: accounts.providerId, hash: accounts.password })
      .from(accounts)
      .innerJoin(users, eq(users.id, accounts.userId))
      .orderBy(users.email)

  it('is stored as a hash on the three accounts, and replaced when it changes', async () => {
    for (const password of ['first-password', 'second-password']) {
      env.auth.demoPassword = password
      await seedDemo()
      const rows = await logins()
      expect(rows.map((row) => [row.email, row.provider])).toEqual([
        ['comprador@lojinha.test', 'credential'],
        ['dona@lojinha.test', 'credential'],
        ['neru@lojinha.test', 'credential'],
      ])
      for (const { hash } of rows) {
        expect(hash).not.toContain(password)
        expect(await verifyPassword({ hash: hash!, password })).toBe(true)
      }
      expect(new Set(rows.map((row) => row.hash)).size).toBe(3)
    }
  }, 60_000)

  it('leaves no password login when the variable is not set', async () => {
    env.auth.demoPassword = null
    await seedDemo()
    expect(await logins()).toEqual([])
  }, 60_000)
})
