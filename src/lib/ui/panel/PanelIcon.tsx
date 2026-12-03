// The line icons of the panel, with the paths of prototipo/painel/painel.js (P). One per line, by name.
const PATHS = {
  back: 'M15 6l-6 6l6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
  down: 'M6 9l6 6l6-6',
  forward: 'M9 6l6 6l-6 6',
  mail: 'M5.5 5.5h13A2.5 2.5 0 0 1 21 8v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16V8a2.5 2.5 0 0 1 2.5-2.5zM4 7.5l8 5.5l8-5.5',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-4-4',
  store: 'M4 10v9.5h16V10M3 8l2-4h14l2 4a3 3 0 0 1-6 0a3 3 0 0 1-6 0a3 3 0 0 1-6 0zM10 19.5v-5h4v5',
  up: 'M6 15l6-6l6 6',
  x: 'M6 6l12 12M18 6L6 18',
} as const

/** The name of an icon of the panel. */
export type PanelIconName = keyof typeof PATHS

/** One icon in the text's colour; `width` is how thick its line is. */
export function PanelIcon({
  name,
  size = 20,
  width = 1.9,
}: {
  name: PanelIconName
  size?: number
  width?: number
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={PATHS[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
