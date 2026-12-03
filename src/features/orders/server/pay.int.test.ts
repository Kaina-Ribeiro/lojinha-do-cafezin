// Integration tests of the payment of an order against the real Postgres: the seller is told once, only
// when the order became paid and after everybody can see it, and a Discord that fails changes nothing.
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { eq } from 'drizzle-orm'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { db } from '@/db/client'
import { orders } from '@/db/schema'
import { env } from '@/lib/env'
import { createCatalogBase, createItem, resetCatalog } from '@/test/catalog'
import { createBuyer, createOrder } from '@/test/orders'
import { race, whileLocked } from '@/test/race'
import type { OrderStatus } from '../domain/order-status'
import { payOrder } from './pay'

let discord: Server
/** What the fake Discord received, with the state the order had for everybody else at that moment. */
let notices: { body: string; status: OrderStatus }[]
let answers: boolean
let id: number

const statusOf = async () => (await db.select().from(orders).where(eq(orders.id, id)))[0]!.status

async function newOrder(status: OrderStatus) {
  const buyer = await createBuyer()
  const item = await createItem(await createCatalogBase(), { name: 'Espada do Trovão' })
  ;({ id } = await createOrder(buyer.id, item, { status, quantity: 2, nick: 'Rafa_DD' }))
  return buyer
}

beforeEach(async () => {
  await resetCatalog()
  notices = []
  answers = true
  vi.spyOn(console, 'error').mockImplementation(() => {})
  discord = createServer(async (request, response) => {
    let body = ''
    for await (const chunk of request) body += chunk
    notices.push({ body, status: await statusOf() })
    if (answers) response.writeHead(204).end()
  })
  await new Promise<void>((resolve) => discord.listen(0, '127.0.0.1', resolve))
  env.orderWebhookUrl = `http://127.0.0.1:${(discord.address() as AddressInfo).port}/hook`
})

afterEach(() => {
  env.orderWebhookUrl = null
  vi.restoreAllMocks()
  discord.closeAllConnections()
  discord.close()
})

it('pays the order and tells the seller, when the order is already paid for everybody', async () => {
  const buyer = await newOrder('awaiting_payment')
  expect(await payOrder(id, { providerPaymentId: 'mp-1' })).toBe(true)
  expect(await statusOf()).toBe('paid')
  await expect.poll(() => notices, { timeout: 10_000 }).toHaveLength(1)
  expect(notices[0]!.status).toBe('paid')
  expect(notices[0]!.body).toContain('2 × Espada do Trovão')
  expect(notices[0]!.body).not.toContain(buyer.email)
})

it('tells the seller once when the same payment arrives several times at once', async () => {
  await newOrder('awaiting_payment')
  const paid = await race(
    'orders',
    [id],
    Array(4).fill(() => payOrder(id)),
  )
  expect(paid.filter(Boolean)).toHaveLength(1)
  await expect.poll(() => notices, { timeout: 10_000 }).toHaveLength(1)
  expect(await payOrder(id)).toBe(false)
  // Time for a second notice, if there were one, to arrive.
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(notices).toHaveLength(1)
})

it('tells the nick the owner corrected while the payment arrived', async () => {
  await newOrder('awaiting_payment')
  await whileLocked(
    (holder) => holder.query(`UPDATE orders SET nick = 'Certo' WHERE id = $1`, [id]),
    [() => payOrder(id)],
  )
  await expect.poll(() => notices, { timeout: 10_000 }).toHaveLength(1)
  expect(notices[0]!.body).toContain('**Certo**')
})

it.each(['expired', 'shipped', 'cancelled'] as const)(
  'does nothing with an order that is %s',
  async (status) => {
    await newOrder(status)
    expect(await payOrder(id)).toBe(false)
    expect(await statusOf()).toBe(status)
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(notices).toEqual([])
  },
)

it('answers false for an order that does not exist', async () => {
  await newOrder('awaiting_payment')
  expect(await payOrder(id + 1)).toBe(false)
})

it('with Discord down the order is still paid', async () => {
  await newOrder('awaiting_payment')
  discord.closeAllConnections()
  await new Promise((resolve) => discord.close(resolve))
  expect(await payOrder(id)).toBe(true)
  expect(await statusOf()).toBe('paid')
  await expect.poll(() => vi.mocked(console.error).mock.calls, { timeout: 10_000 }).toHaveLength(1)
})

it('does not wait for a Discord that never answers', async () => {
  await newOrder('awaiting_payment')
  answers = false
  expect(await payOrder(id)).toBe(true)
  expect(await statusOf()).toBe('paid')
  await expect.poll(() => notices, { timeout: 10_000 }).toHaveLength(1)
  // The notice is still waiting; the payment is not.
  expect(console.error).not.toHaveBeenCalled()
  discord.closeAllConnections()
  await expect.poll(() => vi.mocked(console.error).mock.calls, { timeout: 10_000 }).toHaveLength(1)
})
