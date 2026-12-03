import 'server-only'

// The expiry: an order not paid in time becomes `expired` and its stock goes back on sale. The server
// starts the routine when it boots (src/instrumentation-node.ts). It is safe in several copies of the
// app at once, and next to a payment: transitionOrder lets only one of them move the order.
import { and, asc, eq, lte, sql } from 'drizzle-orm'
import { db } from '@/db/client'
import { orders } from '@/db/schema'
import { releaseStock } from '@/features/catalog/server/stock'
import { transitionOrder } from './transition'

/** How long after one run the next one starts. */
const EVERY_MS = 60_000

/**
 * Expires every unpaid order past its time and gives its stock back; returns how many. Each order is
 * a transaction of its own: one that fails is logged, stays as it was and is tried again next time.
 */
export async function expireOrders(): Promise<number> {
  const late = await db
    .select({
      id: orders.id,
      number: orders.number,
      stockItemIds: orders.stockItemIds,
      quantity: orders.quantity,
    })
    .from(orders)
    .where(and(eq(orders.status, 'awaiting_payment'), lte(orders.expiresAt, sql`now()`)))
    .orderBy(asc(orders.expiresAt))
  let expired = 0
  for (const order of late) {
    try {
      const moved = await db.transaction(async (tx) => {
        if (!(await transitionOrder(order.id, 'awaiting_payment', 'expired', {}, tx))) return false
        await releaseStock(tx, order.stockItemIds, order.quantity)
        return true
      })
      if (moved) expired += 1
    } catch (error) {
      console.error(`[orders] order ${order.number} could not expire:`, error)
    }
  }
  return expired
}

/** Runs expireOrders() now and then every minute, one run at a time, for as long as the server lives. */
export function startOrderExpiry(): void {
  const run = async () => {
    await expireOrders().catch((error) => console.error('[orders] the expiry failed:', error))
    setTimeout(run, EVERY_MS).unref()
  }
  void run()
}
