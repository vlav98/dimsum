import type { Express } from "express";
import type { Client } from "discord.js";
import {
  CommunitySetupError,
  listWritingChannels,
  writingChannel,
} from "../../features/community/channels";
import { getWritingChannel, setWritingChannel } from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerWritingChannelRoutes(
  app: Express,
  client: Client,
): void {
  app.get(
    "/api/guilds/:guildId/settings/writing",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const [channelId, channels] = await Promise.all([
          getWritingChannel(guildId),
          listWritingChannels(client, guildId),
        ]);
        res.json({ channelId, channels });
      } catch (error) {
        if (error instanceof CommunitySetupError) {
          res.status(400).json({ error: error.message });
          return;
        }
        next(error);
      }
    },
  );

  app.put(
    "/api/guilds/:guildId/settings/writing",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const channelId: unknown = req.body?.channelId;
        if (
          channelId !== null &&
          (typeof channelId !== "string" || !channelId)
        ) {
          res.status(400).json({
            error: "Choose a writing channel or null to disable posting.",
          });
          return;
        }
        if (channelId !== null)
          await writingChannel(client, guildId, channelId);
        await setWritingChannel(guildId, channelId);
        res.json({ channelId });
      } catch (error) {
        if (error instanceof CommunitySetupError) {
          res.status(400).json({ error: error.message });
          return;
        }
        next(error);
      }
    },
  );
}
