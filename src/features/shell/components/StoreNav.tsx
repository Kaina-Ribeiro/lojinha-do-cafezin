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
  return (
    <nav ref={tabs} className="pn-side" aria-label="Loja">
      <StoreLinks />
    </nav>
  )
}
