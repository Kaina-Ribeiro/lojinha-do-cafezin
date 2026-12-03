'use client'
// The chat of the order (pd-chat of Pedido.dc.html). The artboard is the buyer's side; the seller and the
// owner get the same box with the buyer's name on it [proposal].
import { Fragment, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { initialOf } from '@/features/auth/domain/account'
import { dateText, dayText, timeText } from '@/lib/dates'
import { CheckIcon } from '@/lib/ui/icons'
import { cleanMessage, isGoodStep, MAX_MESSAGE_LENGTH, type ChatMessage } from '../domain/messages'
import { isWithinHours } from '../domain/order-page'
import type { OrderPage } from '../server/order-page'
import { LockIcon, SendIcon, WarningIcon } from './icons'
import { useChat } from './use-chat'

const STORE = 'Lojinha do Cafezin'

/** The round mark with a letter; `online` adds the green dot. */
function Avatar({ name, big, online }: { name: string; big?: boolean; online?: boolean }) {
  return (
    <span className={big ? 'pd-av pd-av-l' : 'pd-av pd-av-s'} aria-hidden="true">
      {initialOf(name)}
      {online ? <i /> : null}
    </span>
  )
}

function Message({ message, name }: { message: ChatMessage; name: string }) {
  const time = timeText(message.createdAt)
  if (message.author === 'system') {
    const good = isGoodStep(message.text)
    return (
      <p className={good ? 'pd-evt' : 'pd-evt is-plain'}>
        {good ? (
          <span className="pd-evt-i">
            <CheckIcon size={16} width={2.6} />
          </span>
        ) : null}
        <strong>{message.text}</strong>
        <span className="pd-time">{time}</span>
      </p>
    )
  }
  return (
    <div className={message.mine ? 'pd-msg is-me' : 'pd-msg is-them'}>
      {message.mine ? null : <Avatar name={name} />}
      <div>
        <p className="pd-bub">{message.text}</p>
        <p className="pd-meta">
          {message.mine ? 'Você' : name} · {time}
        </p>
      </div>
    </div>
  )
}

/** The chat; it keeps itself up to date while the page is open. */
export function OrderChat({ order }: { order: OrderPage }) {
  const { messages, now, send } = useChat(order.number, order.messages, order.now)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const log = useRef<HTMLDivElement>(null)
  /** Whoever scrolled up to read is not pulled down by a new message. */
  const atEnd = useRef(true)

  const isBuyer = order.viewer === 'buyer'
  const other = isBuyer ? order.sellerName : order.buyerName
  const open = order.chatHours === null || isWithinHours(now, order.chatHours)
  const names = { buyer: order.buyerName, seller: order.sellerName, owner: STORE, system: '' }
  const last = messages.at(-1)

  useLayoutEffect(() => {
    const box = log.current
    if (box && atEnd.current) box.scrollTop = box.scrollHeight
  }, [last?.id])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = cleanMessage(draft)
    if (text === null || sending) return
    setSending(true)
    atEnd.current = true
    const problem = await send(text)
    setSending(false)
    setError(problem)
    // What was typed while it was being sent stays.
    if (!problem) setDraft((current) => (current === draft ? '' : current))
  }

  return (
    <section className="fl-card pd-chat" aria-labelledby="h-chat">
      <div className="pd-chat-hd">
        <Avatar name={other} big online={isBuyer && open} />
        <span className="pd-who">
          <strong id="h-chat">{other}</strong>
          <span>{isBuyer ? STORE : 'Comprador'}</span>
        </span>
        <span className="pd-tag">Chat do pedido</span>
      </div>
      <div
        className="pd-log"
        role="log"
        aria-live="polite"
        aria-label={`Conversa do pedido ${order.number}`}
        tabIndex={0}
        ref={log}
        onScroll={({ currentTarget: box }) => {
          atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < 40
        }}
      >
        <p className="pd-safe">
          <LockIcon />
          <span>
            <strong>Nunca pedimos senha.</strong> Só o nick do personagem.
          </span>
        </p>
        <p className="pd-sub">Cada passo do pedido aparece no mesmo lugar da conversa.</p>
        {messages.map((message, index) => {
          const before = messages[index - 1]
          const newDay = !before || dateText(before.createdAt) !== dateText(message.createdAt)
          return (
            <Fragment key={message.id}>
              {newDay ? (
                <p className="pd-day">
                  <span>{dayText(message.createdAt, now)}</span>
                </p>
              ) : null}
              <Message message={message} name={names[message.author]} />
            </Fragment>
          )
        })}
      </div>
      {isBuyer && !open ? <p className="pd-off">{order.chatHours?.notice}</p> : null}
      {error ? (
        <p className="pd-err" role="alert">
          <WarningIcon />
          {error}
        </p>
      ) : null}
      <form className="pd-form" onSubmit={onSubmit}>
        <label className="pd-sr" htmlFor="pd-in">
          {isBuyer ? 'Mensagem para o vendedor' : 'Mensagem para o comprador'}
        </label>
        <input
          id="pd-in"
          className="pd-in"
          type="text"
          placeholder={isBuyer ? 'Escreva para o vendedor' : 'Escreva para o comprador'}
          autoComplete="off"
          maxLength={MAX_MESSAGE_LENGTH}
          enterKeyHint="send"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="submit"
          className="pd-send"
          aria-label="Enviar mensagem"
          disabled={sending || cleanMessage(draft) === null}
        >
          <SendIcon />
        </button>
      </form>
    </section>
  )
}
