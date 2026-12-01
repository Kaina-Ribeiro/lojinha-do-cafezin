// Root layout: the one <html> element of the app. The real header, footer and fonts arrive
// with the store pages (task 1.5).
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

/** Default page metadata; pages override the title as they are built. */
export const metadata: Metadata = {
  title: 'Lojinha do Cafezin',
}

/** Wraps every page. The site is in Brazilian Portuguese, so `lang` is `pt-BR`. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
