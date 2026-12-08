import { database } from "./database";
import type { SupportedLocale } from "../i18n";

export async function getGuildLanguage(
  guildId: string,
): Promise<SupportedLocale> {
  const result = await database().query<{ language: SupportedLocale }>(
    "SELECT language FROM guild_languages WHERE guild_id = $1",
    [guildId],
  );
  return result.rows[0]?.language ?? "en-US";
}

export async function setGuildLanguage(
  guildId: string,
  language: SupportedLocale,
): Promise<void> {
  await database().query(
    "INSERT INTO guild_languages (guild_id, language) VALUES ($1, $2) ON CONFLICT (guild_id) DO UPDATE SET language = EXCLUDED.language",
    [guildId, language],
  );
}

export interface ReactionRoleMapping {
  emoji: string;
  roleId: string;
}

export interface ReactionRoleMessage {
  guildId: string;
  channelId: string;
  messageId: string;
  content: string;
  mappings: ReactionRoleMapping[];
  createdAt: string;
}

export const savedPromptKinds = [
  "random",
  "fanfic",
  "otp",
  "oc",
  "other",
  "prompt",
  "tag",
  "twist",
  "name",
  "challenge",
  "group",
  "roulette",
  "matchup",
] as const;
export type SavedPromptKind = (typeof savedPromptKinds)[number];

export interface SavedPrompt {
  id: string;
  sourceMessageId: string;
  userId: string;
  username: string;
  displayName: string;
  guildId: string | null;
  guildName: string | null;
  kind: SavedPromptKind;
  content: string;
  createdAt: string;
  notes?: string;
}

export interface AdoptionOffer {
  id: string;
  guildId: string;
  guildName: string;
  content: string;
  createdAt: string;
  claimedBy: string | null;
}

export interface ArtChallengeHistory {
  guildId: string;
  threadId: string;
  endedAt: number;
}

export interface ArtChallenge {
  guildId?: string;
  locale?: SupportedLocale;
  threadId: string;
  referenceMessageId: string;
  hideAt: number;
  endAt: number;
  hidden: boolean;
}

export interface DailyPostSettings {
  enabled: boolean;
  channelId: string | null;
  time: string;
  kind: "prompt" | "challenge";
  lastPostedDate: string | null;
}

export function getDefaultPrefix(): string {
  return process.env.PREFIX?.trim() || "!";
}

export async function getGuildPrefix(guildId: string): Promise<string | null> {
  const result = await database().query<{ prefix: string }>(
    "SELECT prefix FROM guild_prefixes WHERE guild_id = $1",
    [guildId],
  );
  return result.rows[0]?.prefix ?? null;
}

export async function setGuildPrefix(
  guildId: string,
  prefix: string | null,
): Promise<void> {
  if (prefix === null)
    await database().query("DELETE FROM guild_prefixes WHERE guild_id = $1", [
      guildId,
    ]);
  else
    await database().query(
      "INSERT INTO guild_prefixes VALUES ($1, $2) ON CONFLICT (guild_id) DO UPDATE SET prefix = EXCLUDED.prefix",
      [guildId, prefix],
    );
}

export async function listReactionRoleMessages(
  guildId: string,
): Promise<ReactionRoleMessage[]> {
  const result = await database().query<{ data: ReactionRoleMessage }>(
    "SELECT data FROM reaction_roles WHERE guild_id = $1 ORDER BY data->>'createdAt', message_id",
    [guildId],
  );
  return result.rows.map(({ data }) => data);
}

export async function findReactionRoleMessage(
  messageId: string,
): Promise<ReactionRoleMessage | null> {
  const result = await database().query<{ data: ReactionRoleMessage }>(
    "SELECT data FROM reaction_roles WHERE message_id = $1",
    [messageId],
  );
  return result.rows[0]?.data ?? null;
}

export async function saveReactionRoleMessage(
  message: ReactionRoleMessage,
): Promise<void> {
  await database().query(
    "INSERT INTO reaction_roles (message_id, guild_id, data) VALUES ($1, $2, $3) ON CONFLICT (message_id) DO UPDATE SET guild_id = EXCLUDED.guild_id, data = EXCLUDED.data",
    [message.messageId, message.guildId, message],
  );
}

export async function removeReactionRoleMessage(
  messageId: string,
): Promise<void> {
  await database().query("DELETE FROM reaction_roles WHERE message_id = $1", [
    messageId,
  ]);
}

export async function savePrompt(prompt: SavedPrompt): Promise<boolean> {
  const result = await database().query(
    "INSERT INTO saved_prompts (id, user_id, guild_id, kind, created_at, data) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING",
    [
      prompt.id,
      prompt.userId,
      prompt.guildId,
      prompt.kind,
      prompt.createdAt,
      prompt,
    ],
  );
  return result.rowCount === 1;
}

