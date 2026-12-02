// The body of the not-found and error pages (texts approved by the owner on 2026-12-02): a title,
// one line of text and one button, centered inside the page shell. There is no artboard for it,
// so it uses only the design system's existing classes (sec-title, sec-lead, btn-cta) and tokens.
import type { ReactNode } from 'react'

/** A centered title, text and action; `action` is the page's one button. */
export function StatusMessage({
  title,
  text,
  action,
}: {
  title: string
  text: string
  action: ReactNode
}) {
  return (
    <section
      style={{
        maxWidth: 'var(--container)',
        margin: '0 auto',
        padding: '120px 20px',
        textAlign: 'center',
      }}
    >
      <h1 className="sec-title">{title}</h1>
      <p className="sec-lead">{text}</p>
      <div style={{ marginTop: 28 }}>{action}</div>
    </section>
  )
}
