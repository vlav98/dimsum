import type { Server } from "node:http";
import express from "express";
import session from "express-session";
import type { Client } from "discord.js";
import { dashboardConfig } from "./config";
import { DashboardSessionStore } from "./sessionStore";
import { sessionCookieName, sessionMaxAgeMs } from "./session";
import { refreshMiddleware } from "./refreshMiddleware";
import { registerLogin } from "./authLogin";
import { registerCallback } from "./authCallback";
import { registerLogout } from "./authLogout";
import { registerDashboardRoutes } from "./routes";
import { serveStaticDashboard } from "./staticDashboard";
import { dashboardErrorHandler } from "./errorHandler";
import type { DiscordTokens } from "./types";

export async function startDashboardServer(
  client: Client,
): Promise<Server | undefined> {
  const config = dashboardConfig();
  if (!config) return;
  const store = new DashboardSessionStore(sessionMaxAgeMs / 1000);
  const refreshing = new Map<string, Promise<DiscordTokens>>();
  const app = express();
  app.set("trust proxy", config.secureCookie);
  app.disable("x-powered-by");
  app.use(
    session({
      name: sessionCookieName,
      secret: config.sessionSecret,
      store,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: config.secureCookie,
        maxAge: sessionMaxAgeMs,
      },
    }),
  );
  app.use(express.json({ limit: "16kb" }));
  app.use("/api", refreshMiddleware(store, config, refreshing));
  registerLogin(app, config);
  registerCallback(app, config);
  registerLogout(app, config, refreshing);
  registerDashboardRoutes(app, client);
  if (config.isProduction) serveStaticDashboard(app);
  app.use(dashboardErrorHandler);
  return new Promise<Server>((resolve, reject) => {
    const server = app.listen(config.port, () => {
      const address = server.address();
      const listeningPort =
        address && typeof address === "object" ? address.port : config.port;
      console.log(`Dashboard API listening on port ${listeningPort}`);
      resolve(server);
    });
    server.once("error", reject);
  });
}
