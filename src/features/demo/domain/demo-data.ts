// The demo data of the approved prototype (prototipo/pranchetas, canvas version 88), written by
// `pnpm seed` (../server/seed.ts). Pure data: tests and later tasks read the same lists. Names,
// prices, qualities, levels, stock and attributes are the prototype's exact words; the few values
// the prototype does not show are marked [proposal] and listed in the PR of task 1.3.
import type { AppEnv } from '@/lib/env'
import { demoLegalTexts } from './demo-legal-texts'

/** Item quality, as in `items.quality`. */
export type DemoQuality = 'common' | 'rare' | 'excellent' | 'epic'

/** One attribute line of the item page, as in `items.attributes`. */
export type DemoAttribute = { label: string; value: string }

/**
 * An image of the prototype: a file name inside `prototipo/imagens/` (the `/_blob/<id>` the
 * artboards reference). The seed stores it through saveImage().
 */
export type DemoImage = string

export type DemoCategory = {
  slug: string
  name: string
  /** The icon the home's category row shows; `null` while none is approved ("Roupas"). */
  icon: DemoImage | null
}

export type DemoItem = {
  slug: string
  name: string
  categorySlug: string
  quality: DemoQuality
  level: number | null
  attributes: DemoAttribute[]
  saleUnit: string | null
  priceCents: number
  stock: number
  image: DemoImage | null
  active: boolean
  rankingPosition: number | null
}

export type DemoKitPiece = { slug: string; role: 'outfit' | 'hat' | 'weapon' }

export type DemoKit = Omit<DemoItem, 'stock'> & { pieces: DemoKitPiece[] }

export type DemoUser = {
  name: string
  email: string
  role: 'buyer' | 'seller' | 'owner'
}

/**
 * "Em estoque" without a number on the card: the prototype never says how many [proposal].
 * Above any "Restam N" the cards show, so these items read as plenty in stock.
 */
export const IN_STOCK = 100

/** The one game server of v1 (decision 27). */
export const demoGameServer = { slug: 'dd-classico', name: 'DD Clássico' } as const

/** The three accounts, one per role. Neru's is linked to the seller profile. */
export const demoUsers: DemoUser[] = [
  // The owner is "a Café" in the dia 0; the prototype shows no owner name [proposal].
  { name: 'Café', email: 'dona@lojinha.test', role: 'owner' },
  { name: 'Neru', email: 'neru@lojinha.test', role: 'seller' },
  // The buyer logged in on "Minhas compras".
  { name: 'Rafa_DD', email: 'comprador@lojinha.test', role: 'buyer' },
]

/** Who bought the demo orders; the nick is the account's name, as in the artboards. */
export const demoBuyer = { email: 'comprador@lojinha.test', nick: 'Rafa_DD' } as const

/** The seller of every demo item, and the e-mail of the account linked to it. */
export const demoSeller = { name: 'Neru', userEmail: 'neru@lojinha.test' } as const

/**
 * The 9 categories of the home's category row, in its order, with the icon each one shows,
 * plus "Roupas" (decision 51), which has no approved icon and stays hidden without active items.
 */
export const demoCategories: DemoCategory[] = [
  { slug: 'cupons', name: 'Cupons', icon: '630ff451ae758035a6babaf997d2c99e.webp' },
  { slug: 'perolas', name: 'Pérolas', icon: '13a0278ba828b8f483903410c421946b.png' },
  { slug: 'pets', name: 'Pets', icon: '38b8ed03681f1d2a8db7bd011c73eded.webp' },
  { slug: 'figuras', name: 'Figuras', icon: '150cfd6737fcd43908e847bcdda27b25.webp' },
  { slug: 'armas', name: 'Armas', icon: '207ef55640c623ec6920d0b0de26ea97.webp' },
  { slug: 'pedras', name: 'Pedras', icon: '4d9a4f2f5a9b047c8026b80e0c886907.webp' },
  { slug: 'evolucao', name: 'Evolução', icon: '19169ab03cb6644bc53b27f09fa213c2.webp' },
  { slug: 'cartas', name: 'Cartas', icon: '4642110629b6ac487baf4261b4ca9ae9.webp' },
  { slug: 'kits', name: 'Kits', icon: 'd8f8ab2370eb2017bb20a8c7e2426573.webp' },
  { slug: 'roupas', name: 'Roupas', icon: null },
]

