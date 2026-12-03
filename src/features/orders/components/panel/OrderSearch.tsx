'use client'
// The search of "Todos", on the server: it looks at every order, not only at the ones on the screen.
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { PanelIcon } from '@/lib/ui/panel/PanelIcon'
import { MAX_NICK_LENGTH } from '../../domain/checkout'
import { panelHref } from '../../domain/panel'

/** Long enough to type the next letter. */
const WAIT_MS = 300

/** The field. `search` is what the list on the screen was looked for with. */
export function OrderSearch({ search }: { search: string }) {
  const router = useRouter()
  const [typed, setTyped] = useState(search)
  const text = typed.trim()

  useEffect(() => {
    if (text === search) return
    const timer = setTimeout(
      () => router.replace(panelHref({ view: 'all', search: text }), { scroll: false }),
      WAIT_MS,
    )
    return () => clearTimeout(timer)
  }, [text, search, router])

  return (
    <div className="pn-search">
      <PanelIcon name="search" size={18} width={2.2} />
      <input
        className="pn-in"
        type="search"
        enterKeyHint="search"
        placeholder="Nick ou número do pedido"
        aria-label="Buscar pedido"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={MAX_NICK_LENGTH}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        // The list is already on its way: on a phone, Enter takes the keyboard from over it.
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          if (matchMedia('(pointer: coarse)').matches) event.currentTarget.blur()
        }}
      />
    </div>
  )
}
