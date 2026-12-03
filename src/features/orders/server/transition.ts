import 'server-only'

// The only way an order changes state. Whoever calls it checks first who is asking
// (src/features/auth/domain/access.ts).
import { and, eq } from 'drizzle-orm'
import { db, type Transaction } from '@/db/client'
import { orders } from '@/db/schema'
import { canMove, type OrderStatus } from '../domain/order-status'

/** A whole row of `orders`. Never send it to the browser: select the columns a page needs. */
export type Order = typeof orders.$inferSelect

/**
 * What may be written together with a move: the payment and the dates. Who bought what, for how much
 * and from which stock is fixed when the order is created.
 */
export type OrderChanges = Partial<
  Pick<
    Order,
    | 'provider'
    | 'providerPaymentId'
    | 'qrCode'
    | 'copyPasteCode'
    | 'paidAt'
    | 'shippedAt'
    | 'deliveredAt'
  >
>

/** The date each move writes, unless the caller gives a better one (when the Pix was paid). */
function stepDates(to: OrderStatus, extra: OrderChanges): OrderChanges {
  const now = new Date()
  if (to === 'paid' || to === 'paid_out_of_stock') return { paidAt: extra.paidAt ?? now }
  if (to === 'shipped') return { shippedAt: extra.shippedAt ?? now }
  if (to === 'delivered') return { deliveredAt: extra.deliveredAt ?? now }
  return {}
}

/**
 * Moves the order from one state to another, with its date and the `extra` columns. Returns whether
 * this call moved it: `false` (and nothing written) when the diagram has no such move, when the order
 * is no longer in `from`, or when it does not exist. Two calls at the same time never both get `true`:
 * Postgres makes the second wait for the row and look at the state again. So whatever must happen
 * once (give the stock back, tell the seller) happens only after a `true`.
 *
 * When stock changes with the state, give the transaction both run in: one never stays without the
 * other.
 *
 * Throws when the new row breaks a rule of the table, such as a payment that is already on another
 * order.
 */
export async function transitionOrder(
  orderId: number,
  from: OrderStatus,
  to: OrderStatus,
  extra: OrderChanges = {},
  tx: Transaction | typeof db = db,
): Promise<boolean> {
  if (!canMove(from, to)) return false
  const moved = await tx
    .update(orders)
    .set({ ...extra, ...stepDates(to, extra), status: to })
    .where(and(eq(orders.id, orderId), eq(orders.status, from)))
    .returning({ id: orders.id })
  return moved.length === 1
}
