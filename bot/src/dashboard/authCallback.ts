import type { Express } from "express";
import { apiBaseUrl, requestDiscordTokens } from "./discordTokens";
import { regenerateSession, saveSession } from "./session";
import type { DashboardConfig } from "./types";

export function registerCallback(app: Express, config: DashboardConfig): void {
  app.get("/api/auth/callback", async (req, res, next) => {
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";
    if (!state || state !== req.session.oauthState || !code) {
      res
        .status(400)
        .send("Discord sign-in could not be verified. Please retry.");
      return;
    }
    try {
      const tokens = await requestDiscordTokens(
        new URLSearchParams({
          client_id: config.appId,
          client_secret: config.clientSecret,
          grant_type: "authorization_code",
          code,
          redirect_uri: config.redirectUri,
        }),
      );
      const userResponse = await fetch(`${apiBaseUrl}/users/@me`, {
        headers: { Authorization: `Bearer ${tokens.accessToken}` },
      });
      if (!userResponse.ok) {
        throw new Error(
          `Discord profile request failed (${userResponse.status}).`,
        );
      }
      const profile = (await userResponse.json()) as {
        id?: unknown;
        username?: unknown;
        global_name?: unknown;
        avatar?: unknown;
      };
      if (
        typeof profile.id !== "string" ||
        typeof profile.username !== "string"
      ) {
        throw new Error("Discord profile response was invalid.");
      }
      await regenerateSession(req);
      req.session.accessToken = tokens.accessToken;
      req.session.refreshToken = tokens.refreshToken;
      req.session.accessTokenExpiresAt = tokens.expiresAt;
      req.session.user = {
        id: profile.id,
        username: profile.username,
        displayName:
          typeof profile.global_name === "string"
            ? profile.global_name
            : profile.username,
        avatar: typeof profile.avatar === "string" ? profile.avatar : null,
      };
      await saveSession(req);
      res.redirect(config.dashboardOrigin);
    } catch (error) {
      next(error);
    }
  });
}
