import { fetchGuildList } from "./guildList";
import type { DiscordGuild } from "./types";

const guildPermissionCacheMs = 30_000;
const guildPermissionCache = new Map<
  string,
  { expiresAt: number; guilds: DiscordGuild[] }
>();
const guildPermissionRequests = new Map<string, Promise<DiscordGuild[]>>();

export function invalidateGuildPermissions(userId: string): void {
  guildPermissionCache.delete(userId);
}

export async function getUserGuilds(
  userId: string,
  accessToken: string,
): Promise<DiscordGuild[]> {
  const now = Date.now();
  for (const [cachedUserId, cached] of guildPermissionCache) {
    if (cached.expiresAt <= now) guildPermissionCache.delete(cachedUserId);
  }
  const cached = guildPermissionCache.get(userId);
  if (cached && cached.expiresAt > now) return cached.guilds;
  const pending = guildPermissionRequests.get(userId);
  if (pending) return pending;
  const request = fetchGuildList(accessToken).then((guilds) => {
    guildPermissionCache.set(userId, {
      guilds,
      expiresAt: Date.now() + guildPermissionCacheMs,
    });
    return guilds;
  });
  guildPermissionRequests.set(userId, request);
  try {
    return await request;
  } finally {
    if (guildPermissionRequests.get(userId) === request) {
      guildPermissionRequests.delete(userId);
    }
  }
}
