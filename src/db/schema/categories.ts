// Table `categories`: Cupons, Pérolas, Pets… plus "Roupas" (decision 51). Data, not code: the
// owner can add one. Shared by every game server.
import { integer, pgTable, text } from 'drizzle-orm/pg-core'
import { timestamps } from './columns'

/** Item categories. `icon` names the prototype icon; empty while none is approved ("Roupas"). */
export const categories = pgTable('categories', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  icon: text(),
  sortOrder: integer().notNull().default(0),
  ...timestamps,
})