const type = (value: string): DemoAttribute => ({ label: 'Tipo', value })
const figure = (who: 'feminino' | 'masculino'): DemoAttribute[] => [
  type('Figura'),
  { label: 'Para', value: `personagem ${who}` },
]
const damagePearl: DemoAttribute[] = [type('Pérola'), { label: 'Efeito', value: 'aumenta o dano' }]

/** Defaults of a showcase item; each entry below overrides what it shows. */
const item = (
  values: Pick<
    DemoItem,
    'slug' | 'name' | 'categorySlug' | 'quality' | 'priceCents' | 'stock' | 'image' | 'attributes'
  > &
    Partial<DemoItem>,
): DemoItem => ({
  level: null,
  saleUnit: null,
  active: true,
  rankingPosition: null,
  ...values,
})

/**
 * The 23 items of the showcase ("Itens à venda"), in its order; with the kit they are the
 * "24 itens à venda". `level` is the card's "Nv." and the tooltip's "Nível"; `saleUnit` is set
 * only where the prototype shows one ("Por unidade", "por pacote"). `rankingPosition` is the
 * place in "Mais vendidos" (decision 52).
 */
export const demoShowcaseItems: DemoItem[] = [
  item({
    slug: 'princesa-risonha-feminino',
    name: 'Princesa Risonha (feminino)',
    categorySlug: 'figuras',
    quality: 'excellent',
    priceCents: 1500,
    stock: 2,
    image: '3917d7c5b4f9db2cde908a7ba87c1773.webp',
    attributes: figure('feminino'),
  }),
  item({
    slug: 'perola-de-super-dano-nivel-3',
    name: 'Pérola de Super Dano nível 3',
    categorySlug: 'perolas',
    quality: 'epic',
    level: 3,
    priceCents: 1200,
    stock: 1,
    image: '44d542c98ce7644a101ffb9eee56675e.webp',
    attributes: damagePearl,
  }),
  item({
    slug: 'bau-de-cartao-tauren',
    name: 'Baú de Cartão Tauren',
    categorySlug: 'cartas',
    quality: 'common',
    saleUnit: 'unidade',
    priceCents: 4,
    stock: IN_STOCK,
    image: '4cd0879fa40e71bb13fb990ca194b7ca.webp',
    attributes: [type('Baú de cartão')],
  }),
  item({
    slug: 'pet-germine-verde-3-estrelas',
    name: 'Pet Germine Verde, 3 estrelas',
    categorySlug: 'pets',
    quality: 'rare',
    priceCents: 2500,
    stock: 1,
    image: 'ac628bad048a18fff7a8fb812df8d53b.webp',
    attributes: [type('Pet'), { label: 'Estrelas', value: '3' }],
  }),
  item({
    slug: 'guerreiro-demonio-masculino',
    name: 'Guerreiro Demônio (masculino)',
    categorySlug: 'figuras',
    quality: 'rare',
    priceCents: 800,
    stock: 2,
    image: 'ca5698598747bbb9851a729d2f5baa3b.webp',
    attributes: figure('masculino'),
  }),
  item({
    slug: 'pedra-de-composicao-suzaku-nivel-5',
    name: 'Pedra de Composição Suzaku nível 5',
    categorySlug: 'pedras',
    quality: 'rare',
    level: 5,
    saleUnit: 'unidade',
    priceCents: 10,
    stock: IN_STOCK,
    image: '65eb864f8b01a1d7348d4bffa69cf413.webp',
    attributes: [type('Pedra de composição')],
  }),
  item({
    slug: 'pedra-do-embelezamento',
    name: 'Pedra do Embelezamento',
    categorySlug: 'evolucao',
    quality: 'rare',
    priceCents: 200,
    stock: IN_STOCK,
    image: 'f91bb7dd7469fd6ad52ae1ba907a1a76.webp',
    attributes: [type('Evolução')],
  }),
  item({
    slug: 'super-cesto-de-frutas-de-newton',
    name: 'Super Cesto de Frutas de Newton',
    categorySlug: 'armas',
    quality: 'rare',
    priceCents: 700,
    stock: 1,
    image: 'a05c673a2fe88a1de14bee1971d31b2f.webp',
    attributes: [type('Arma'), { label: 'Duração', value: '7 dias, não renovável' }],
  }),
  item({
    slug: 'bravo-mago-feminino',
    name: 'Bravo Mago (feminino)',
    categorySlug: 'figuras',
    quality: 'excellent',
    priceCents: 1200,
    stock: 3,
    image: '00a22f5550f0a7c91ebdc8aa01c56159.webp',
    attributes: figure('feminino'),
  }),
  item({
    slug: 'perola-de-super-dano-nivel-2',
    name: 'Pérola de Super Dano nível 2',
    categorySlug: 'perolas',
    quality: 'excellent',
    level: 2,
    priceCents: 900,
    stock: 1,
    image: '8427bab218a8ab014df69219e380d065.webp',
    attributes: damagePearl,
  }),
  item({
    slug: 'bau-de-cartao-do-lobo-demoniaco',
    name: 'Baú de Cartão do Lobo Demoníaco',
    categorySlug: 'cartas',
    quality: 'common',
    saleUnit: 'unidade',
    priceCents: 2,
    stock: IN_STOCK,
    image: '4f65d0775d787aa929f8af7840f3988c.webp',
    attributes: [type('Baú de cartão')],
  }),
  item({
    slug: 'pocao-de-exp-nivel-4',
    name: 'Poção de EXP nível 4',
    categorySlug: 'evolucao',
    quality: 'common',
    level: 4,
    priceCents: 50,
    stock: IN_STOCK,
    image: 'e84c07e5f07d4d87e4b65366156e2169.webp',
    attributes: [type('Evolução')],
  }),
  item({
    slug: 'mascara-da-tribo-masculino',
    name: 'Máscara da Tribo (masculino)',
    categorySlug: 'figuras',
    quality: 'rare',
    priceCents: 1000,
    stock: 1,
    image: 'e855f71050da1095db81a103a251594d.webp',
    attributes: figure('masculino'),
  }),
  item({
    slug: 'bugou-mistico',
    name: 'Bugou Místico',
    categorySlug: 'figuras',
    quality: 'common',
    priceCents: 500,
    stock: 2,
    image: '083e071fceac9aa6efee35984777e119.webp',
    attributes: [type('Figura')],
  }),
  item({
    slug: 'bau-de-cartao-do-rei-bugou',
    name: 'Baú de Cartão do Rei Bugou',
    categorySlug: 'cartas',
    quality: 'common',
    saleUnit: 'unidade',
    priceCents: 2,
    stock: IN_STOCK,
    image: '1921ec2c2ef6cfd342d7f6a9f6c52de9.webp',
    attributes: [type('Baú de cartão')],
  }),
  item({
    slug: 'pedra-de-composicao-dragao-verde-nivel-5',
    name: 'Pedra de Composição Dragão Verde nível 5',
    categorySlug: 'pedras',
    quality: 'rare',
    level: 5,
    saleUnit: 'unidade',
    priceCents: 10,
    stock: IN_STOCK,
    image: '2106242a391910371920f16b04ca59d4.webp',
    attributes: [type('Pedra de composição')],
  }),
  item({
    slug: 'perola-de-dano-nivel-4',
    name: 'Pérola de Dano nível 4',
    categorySlug: 'perolas',
    quality: 'excellent',
    level: 4,
    saleUnit: 'unidade',
    priceCents: 1800,
    stock: 3,
    image: '13a0278ba828b8f483903410c421946b.png',
    attributes: damagePearl,
    rankingPosition: 2,
  }),
  item({
    slug: 'pet-bugou-pequeno-3-estrelas',
    name: 'Pet Bugou Pequeno, 3 estrelas',
    categorySlug: 'pets',
    quality: 'rare',
    priceCents: 2000,
    stock: 1,
    image: '38b8ed03681f1d2a8db7bd011c73eded.webp',
    attributes: [type('Pet'), { label: 'Estrelas', value: '3' }, { label: 'HP', value: '2.708' }],
    rankingPosition: 3,
  }),
  item({
    slug: 'coroa-de-penas-feminino',
    name: 'Coroa de Penas (feminino)',
    categorySlug: 'figuras',
    quality: 'excellent',
    priceCents: 1500,
    stock: 2,
    image: '150cfd6737fcd43908e847bcdda27b25.webp',
    attributes: [
      type('Figura (chapéu)'),
      { label: 'Ataque', value: '5' },
      { label: 'Defesa', value: '5' },
      { label: 'Agilidade', value: '5' },
      { label: 'Sorte', value: '5' },
    ],
    rankingPosition: 4,
  }),
  item({
    slug: 'cupons-pacote-com-1000',
    name: 'Cupons, pacote com 1.000',
    categorySlug: 'cupons',
    quality: 'common',
    saleUnit: 'pacote com 1.000',
    priceCents: 600,
    stock: IN_STOCK,
    image: '630ff451ae758035a6babaf997d2c99e.webp',
    attributes: [type('Moeda do jogo'), { label: 'Quantidade', value: '1.000' }],
    rankingPosition: 1,
  }),
  item({
    // Also the kit's Arma: sold alone with the same stock (decision 45).
    slug: 'super-faca-do-bakufu',
    name: 'Super Faca do Bakufu',
    categorySlug: 'armas',
    quality: 'epic',
    priceCents: 3000,
    stock: 1,
    image: '207ef55640c623ec6920d0b0de26ea97.webp',
    attributes: [type('Arma'), { label: 'Dano', value: '1.181' }],
    rankingPosition: 5,
  }),
  item({
    slug: 'pedra-de-fortalecimento-nivel-5',
    name: 'Pedra de fortalecimento nível 5',
    categorySlug: 'pedras',
    quality: 'rare',
    level: 5,
    priceCents: 250,
    stock: IN_STOCK,
    image: '4d9a4f2f5a9b047c8026b80e0c886907.webp',
    attributes: [type('Pedra'), { label: 'Uso', value: 'fortalecer equipamento' }],
    rankingPosition: 6,
  }),
  item({
    slug: 'dom-de-anjo',
    name: 'Dom de Anjo',
    categorySlug: 'evolucao',
    quality: 'excellent',
    priceCents: 990,
    stock: 1,
    image: '19169ab03cb6644bc53b27f09fa213c2.webp',
    attributes: [type('Evolução'), { label: 'Uso', value: 'evoluir equipamento' }],
    rankingPosition: 7,
  }),
]

