// Integration tests of the people of the store against the real Postgres: what the owner sees and changes,
// that nobody else does, and that the store never ends up without an owner.
import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/db/client'
import { accounts, items, sellers, sessions, users } from '@/db/schema'
import { createItem } from '@/test/catalog'
import { createPerson, createShop, statusOf, type Shop } from '@/test/panel'
import { race } from '@/test/race'
import type { User } from '../domain/account'
import { changeRole, getPeople, PEOPLE_PER_PAGE, setDeactivated } from './people'

let shop: Shop
beforeEach(async () => {
  shop = await createShop()
})

const account = async (id: string) => (await db.select().from(users).where(eq(users.id, id)))[0]!
const profile = async (id: string) =>
  (await db.select().from(sellers).where(eq(sellers.userId, id)))[0]
const logInto = (user: User) =>
  db.insert(sessions).values({
    token: crypto.randomUUID(),
    userId: user.id,
    expiresAt: new Date(Date.now() + 60_000),
  })

describe('the list', () => {
  const names = async (search = '') =>
    (await getPeople(shop.cafe, { search })).people.map((person) => person.name)

  it('is for the owner only', async () => {
    expect(await statusOf(getPeople(null))).toBe(401)
    expect(await statusOf(getPeople(shop.neru))).toBe(403)
    expect(await statusOf(getPeople(shop.rafa))).toBe(403)
  })

  it('has the owners, the sellers and then who arrived last, with what the screen shows', async () => {
    await db.insert(accounts).values({
      userId: shop.rafa.id,
      providerId: 'google',
      accountId: 'g-1',
    })
    await createPerson('TioBeto', 'buyer')
    expect(await names()).toEqual(['Café', 'Lia', 'Neru', 'TioBeto', 'Rafa_DD'])
    const { people, total } = await getPeople(shop.cafe)
    expect(total).toBe(5)
    expect(people[0]).toEqual({
      id: shop.cafe.id,
      name: 'Café',
      email: shop.cafe.email,
      source: 'Conta de teste',
      role: 'owner',
      deactivated: false,
      isYou: true,
    })
    expect(people[4]).toMatchObject({ name: 'Rafa_DD', source: 'Conta do Google', isYou: false })
  })

  it('finds by name or e-mail, accents and capitals aside, and takes % as a character', async () => {
    expect(await names('CAFE')).toEqual(['Café'])
    expect(await names(shop.neru.email.toUpperCase())).toEqual(['Neru'])
    expect(await names('%')).toEqual([])
    expect(await names('  ')).toHaveLength(4)
    expect(await names('ca\u0000fe')).toEqual(['Café'])
  })

  it('shows no e-mail that was made up for an account without one', async () => {
    const email = 'discord-1@sem-email.invalid'
    await db.update(users).set({ email }).where(eq(users.id, shop.rafa.id))
    const { people } = await getPeople(shop.cafe, { search: 'rafa' })
    expect(people).toMatchObject([{ name: 'Rafa_DD', email: null }])
    expect(await names('sem-email')).toEqual([])
  })

  it('comes in pages, each one with the ones before it', async () => {
    await db.insert(users).values(
      Array.from({ length: PEOPLE_PER_PAGE }, (_, index) => ({
        name: `Comprador ${index}`,
        email: `many-${index}@lojinha.test`,
      })),
    )
    const first = await getPeople(shop.cafe)
    const second = await getPeople(shop.cafe, { pages: 2 })
    expect(first.total).toBe(PEOPLE_PER_PAGE + 4)
    expect([first.people.length, second.people.length]).toEqual([
      PEOPLE_PER_PAGE,
      PEOPLE_PER_PAGE + 4,
    ])
    expect(second.people.slice(0, PEOPLE_PER_PAGE)).toEqual(first.people)
  })
})

describe('the role', () => {
  it('who becomes a seller gets a profile, which stops and comes back with the role', async () => {
    expect(await changeRole(shop.cafe, shop.rafa.id, 'seller')).toEqual({
      before: 'buyer',
      after: 'seller',
    })
    const created = await profile(shop.rafa.id)
    expect(created).toMatchObject({ name: 'Rafa_DD', active: true })

    expect(await changeRole(shop.cafe, shop.rafa.id, 'buyer')).toEqual({
      before: 'seller',
      after: 'buyer',
    })
    expect(await profile(shop.rafa.id)).toMatchObject({ id: created!.id, active: false })

    await changeRole(shop.cafe, shop.rafa.id, 'seller')
    expect(await profile(shop.rafa.id)).toMatchObject({ id: created!.id, active: true })
  })

  it('a seller who becomes an owner goes on selling the own items', async () => {
    await changeRole(shop.cafe, shop.neru.id, 'owner')
    expect(await account(shop.neru.id)).toMatchObject({ role: 'owner' })
    expect(await profile(shop.neru.id)).toMatchObject({ name: 'Neru', active: true })
  })

  it('who was only a buyer becomes an owner without a profile', async () => {
    await changeRole(shop.cafe, shop.rafa.id, 'owner')
    expect(await profile(shop.rafa.id)).toBeUndefined()
  })

  it('a seller who stops keeps the items in the shop, for the owner to look after', async () => {
    const item = await createItem(shop.base)
    await changeRole(shop.cafe, shop.neru.id, 'buyer')
    expect(await db.select().from(items)).toMatchObject([{ id: item.id, active: true }])
  })

  it('the same role changes nothing', async () => {
    const same = { before: 'seller', after: 'seller' }
    expect(await changeRole(shop.cafe, shop.neru.id, 'seller')).toEqual(same)
    expect(await db.$count(sellers)).toBe(2)
  })
})

