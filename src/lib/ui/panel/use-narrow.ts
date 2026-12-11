'use client'
// Whether the page of the panel is one column (panel-items.css): there the open item is a sheet over the page,
// and not the parchment beside the bag. It is on a narrow screen and, from 1024 px on, where the menu beside the
// page leaves less than 900 px for it.
import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 899px), (min-width: 1024px) and (max-width: 1199px)'

function subscribe(changed: () => void) {
  const media = matchMedia(QUERY)
  media.addEventListener('change', changed)
  return () => media.removeEventListener('change', changed)
}

/** False on the server: the page is drawn for the computer, and the CSS does the rest until React is there. */
export const useNarrow = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(QUERY).matches,
    () => false,
  )
