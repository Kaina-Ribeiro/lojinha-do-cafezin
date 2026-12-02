// Any unknown address, and every notFound() call: status 404 inside the site's header and footer.
// Texts approved by the owner on 2026-12-02. A Server Component, since Next.js sends the root
// not-found with every route.
import Link from 'next/link'
import { StatusMessage } from '@/features/shell/components/StatusMessage'

/** The 404 page. */
export default function NotFound() {
  return (
    <StatusMessage
      title="Página não encontrada"
      text="Esse endereço não existe ou mudou."
      action={
        <Link href="/" className="btn btn-cta btn-lg">
          Voltar para a loja
        </Link>
      }
    />
  )
}
