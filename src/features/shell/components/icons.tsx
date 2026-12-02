// The inline SVG icons of the header and footer, copied from the artboards (Main.dc.html,
// HomeCelular.dc.html). Inline SVG needs no image request, so the CSP stays untouched.

/** The store mark: the orange tile with the dotted arc (header and footer). */
export function BrandMark() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="0" y="0" width="40" height="40" rx="11" fill="#FF8A3D" />
      <path
        d="M9 30Q17 6 31 19"
        fill="none"
        stroke="#1C1A48"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="0.1 4.6"
      />
      <circle cx="9" cy="30" r="3.2" fill="#1C1A48" />
      <circle cx="31.5" cy="20" r="2.6" fill="#1C1A48" />
    </svg>
  )
}

/** Discord's mark, in Discord's blurple, before "Entrar com Discord". */
export function DiscordIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M8.5 6.5c2.3-.8 4.7-.8 7 0l1.8.7c1.6 2.6 2.3 5.4 2.2 8.6c-1.2 1.2-2.7 2-4.3 2.4l-.9-1.6M8.5 6.5l-1.8.7C5.1 9.8 4.4 12.6 4.5 15.8c1.2 1.2 2.7 2 4.3 2.4l.9-1.6M7.6 15.6c2.9 1.4 5.9 1.4 8.8 0"
        fill="none"
        stroke="#5865F2"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Moon: shown in the light theme (the button switches to dark). */
export function MoonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Sun: shown in the dark theme (the button switches to light). */
export function SunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Three lines: opens the menu. */
export function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** A cross: closes the menu (phone and inner screens). */
export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
