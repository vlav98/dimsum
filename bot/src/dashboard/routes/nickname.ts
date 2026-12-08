import type { Express } from "express";
import { PermissionFlagsBits, type Client } from "discord.js";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerNicknameRoutes(app: Express, client: Client): void {
  app.get(
    "/api/guilds/:guildId/settings/nickname",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const guild = client.guilds.cache.get(guildId);
        if (!guild) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const member = guild.members.me ?? (await guild.members.fetchMe());
        res.json({
          nickname: member.nickname,
          username: client.user?.username ?? "DimSum",
        });
      } catch (error) {
        next(error);
      }
    },
  );

  app.put(
    "/api/guilds/:guildId/settings/nickname",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const nickname: unknown = req.body?.nickname;
        if (
          nickname !== null &&
          (typeof nickname !== "string" ||
            !nickname.trim() ||
            nickname.length > 32)
        ) {
          res.status(400).json({
            error: "Nickname must be 1–32 characters, or null to reset it.",
          });
          return;
        }
        const guild = client.guilds.cache.get(guildId);
        if (!guild) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const member = guild.members.me ?? (await guild.members.fetchMe());
        if (!member.permissions.has(PermissionFlagsBits.ChangeNickname)) {
          res.status(400).json({
            error: "DimSum needs Change Nickname permission in this server.",
          });
          return;
        }
        await member.setNickname(
          nickname,
          "Updated through the DimSum dashboard",
        );
        res.json({ nickname, username: client.user?.username ?? "DimSum" });
      } catch (error) {
        next(error);
      }
    },
  );
}