export async function listSavedPromptsForUser(
  userId: string,
  kind?: SavedPromptKind,
): Promise<SavedPrompt[]> {
  const result = await database().query<{ data: SavedPrompt }>(
    "SELECT data FROM saved_prompts WHERE user_id = $1 AND ($2::text IS NULL OR kind = $2) ORDER BY created_at DESC, id",
    [userId, kind ?? null],
  );
  return result.rows.map(({ data }) => data);
}

export async function getSavedPromptForUser(
  userId: string,
  promptId: string,
): Promise<SavedPrompt | null> {
  const result = await database().query<{ data: SavedPrompt }>(
    "SELECT data FROM saved_prompts WHERE user_id = $1 AND id = $2",
    [userId, promptId],
  );
  return result.rows[0]?.data ?? null;
}

export async function updateSavedOCNotes(
  userId: string,
  promptId: string,
  notes: string,
): Promise<SavedPrompt | null> {
  const result = await database().query<{ data: SavedPrompt }>(
    `UPDATE saved_prompts SET data = jsonb_set(data, '{notes}', to_jsonb($3::text))
     WHERE user_id = $1 AND id = $2 AND kind = 'oc' RETURNING data`,
    [userId, promptId, notes],
  );
  return result.rows[0]?.data ?? null;
}

export async function deleteSavedPromptForUser(
  userId: string,
  promptId: string,
): Promise<boolean> {
  const result = await database().query(
    "DELETE FROM saved_prompts WHERE user_id = $1 AND id = $2",
    [userId, promptId],
  );
  return result.rowCount === 1;
}

export async function deleteSavedPromptForGuild(
  guildId: string,
  promptId: string,
): Promise<boolean> {
  const result = await database().query(
    "DELETE FROM saved_prompts WHERE guild_id = $1 AND id = $2",
    [guildId, promptId],
  );
  return result.rowCount === 1;
}

export async function listSavedPromptsForGuild(
  guildId: string,
): Promise<SavedPrompt[]> {
  const result = await database().query<{ data: SavedPrompt }>(
    "SELECT data - 'notes' AS data FROM saved_prompts WHERE guild_id = $1 ORDER BY created_at DESC, id",
    [guildId],
  );
  return result.rows.map(({ data }) => data);
}

export async function getWritingChannel(
  guildId: string,
): Promise<string | null> {
  const result = await database().query<{ channel_id: string }>(
    "SELECT channel_id FROM writing_channels WHERE guild_id = $1",
    [guildId],
  );
  return result.rows[0]?.channel_id ?? null;
}

export async function setWritingChannel(
  guildId: string,
  channelId: string | null,
): Promise<void> {
  if (channelId === null)
    await database().query("DELETE FROM writing_channels WHERE guild_id = $1", [
      guildId,
    ]);
  else
    await database().query(
      "INSERT INTO writing_channels VALUES ($1, $2) ON CONFLICT (guild_id) DO UPDATE SET channel_id = EXCLUDED.channel_id",
      [guildId, channelId],
    );
}

export async function getDailyPostSettings(
  guildId: string,
): Promise<DailyPostSettings> {
  const result = await database().query<{ data: DailyPostSettings }>(
    "SELECT data FROM daily_posts WHERE guild_id = $1",
    [guildId],
  );
  return (
    result.rows[0]?.data ?? {
      enabled: false,
      channelId: null,
      time: "09:00",
      kind: "prompt",
      lastPostedDate: null,
    }
  );
}

export async function setDailyPostSettings(
  guildId: string,
  settings: Omit<DailyPostSettings, "lastPostedDate">,
): Promise<DailyPostSettings> {
  const result = await database().query<{ data: DailyPostSettings }>(
    `INSERT INTO daily_posts (guild_id, data) VALUES ($1, $2::jsonb || '{"lastPostedDate":null}'::jsonb)
     ON CONFLICT (guild_id) DO UPDATE SET data = $2::jsonb || jsonb_build_object('lastPostedDate', daily_posts.data->'lastPostedDate') RETURNING data`,
    [guildId, settings],
  );
  return result.rows[0].data;
}

export async function listDailyPostSettings(): Promise<
  [string, DailyPostSettings][]
> {
  const result = await database().query<{
    guild_id: string;
    data: DailyPostSettings;
  }>("SELECT guild_id, data FROM daily_posts ORDER BY guild_id");
  return result.rows.map(({ guild_id, data }) => [guild_id, data]);
}

