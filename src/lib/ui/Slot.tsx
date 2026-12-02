// The item slot (class `islot`): the framed square around an item picture, on every page.
import type { CSSProperties, ReactNode } from 'react'

/**
 * An item slot. `size` is the CSS class that gives width, height and corner radius (`s-card`,
 * `hm-s-top`, `at-slot`…). `tone` is the medal frame (gold, silver, bronze) or the item's own
 * bronze (`br`). Without a picture the well stays empty.
 */
export function Slot({
  size,
  tone,
  src,
  alt = '',
  well,
  children,
}: {
  size: string
  tone?: 'mg' | 'ms' | 'mb' | 'br'
  src?: string | null
  alt?: string
  /** Paints the well itself (the kit pieces cut out of the kit picture). */
  well?: CSSProperties
  children?: ReactNode
}) {
  return (
    <span className={['islot', tone, size].filter(Boolean).join(' ')}>
      <span className="in" style={well}>
        {src ? <img src={src} alt={alt} /> : null}
        {children}
      </span>
    </span>
  )
}
