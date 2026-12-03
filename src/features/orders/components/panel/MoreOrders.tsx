'use client'
// "Mostrar mais pedidos" [proposal], after the words of "Mostrar mais compradores": the list grows in place.
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { panelHref, type PanelAddress } from '../../domain/panel'

/** The link after the list of `count` orders; the focus goes to the first one it brought. */
export function MoreOrders({
  address,
  count,
  more,
}: {
  address: PanelAddress
  count: number
  more: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  const before = useRef<number | null>(null)
  useEffect(() => {
    if (before.current === null || count <= before.current) return
    const rows = box.current!.parentElement!.querySelectorAll<HTMLElement>('.pn-list .pn-next')
    rows[before.current]?.focus()
    before.current = null
  }, [count])
  return (
    <div ref={box}>
      {more ? (
        <Link
          className="pn-btn2 pn-more"
          href={panelHref({ ...address, pages: address.pages + 1 })}
          replace
          scroll={false}
          prefetch={false}
          onClick={() => {
            before.current = count
          }}
        >
          Mostrar mais pedidos
        </Link>
      ) : null}
    </div>
  )
}