export async function markDailyPostSent(
  guildId: string,
  date: string,
): Promise<void> {
  await database().query(
    "UPDATE daily_posts SET data = jsonb_set(data, '{lastPostedDate}', to_jsonb($2::text)) WHERE guild_id = $1",
    [guildId, date],
  );
}

export async function listArtChallenges(): Promise<ArtChallenge[]> {
  const result = await database().query<{ data: ArtChallenge }>(
    "SELECT data FROM art_challenges ORDER BY thread_id",
  );
  return result.rows.map(({ data }) => data);
}

export async function saveArtChallenge(challenge: ArtChallenge): Promise<void> {
  const result = await database().query(
    "INSERT INTO art_challenges (thread_id, data) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [challenge.threadId, challenge],
  );
  if (result.rowCount !== 1)
    throw new Error("An art challenge already exists for this thread.");
}

export async function markArtChallengeHidden(threadId: string): Promise<void> {
  await database().query(
    "UPDATE art_challenges SET data = jsonb_set(data, '{hidden}', 'true'::jsonb) WHERE thread_id = $1",
    [threadId],
  );
}

export async function updateArtChallengeDeadlines(
  threadId: string,
  hideAt: number,
  endAt: number,
): Promise<void> {
  const result = await database().query(
    "UPDATE art_challenges SET data = data || jsonb_build_object('hideAt', $2::float8, 'endAt', $3::float8) WHERE thread_id = $1",
    [threadId, hideAt, endAt],
  );
  if (result.rowCount !== 1) throw new Error("Challenge not found.");
}

export async function removeArtChallenge(threadId: string): Promise<void> {
  await database().query("DELETE FROM art_challenges WHERE thread_id = $1", [
    threadId,
  ]);
}

export async function listArtChallengeHistory(
  guildId: string,
): Promise<ArtChallengeHistory[]> {
  const result = await database().query<{ data: ArtChallengeHistory }>(
    "SELECT data FROM art_challenge_history WHERE guild_id = $1 ORDER BY id",
    [guildId],
  );
  return result.rows.map(({ data }) => data);
}

export async function archiveArtChallenge(
  threadId: string,
  guildId: string,
  endedAt: number,
): Promise<void> {
  const result = await database().query(
    `WITH removed AS (DELETE FROM art_challenges WHERE thread_id = $1 RETURNING thread_id)
     INSERT INTO art_challenge_history (guild_id, data)
     SELECT $2, jsonb_build_object('threadId', thread_id, 'guildId', $2::text, 'endedAt', $3::float8) FROM removed`,
    [threadId, guildId, endedAt],
  );
  if (result.rowCount !== 1) throw new Error("Challenge not found.");
}

export async function createAdoptionOffer(offer: AdoptionOffer): Promise<void> {
  const result = await database().query(
    "INSERT INTO adoption_offers (id, guild_id, claimed_by, data) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING",
    [offer.id, offer.guildId, offer.claimedBy, offer],
  );
  if (result.rowCount !== 1)
    throw new Error("An adoption offer already exists for this message.");
}

export async function claimAdoption(
  offerId: string,
  guildId: string,
  user: Pick<SavedPrompt, "userId" | "username" | "displayName">,
): Promise<
  | { status: "claimed" }
  | { status: "already-claimed"; ownerId: string }
  | { status: "missing" }
> {
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{
      data: AdoptionOffer;
      claimed_by: string | null;
    }>(
      "SELECT data, claimed_by FROM adoption_offers WHERE id = $1 AND guild_id = $2 FOR UPDATE",
      [offerId, guildId],
    );
    const offer = result.rows[0];
    if (!offer) {
      await client.query("COMMIT");
      return { status: "missing" };
    }
    if (offer.claimed_by) {
      await client.query("COMMIT");
      return { status: "already-claimed", ownerId: offer.claimed_by };
    }
    const prompt: SavedPrompt = {
      ...user,
      id: `${user.userId}:${offerId}`,
      sourceMessageId: offerId,
      guildId: offer.data.guildId,
      guildName: offer.data.guildName,
      kind: "oc",
      content: offer.data.content,
      createdAt: new Date().toISOString(),
    };
    await client.query(
      "UPDATE adoption_offers SET claimed_by = $2 WHERE id = $1",
      [offerId, user.userId],
    );
    await client.query(
      "INSERT INTO saved_prompts (id, user_id, guild_id, kind, created_at, data) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING",
      [
        prompt.id,
        prompt.userId,
        prompt.guildId,
        prompt.kind,
        prompt.createdAt,
        prompt,
      ],
    );
    await client.query("COMMIT");
    return { status: "claimed" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
