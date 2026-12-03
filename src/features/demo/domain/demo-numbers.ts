// The ratings and weekly sales drawn in the approved prototype (Main.dc.html, HomeCelular.dc.html
// and Catalogo.dc.html), by item slug. Made-up numbers: only demo mode shows them, through
// features/catalog/server/numbers.ts, and nothing writes them to the database. Items the prototype
// gives no number to are not here.
import type { Movement, Rating, WeekNumbers } from '@/features/catalog/domain/numbers'

export type DemoNumbers = { rating: Rating; week?: WeekNumbers }

const rated = (average: number, count: number): DemoNumbers => ({ rating: { average, count } })

const ranked = (
  average: number,
  count: number,
  sales: number,
  movement: Movement | null,
): DemoNumbers => ({ rating: { average, count }, week: { sales, movement } })

export const demoNumbers: Record<string, DemoNumbers> = {
  // The ranking, from the 1st to the 8th place.
  'cupons-pacote-com-1000': ranked(4.9, 37, 41, null),
  'perola-de-dano-nivel-4': ranked(5, 21, 23, { kind: 'up', places: 1 }),
  'pet-bugou-pequeno-3-estrelas': ranked(4.8, 14, 19, { kind: 'up', places: 3 }),
  'coroa-de-penas-feminino': ranked(4.9, 9, 15, { kind: 'down', places: 1 }),
  'super-faca-do-bakufu': ranked(4.9, 11, 12, { kind: 'new' }),
  'pedra-de-fortalecimento-nivel-5': ranked(4.9, 52, 11, { kind: 'down', places: 2 }),
  'dom-de-anjo': ranked(5, 8, 9, { kind: 'same' }),
  'kit-bakufu-feminino-completo': ranked(5, 6, 6, { kind: 'up', places: 2 }),

  // The other cards, in the order of the showcase.
  'princesa-risonha-feminino': rated(4.9, 12),
  'perola-de-super-dano-nivel-3': rated(5, 7),
  'bau-de-cartao-tauren': rated(4.8, 15),
  'pet-germine-verde-3-estrelas': rated(5, 4),
  'guerreiro-demonio-masculino': rated(4.8, 9),
  'pedra-de-composicao-suzaku-nivel-5': rated(4.9, 23),
  'pedra-do-embelezamento': rated(4.9, 18),
  'super-cesto-de-frutas-de-newton': rated(4.7, 5),
  'bravo-mago-feminino': rated(5, 6),
  'perola-de-super-dano-nivel-2': rated(4.9, 10),
  'bau-de-cartao-do-lobo-demoniaco': rated(4.9, 11),
  'pocao-de-exp-nivel-4': rated(4.8, 20),
  'mascara-da-tribo-masculino': rated(4.8, 4),
  'bugou-mistico': rated(4.9, 8),
  'bau-de-cartao-do-rei-bugou': rated(5, 26),
  'pedra-de-composicao-dragao-verde-nivel-5': rated(4.9, 19),
}
