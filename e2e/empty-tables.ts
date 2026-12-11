// Empties tables between e2e tests while the servers keep reading them. `TRUNCATE` locked the whole table
// and deadlocked with a page reading reviews and orders (`40P01`, nine times a run): the page failed while a
// test cleaned up. `DELETE` locks only its rows. Like src/test/empty-tables.ts, it also empties every table
// that points at these; the ids go on growing, as with the `TRUNCATE` without `RESTART IDENTITY` before.
import type pg from 'pg'

/** `names` are written in the tests, never data. */
export async function emptyTables(db: pg.Pool, ...names: string[]): Promise<void> {
  await db.query(`
    DO $$
    DECLARE
      emptied oid[];
      one oid;
    BEGIN
      WITH RECURSIVE reached(id) AS (
        SELECT name::regclass::oid FROM unnest('{${names.join()}}'::text[]) AS name
        UNION
        SELECT conrelid FROM pg_constraint JOIN reached ON confrelid = id WHERE contype = 'f'
      )
      SELECT array_agg(id) INTO emptied FROM reached;
      -- Until this statement ends, foreign keys are not checked: the order does not matter.
      PERFORM set_config('session_replication_role', 'replica', true);
      FOREACH one IN ARRAY emptied LOOP
        EXECUTE format('DELETE FROM %s', one::regclass);
      END LOOP;
    END $$`)
}
