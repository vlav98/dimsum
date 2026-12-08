import type { RequestHandler } from "express";
import { DiscordTokenError } from "./discordTokens";
import { refreshTokens } from "./refreshTokens";
import type { DashboardSessionStore } from "./sessionStore";
import type { DashboardConfig, DiscordTokens } from "./types";

export function refreshMiddleware(
  store: DashboardSessionStore,
  config: DashboardConfig,
  refreshing: Map<string, Promise<DiscordTokens>>,
): RequestHandler {
  return async (req, res, next) => {
    if (
      req.path.startsWith("/auth/") ||
      !req.session.user ||
      !req.session.accessToken
    ) {
      next();
      return;
    }
    if (
      req.session.accessTokenExpiresAt &&
      req.session.accessTokenExpiresAt > Date.now() + 60_000
    ) {
      next();
      return;
    }
    try {
      let refresh = refreshing.get(req.sessionID);
      if (!refresh) {
        refresh = refreshTokens(req, store, config);
        refreshing.set(req.sessionID, refresh);
        const clearRefresh = () => refreshing.delete(req.sessionID);
        void refresh.then(clearRefresh, clearRefresh);
      }
      const tokens = await refresh;
      req.session.accessToken = tokens.accessToken;
      req.session.refreshToken = tokens.refreshToken;
      req.session.accessTokenExpiresAt = tokens.expiresAt;
      next();
    } catch (error) {
      if (
        error instanceof DiscordTokenError &&
        (error.status === 400 || error.status === 401)
      ) {
        req.session.destroy((destroyError) => {
          if (destroyError) return next(destroyError);
          res
            .status(401)
            .json({ error: "Discord session expired; sign in again." });
        });
        return;
      }
      next(error);
    }
  };
}
