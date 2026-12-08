import { Pool } from "pg";

let pool: Pool | undefined;
let initializing: Promise<void> | undefined;

export function database(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (
      !connectionString &&
      (!process.env.PGHOST ||
        !process.env.PGUSER ||
        !process.env.PGDATABASE ||
        !process.env.PGPASSWORD)
    )
      throw new Error(
        "Configure DATABASE_URL or PostgreSQL connection settings.",
      );
    pool = connectionString ? new Pool({ connectionString }) : new Pool();
    pool.on("error", (error) =>
      console.error("PostgreSQL connection error:", error),
    );
  }
  return pool;
}

export function initializeDatabase(): Promise<void> {
  if (initializing) return initializing;
  initializing = (async () => {
    const client = await database().connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(1684630899)");
      await client.query(
        "CREATE TABLE IF NOT EXISTS schema_migrations (version integer PRIMARY KEY)",
      );
      const { rows } = await client.query<{ version: number }>(
        "SELECT version FROM schema_migrations",
      );
      if (rows.some(({ version }) => ![1, 2, 3, 4, 5].includes(version)))
        throw new Error(
          "The database schema is newer than this application supports.",
        );
      if (!rows.some(({ version }) => version === 1)) {
        await client.query(`
          CREATE TABLE guild_prefixes (guild_id text PRIMARY KEY, prefix text NOT NULL);
          CREATE TABLE writing_channels (guild_id text PRIMARY KEY, channel_id text NOT NULL);
          CREATE TABLE reaction_roles (message_id text PRIMARY KEY, guild_id text NOT NULL, data jsonb NOT NULL);
          CREATE INDEX reaction_roles_guild_idx ON reaction_roles (guild_id);
          CREATE TABLE saved_prompts (id text PRIMARY KEY, user_id text NOT NULL, guild_id text, kind text NOT NULL, created_at text NOT NULL, data jsonb NOT NULL);
          CREATE INDEX saved_prompts_user_idx ON saved_prompts (user_id, created_at DESC);
          CREATE INDEX saved_prompts_guild_idx ON saved_prompts (guild_id, created_at DESC);
          CREATE TABLE daily_posts (guild_id text PRIMARY KEY, data jsonb NOT NULL);
          CREATE TABLE art_challenges (thread_id text PRIMARY KEY, data jsonb NOT NULL);
          CREATE TABLE art_challenge_history (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, guild_id text NOT NULL, data jsonb NOT NULL);
          CREATE INDEX art_challenge_history_guild_idx ON art_challenge_history (guild_id, id);
          CREATE TABLE adoption_offers (id text PRIMARY KEY, guild_id text NOT NULL, claimed_by text, data jsonb NOT NULL);
          CREATE TABLE dashboard_sessions (sid text PRIMARY KEY, data jsonb, expires_at timestamptz NOT NULL, revoked boolean NOT NULL DEFAULT false);
          CREATE INDEX dashboard_sessions_expiry_idx ON dashboard_sessions (expires_at);
        `);
        await client.query("INSERT INTO schema_migrations(version) VALUES (1)");
      }
      if (!rows.some(({ version }) => version === 2)) {
        await client.query(`
          CREATE TABLE IF NOT EXISTS guild_languages (
            guild_id text PRIMARY KEY,
            language text NOT NULL CHECK (language IN ('en-US', 'fr'))
          );
        `);
        await client.query("INSERT INTO schema_migrations(version) VALUES (2)");
      }
      if (!rows.some(({ version }) => version === 3)) {
        await client.query(`
          CREATE TABLE chain_stories (
            thread_id text PRIMARY KEY,
            guild_id text NOT NULL,
            data jsonb NOT NULL
          );
        `);
        await client.query("INSERT INTO schema_migrations(version) VALUES (3)");
      }
      if (!rows.some(({ version }) => version === 4)) {
        await client.query(`
          CREATE TABLE blind_brief_constraints (
            brief_id text NOT NULL,
            user_id text NOT NULL,
            constraint_index integer NOT NULL CHECK (constraint_index >= 0),
            PRIMARY KEY (brief_id, user_id)
          );
        `);
        await client.query("INSERT INTO schema_migrations(version) VALUES (4)");
      }
      if (!rows.some(({ version }) => version === 5)) {
        await client.query(`
          CREATE TABLE guild_prompt_pool_settings (
            guild_id text PRIMARY KEY,
            mode text NOT NULL CHECK (mode IN ('builtin_custom', 'custom_only'))
          );
          CREATE TABLE guild_custom_prompts (
            id text PRIMARY KEY,
            guild_id text NOT NULL,
            kind text NOT NULL CHECK (kind IN ('tag', 'twist', 'idea', 'personality')),
            content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 1000),
            enabled boolean NOT NULL DEFAULT true,
            created_at timestamptz NOT NULL DEFAULT now()
          );
          CREATE INDEX guild_custom_prompts_lookup_idx
            ON guild_custom_prompts (guild_id, kind, enabled);
        `);
        await client.query("INSERT INTO schema_migrations(version) VALUES (5)");
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  })().catch((error: unknown) => {
    initializing = undefined;
    throw error;
  });
  return initializing;
}

export async function closeDatabase(): Promise<void> {
  const current = pool;
  pool = undefined;
  initializing = undefined;
  if (current) await current.end();
}
