'use client'
// The phone's buy bar: fixed at the bottom from the top of the page, so it keeps no room of its own at
// the end, and slides out when the footer is about to come in (it would cover the last lines). Only a
// class changes; the slide is a `transform` in item-page.css. Without IntersectionObserver it stays.
import { useEffect, useState, type ReactNode } from 'react'

/** How far below the screen the footer counts as arriving: the bar's height, with some spare. */
const BAR_ROOM = '120px'

export function BuyBarFrame({ children }: { children: ReactNode }) {
  const [atFooter, setAtFooter] = useState(false)
  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      ([entry]) => setAtFooter(entry?.isIntersecting ?? false),
      {
        rootMargin: `0px 0px ${BAR_ROOM} 0px`,
      },
    )
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])
  return (
    // Away, it is `inert`: the keyboard does not land on a button that is off the screen.
    <div
      className={atFooter ? 'it-bar is-away' : 'it-bar'}
      role="region"
      aria-label="Comprar"
      inert={atFooter}
    >
      {children}
    </div>
  )
}