describe('deactivating', () => {
  it('ends the sessions of that person only, and stops the seller profile', async () => {
    await logInto(shop.neru)
    await logInto(shop.neru)
    await logInto(shop.rafa)
    expect(await setDeactivated(shop.cafe, shop.neru.id, true)).toEqual({
      before: false,
      after: true,
    })
    expect((await account(shop.neru.id)).deactivatedAt).toBeInstanceOf(Date)
    expect(await profile(shop.neru.id)).toMatchObject({ active: false })
    expect(await db.select({ userId: sessions.userId }).from(sessions)).toEqual([
      { userId: shop.rafa.id },
    ])
    const { people } = await getPeople(shop.cafe, { search: 'neru' })
    expect(people).toMatchObject([{ role: 'seller', deactivated: true }])
  })

  it('reactivating gives back the account as it was', async () => {
    await setDeactivated(shop.cafe, shop.neru.id, true)
    const { deactivatedAt } = await account(shop.neru.id)
    expect(await setDeactivated(shop.cafe, shop.neru.id, true)).toEqual({
      before: true,
      after: true,
    })
    expect((await account(shop.neru.id)).deactivatedAt).toEqual(deactivatedAt)

    await setDeactivated(shop.cafe, shop.neru.id, false)
    expect(await account(shop.neru.id)).toMatchObject({ role: 'seller', deactivatedAt: null })
    expect(await profile(shop.neru.id)).toMatchObject({ active: true })
  })

  it('reactivating starts without a login, also one that met the deactivation and came after it', async () => {
    await setDeactivated(shop.cafe, shop.rafa.id, true)
    await logInto(shop.rafa)
    await setDeactivated(shop.cafe, shop.rafa.id, false)
    expect(await db.$count(sessions)).toBe(0)
    // Pressed again, it changes nothing: the person is not thrown out.
    await logInto(shop.rafa)
    await setDeactivated(shop.cafe, shop.rafa.id, false)
    expect(await db.$count(sessions)).toBe(1)
  })

  it('a deactivated account that gets the role of seller only sells after it is reactivated', async () => {
    await setDeactivated(shop.cafe, shop.rafa.id, true)
    await changeRole(shop.cafe, shop.rafa.id, 'seller')
    expect(await profile(shop.rafa.id)).toMatchObject({ active: false })
    await setDeactivated(shop.cafe, shop.rafa.id, false)
    expect(await profile(shop.rafa.id)).toMatchObject({ active: true })
  })
})

describe('who may', () => {
  it.each([
    ['change a role', (user: User | null, id: string) => changeRole(user, id, 'seller')],
    ['deactivate', (user: User | null, id: string) => setDeactivated(user, id, true)],
  ])('%s: the owner only, and a person who exists', async (_name, change) => {
    const { id } = shop.rafa
    expect(await statusOf(change(null, id))).toBe(401)
    expect(await statusOf(change(shop.neru, id))).toBe(403)
    expect(await statusOf(change(shop.rafa, id))).toBe(403)
    expect(await statusOf(change(shop.cafe, 'nobody'))).toBe(403)
    expect(await account(id)).toMatchObject({ role: 'buyer', deactivatedAt: null })
  })

  it('nobody does it to the own account, so the last owner never goes', async () => {
    const own = { refusal: 'self' }
    expect(await changeRole(shop.cafe, shop.cafe.id, 'buyer')).toEqual(own)
    expect(await setDeactivated(shop.cafe, shop.cafe.id, true)).toEqual(own)
    expect(await account(shop.cafe.id)).toMatchObject({ role: 'owner', deactivatedAt: null })
  })

  it('an owner who lost the role, or the account, a moment ago no longer may', async () => {
    const gabriel = await createPerson('Gabriel', 'owner')
    await changeRole(shop.cafe, gabriel.id, 'buyer')
    expect(await statusOf(changeRole(gabriel, shop.cafe.id, 'buyer'))).toBe(403)
    await changeRole(shop.cafe, gabriel.id, 'owner')
    await setDeactivated(shop.cafe, gabriel.id, true)
    expect(await statusOf(setDeactivated(gabriel, shop.cafe.id, true))).toBe(403)
  })

  it('two owners who take each other out at the same time leave one', async () => {
    const gabriel = await createPerson('Gabriel', 'owner')
    const owners = [shop.cafe.id, gabriel.id]
    for (const takeOut of [
      (user: User, id: string) => changeRole(user, id, 'buyer'),
      (user: User, id: string) => setDeactivated(user, id, true),
    ]) {
      await db
        .update(users)
        .set({ role: 'owner', deactivatedAt: null })
        .where(eq(users.name, 'Gabriel'))
      await db
        .update(users)
        .set({ role: 'owner', deactivatedAt: null })
        .where(eq(users.name, 'Café'))
      const results = await race('users', owners, [
        () => statusOf(takeOut(shop.cafe, gabriel.id)),
        () => statusOf(takeOut(gabriel, shop.cafe.id)),
      ])
      expect(results.toSorted()).toEqual([403, 'allowed'])
      const left = (await Promise.all(owners.map(account))).filter(
        (user) => user.role === 'owner' && user.deactivatedAt === null,
      )
      expect(left).toHaveLength(1)
    }
  })
})
