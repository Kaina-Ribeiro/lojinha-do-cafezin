'use client'
// The pages of "Loja": links in the panel's menu beside the page (PanelHeader.tsx) and, below 1024 px, tabs over
// the page (panel-store.css). Only one of the two menus is drawn at a time.
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { storePages } from '../domain/panel-sections'

/** One link per page of "Loja". */
export function StoreLinks() {
  const path = usePathname()
  return storePages.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={href === path ? 'page' : undefined}>
      {label}
    </Link>
  ))
}

/** How far the row scrolls before the words of its first tab reach the edge of the screen: the tab's own padding. */
const FIRST_TAB_PADDING = 12

/** The tabs over the page. On a phone they scroll sideways: the one that is open is brought into sight. */
export function StoreNav() {
  const path = usePathname()
  const tabs = useRef<HTMLElement>(null)
  useEffect(() => {
    const box = tabs.current!
    const tab = box.querySelector<HTMLElement>('[aria-current]')
    // Only the row moves, never the page.
    if (tab) box.scrollLeft = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2
  }, [path])
  // A tab that went past the left edge fades there (`is-past`), as the ones still to come do on the right.
  useEffect(() => {
    const box = tabs.current!
    const mark = () => box.classList.toggle('is-past', box.scrollLeft > FIRST_TAB_PADDING)
    mark()
    box.addEventListener('scroll', mark, { passive: true })
    return () => box.removeEventListener('scroll', mark)
  }, [])
  return (
    <nav ref={tabs} className="pn-side" aria-label="Loja">
      <StoreLinks />
    </nav>
  )
}
