import type { DiscordTokens } from "./types";

export const apiBaseUrl = "https://discord.com/api/v10";

export class DiscordTokenError extends Error {
  constructor(readonly status: number) {
    super(`Discord token request failed (${status}).`);
  }
}

export async function requestDiscordTokens(
  parameters: URLSearchParams,
): Promise<DiscordTokens> {
  const response = await fetch(`${apiBaseUrl}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: parameters,
  });
  if (!response.ok) throw new DiscordTokenError(response.status);
  const payload = (await response.json()) as {
    access_token?: unknown;
    refresh_token?: unknown;
    expires_in?: unknown;
  };
  if (
    typeof payload.access_token !== "string" ||
    !payload.access_token ||
    typeof payload.refresh_token !== "string" ||
    !payload.refresh_token ||
    typeof payload.expires_in !== "number" ||
    !Number.isFinite(payload.expires_in) ||
    payload.expires_in <= 0
  ) {
    throw new Error("Discord token exchange returned an invalid response.");
  }
  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    expiresAt: Date.now() + payload.expires_in * 1000,
  };
}
