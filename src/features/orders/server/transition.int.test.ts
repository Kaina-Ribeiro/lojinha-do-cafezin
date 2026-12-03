// Integration tests of transitionOrder against the real Postgres: every pair of states, late and
// repeated calls, and two calls at the same time.
import { eq, sql } from 'drizzle-orm'
import { beforeEach, describe, expect, it } from 'vitest'
import { db, pool } from '@/db/client'
import { orders } from '@/db/schema'
import { createCatalogBase, createItem, resetCatalog } from '@/test/catalog'
import { createBuyer, createOrder, type NewOrder } from '@/test/orders'
import { canMove, orderStatuses, type OrderStatus } from '../domain/order-status'
import { transitionOrder } from './transition'

beforeEach(resetCatalog)

async function newOrder(status: OrderStatus, values: Partial<NewOrder> = {}) {
  const item = await createItem(await createCatalogBase())
  return createOrder((await createBuyer()).id, item, { ...values, status })
}

async function read(id: number) {
  const [row] = await db.select().from(orders).where(eq(orders.id, id))
  return row!
}

const pairs = orderStatuses.flatMap((from) => orderStatuses.map((to) => [from, to] as const))

describe('every pair of states', () => {
  it.each(pairs.filter(([from, to]) => canMove(from, to)))('%s -> %s changes', async (from, to) => {
    const order = await newOrder(from)
    expect(await transitionOrder(order.id, from, to)).toBe(true)
    expect((await read(order.id)).status).toBe(to)
  })

  it.each(pairs.filter(([from, to]) => !canMove(from, to)))(
    '%s -> %s returns false and changes nothing',
    async (from, to) => {
      const order = await newOrder(from)
      expect(await transitionOrder(order.id, from, to, { qrCode: 'other' })).toBe(false)
      expect(await read(order.id)).toEqual(order)
    },
  )
})

describe('the date of each step', () => {
  it.each([
    ['awaiting_payment', 'paid', 'paidAt'],
    ['expired', 'paid_out_of_stock', 'paidAt'],
    ['paid', 'shipped', 'shippedAt'],
    ['shipped', 'delivered', 'deliveredAt'],
  ] as const)('%s -> %s writes only %s', async (from, to, column) => {
    const before = await newOrder(from)
    const start = Date.now()
    await transitionOrder(before.id, from, to)

    const { [column]: date, updatedAt, ...after } = await read(before.id)
    expect(date!.getTime()).toBeGreaterThanOrEqual(start)
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(start)
    expect(after).toEqual({
      ...before,
      status: to,
      [column]: undefined,
      updatedAt: undefined,
    })
  })

  it('keeps the payment date when a shipped order is cancelled', async () => {
    const order = await newOrder('shipped')
    expect(await transitionOrder(order.id, 'shipped', 'cancelled')).toBe(true)
    expect(await read(order.id)).toMatchObject({
      paidAt: order.paidAt,
      shippedAt: order.shippedAt,
      deliveredAt: null,
    })
  })
})

describe('extra columns', () => {
  it('are written together with the state, and a given date wins', async () => {
    const order = await newOrder('awaiting_payment', { provider: null, providerPaymentId: null })
    const paidAt = new Date('2026-12-01T17:02:00Z')
    const extra = { provider: 'test', providerPaymentId: 'late-1', paidAt }
    expect(await transitionOrder(order.id, 'awaiting_payment', 'paid', extra)).toBe(true)
    expect(await read(order.id)).toMatchObject({ status: 'paid', ...extra })
  })

  it('never choose the state, nor what was bought, by whom and for how much', async () => {
    const order = await newOrder('paid')
    const sneaky = { status: 'delivered' } as object
    // @ts-expect-error The stock to give back is fixed when the order is created.
    void (() => transitionOrder(order.id, 'paid', 'cancelled', { stockItemIds: [1] }))
    // @ts-expect-error So are the buyer and the money.
    void (() => transitionOrder(order.id, 'paid', 'cancelled', { buyerId: 'x', totalCents: 1 }))
    expect(await transitionOrder(order.id, 'paid', 'shipped', sneaky)).toBe(true)
    expect((await read(order.id)).status).toBe('shipped')
  })
})

describe('late and repeated calls', () => {
  it('a second payment notice, and an expiry after the payment, change nothing', async () => {
    const order = await newOrder('awaiting_payment')
    expect(await transitionOrder(order.id, 'awaiting_payment', 'paid')).toBe(true)
    const paid = await read(order.id)

    expect(await transitionOrder(order.id, 'awaiting_payment', 'paid')).toBe(false)
    expect(await transitionOrder(order.id, 'awaiting_payment', 'expired')).toBe(false)
    expect(await read(order.id)).toEqual(paid)
  })

  it('returns false for an order that does not exist, and leaves the others alone', async () => {
    const order = await newOrder('paid')
    expect(await transitionOrder(order.id + 1, 'paid', 'shipped')).toBe(false)
    expect(await read(order.id)).toEqual(order)
  })
})

describe('two calls at the same time', () => {
  /** Holds the order's row until both calls wait for it in Postgres, then lets them race. */
  async function race(orderId: number, calls: (() => Promise<boolean>)[]): Promise<boolean[]> {
    const holder = await pool.connect()
    try {
      await holder.query('BEGIN')
      await holder.query('SELECT 1 FROM orders WHERE id = $1 FOR UPDATE', [orderId])
      const results = Promise.all(calls.map((call) => call()))
      await expect
        .poll(async () => {
          const { rows } = await db.execute<{ waiting: number }>(
            sql`SELECT count(*)::int AS waiting FROM pg_stat_activity
                WHERE datname = current_database() AND wait_event_type = 'Lock'`,
          )
          return rows[0]!.waiting
        })
        .toBe(calls.length)
      await holder.query('COMMIT')
      return await results
    } finally {
      holder.release()
    }
  }

  it.each([
    ['the payment and the expiry', 'awaiting_payment', 'paid', 'expired'],
    ['a late payment seen with and without stock', 'expired', 'paid', 'paid_out_of_stock'],
    ['the shipping and the cancellation', 'paid', 'shipped', 'cancelled'],
    ['the confirmation and the cancellation', 'shipped', 'delivered', 'cancelled'],
  ] as const)('%s: only one wins, and the order is in its state', async (_name, from, a, b) => {
    const { id } = await newOrder(from)
    const won = await race(id, [
      () => transitionOrder(id, from, a),
      () => transitionOrder(id, from, b),
    ])
    expect(won.filter(Boolean)).toHaveLength(1)
    expect((await read(id)).status).toBe(won[0] ? a : b)
  })

  it('the same step twice: it happens once', async () => {
    const { id } = await newOrder('awaiting_payment')
    const expire = () => transitionOrder(id, 'awaiting_payment', 'expired')
    expect((await race(id, [expire, expire])).toSorted()).toEqual([false, true])
  })
})
