// Table `users`: one row per login account (buyer, seller or owner). Kept minimal until phase 2:
// the columns other than `role` carry Better Auth's core user field names (id, name, email,
// emailVerified, image, createdAt, updatedAt), so its Drizzle adapter can use this table as is.
// Sessions and linked Discord/Google accounts are Better Auth tables, added in phase 2.
import { sql } from 'drizzle-orm'
import { boolean, pgEnum, pgTable, text } from 'drizzle-orm/pg-core'
import { timestamps } from './columns'

/** Who the account is: `buyer` (default), `seller` (Neru) or `owner` (the store owner). */
export const userRole = pgEnum('user_role', ['buyer', 'seller', 'owner'])

/** Login accounts. `name` is the display name, `image` the avatar URL (dia 0 `avatarUrl`). */
export const users = pgTable('users', {
  id: text()
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  role: userRole().notNull().default('buyer'),
  ...timestamps,
})
