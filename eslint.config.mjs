// ESLint flat config: the official Next.js rules (Core Web Vitals + TypeScript).
// The architecture rules of docs/ARCHITECTURE.md are added on top of these.
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'prototipo/**', 'src/db/migrations/**', 'next-env.d.ts']),
])
