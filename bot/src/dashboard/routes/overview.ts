import type { Express } from "express";
import { PermissionFlagsBits, type Client } from "discord.js";
import { getDashboardCatalogue } from "../../commands/slashCommands/registration";
import { resolveLocale } from "../../i18n";
import { requireLogin, respondToGuildListError } from "../permissions";
import { getUserGuilds } from "../guildCache";

export function registerOverviewRoutes(app: Express, client: Client): void {
  app.get("/api/me", (req, res) => {
    if (!req.session.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    res.json(req.session.user);
  });

  app.get("/api/status", requireLogin, (_req, res) => {
    res.json({
      online: client.isReady(),
      username: client.user?.username ?? null,
      guildCount: client.guilds.cache.size,
      uptimeMs: client.uptime,
    });
  });

  app.get("/api/commands", requireLogin, (req, res) => {
    res.json(
      getDashboardCatalogue(
        resolveLocale(
          typeof req.query.locale === "string" ? req.query.locale : undefined,
        ),
      ),
    );
  });

  app.get("/api/guilds", requireLogin, async (req, res, next) => {
    try {
      const guilds = await getUserGuilds(
        req.session.user!.id,
        req.session.accessToken!,
      );

      res.json(
        guilds.map(({ id, name, icon, permissions }) => ({
          id,
          name,
          icon,
          botPresent: client.guilds.cache.has(id),
          canManage:
            (BigInt(permissions) &
              (PermissionFlagsBits.ManageGuild |
                PermissionFlagsBits.Administrator)) !==
            BigInt(0),
        })),
      );
    } catch (error) {
      if (respondToGuildListError(req, res, error)) return;
      next(error);
    }
  });
}
