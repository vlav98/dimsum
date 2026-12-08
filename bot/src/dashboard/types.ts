export interface DashboardUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string | null;
}

export interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
  permissions: string;
}

export interface DiscordTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface DashboardConfig {
  appId: string;
  clientSecret: string;
  redirectUri: string;
  sessionSecret: string;
  port: number;
  dashboardOrigin: string;
  secureCookie: boolean;
  isProduction: boolean;
}

declare module "express-session" {
  interface SessionData {
    oauthState?: string;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpiresAt?: number;
    user?: DashboardUser;
  }
}
