'use client'
// The chat of the order (pd-chat of Pedido.dc.html). The artboard is the buyer's side; the seller and the
// owner get the same box with the buyer's name on it [proposal].
import { Fragment, useState, type FormEvent } from 'react'
import { initialOf } from '@/features/auth/domain/account'
import { timeText } from '@/lib/dates'
import { CheckIcon } from '@/lib/ui/icons'
import { chatDays, type ChatGroup, type ShownMessage } from '../domain/chat-view'
import { cleanMessage, isGoodStep, MAX_MESSAGE_LENGTH } from '../domain/messages'
import { isWithinHours } from '../domain/order-page'
import type { OrderPage } from '../server/order-page'
import { LockIcon, SendIcon, WarningIcon } from './icons'
import { useOutbox } from './outbox'
import { useChat } from './use-chat'
import { useChatScroll } from './use-chat-scroll'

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

/** A line of the system: a step of the order. */
function Step({ step }: { step: ShownMessage }) {
  const good = isGoodStep(step.text)
  return (
    <p className={good ? 'pd-evt' : 'pd-evt is-plain'}>
      {good ? (
        <span className="pd-evt-i">
          <CheckIcon size={16} width={2.6} />
        </span>
      ) : null}
      <strong>{step.text}</strong>
      <span className="pd-time">{timeText(step.createdAt)}</span>
    </p>
  )
}

/** Messages in a row of one person, with the name and the time once, under the last one. */
function Messages({
  group,
  name,
  onRetry,
  onDiscard,
}: {
  group: ChatGroup
  name: string
  onRetry: (key: string) => void
  onDiscard: (key: string) => void
}) {
  const last = group.messages.at(-1)!
  return (
    <div className={group.mine ? 'pd-msg is-me' : 'pd-msg is-them'}>
      {group.mine ? null : <Avatar name={name} />}
      <div>
        {group.messages.map((message) => (
          <p key={message.key} className="pd-bub">
            {message.text}
          </p>
        ))}
        {last.state === 'failed' ? (
          <div className="pd-fail">
            <p role="alert">
              <WarningIcon />
              {last.problem}
            </p>
            <button type="button" onClick={() => onRetry(last.key)}>
              Tentar de novo
            </button>
            <button type="button" onClick={() => onDiscard(last.key)}>
              Descartar
            </button>
          </div>
        ) : (
          <p className="pd-meta">
            {group.mine ? 'Você' : name} ·{' '}
            {last.state === 'sending' ? 'Enviando…' : timeText(last.createdAt)}
          </p>
        )}
      </div>
    </div>
  )
}

/** The chat; it keeps itself up to date while the page is open. */
export function OrderChat({ order }: { order: OrderPage }) {
  const { messages, now } = useChat(order.number, order.messages, order.now)
  const { outbox, send, retry, discard } = useOutbox(order.number, order.viewer)
  const { log, form, onScroll, followEnd } = useChatScroll()
  const [draft, setDraft] = useState('')

  const isBuyer = order.viewer === 'buyer'
  const other = isBuyer ? order.sellerName : order.buyerName
  const open = order.chatHours === null || isWithinHours(now, order.chatHours)
  const names = { buyer: order.buyerName, seller: order.sellerName, owner: STORE, system: '' }
  const text = cleanMessage(draft)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (text === null) return
    followEnd()
    send(text)
    setDraft('')
  }
  /** The button that was pressed is gone: the focus stays in the chat. */
  function act(action: (key: string) => void, key: string) {
    action(key)
    log.current?.focus({ preventScroll: true })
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
        onScroll={onScroll}
      >
        <p className="pd-safe">
          <LockIcon />
          <span>
            <strong>Nunca pedimos senha.</strong> Só o nick do personagem.
          </span>
        </p>
        <p className="pd-sub">Cada passo do pedido aparece no mesmo lugar da conversa.</p>
        {chatDays(messages, outbox, order.viewer, now).map((day) => (
          <Fragment key={day.label}>
            <p className="pd-day">
              <span>{day.label}</span>
            </p>
            {day.groups.map((group) =>
              group.author === 'system' ? (
                <Step key={group.messages[0]!.key} step={group.messages[0]!} />
              ) : (
                <Messages
                  key={group.messages[0]!.key}
                  group={group}
                  name={names[group.author]}
                  onRetry={(key) => act(retry, key)}
                  onDiscard={(key) => act(discard, key)}
                />
              ),
            )}
          </Fragment>
        ))}
      </div>
      {isBuyer && !open ? <p className="pd-off">{order.chatHours?.notice}</p> : null}
      <form className="pd-form" ref={form} onSubmit={onSubmit}>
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
          disabled={text === null}
          // The field keeps the focus, so the phone's keyboard stays open between two messages.
          onMouseDown={(event) => event.preventDefault()}
        >
          <SendIcon />
        </button>
      </form>
    </section>
  )
}
