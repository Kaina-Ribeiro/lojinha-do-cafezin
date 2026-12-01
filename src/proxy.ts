// Next.js proxy (runs before every request, Node.js runtime). Adds the one security header that
// depends on where the app runs: Strict-Transport-Security, sent only on itodev and production.
// It cannot live in next.config.ts `headers()`: those are frozen at `next build`, and the
// Docker image is built once (without APP_ENV) and then deployed to itodev and production.
// The other headers do not depend on APP_ENV and stay in next.config.ts.
import { NextResponse } from 'next/server'
import { env } from '@/lib/env'
import { buildSecurityHeaders } from '@/lib/security-headers'

/** Headers that depend on the runtime APP_ENV, computed once at boot. */
const runtimeHeaders = buildSecurityHeaders({ appEnv: env.appEnv, dev: false }).filter(
  ({ key }) => key === 'Strict-Transport-Security',
)

/** Lets every request through, adding the runtime security headers to the response. */
export function proxy(): NextResponse {
  const response = NextResponse.next()
  for (const { key, value } of runtimeHeaders) response.headers.set(key, value)
  return response
}
