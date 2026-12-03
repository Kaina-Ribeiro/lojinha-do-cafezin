// The postmark of a letter: until when it should be sent, with the time that is left as the circle's strong
// part, or when it was sent.
import { stampOf, type Stamp } from '../../domain/panel'
import type { PanelOrder } from '../../server/panel'

/** Of the circle, in the units of its drawing. */
const RADIUS = 60
const AROUND = 2 * Math.PI * RADIUS

/** The third line. A small stamp (CSS `.w`) keeps "18 min" of "faltam 18 min", and only "atrasado". */
function TimeLeft({ prefix, rest, tone }: Stamp) {
  if (prefix === '') return rest
  return tone === 'is-late' ? (
    <>
      {prefix}
      <span className="w"> {rest}</span>
    </>
  ) : (
    <>
      <span className="w">{prefix} </span>
      {rest}
    </>
  )
}

/** The wave and the circle with its three lines. */
export function Postmark({ order, now }: { order: PanelOrder; now: string }) {
  const stamp = stampOf(order, now)
  return (
    <div className={order.status === 'cancelled' ? 'pn-mark is-word' : 'pn-mark'}>
      <svg className="pn-wave" viewBox="0 0 74 60" aria-hidden="true">
        <path
          d="M2 8q9-7 18 0t18 0t18 0t16 0M2 23q9-7 18 0t18 0t18 0t16 0M2 38q9-7 18 0t18 0t18 0t16 0M2 53q9-7 18 0t18 0t18 0t16 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <div className="pn-stamp">
        <svg viewBox="0 0 138 138" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="69" cy="69" r={RADIUS} strokeWidth="7" opacity=".2" />
          {stamp.part > 0 ? (
            <circle
              cx="69"
              cy="69"
              r={RADIUS}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${AROUND * stamp.part} ${AROUND}`}
              transform="rotate(-90 69 69)"
            />
          ) : null}
        </svg>
        <p>
          {stamp.top} <strong>{stamp.main}</strong> <span>{TimeLeft(stamp)}</span>
        </p>
      </div>
    </div>
  )
}
