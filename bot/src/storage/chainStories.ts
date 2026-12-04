import { database } from "./database";
import type { SupportedLocale } from "../i18n";

export type StoryFormat = "line" | "paragraph" | "sketch";

export interface ChainStory {
  threadId: string;
  guildId: string;
  ownerId: string;
  locale: SupportedLocale;
  format: StoryFormat;
  participants: string[];
  turn: number;
  beats: number;
  closed: boolean;
}

export class ChainStoryMissingError extends Error {}

export async function createChainStory(story: ChainStory): Promise<void> {
  await database().query(
    "INSERT INTO chain_stories (thread_id, guild_id, data) VALUES ($1, $2, $3)",
    [story.threadId, story.guildId, story],
  );
}

export async function withChainStory<T>(
  threadId: string,
  guildId: string,
  action: (story: ChainStory) => Promise<T>,
): Promise<T> {
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ data: ChainStory }>(
      "SELECT data FROM chain_stories WHERE thread_id = $1 AND guild_id = $2 FOR UPDATE",
      [threadId, guildId],
    );
    const story = result.rows[0]?.data;
    if (!story) throw new ChainStoryMissingError("Managed story not found.");
    const value = await action(story);
    await client.query(
      "UPDATE chain_stories SET data = $2 WHERE thread_id = $1",
      [threadId, story],
    );
    await client.query("COMMIT");
    return value;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
