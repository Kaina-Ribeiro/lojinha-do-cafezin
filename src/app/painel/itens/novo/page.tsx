// "Novo item" of the panel.
import type { Metadata } from 'next'
import { answerAccessError, getCurrentUser } from '@/features/auth/server/session'
import { ItemForm } from '@/features/catalog/components/panel/ItemForm'
import { getItemFormOptions, getShelf } from '@/features/catalog/server/panel-items'

export const metadata: Metadata = { title: 'Novo item' }

/** The empty form. */
export default async function NewItemPage() {
  const user = await getCurrentUser()
  const [options, shelf] = await Promise.all([
    getItemFormOptions(user),
    getShelf(user, null),
  ]).catch((error) => answerAccessError(error, '/painel/itens/novo'))
  return <ItemForm item={null} options={options} shelf={shelf} />
}
