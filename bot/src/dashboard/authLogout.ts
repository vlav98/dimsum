import type { Express } from "express";
import { sessionCookieName } from "./session";
import type { DashboardConfig, DiscordTokens } from "./types";

export function registerLogout(
  app: Express,
  config: DashboardConfig,
  refreshing: Map<string, Promise<DiscordTokens>>,
): void {
  app.post("/api/auth/logout", async (req, res, next) => {
    const refresh = refreshing.get(req.sessionID);
    if (refresh) {
      try {
        await refresh;
      } catch {
        // Logout must still remove the session if token renewal failed.
      }
    }
    req.session.destroy((error) => {
      if (error) {
        next(error);
        return;
      }
      res.clearCookie(sessionCookieName, {
        httpOnly: true,
        sameSite: "lax",
        secure: config.secureCookie,
      });
      res.status(204).end();
    });
  });
}
