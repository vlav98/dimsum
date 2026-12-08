import { apiBaseUrl } from "./discordTokens";
import type { DiscordGuild } from "./types";

export class DiscordGuildListError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
  }
}

async function retryDelayMs(response: Response): Promise<number | null> {
  const headerValue =
    response.headers.get("retry-after") ??
    response.headers.get("x-ratelimit-reset-after");
  if (headerValue !== null) {
    const seconds = Number(headerValue);
    return Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : null;
  }
  const payload = (await response
    .clone()
    .json()
    .catch(() => null)) as { retry_after?: unknown } | null;
  return typeof payload?.retry_after === "number" &&
    Number.isFinite(payload.retry_after) &&
    payload.retry_after >= 0
    ? payload.retry_after * 1000
    : null;
}

export async function fetchGuildList(
  accessToken: string,
): Promise<DiscordGuild[]> {
  let response = await fetch(`${apiBaseUrl}/users/@me/guilds`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 429) {
    const delay = await retryDelayMs(response);
    if (delay === null || delay > 5000) {
      throw new DiscordGuildListError(
        "Discord is rate limiting server permissions. Retry in a few seconds.",
        429,
        delay === null ? undefined : Math.ceil(delay / 1000),
      );
    }
    await new Promise((resolve) => setTimeout(resolve, delay + 50));
    response = await fetch(`${apiBaseUrl}/users/@me/guilds`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }
  if (response.status === 429) {
    const delay = await retryDelayMs(response);
    throw new DiscordGuildListError(
      "Discord is still rate limiting server permissions. Retry in a few seconds.",
      429,
      delay === null ? undefined : Math.ceil(delay / 1000),
    );
  }
  if (!response.ok) {
    throw new DiscordGuildListError(
      `Discord server permission request failed (${response.status}).`,
      response.status,
    );
  }
  const guilds = (await response.json()) as DiscordGuild[];
  if (!Array.isArray(guilds)) {
    throw new Error("Discord server permission response was invalid.");
  }
  return guilds;
}
