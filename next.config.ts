// Next.js configuration. Every option here is stable in Next.js 16.4
// (checked in node_modules/next/dist/docs/01-app/03-api-reference/05-config/).
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone: the Docker image copies only that folder.
  output: 'standalone',
  // Do not advertise the framework in an `X-Powered-By` header.
  poweredByHeader: false,
  // Automatic memoization (stable since 16.0; needs babel-plugin-react-compiler).
  reactCompiler: true,
  // `<Link href>` and `router.push` are type-checked against the real routes.
  typedRoutes: true,
  // `next dev` would otherwise write an AGENTS.md; CLAUDE.md already carries that rule
  // ("read node_modules/next/dist/docs/ before deciding a Next.js detail").
  agentRules: false,
}

export default nextConfig
