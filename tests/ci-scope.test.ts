// Which CI jobs a pull request runs, from the files it changes (scripts/ci-scope.mjs, read by the `scope`
// job of .github/workflows/ci.yml). A job a PR cannot affect is skipped; a file no rule knows runs everything
// that could see it.
import { describe, expect, it } from 'vitest'
import { ciScope } from '../scripts/ci-scope.mjs'

const none = { test: false, e2e: false, docker: false }
const app = { test: true, e2e: true, docker: false }
const all = { test: true, e2e: true, docker: true }

describe('ciScope', () => {
  it.each([
    ['README.md'],
    ['CLAUDE.md'],
    ['docs/ARCHITECTURE.md'],
    ['docs/capturas/home-375.png'],
    ['src/features/orders/NOTES.md'],
    ['.claude/rules/panel.md'],
    ['.claude/settings.json'],
    ['prototipo/pranchetas/Catalogo.dc.html'],
    ['prototipo/design-system/assets/Logos/marca.svg'],
    ['.github/workflows/release.yml'],
    ['.github/workflows/pr-checks.yml'],
    ['eslint.config.mjs'],
    ['docker-compose.yml'],
    ['drizzle.config.ts'],
    ['playwright.itodev.config.ts'],
    ['e2e-itodev/roles.spec.ts'],
    ['load/itodev.k6.js'],
    ['scripts/e2e-itodev.mjs'],
    ['scripts/load-itodev.mjs'],
    ['.gitignore'],
    ['.prettierrc.json'],
    ['.prettierignore'],
  ])('%s needs no job (docs, tools outside the CI; lint and typecheck are pr-checks)', (file) => {
    expect(ciScope([file])).toEqual(none)
  })

  it.each([
    ['src/features/orders/server/pay.int.test.ts'],
    ['src/features/catalog/domain/filters.test.ts'],
    ['src/test/race.ts'],
    ['tests/architecture.test.ts'],
    ['vitest.config.ts'],
  ])('%s needs only the logic tests', (file) => {
    expect(ciScope([file])).toEqual({ test: true, e2e: false, docker: false })
  })

  it.each([['e2e/panel.spec.ts'], ['e2e/seed-database.ts'], ['playwright.config.ts']])(
    '%s needs only the e2e',
    (file) => {
      expect(ciScope([file])).toEqual({ test: false, e2e: true, docker: false })
    },
  )

  it.each([
    ['src/app/icon.svg'],
    ['src/features/catalog/components/ItemCardFace.tsx'],
    ['src/features/orders/server/create-order.ts'],
    ['src/styles/index.css'],
    ['src/db/migrations/0012_reviews.sql'],
    ['public/robots.txt'],
    ['prototipo/imagens/perola.webp'],
    ['prototipo/design-system/tokens.json'],
    ['scripts/seed.ts'],
    ['tsconfig.json'],
    ['postcss.config.mjs'],
    ['something-new.txt'],
  ])('%s needs the logic tests and the e2e (unknown files too)', (file) => {
    expect(ciScope([file])).toEqual(app)
  })

  it.each([['Dockerfile'], ['.dockerignore'], ['scripts/docker-smoke.sh']])(
    '%s needs only the image',
    (file) => {
      expect(ciScope([file])).toEqual({ test: false, e2e: false, docker: true })
    },
  )

  it.each([
    ['package.json'],
    ['pnpm-lock.yaml'],
    ['pnpm-workspace.yaml'],
    ['.node-version'],
    ['next.config.ts'],
    ['scripts/copy-standalone-assets.mjs'],
    ['src/lib/env.ts'],
    ['src/lib/page-cache-handler.mjs'],
    ['.github/workflows/ci.yml'],
    ['scripts/ci-scope.mjs'],
  ])('%s needs every job (the image and the app share it, or it is the CI itself)', (file) => {
    expect(ciScope([file])).toEqual(all)
  })

  it('joins what each file needs', () => {
    expect(ciScope(['docs/x.md', 'e2e/home.spec.ts', 'src/lib/money.test.ts'])).toEqual({
      test: true,
      e2e: true,
      docker: false,
    })
  })

  it('runs everything when it gets no file at all (something went wrong upstream)', () => {
    expect(ciScope([])).toEqual(all)
  })

  it('ignores blank lines and Windows line ends', () => {
    expect(ciScope(['', 'README.md\r', '  '])).toEqual(none)
  })
})
