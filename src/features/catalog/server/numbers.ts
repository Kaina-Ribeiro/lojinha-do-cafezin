import 'server-only'

// The one place ratings and weekly sales come from. Their tables do not exist yet, so a store shows
// none; in demo mode (`DEMO_MODE=1`, which production refuses to start with, src/lib/env.ts) it
// shows the prototype's numbers (decided on 2026-12-02). `orders` (phase 3) and `reviews` (phase 5) replace the
// body of this function; nothing else has to change.
import { demoNumbers } from '@/features/demo/domain/demo-numbers'
import { env } from '@/lib/env'
import type { Rating, WeekNumbers } from '../domain/numbers'

/** The rating and the last 7 days of an item or kit; each is null when there is none to show. */
export function itemNumbers(slug: string): { rating: Rating | null; week: WeekNumbers | null } {
  const numbers = env.demoMode && Object.hasOwn(demoNumbers, slug) ? demoNumbers[slug] : undefined
  return { rating: numbers?.rating ?? null, week: numbers?.week ?? null }
}
