import 'server-only'

// Who is logged in. Every page, action and route asks here, never Better Auth directly.
import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { cache } from 'react'
import { db } from '@/db/client'
import { accounts } from '@/db/schema'
import { accountSummary, type AccountSummary, type User } from '../domain/account'
import { auth } from './auth'

/**
 * The logged-in person, or null. Reads the session and the user from the database once per request,
 * so a logout or a new role counts from the next request on.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null
  const { id, name, email, role } = session.user
  // The column is never null; Better Auth types an `input: false` field as optional.
  return { id, name, email, role: role ?? 'buyer' }
})

/** What the header shows of the logged-in person, or null. */
export const getAccountSummary = cache(async (): Promise<AccountSummary | null> => {
  const user = await getCurrentUser()
  if (!user) return null
  const linked = await db
    .select({ provider: accounts.providerId })
    .from(accounts)
    .where(eq(accounts.userId, user.id))
  return accountSummary(
    user.name,
    linked.map((account) => account.provider),
  )
})
