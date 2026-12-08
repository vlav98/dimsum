import type { Express } from "express";
import type { Client } from "discord.js";
import {
  getPromptPoolMode,
  listCustomPrompts,
  setPromptPoolMode,
} from "../../storage/promptPools";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerPromptPoolSettingsRoutes(
  app: Express,
  client: Client,
): void {
  app.get(
    "/api/guilds/:guildId/prompt-pool",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const [mode, entries] = await Promise.all([
          getPromptPoolMode(guildId),
          listCustomPrompts(guildId),
        ]);
        res.json({ mode, entries });
      } catch (error) {
        next(error);
      }
    },
  );

  app.put(
    "/api/guilds/:guildId/prompt-pool/mode",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const mode: unknown = req.body?.mode;
        if (mode !== "builtin_custom" && mode !== "custom_only") {
          res.status(400).json({ error: "Choose a valid prompt pool mode." });
          return;
        }
        await setPromptPoolMode(guildId, mode);
        res.json({ mode });
      } catch (error) {
        next(error);
      }
    },
  );
}
