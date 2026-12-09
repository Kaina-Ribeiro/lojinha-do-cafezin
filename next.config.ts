// Next.js configuration. Every option here is stable in Next.js 16.4
// (checked in node_modules/next/dist/docs/01-app/03-api-reference/05-config/).
// Config files may read process.env directly; code in src/ reads it only through src/lib/env.ts.
import type { NextConfig } from 'next'
import { buildSecurityHeaders } from './src/lib/security-headers'

// Frozen at `next build`, and the Docker image is built once for itodev and production: so no header
// depends on APP_ENV. HSTS goes out from every build (src/lib/security-headers.ts says why). There is no
// proxy (src/proxy.ts): with one, Next.js keeps up to 10 MB of every request body in memory.
const securityHeaders = buildSecurityHeaders({ dev: process.env.NODE_ENV !== 'production' })

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone: the Docker image copies only that folder.
  output: 'standalone',
  // sharp opens its own library (libvips) outside `require`, where the tracing of that folder does not see
  // it: without this, the built server refuses every photo.
  outputFileTracingIncludes: {
    '/*': ['./node_modules/.pnpm/@img+sharp-*/node_modules/@img/*/lib/*'],
  },
  // Do not advertise the framework in an `X-Powered-By` header.
  poweredByHeader: false,
  // Automatic memoization (stable since 16.0; needs babel-plugin-react-compiler).
  reactCompiler: true,
  // `<Link href>` and `router.push` are type-checked against the real routes.
  typedRoutes: true,
  // `next dev` would otherwise write an AGENTS.md; CLAUDE.md already carries that rule
  // ("read node_modules/next/dist/docs/ before deciding a Next.js detail").
  agentRules: false,
  // Security headers on every route (src/lib/security-headers.ts explains each choice).
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
