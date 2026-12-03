// HTTP security headers sent with every response (design D6.4 and D6.5). Pure: next.config.ts
// imports this file, so it has no 'server-only' import and no '@/' alias.
import type { AppEnv } from './env'

/** One response header, in the shape Next.js `headers()` config expects. */
export type SecurityHeader = { key: string; value: string }

/**
 * Builds the Content Security Policy.
 *
 * Choice (task 1.1, checked in node_modules/next/dist/docs/01-app/02-guides/
 * content-security-policy.md for Next.js 16.4.6): a static policy, the guide's "Without Nonces"
 * setup. A per-request nonce would force every page to render dynamically and break the cached
 * catalog pages (design D7); the hash-based alternative (Subresource Integrity,
 * `experimental.sri`) is still marked experimental, and the design accepts only stable
 * features. So `script-src` keeps `'unsafe-inline'`, which Next.js needs for its inline
 * bootstrap scripts. The store loads no third-party script, so everything else is `'self'`.
 * The login buttons are forms whose answer redirects to Discord or Google, and browsers apply
 * `form-action` to that redirect too, so it names both.
 * In development React needs `eval` (error overlay) and the dev server a WebSocket (`ws:`).
 */
function contentSecurityPolicy(dev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws:' : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://discord.com https://accounts.google.com",
    "frame-ancestors 'none'",
  ].join('; ')
}

/**
 * The security headers for every route. HSTS is sent only on itodev and production, which
 * are served over https; locally the site runs on plain http.
 */
export function buildSecurityHeaders(opts: { appEnv: AppEnv; dev: boolean }): SecurityHeader[] {
  const headers: SecurityHeader[] = [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy(opts.dev) },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ]
  if (opts.appEnv !== 'local') {
    headers.push({ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' })
  }
  return headers
}
