'use client'
// The logged-in person in the header (Checkout.dc.html): the chip of wide screens and the row of
// the phone menu. The artboards draw no way out, so the chip opens a small menu with "Sair" and the
// phone menu gets one more row [proposal].
import { useCallback, useId, useRef, useState } from 'react'
import type { AccountSummary } from '@/features/auth/domain/account'
import { logOut } from '@/features/auth/server/actions'
import { useDismiss } from './use-dismiss'

function LogOutButton() {
  return (
    <form action={logOut}>
      <button type="submit" className="fl-out">
        Sair
      </button>
    </form>
  )
}

/** The round mark with the first letter of the name. */
function Avatar({ initial }: { initial: string }) {
  return (
    <span className="fl-acc-av" aria-hidden="true">
      {initial}
    </span>
  )
}

/**
 * The chip with the person's name; a click opens the menu with "Sair" and calls `onOpen`, which closes
 * the header's other menu (both show on the home from 768 to 999 px).
 */
export function AccountChip({ account, onOpen }: { account: AccountSummary; onOpen: () => void }) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, close, boxRef, buttonRef)
  return (
    <div className="fl-acc-box it-hd-wide" ref={boxRef}>
      <button
        ref={buttonRef}
        type="button"
        className="fl-acc"
        onClick={() => {
          setOpen(!open)
          onOpen()
        }}
        aria-expanded={open}
        aria-controls={menuId}
      >
        <Avatar initial={account.initial} />
        <span className="fl-acc-n">{account.name}</span>
        <span className="sr-only">, sua conta</span>
      </button>
      <div id={menuId} className="fl-acc-drop" hidden={!open}>
        <LogOutButton />
      </div>
    </div>
  )
}

/** The last rows of the phone menu: who is logged in, and "Sair". */
export function AccountRows({ account }: { account: AccountSummary }) {
  return (
    <div className="it-mx">
      <a className="fl-acc-m">
        <Avatar initial={account.initial} />
        <span className="fl-acc-n">{account.name}</span>
        <small>{account.source}</small>
      </a>
      <LogOutButton />
    </div>
  )
}
