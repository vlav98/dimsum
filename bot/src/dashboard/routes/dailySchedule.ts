import type { Express } from "express";
import type { Client } from "discord.js";
import {
  CommunitySetupError,
  writingChannel,
} from "../../features/community/channels";
import { getDailyPostSettings, setDailyPostSettings } from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerDailyScheduleRoutes(
  app: Express,
  client: Client,
): void {
  app.get(
    "/api/guilds/:guildId/settings/daily",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        res.json(await getDailyPostSettings(guildId));
      } catch (error) {
        next(error);
      }
    },
  );

  app.put(
    "/api/guilds/:guildId/settings/daily",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const { enabled, channelId, time, kind } = req.body ?? {};
        if (
          typeof enabled !== "boolean" ||
          (channelId !== null &&
            (typeof channelId !== "string" || !channelId)) ||
          (enabled && !channelId) ||
          typeof time !== "string" ||
          !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ||
          (kind !== "prompt" && kind !== "challenge")
        ) {
          res.status(400).json({
            error:
              "Choose an enabled status, channel, UTC time (HH:MM), and prompt or challenge.",
          });
          return;
        }
        if (enabled) await writingChannel(client, guildId, channelId);
        res.json(
          await setDailyPostSettings(guildId, {
            enabled,
            channelId,
            time,
            kind,
          }),
        );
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