/**
 * The kit's Roupa and Chapéu: hidden items (decision 51 puts them in "Roupas") until the client
 * sends their real price (dia 0, question 26). The prototype only calls them "Roupa" and
 * "Chapéu": the names are [proposal], R$ 30,00 is invented for the demo (with the Super Faca's
 * R$ 30,00 they add up to the "Separado R$ 90,00"), and there is no art for them yet.
 */
export const demoKitOnlyPieces: DemoItem[] = [
  item({
    slug: 'roupa-bakufu-feminino',
    name: 'Roupa Bakufu (feminino)',
    categorySlug: 'roupas',
    quality: 'epic',
    priceCents: 3000,
    stock: 1,
    image: null,
    active: false,
    attributes: [type('Roupa'), { label: 'Personagem', value: 'feminino' }],
  }),
  item({
    slug: 'chapeu-bakufu-feminino',
    name: 'Chapéu Bakufu (feminino)',
    categorySlug: 'roupas',
    quality: 'epic',
    priceCents: 3000,
    stock: 1,
    image: null,
    active: false,
    attributes: [type('Chapéu'), { label: 'Personagem', value: 'feminino' }],
  }),
]

/** Every demo row of kind `item`: the showcase items, then the kit-only pieces. */
export const demoItems: DemoItem[] = [...demoShowcaseItems, ...demoKitOnlyPieces]

