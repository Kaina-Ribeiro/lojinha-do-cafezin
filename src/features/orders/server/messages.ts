import 'server-only'

// The messages of an order: reads them, and is the only place that writes them.
import { and, asc, eq, gt } from 'drizzle-orm'
import { db, type Transaction } from '@/db/client'
import { messages, orders, sellers } from '@/db/schema'
import { AccessError, canSeeOrder } from '@/features/auth/domain/access'
import type { User } from '@/features/auth/domain/account'
import { hit } from '@/lib/rate-limit'
import { authorOf, type ChatMessage, type NewMessage } from '../domain/messages'
import { orderMessageLimit } from './limits'

const lockOrder = (tx: Transaction, orderId: number) =>
  tx.select({ id: orders.id }).from(orders).where(eq(orders.id, orderId)).for('no key update')

/**
 * Writes a message at the end of the order's chat. It locks the order first, until the caller's
 * transaction ends. So the messages of one order get their ids one at a time and in the order in
 * which they become visible, and "everything after id N" never skips one that was still on its way.
 */
export async function appendMessage(
  tx: Transaction,
  orderId: number,
  // Only the demo seed gives `createdAt`.
  message: Pick<
    typeof messages.$inferInsert,
    'author' | 'authorId' | 'text' | 'requestKey' | 'createdAt'
  >,
) {
  // A statement of its own: the insert takes its id only after the lock.
  await lockOrder(tx, orderId)
  const [row] = await tx
    .insert(messages)
    .values({ ...message, orderId })
    .returning()
  return row!
}

/**
 * The order, for who may read and write in its chat. Throws AccessError otherwise: an order that does
 * not exist answers exactly like another person's.
 */
async function orderFor(user: User, number: number) {
  const [order] = await db
    .select({
      id: orders.id,
      status: orders.status,
      buyerId: orders.buyerId,
      sellerUserId: sellers.userId,
    })
    .from(orders)
    .innerJoin(sellers, eq(sellers.id, orders.sellerId))
    .where(eq(orders.number, number))
  if (!order || !canSeeOrder(user, order)) throw new AccessError(403)
  return order
}

function toChatMessage(row: typeof messages.$inferSelect, user: User): ChatMessage {
  return {
    id: row.id,
    author: row.author,
    mine: row.authorId === user.id,
    text: row.text,
    requestKey: row.authorId === user.id ? row.requestKey : null,
    createdAt: row.createdAt.toISOString(),
  }
}

/** The order's messages with an id above `after` (0 for all of them), oldest first. */
export async function getMessages(
  user: User | null,
  number: number,
  after = 0,
): Promise<ChatMessage[]> {
  if (!user) throw new AccessError(401)
  const order = await orderFor(user, number)
  const rows = await db
    .select()
    .from(messages)
    .where(and(eq(messages.orderId, order.id), gt(messages.id, after)))
    .orderBy(asc(messages.id))
  return rows.map((row) => toChatMessage(row, user))
}

/**
 * Writes what the person typed (already checked by cleanMessage) and returns it, or null when this
 * person has written too much in the last minute. The same key again, from the same person in the same
 * order, is the message that is already there: it is returned and counts for nothing.
 */
export async function sendMessage(
  user: User | null,
  number: number,
  { text, requestKey }: NewMessage,
): Promise<ChatMessage | null> {
  if (!user) throw new AccessError(401)
  const order = await orderFor(user, number)
  const row = await db.transaction(async (tx) => {
    // The same message sent twice at the same time: the second one waits here and finds the first.
    await lockOrder(tx, order.id)
    const [sent] = await tx
      .select()
      .from(messages)
      .where(
        and(
          eq(messages.orderId, order.id),
          eq(messages.authorId, user.id),
          eq(messages.requestKey, requestKey),
        ),
      )
    if (sent) return sent
    if (!(await hit(orderMessageLimit, user.id, tx))) return null
    const author = authorOf(user, order)
    return appendMessage(tx, order.id, { author, authorId: user.id, text, requestKey })
  })
  return row && toChatMessage(row, user)
}
