'use client'
// Site header, with the words and order of the artboards: "Entrar com Discord" for a visitor, the
// account (AccountMenu.tsx) for who is logged in. The three-line button opens the menu: a dropdown
// on the home from 431 to 999 px, a list under the header on phones and inner screens (shell.css
// decides by width and page).
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useId, useRef, useState } from 'react'
import type { AccountSummary } from '@/features/auth/domain/account'
import { loginHref } from '@/features/auth/domain/return-path'
import { DiscordIcon } from '@/lib/ui/icons'
import { AccountChip, AccountRows } from './AccountMenu'
import { BrandMark, CloseIcon, MenuIcon } from './icons'
import { ThemeButton } from './ThemeButton'
import { useDismiss } from './use-dismiss'

/** The three home sections of the nav; the sections themselves arrive with the home (1.5). */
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

/** The header of every page. `account` is who is logged in; null for a visitor. */
export function SiteHeader({ account }: { account: AccountSummary | null }) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const headerRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, close, headerRef, buttonRef)
  const loginLink = useLoginHref()
  const onPurchases = usePathname() === '/minhas-compras' ? 'page' : undefined

  return (
    <header className="it-hd" ref={headerRef}>
      <div className="it-hd-in">
        <Link href="/" className="it-brand">
          <BrandMark />
          <span>Lojinha do Cafezin</span>
        </Link>
        <nav className="it-nav" aria-label="Menu principal">
          {sections.map((section) => (
            <Link key={section.href} href={section.href} className="lnk">
              {section.label}
            </Link>
          ))}
        </nav>
        <span className="it-sp" />
        <ThemeButton />
        <Link href="/minhas-compras" className="lnk it-hd-wide" aria-current={onPurchases}>
          Minhas compras
        </Link>
        {account ? (
          <AccountChip account={account} onOpen={close} />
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
          <Link key={section.href} href={section.href} onClick={close}>
            {section.label}
          </Link>
        ))}
        <Link href="/minhas-compras" className="it-mx" aria-current={onPurchases} onClick={close}>
          Minhas compras
        </Link>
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
