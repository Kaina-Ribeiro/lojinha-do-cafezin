// Which jobs of the CI (.github/workflows/ci.yml) a pull request needs, from the files it changes: a job the PR
// cannot affect is skipped, so the owner's PC (where the CI runs) builds and boots only what is worth it.
// The jobs: `test` (unit and integration), `e2e` (the production build in browsers) and `docker` (the image).
// Formatting and the audit run in the `scope` job itself, on every PR; lint and typecheck in pr-checks.
//
// Each file gets the jobs of the first rule it matches. A file no rule knows gets `test` and `e2e`: unknown
// means "test it". An empty list (the diff failed) gets every job.
//
// Usage (the `scope` job): git diff --no-renames --name-only HEAD^1 HEAD | node scripts/ci-scope.mjs
// It prints `test=true`, `e2e=…` and `docker=…` for $GITHUB_OUTPUT, and on stderr why each job runs.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const TEST = 'test'
const E2E = 'e2e'
const DOCKER = 'docker'

/** First match wins. A pattern is a RegExp on the path from the repository's root, with `/`. */
const rules = [
  // The CI itself: a change to it runs every job, so the PR proves it.
  { jobs: [TEST, E2E, DOCKER], match: /^(\.github\/workflows\/ci\.yml|scripts\/ci-scope\.mjs)$/ },
  // Read by the image and by the app alike: dependencies, Node, the build, the boot checks of production.
  {
    jobs: [TEST, E2E, DOCKER],
    match:
      /^(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|\.node-version|next\.config\.ts|scripts\/copy-standalone-assets\.mjs|src\/lib\/env\.ts|src\/lib\/page-cache-handler\.mjs)$/,
  },
  // Only the image: how it is built and its smoke test.
  { jobs: [DOCKER], match: /^(Dockerfile|\.dockerignore|scripts\/docker-smoke\.sh)$/ },
  // Text and tools the CI never runs: docs, the prototype's boards, itodev's own checks, local setup.
  { jobs: [], match: /\.md$/ },
  { jobs: [], match: /^(docs|\.claude|e2e-itodev|load)\// },
  { jobs: [], match: /^prototipo\/(?!imagens\/|design-system\/tokens\.json$)/ },
  {
    jobs: [],
    match:
      /^(\.github\/(?!workflows\/ci\.yml$).*|eslint\.config\.mjs|docker-compose\.yml|drizzle\.config\.ts|playwright\.itodev\.config\.ts|scripts\/(e2e|load)-itodev\.mjs|\.gitignore|\.prettierrc\.json|\.prettierignore)$/,
  },
  // The logic tests and their helpers: no page changes.
  { jobs: [TEST], match: /(^|\/)[^/]+\.test\.ts$/ },
  { jobs: [TEST], match: /^(src\/test\/|tests\/|vitest\.config\.ts$)/ },
  // The e2e and its configuration: no app code changes.
  { jobs: [E2E], match: /^(e2e\/|playwright\.config\.ts$)/ },
]

/**
 * The jobs a PR needs. `files`: the paths it changes, one per entry (blank entries are ignored).
 * @param {string[]} files
 * @returns {{ test: boolean, e2e: boolean, docker: boolean, why: Record<string, string> }}
 */
export function ciScopeWithReasons(files) {
  const paths = files.map((file) => file.trim()).filter(Boolean)
  if (paths.length === 0) {
    const why = 'no changed file was read'
    return { test: true, e2e: true, docker: true, why: { test: why, e2e: why, docker: why } }
  }
  const needed = { test: false, e2e: false, docker: false }
  const why = {}
  for (const path of paths) {
    const rule = rules.find(({ match }) => match.test(path))
    for (const job of rule ? rule.jobs : [TEST, E2E]) {
      needed[job] = true
      why[job] ??= path
    }
  }
  return { ...needed, why }
}

/** The jobs a PR needs (see `ciScopeWithReasons`). */
export function ciScope(files) {
  const { test, e2e, docker } = ciScopeWithReasons(files)
  return { test, e2e, docker }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const scope = ciScopeWithReasons(readFileSync(0, 'utf8').split('\n'))
  for (const job of [TEST, E2E, DOCKER]) {
    console.log(`${job}=${scope[job]}`)
    console.error(scope[job] ? `${job}: runs (${scope.why[job]})` : `${job}: skipped`)
  }
}
