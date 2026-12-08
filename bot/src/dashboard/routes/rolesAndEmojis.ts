import type { Express } from "express";
import { PermissionFlagsBits, type Client } from "discord.js";
import { canBeReactionAssigned } from "../../features/reactionRoles/reactionRoles";
import { listReactionEmojis } from "../../features/reactionRoles/emojis";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerRolesAndEmojisRoutes(
  app: Express,
  client: Client,
): void {
  app.get(
    "/api/guilds/:guildId/emojis",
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
        res.json(listReactionEmojis(guild));
      } catch (error) {
        next(error);
      }
    },
  );

  app.get(
    "/api/guilds/:guildId/roles",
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
        const botMember = guild.members.me ?? (await guild.members.fetchMe());
        if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
          res.json([]);
          return;
        }
        res.json(
          guild.roles.cache
            .filter((role) =>
              canBeReactionAssigned(role, botMember.roles.highest.position),
            )
            .sort((left, right) => right.position - left.position)
            .map((role) => ({
              id: role.id,
              name: role.name,
              color: role.hexColor,
            })),
        );
      } catch (error) {
        next(error);
      }
    },
  );
}
