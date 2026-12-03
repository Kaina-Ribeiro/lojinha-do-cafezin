// The login page (task 2.2): Entrar.dc.html from 600 px, EntrarCelular.dc.html below. The artboard
// draws it inside a purchase; who comes from another page gets the same box without the steps and
// the item [proposal].
import type { ReactNode } from 'react'
import { MailIcon } from '@/lib/ui/icons'
import { LineIcon } from '@/lib/ui/LineIcon'
import { PurchaseSteps } from '@/lib/ui/PurchaseSteps'
import type { LoginError } from '../domain/return-path'
import type { Provider } from '../server/provider-login'
import { LoginForms } from './LoginForms'

/** The stars of the sky half: left and top in %, size in px, delay in seconds (Entrar.dc.html). */
const stars = [
  [6, 9, 3, 0],
  [14, 32, 2, 0.37],
  [22, 14, 2, 0.74],
  [31, 6, 3, 1.11],
  [38, 24, 2, 1.48],
  [47, 11, 2, 1.85],
  [58, 7, 3, 2.22],
  [66, 19, 2, 2.59],
  [74, 9, 2, 2.96],
  [82, 28, 3, 0.33],
  [90, 12, 2, 0.7],
  [95, 34, 2, 1.07],
  [9, 52, 2, 1.44],
  [18, 70, 2, 1.81],
  [88, 58, 2, 2.18],
  [93, 74, 3, 2.55],
  [4, 30, 2, 2.92],
  [70, 36, 2, 0.29],
] as const

/** What went wrong, in words [proposal]. */
const errorText: Record<LoginError, string> = {
  falhou: 'Não deu para entrar. Tente de novo.',
  limite: 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
  senha: 'E-mail ou senha incorretos.',
}

/** The login page. */
export function LoginPage({
  purchase,
  providers,
  demo,
  returnPath,
  error,
}: {
  /** The item being bought and its price; null when the person is just logging in. */
  purchase: ReactNode
  /** The providers offered here; each one is a button. */
  providers: Provider[]
  /** Whether the demo accounts' e-mail and password form is shown (DEMO_MODE=1). */
  demo: boolean
  /** The checked path the person goes back to. */
  returnPath: string
  error: LoginError | null
}) {
  return (
    <div className="fl-main">
      <div className="fl-band" aria-hidden="true" />
      <div className={purchase ? 'it-wrap' : 'it-wrap en-plain'}>
        {purchase ? <PurchaseSteps now={1} /> : null}
        <div className="en-box">
          <div className="en-sky">
            {stars.map(([left, top, size, delay]) => (
              <span
                key={`${left}-${top}`}
                className="it-star"
                aria-hidden="true"
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: size,
                  height: size,
                  animationDelay: `${delay}s`,
                }}
              />
            ))}
            {purchase ? (
              <>
                <h2 className="en-kick">Você está comprando</h2>
                <div className="en-glass">{purchase}</div>
              </>
            ) : null}
            <ul className="en-trust">
              <li>
                <LineIcon name="bolt" size={18} />
                <span>
                  <strong>Pix</strong> aprovado na hora
                </span>
              </li>
              <li>
                <MailIcon />
                <span>
                  <strong>Correio</strong> do jogo
                </span>
              </li>
              <li>
                <LineIcon name="clock" size={18} />
                <span>
                  <strong>24 h</strong> para avisar
                </span>
              </li>
            </ul>
          </div>
          <div className="en-form">
            <h1 className="fl-h1 en-h1">
              {purchase ? 'Entre para continuar a compra' : 'Entre com Discord ou Google'}
            </h1>
            <p className="fl-lead">Um clique, sem criar senha.</p>
            {error ? (
              <p className="co-alert" role="alert">
                {errorText[error]}
              </p>
            ) : null}
            <LoginForms providers={providers} demo={demo} returnPath={returnPath} />
            <div className="en-safe" role="note">
              <span className="en-safe-i">
                <LineIcon name="key" size={22} />
              </span>
              <div>
                <strong>Nunca pedimos senha do jogo.</strong>
                <span>Na compra, só o nick do personagem.</span>
              </div>
            </div>
            <p className="en-why">
              Usamos o Discord ou o Google só para guardar seus pedidos e o chat com o vendedor. A
              loja não vê a senha dessas contas.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
