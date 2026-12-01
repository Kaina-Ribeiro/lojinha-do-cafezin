// Test helpers for the integration lane: URLs of throwaway databases on the dev Postgres.
// Test infrastructure may read process.env (the lint rule of D3.6 exempts src/test/).

/** Server part of the URL (no database name), overridable with DATABASE_URL_ADMIN. */
const adminBase = (process.env.DATABASE_URL_ADMIN ?? 'postgres://lojinha:lojinha@127.0.0.1:5435')
  .trim()
  .replace(/\/+$/, '')

/** Connection string for database `name` on the test Postgres server. */
export function databaseUrl(name: string): string {
  return `${adminBase}/${name}`
}

/** Connection string of the maintenance database, used to create and drop test databases. */
export const adminUrl = databaseUrl('postgres')
