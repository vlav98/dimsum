import type { DashboardConfig } from "./types";

export function dashboardConfig(): DashboardConfig | undefined {
  const {
    APP_ID,
    DISCORD_CLIENT_SECRET,
    DISCORD_REDIRECT_URI,
    SESSION_SECRET,
  } = process.env;
  const missingSettings = [
    ["APP_ID", APP_ID],
    ["DISCORD_CLIENT_SECRET", DISCORD_CLIENT_SECRET],
    ["DISCORD_REDIRECT_URI", DISCORD_REDIRECT_URI],
    ["SESSION_SECRET", SESSION_SECRET],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missingSettings.length > 0) {
    console.warn(
      `Dashboard disabled; configure ${missingSettings.join(", ")} in bot/.env.`,
    );
    return;
  }
  const port = Number(process.env.DASHBOARD_PORT ?? 3001);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("DASHBOARD_PORT must be a valid TCP port.");
  }
  const isProduction = process.env.NODE_ENV === "production";
  const dashboardOrigin =
    process.env.DASHBOARD_ORIGIN ??
    (isProduction ? `http://localhost:${port}` : "http://localhost:5173");
  const dashboardUrl = new URL(dashboardOrigin);
  if (
    dashboardUrl.protocol !== "https:" &&
    !(
      dashboardUrl.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(dashboardUrl.hostname)
    )
  ) {
    throw new Error("DASHBOARD_ORIGIN must use HTTPS except on localhost.");
  }
  return {
    appId: APP_ID!,
    clientSecret: DISCORD_CLIENT_SECRET!,
    redirectUri: DISCORD_REDIRECT_URI!,
    sessionSecret: SESSION_SECRET!,
    port,
    dashboardOrigin,
    secureCookie: dashboardUrl.protocol === "https:",
    isProduction,
  };
}
