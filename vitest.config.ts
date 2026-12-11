// Vitest configuration with two lanes:
// - unit: pure code, no database (`*.test.ts`)
// - integration: real Postgres (`*.int.test.ts`), added together with the database
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const src = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': src,
      'server-only': fileURLToPath(new URL('./src/test/empty.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
          exclude: ['**/*.int.test.ts', '**/node_modules/**'],
          // `@/lib/env` validates process.env when imported. Unit tests never connect, but this
          // lets them import modules that read `env` (port 1 refuses any accidental connection).
          env: { APP_ENV: 'local', DATABASE_URL: 'postgres://unit:unit@127.0.0.1:1/unit' },
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['src/**/*.int.test.ts'],
          // Recreates this checkout's test database, migrates it and sets DATABASE_URL (see the file).
          globalSetup: ['src/test/integration-setup.ts'],
          // Files share one database: run them one after another.
          fileParallelism: false,
          // The CI shares the owner's PC with the e2e, the Docker build and his own work: on 11/12 four
          // setup hooks (bucket, emptying tables) passed the default 10 s with the PC at 92% of its memory,
          // in a run 2.5x slower than usual. Room for a busy machine, not for a slow test.
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
})
