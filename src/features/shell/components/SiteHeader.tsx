'use client'
// Site header, with the words and order of the artboards: "Entrar com Discord" for a visitor, the
// account (AccountMenu.tsx) for who is logged in. The three-line button opens the menu: a dropdown
// on the home from 431 to 999 px, a list under the header on phones and inner screens (shell.css
// decides by width and page). Who works in the store also gets the way to the panel.
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useId, useRef, useState } from 'react'
import type { AccountSummary } from '@/features/auth/domain/account'
import { loginHref } from '@/features/auth/domain/return-path'
import { DiscordIcon } from '@/lib/ui/icons'
import { AccountChip, AccountRows } from './AccountMenu'
import { BrandMark, CloseIcon, MenuIcon } from './icons'
import { SamePageLink } from './SamePageLink'
import { ThemeButton } from './ThemeButton'
import { ToSend } from './ToSend'
import { useDismiss } from './use-dismiss'

/** The three home sections of the nav: SamePageLink, so a second click on the same one still scrolls. */
const sections = [
  { href: '/#mais', label: 'Mais vendidos' },
  { href: '/#cats', label: 'Categorias' },
  { href: '/#como', label: 'Como funciona' },
] as const

/** The login page, coming back to the current page; on the login page itself, to its own return. */
function useLoginHref() {
  const path = usePathname()
  const params = useSearchParams()
  if (path === '/entrar') return loginHref(params.get('voltar') ?? '/')
  return loginHref(params.size > 0 ? `${path}?${params}` : path)
}

/** The way to the panel: how many orders wait to be sent, and whether this person also buys here. */
export type PanelLink = { toSend: number; buysToo: boolean }

/** "Painel" with its number, in the header, in the account's menu and in the phone's menu. */
function ToPanel({
  panel,
  className,
  onClick,
}: {
  panel: PanelLink
  className?: string
  onClick?: () => void
}) {
  return (
    <Link href="/painel" className={`pn-to-panel ${className ?? ''}`.trim()} onClick={onClick}>
      Painel
      <ToSend count={panel.toSend} />
    </Link>
  )
}

/**
 * The header of every page of the store. `account` is who is logged in, null for a visitor; `panel` is null
 * for who only buys.
 */
export function SiteHeader({
  account,
  panel,
}: {
  account: AccountSummary | null
  panel: PanelLink | null
}) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const headerRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, close, headerRef, buttonRef)
  const loginLink = useLoginHref()
  const onPurchases = usePathname() === '/minhas-compras' ? 'page' : undefined
  const buys = panel === null || panel.buysToo

  return (
    <header className="it-hd" ref={headerRef}>
      <div className="it-hd-in">
        <SamePageLink href="/" className="it-brand">
          <BrandMark />
          <span>Lojinha do Cafezin</span>
        </SamePageLink>
        <nav className="it-nav" aria-label="Menu principal">
          {sections.map((section) => (
            <SamePageLink key={section.href} href={section.href} className="lnk">
              {section.label}
            </SamePageLink>
          ))}
        </nav>
        <span className="it-sp" />
        <ThemeButton />
        {buys ? (
          <Link href="/minhas-compras" className="lnk it-hd-wide" aria-current={onPurchases}>
            Minhas compras
          </Link>
        ) : (
          <ToPanel panel={panel} className="lnk it-hd-wide" />
        )}
        {account ? (
          <AccountChip
            account={account}
            links={panel ? <ToPanel panel={panel} /> : null}
            onOpen={close}
          />
        ) : (
          <Link href={loginLink} className="btn btn-light it-hd-wide">
            <DiscordIcon />
            Entrar com Discord
          </Link>
        )}
        <button
          ref={buttonRef}
          type="button"
          className="btn it-menu"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? 'Fechar o menu' : 'Abrir o menu'}
          title="Menu"
        >
          <MenuIcon className="ic-open" />
          <CloseIcon className="ic-close" />
        </button>
      </div>
      <nav id={menuId} className="it-mnav" aria-label="Menu" hidden={!open}>
        {sections.map((section) => (
          <SamePageLink key={section.href} href={section.href} onClick={close}>
            {section.label}
          </SamePageLink>
        ))}
        {panel ? <ToPanel panel={panel} className="it-mx" onClick={close} /> : null}
        {buys ? (
          <Link href="/minhas-compras" className="it-mx" aria-current={onPurchases} onClick={close}>
            Minhas compras
          </Link>
        ) : null}
        {account ? (
          <AccountRows account={account} />
        ) : (
          <Link href={loginLink} className="btn btn-light it-mx" onClick={close}>
            <DiscordIcon />
            Entrar com Discord
          </Link>
        )}
      </nav>
    </header>
  )
}
