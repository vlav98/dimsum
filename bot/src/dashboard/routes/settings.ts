import type { Express } from "express";
import type { Client } from "discord.js";
import {
  getDefaultPrefix,
  getGuildPrefix,
  getGuildLanguage,
  setGuildLanguage,
} from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerSettingsRoutes(app: Express, client: Client): void {
  app.get(
    "/api/guilds/:guildId/settings",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const customPrefix = await getGuildPrefix(guildId);
        res.json({
          prefix: customPrefix ?? getDefaultPrefix(),
          isCustom: customPrefix !== null,
        });
      } catch (error) {
        next(error);
      }
    },
  );

  app.get(
    "/api/guilds/:guildId/settings/language",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        res.json({ language: await getGuildLanguage(guildId) });
      } catch (error) {
        next(error);
      }
    },
  );

  app.put(
    "/api/guilds/:guildId/settings/language",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const language = req.body?.language;
        if (language !== "en-US" && language !== "fr") {
          res.status(400).json({ error: "Choose English or French." });
          return;
        }
        await setGuildLanguage(guildId, language);
        res.json({ language });
      } catch (error) {
        next(error);
      }
    },
  );
}
