import type { Express } from "express";
import { ChannelType, PermissionFlagsBits, type Client } from "discord.js";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerChannelsRoutes(app: Express, client: Client): void {
  app.get(
    "/api/guilds/:guildId/channels",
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
        const channels = [...guild.channels.cache.values()].flatMap(
          (channel) => {
            if (
              channel.type !== ChannelType.GuildText &&
              channel.type !== ChannelType.GuildAnnouncement
            ) {
              return [];
            }
            const permissions = channel.permissionsFor(botMember);
            if (
              !permissions?.has([
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.AddReactions,
              ])
            ) {
              return [];
            }
            return [
              {
                id: channel.id,
                name: channel.name,
                category: channel.parent?.name ?? null,
              },
            ];
          },
        );
        res.json(channels);
      } catch (error) {
        next(error);
      }
    },
  );
}
