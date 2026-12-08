import { randomUUID } from "node:crypto";
import { database } from "./database";

export const promptPoolKinds = ["tag", "twist", "idea", "personality"] as const;
export type PromptPoolKind = (typeof promptPoolKinds)[number];
export type PromptPoolMode = "builtin_custom" | "custom_only";

export interface CustomPrompt {
  id: string;
  kind: PromptPoolKind;
  content: string;
  enabled: boolean;
}

export async function listCustomPrompts(
  guildId: string,
): Promise<CustomPrompt[]> {
  const result = await database().query<CustomPrompt>(
    "SELECT id, kind, content, enabled FROM guild_custom_prompts WHERE guild_id = $1 ORDER BY created_at, id",
    [guildId],
  );
  return result.rows;
}

export async function getPromptPoolMode(
  guildId: string,
): Promise<PromptPoolMode> {
  const result = await database().query<{ mode: PromptPoolMode }>(
    "SELECT mode FROM guild_prompt_pool_settings WHERE guild_id = $1",
    [guildId],
  );
  return result.rows[0]?.mode ?? "builtin_custom";
}

export async function setPromptPoolMode(
  guildId: string,
  mode: PromptPoolMode,
): Promise<void> {
  await database().query(
    `INSERT INTO guild_prompt_pool_settings (guild_id, mode) VALUES ($1, $2)
     ON CONFLICT (guild_id) DO UPDATE SET mode = EXCLUDED.mode`,
    [guildId, mode],
  );
}

export async function createCustomPrompt(
  guildId: string,
  entry: Omit<CustomPrompt, "id">,
): Promise<CustomPrompt> {
  const id = randomUUID();
  await database().query(
    "INSERT INTO guild_custom_prompts (id, guild_id, kind, content, enabled) VALUES ($1, $2, $3, $4, $5)",
    [id, guildId, entry.kind, entry.content, entry.enabled],
  );
  return { id, ...entry };
}

export async function updateCustomPrompt(
  guildId: string,
  id: string,
  entry: Omit<CustomPrompt, "id">,
): Promise<CustomPrompt | null> {
  const result = await database().query<CustomPrompt>(
    `UPDATE guild_custom_prompts SET kind = $3, content = $4, enabled = $5
     WHERE guild_id = $1 AND id = $2 RETURNING id, kind, content, enabled`,
    [guildId, id, entry.kind, entry.content, entry.enabled],
  );
  return result.rows[0] ?? null;
}

export async function deleteCustomPrompt(
  guildId: string,
  id: string,
): Promise<boolean> {
  const result = await database().query(
    "DELETE FROM guild_custom_prompts WHERE guild_id = $1 AND id = $2",
    [guildId, id],
  );
  return result.rowCount === 1;
}

export async function getPromptPool(
  guildId: string,
  kind: PromptPoolKind,
): Promise<{ mode: PromptPoolMode; entries: string[] }> {
  const result = await database().query<{
    mode: PromptPoolMode;
    entries: string[];
  }>(
    `SELECT COALESCE((SELECT mode FROM guild_prompt_pool_settings WHERE guild_id = $1), 'builtin_custom') AS mode,
       COALESCE(array_agg(content ORDER BY id), ARRAY[]::text[]) AS entries
     FROM guild_custom_prompts WHERE guild_id = $1 AND kind = $2 AND enabled`,
    [guildId, kind],
  );
  return result.rows[0];
}