/**
 * "Kit Bakufu Feminino Completo": R$ 69,99, "Separado R$ 90,00", "Resta 1". No stock of its own
 * (decision 45): what is left is the lowest stock among the pieces.
 */
export const demoKit: DemoKit = {
  slug: 'kit-bakufu-feminino-completo',
  name: 'Kit Bakufu Feminino Completo',
  categorySlug: 'kits',
  quality: 'epic',
  level: null,
  attributes: [type('Kit')],
  saleUnit: null,
  priceCents: 6999,
  image: 'd8f8ab2370eb2017bb20a8c7e2426573.webp',
  active: true,
  rankingPosition: 8,
  pieces: [
    { slug: 'roupa-bakufu-feminino', role: 'outfit' },
    { slug: 'chapeu-bakufu-feminino', role: 'hat' },
    { slug: 'super-faca-do-bakufu', role: 'weapon' },
  ],
}

/** An order of the demo buyer. Its price, seller and stock list come from the seeded item. */
export type DemoOrder = {
  /** `orders.checkoutKey`: how the seed finds the order it wrote before. Never change one. */
  checkoutKey: string
  itemSlug: string
  quantity: number
  status: 'paid' | 'shipped' | 'delivered'
  /** How long before the seed ran it was paid. The next steps follow after `demoOrderSteps`. */
  paidMinutesAgo: number
}

