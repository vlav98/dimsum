import { randomBytes } from "node:crypto";
import type { Express } from "express";
import { saveSession } from "./session";
import type { DashboardConfig } from "./types";

export function registerLogin(app: Express, config: DashboardConfig): void {
  app.get("/api/auth/login", async (req, res, next) => {
    try {
      const state = randomBytes(32).toString("hex");
      req.session.oauthState = state;
      await saveSession(req);
      const authorizeUrl = new URL("https://discord.com/oauth2/authorize");
      authorizeUrl.search = new URLSearchParams({
        client_id: config.appId,
        redirect_uri: config.redirectUri,
        response_type: "code",
        scope: "identify guilds",
        state,
      }).toString();
      res.redirect(authorizeUrl.toString());
    } catch (error) {
      next(error);
    }
  });
}
