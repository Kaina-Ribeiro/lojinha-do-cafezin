import 'server-only'

// How often one account may ask for an order. Not per address: phones on the same carrier share one.
import type { RateLimit } from '@/lib/rate-limit'

/** "Pagar com Pix" with the form filled in. */
export const placeOrderLimit: RateLimit = { name: 'place-order', max: 15, windowSec: 600 }
