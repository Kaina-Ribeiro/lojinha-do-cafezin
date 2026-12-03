// The people of the store as the owner sees them, and why a change to one is refused.
import type { Role } from './account'

/** One line of "Pessoas". */
export type PersonLine = {
  id: string
  name: string
  /** Null for an account whose provider gave no verified e-mail. */
  email: string | null
  /** "Conta do Discord", "Conta do Google" or "Conta de teste". */
  source: string
  role: Role
  deactivated: boolean
  /** The owner who is looking: the own role and account are changed only by another owner. */
  isYou: boolean
}

/** The roles with their words, in the order of the choice. */
export const ROLE_LABELS: readonly { role: Role; label: string }[] = [
  { role: 'buyer', label: 'Comprador' },
  { role: 'seller', label: 'Vendedora' },
  { role: 'owner', label: 'Dona' },
]

/** Why nothing was changed. `self` also keeps the last owner: whoever asks is an owner, and stays one. */
export type PersonRefusal = 'self'

/** The sentence of a refusal. */
export const personRefusalText: Record<PersonRefusal, string> = {
  self: 'Você não pode mudar a sua própria conta. Peça para outra dona.',
}
