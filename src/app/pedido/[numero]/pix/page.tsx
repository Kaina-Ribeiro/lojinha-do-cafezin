// The Pix page of an order (task 3.3, the part without the charge), for who may see the order. Another
// person's order and a number that does not exist answer the same 404.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { answerAccessError, getCurrentUser } from '@/features/auth/server/session'
import { PurchaseItem } from '@/features/catalog/components/PurchaseItem'
import { PixPage } from '@/features/orders/components/PixPage'
import { parseOrderNumber } from '@/features/orders/domain/order-number'
import { getPixPage } from '@/features/orders/server/queries'

export const metadata: Metadata = { title: 'Pague com Pix', robots: { index: false } }

/** The Pix page. */
export default async function PixRoute({ params }: PageProps<'/pedido/[numero]/pix'>) {
  const { numero } = await params
  const number = parseOrderNumber(numero)
  if (number === null) notFound()
  const order = await getPixPage(await getCurrentUser(), number).catch((error) =>
    answerAccessError(error, `/pedido/${numero}/pix`),
  )
  // "Pix aprovado" and what comes after it have no screen yet (tasks 3.4 and 4.2), and nothing pays an
  // order before them.
  if (order.status !== 'awaiting_payment' && order.status !== 'expired') notFound()
  return <PixPage order={order} itemCard={<PurchaseItem item={order} />} />
}