const DAY = 24 * 60

/**
 * The three purchases of the `Compras` artboard, oldest first, plus one that is only paid, which the
 * `Pedido` artboard also draws [proposal: its item]. The numbers are not the artboard's (0961, 1042,
 * 1187): they come from the sequence, or a real order would one day get the same one. No demo order
 * holds stock: the demo stock is what the artboards show.
 */
export const demoOrders: DemoOrder[] = [
  {
    checkoutKey: '0d0c0a5e-0000-4000-8000-000000000001',
    itemSlug: 'kit-bakufu-feminino-completo',
    quantity: 1,
    status: 'delivered',
    paidMinutesAgo: 36 * DAY,
  },
  {
    checkoutKey: '0d0c0a5e-0000-4000-8000-000000000002',
    itemSlug: 'cupons-pacote-com-1000',
    quantity: 5,
    status: 'delivered',
    paidMinutesAgo: 21 * DAY,
  },
  {
    checkoutKey: '0d0c0a5e-0000-4000-8000-000000000003',
    itemSlug: 'pedra-de-fortalecimento-nivel-5',
    quantity: 10,
    status: 'paid',
    paidMinutesAgo: 12,
  },
  {
    checkoutKey: '0d0c0a5e-0000-4000-8000-000000000004',
    itemSlug: 'perola-de-dano-nivel-4',
    quantity: 1,
    status: 'shipped',
    paidMinutesAgo: 9,
  },
]

/** The artboard's times (14:02, 14:09, 14:11), in minutes after the payment, and what Neru writes. */
export const demoOrderSteps = {
  paid: { after: 0, reply: 'Pix aprovado! Enviando no correio agora.' },
  shipped: { after: 7, reply: 'Pronto, já está no correio. Confere aí?' },
  delivered: { after: 9, reply: null },
} as const

/**
 * The single `settings` row: the defaults agreed with the client (decisions 31 to 37 and 48 to
 * 50). The WhatsApp and Discord links have not arrived: they stay empty. The legal texts are the
 * prototype's provisional ones; the version of the terms lets people buy in local and itodev.
 */
export const demoSettings = {
  deliveryTimeText:
    'Entrega em até 30 minutos, das 9h às 23h. Fora desse horário, a partir das 9h.',
  minOrderCents: 500,
  pixExpiryMinutes: 15,
  autoConfirmDays: 3,
  businessHours: 'todos os dias, das 9h às 23h',
  opensAtHour: 9,
  closesAtHour: 23,
  offHoursNotice: 'Respondemos a partir das 9h',
  whatsappUrl: null,
  discordUrl: null,
  legalName: '50.154.862 IGOR CARVALHO DE LIMA',
  legalTaxId: '50.154.862/0001-47',
  legalCity: 'Rio de Janeiro',
  legalEmail: 'equipe@lojinhadocafezin.com.br',
  termsVersion: 1,
  ...demoLegalTexts,
} as const

/** Throws unless demo data may be written here: never in production. */
export function assertCanSeed(appEnv: AppEnv): void {
  if (appEnv === 'production') {
    throw new Error('The demo seed never runs in production (APP_ENV=production).')
  }
}
