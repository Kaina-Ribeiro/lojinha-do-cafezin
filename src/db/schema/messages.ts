// Table `messages`: the chat of an order (dia 0, "mensagens"), with what people write and one line for
// each step of the order. Inserted only by appendMessage()
// (src/features/orders/server/messages.ts), which keeps the ids of one order in the order in which
// they become visible: the chat reads "everything after id N" and would otherwise lose messages.
import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { orders } from './orders'
import { users } from './users'

/**
 * As whom the message was written, at that moment: the role of an account may change later. `owner` is
 * the store speaking as support; `system` is a step of the order.
 */
export const messageAuthor = pgEnum('message_author', ['buyer', 'seller', 'owner', 'system'])

/** Messages are never edited nor deleted. Plain text: it is never rendered as HTML. */
export const messages = pgTable(
  'messages',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    orderId: integer()
      .notNull()
      .references(() => orders.id),
    author: messageAuthor().notNull(),
    /** Empty only for `system`. */
    authorId: text().references(() => users.id),
    text: text().notNull(),
    /** Made up by the browser for each message, so sending it again is the same message. */
    requestKey: uuid(),
    /** The clock when the row is written, not when its transaction began: it grows with the id. */
    createdAt: timestamp({ withTimezone: true })
      .notNull()
      .default(sql`clock_timestamp()`),
  },
  (table) => [
    index('messages_order_idx').on(table.orderId, table.id),
    unique('messages_request_unique').on(table.orderId, table.authorId, table.requestKey),
    check('messages_text_length', sql`char_length(text) BETWEEN 1 AND 1000`),
    check('messages_system_has_no_author', sql`(author = 'system') = (author_id IS NULL)`),
  ],
)
