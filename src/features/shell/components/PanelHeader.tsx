'use client'
// The menu of the panel: beside the page from 1024 px on, with the pages of "Loja" under their section; a header
// below that, and up to 699 px its links are the bar at the bottom of the screen, under the thumb (panel.css).
import { Fragment } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { AccountSummary } from '@/features/auth/domain/account'
import { PanelIcon } from '@/lib/ui/panel/PanelIcon'
import { currentSection, type MenuSection } from '../domain/panel-sections'
import { AccountChip } from './AccountMenu'
import { BrandMark } from './icons'
import { StoreLinks } from './StoreNav'
import { ThemeMenu } from './ThemeMenu'
import { ToSend } from './ToSend'

/** The sections this person opens; `toSend` is the number on "Pedidos". */
type Menu = { sections: MenuSection[]; toSend: number }

/** One link per section; `pages`: the section that is open also lists its own pages (drawn beside the page only). */
function Links({
  sections,
  toSend,
  iconSize,
  pages,
}: Menu & { iconSize: number; pages?: boolean }) {
  const current = currentSection(
    usePathname(),
    sections.map((section) => section.href),
  )
  return sections.map(({ href, label, icon }) => (
    <Fragment key={href}>
      <Link href={href} aria-current={href === current ? 'page' : undefined}>
        <PanelIcon name={icon} size={iconSize} />
        {label}
        {href === '/painel' ? <ToSend count={toSend} /> : null}
      </Link>
      {pages && href === current && href === '/painel/loja' ? (
        <nav className="pn-sub" aria-label="Loja">
          <StoreLinks />
        </nav>
      ) : null}
    </Fragment>
  ))
}

/** The header of every screen of the panel. */
export function PanelHeader({ account, ...menu }: Menu & { account: AccountSummary }) {
  return (
    <header className="it-hd pn-hd">
      <div className="it-hd-in">
        <Link href="/painel" className="it-brand" aria-label="Painel da Lojinha do Cafezin">
          <BrandMark />
          <span>Painel</span>
        </Link>
        <nav className="pn-nav" aria-label="Painel">
          <Links {...menu} iconSize={20} pages />
        </nav>
        <span className="it-sp" />
        <ThemeMenu />
        <Link href="/" className="lnk it-hd-wide">
          Ver a loja
        </Link>
        <AccountChip account={account} wideOnly={false} links={<Link href="/">Ver a loja</Link>} />
      </div>
    </header>
  )
}

/** The menu of the phone. */
export function PanelBar(menu: Menu) {
  return (
    <nav className="pn-bar" aria-label="Painel">
      <Links {...menu} iconSize={24} />
    </nav>
  )
}
