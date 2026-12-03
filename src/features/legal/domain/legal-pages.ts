// The three legal pages, with the words of Termos, Reembolso and Privacidade.dc.html, in the order of
// their tabs and of the footer.

/** One legal page: where it is and what its top says. */
export const legalPages = {
  terms: {
    path: '/termos',
    title: 'Termos de compra',
    lead: 'As regras para comprar na Lojinha do Cafezin.',
  },
  refund: {
    path: '/reembolso',
    title: 'Política de reembolso',
    lead: 'Quando o valor volta e como pedir.',
  },
  privacy: {
    path: '/privacidade',
    title: 'Privacidade',
    lead: 'Quais dados a loja guarda e para quê.',
  },
} as const

export type LegalPageName = keyof typeof legalPages

/** The line under the title: the day, in Brazil, the text on screen was saved. */
export function versionLine(updatedAt: Date): string {
  const day = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeZone: 'America/Sao_Paulo',
  }).format(updatedAt)
  return `Versão de ${day}`
}
