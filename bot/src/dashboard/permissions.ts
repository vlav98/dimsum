import type { NextFunction, Request, Response } from "express";
import { PermissionFlagsBits } from "discord.js";
import { getUserGuilds } from "./guildCache";
import { DiscordGuildListError } from "./guildList";
import type { DiscordGuild } from "./types";

export function respondToGuildListError(
  req: Request,
  res: Response,
  error: unknown,
): boolean {
  if (!(error instanceof DiscordGuildListError)) return false;
  if (error.status === 401) {
    req.session.destroy(() => undefined);
    res.status(401).json({ error: "Discord session expired; sign in again." });
    return true;
  }
  if (error.status === 429) {
    res.status(503).json({
      error: error.message,
      retryAfterSeconds: error.retryAfterSeconds ?? null,
    });
    return true;
  }
  res.status(502).json({ error: error.message });
  return true;
}

export function requireLogin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.session.accessToken || !req.session.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

export async function userCanManageGuild(
  req: Request,
  res: Response,
  guildId: string,
): Promise<boolean> {
  let guilds: DiscordGuild[];
  try {
    guilds = await getUserGuilds(
      req.session.user!.id,
      req.session.accessToken!,
    );
  } catch (error) {
    if (!respondToGuildListError(req, res, error)) throw error;
    return false;
  }
  const guild = guilds.find((entry) => entry.id === guildId);
  if (!guild) {
    res.status(403).json({ error: "You do not have access to this server." });
    return false;
  }
  const permissions = BigInt(guild.permissions);
  if (
    (permissions & PermissionFlagsBits.ManageGuild) === BigInt(0) &&
    (permissions & PermissionFlagsBits.Administrator) === BigInt(0)
  ) {
    res.status(403).json({ error: "Manage Server permission is required." });
    return false;
  }
  return true;
}
