import { database } from "./database";

export async function rollbackLanguageMigration(): Promise<void> {
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(1684630899)");
    const { rows } = await client.query<{ version: number }>(
      "SELECT version FROM schema_migrations ORDER BY version",
    );
    if (rows.length !== 2 || rows[0].version !== 1 || rows[1].version !== 2)
      throw new Error("Expected exactly schema versions 1 and 2.");
    await client.query("DELETE FROM schema_migrations WHERE version = 2");
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
