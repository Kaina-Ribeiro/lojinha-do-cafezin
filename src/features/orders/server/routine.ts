import 'server-only'

// What the orders need without anybody asking: the server starts it when it boots
// (src/instrumentation-node.ts).
import { deliverShippedOrders } from './deliver'
import { expireOrders } from './expire'

/** How long after one run the next one starts. */
const EVERY_MS = 60_000

/**
 * Expires the unpaid orders and delivers the ones nobody confirmed, now and then every minute, one run
 * at a time, for as long as the server lives.
 */
export function startOrderRoutine(): void {
  const run = async () => {
    await expireOrders().catch((error) => console.error('[orders] the expiry failed:', error))
    await deliverShippedOrders().catch((error) =>
      console.error('[orders] the automatic delivery failed:', error),
    )
    setTimeout(run, EVERY_MS).unref()
  }
  void run()
}
