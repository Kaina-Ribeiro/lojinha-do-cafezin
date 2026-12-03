// `?voltar=`: the page of this site a person goes back to after logging in. The value comes from the
// address, so anyone can write it in a link; a careless redirect would send the person to another
// site right after they trusted this one (an "open redirect").

/** Longest return path accepted; the catalog's longest real address is far below it. */
const maxLength = 2000

/** Control characters, spaces and backslashes: browsers drop or turn them into `/`. */
const unsafeCharacters = /[\p{Cc}\s\\]/u

/** In a page's path (decoded): the above, `//`, and the `.` and `..` segments. */
const unsafePath = /[\p{Cc}\s\\]|\/\/|\/\.{1,2}(\/|$)/u

/** Pages that are not a place to return to: the login itself and the API routes. */
const notAPage = /^\/(entrar|api)(\/|$)/

/** Whether `path` (no query) stays a plain path of this site however many times it is decoded. */
function isPlainPath(path: string): boolean {
  let current = path
  for (let round = 0; round < 5; round++) {
    if (!current.startsWith('/') || unsafePath.test(current) || notAPage.test(current)) return false
    let decoded: string
    try {
      decoded = decodeURIComponent(current)
    } catch {
      return false
    }
    if (decoded === current) return true
    current = decoded
  }
  return false
}

/**
 * The return path in `value` when it is a path of this site, and `/` for anything else: another
 * site, `//host`, backslashes and their encoded forms, the login page and the API routes.
 */
export function safeReturnPath(value: unknown): string {
  if (typeof value !== 'string' || value.length > maxLength || unsafeCharacters.test(value)) {
    return '/'
  }
  const [path = ''] = value.split(/[?#]/, 1)
  return isPlainPath(path) ? value : '/'
}

/** Why a login did not happen; the login page turns each into a sentence. */
export type LoginError = 'falhou' | 'limite' | 'senha' | 'desativada'

const LOGIN_ERRORS: readonly unknown[] = ['limite', 'senha', 'desativada'] satisfies LoginError[]

/**
 * The error in the address of the login page: `?erro=` is the site's, `?error=` what Better Auth adds when a
 * provider login is refused. A deactivated account is the only one of its codes with a sentence; any other
 * unknown value is "falhou".
 */
export function loginErrorOf(query: { erro?: unknown; error?: unknown }): LoginError | null {
  const value = query.error === 'desativada' ? query.error : (query.erro ?? query.error)
  if (value === undefined || value === '') return null
  return LOGIN_ERRORS.includes(value) ? (value as LoginError) : 'falhou'
}

/** Address of the login page that returns to `path`, with the error of a login that failed. */
export function loginHref(path: string, error?: LoginError): '/entrar' | `/entrar?${string}` {
  const params = new URLSearchParams()
  const back = safeReturnPath(path)
  if (back !== '/') params.set('voltar', back)
  if (error) params.set('erro', error)
  const query = params.toString()
  return query ? `/entrar?${query}` : '/entrar'
}
