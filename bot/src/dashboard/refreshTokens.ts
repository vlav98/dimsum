import type { Request } from "express";
import type session from "express-session";
import { DiscordTokenError, requestDiscordTokens } from "./discordTokens";
import { invalidateGuildPermissions } from "./guildCache";
import { saveSession } from "./session";
import type { DashboardConfig, DiscordTokens } from "./types";
import type { DashboardSessionStore } from "./sessionStore";

export async function refreshTokens(
  req: Request,
  store: DashboardSessionStore,
  config: DashboardConfig,
): Promise<DiscordTokens> {
  const current = await new Promise<session.SessionData | null>(
    (resolve, reject) =>
      store.get(req.sessionID, (error, data) => {
        if (
          error &&
          !(
            typeof error === "object" &&
            "code" in error &&
            error.code === "ENOENT"
          )
        )
          reject(error);
        else resolve(data ?? null);
      }),
  );
  if (!current?.user || !current.refreshToken) {
    throw new DiscordTokenError(401);
  }
  if (
    current.accessToken &&
    current.accessTokenExpiresAt &&
    current.accessTokenExpiresAt > Date.now() + 60_000
  ) {
    return {
      accessToken: current.accessToken,
      refreshToken: current.refreshToken,
      expiresAt: current.accessTokenExpiresAt,
    };
  }
  const tokens = await requestDiscordTokens(
    new URLSearchParams({
      client_id: config.appId,
      client_secret: config.clientSecret,
      grant_type: "refresh_token",
      refresh_token: current.refreshToken,
    }),
  );
  req.session.accessToken = tokens.accessToken;
  req.session.refreshToken = tokens.refreshToken;
  req.session.accessTokenExpiresAt = tokens.expiresAt;
  await saveSession(req);
  invalidateGuildPermissions(req.session.user!.id);
  return tokens;
}
