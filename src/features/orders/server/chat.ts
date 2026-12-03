import 'server-only'

// The answers of /api/orders/<number>/messages. The page asks every few seconds for what came after the
// last message it has, so the chat needs no connection that stays open.
import { z } from 'zod'
import { AccessError } from '@/features/auth/domain/access'
import { getCurrentUser } from '@/features/auth/server/session'
import { isSameOrigin } from '@/lib/same-origin'
import { cleanMessage, type NewMessage } from '../domain/messages'
import { parseOrderNumber } from '../domain/order-number'
import { getMessages, sendMessage } from './messages'

/** `?after=`: the id of the last message the page has. Missing is the whole chat. */
const afterId = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().max(2 ** 31 - 1))

const requestKey = z.uuid()

/** What a page sends, or null when it cannot be a message. */
function parseMessage(body: unknown): NewMessage | null {
  const sent = body as { text?: unknown; requestKey?: unknown } | null
  const text = cleanMessage(sent?.text)
  const key = requestKey.safeParse(sent?.requestKey)
  return text !== null && key.success ? { text, requestKey: key.data } : null
}

/** More than the longest message takes, even with every character escaped. */
const MAX_BODY_BYTES = 16_384

const json = (body: object, status: number) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const refuse = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })

/** Runs `answer` with the order's number; a refused access is its bare status, 401 or 403. */
async function answerFor(
  number: string,
  answer: (number: number) => Promise<Response>,
): Promise<Response> {
  try {
    // No order has the number 0: what is not a number answers like an order that does not exist.
    return await answer(parseOrderNumber(number) ?? 0)
  } catch (error) {
    if (error instanceof AccessError) return refuse(error.status)
    throw error
  }
}

/** GET: `{ messages, now }`, the ones after `?after=<id>`, oldest first, and the server's clock. */
export function readChat(request: Request, number: string): Promise<Response> {
  return answerFor(number, async (order) => {
    const user = await getCurrentUser()
    if (!user) return refuse(401)
    const after = afterId.safeParse(new URL(request.url).searchParams.get('after') ?? '0')
    if (!after.success) return refuse(400)
    const messages = await getMessages(user, order, after.data)
    return json({ messages, now: new Date().toISOString() }, 200)
  })
}

/**
 * POST `{ text, requestKey }`: 201 `{ message }`, 400 for what cannot be sent, 429 for too many. The page
 * makes up the key (uuid), one per message: the same key again answers the first message.
 */
export function writeChat(request: Request, number: string): Promise<Response> {
  return answerFor(number, async (order) => {
    if (!isSameOrigin(request)) return refuse(403)
    if (!request.headers.get('content-type')?.startsWith('application/json')) return refuse(415)
    const user = await getCurrentUser()
    // Before the body is read: nobody without a login makes the server read one.
    if (!user) return refuse(401)
    if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return refuse(413)
    const sent = parseMessage(await request.json().catch(() => null))
    if (!sent) return refuse(400)
    const message = await sendMessage(user, order, sent)
    return message ? json({ message }, 201) : refuse(429)
  })
}
