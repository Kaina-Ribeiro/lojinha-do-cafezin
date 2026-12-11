// The postmark of a letter: until when it should be sent and the time that is left, or when it was sent.
import { stampOf, type Stamp } from '../../domain/panel'
import type { PanelOrder } from '../../server/panel'

/** Letters of a last line that touches a small circle: "sem estoque", "12/11/2026". */
const WIDE = 10

/** Under the time. A small stamp has one line of it (CSS `.w`): "18 min" of "faltam 18 min", or "atrasado". */
function TimeLeft({ prefix, rest, tone }: Stamp) {
  const late = tone === 'is-late'
  return (
    <>
      {prefix ? <span className={late ? undefined : 'w'}>{prefix}</span> : null}{' '}
      <span className={late ? 'w' : undefined}>{rest}</span>
    </>
  )
}

/** The circle with its three lines. */
export function Postmark({ order, now }: { order: PanelOrder; now: string }) {
  const stamp = stampOf(order, now)
  return (
    <div className={order.status === 'cancelled' ? 'pn-stamp is-word' : 'pn-stamp'}>
      <p className={stamp.rest.length >= WIDE ? 'is-wide' : undefined}>
        {stamp.top} <strong>{stamp.main}</strong> <TimeLeft {...stamp} />
      </p>
    </div>
  )
}
