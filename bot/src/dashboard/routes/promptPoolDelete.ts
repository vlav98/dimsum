import type { Express } from "express";
import type { Client } from "discord.js";
import { deleteCustomPrompt } from "../../storage/promptPools";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerPromptPoolDeleteRoutes(
  app: Express,
  client: Client,
): void {
  app.delete(
    "/api/guilds/:guildId/prompt-pool/entries/:entryId",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        if (
          !(await deleteCustomPrompt(guildId, getRouteParam(req, "entryId")))
        ) {
          res.status(404).json({ error: "Prompt entry not found." });
          return;
        }
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    },
  );
}
