'use client'
// Site header, logged-out state (login arrives in phase 2), with the words and order of the
// artboards. The three-line button opens the menu: a dropdown on the home from 431 to 999 px, a
// list under the header on phones and inner screens (shell.css decides by width and page).
//
// Links whose page does not exist yet ("Minhas compras", "Entrar com Discord") are <a> without
// href: HTML's placeholder link. They look the same, are not focusable and lead nowhere; each
// gets its href in the task that builds its page (typedRoutes refuses a link to a missing route).
import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { BrandMark, CloseIcon, DiscordIcon, MenuIcon } from './icons'
import { ThemeButton } from './ThemeButton'

/** The three home sections of the nav; the sections themselves arrive with the home (1.5). */
const sections = [
  { href: '/#mais', label: 'Mais vendidos' },
  { href: '/#cats', label: 'Categorias' },
  { href: '/#como', label: 'Como funciona' },
] as const

/** The header of every page. */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const headerRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // While the menu is open, Escape closes it (focus back on the button) and so does a click
  // outside the header.
  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    function onPointer(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const close = () => setOpen(false)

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
        <a className="lnk it-hd-wide">Minhas compras</a>
        <a className="btn btn-light it-hd-wide">
          <DiscordIcon />
          Entrar com Discord
        </a>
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
        <a className="it-mx">Minhas compras</a>
        <a className="btn btn-light it-mx">
          <DiscordIcon />
          Entrar com Discord
        </a>
      </nav>
    </header>
  )
}
