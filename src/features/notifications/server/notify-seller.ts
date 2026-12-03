import 'server-only'

// Tells the seller on Discord that an order was paid (decisions 24 and 43). The only file that talks to
// the webhook.
import { imageUrl } from '@/features/media/server/images'
import { env } from '@/lib/env'
import { paidNotice, type PaidOrder } from '../domain/paid-notice'

const TIMEOUT_MS = 5_000

/**
 * Sends the message to the seller's channel. It never throws and tries once: a failure only leaves a line in
 * the log, and the order is in the site all the same. Without `DISCORD_WEBHOOK_PEDIDOS` it does nothing.
 *
 * Call it once, after the order is paid for everybody (src/features/orders/server/pay.ts).
 */
export async function notifySeller(
  order: Omit<PaidOrder, 'picture'> & { itemImageKey: string | null },
  timeoutMs = TIMEOUT_MS,
): Promise<void> {
  if (!env.orderWebhookUrl) return
  try {
    const picture = order.itemImageKey && imageUrl(order.itemImageKey, 'thumb')
    const answer = await fetch(env.orderWebhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(paidNotice({ ...order, picture }, env.siteUrl)),
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    })
    await answer.body?.cancel()
    if (!answer.ok) logFailure(order.number, `Discord answered ${answer.status}`)
  } catch (error) {
    // Only the kind of error: a message could have the address, which is the secret.
    logFailure(order.number, error instanceof Error ? error.name : 'unknown error')
  }
}

const logFailure = (number: number, reason: string) =>
  console.error(`[notifications] the seller was not told about order ${number}: ${reason}`)
