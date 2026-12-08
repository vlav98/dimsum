import type { Express } from "express";
import type { Client } from "discord.js";
import {
  createCustomPrompt,
  updateCustomPrompt,
} from "../../storage/promptPools";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";
import { parseCustomPrompt } from "../parseCustomPrompt";

export function registerPromptPoolWritesRoutes(
  app: Express,
  client: Client,
): void {
  app.post(
    "/api/guilds/:guildId/prompt-pool/entries",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const entry = parseCustomPrompt(req.body);
        if (!entry) {
          res.status(400).json({
            error:
              "Choose a valid category and enter text within the length limit.",
          });
          return;
        }
        res.status(201).json(await createCustomPrompt(guildId, entry));
      } catch (error) {
        next(error);
      }
    },
  );

  app.put(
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
        const entry = parseCustomPrompt(req.body);
        if (!entry) {
          res.status(400).json({
            error:
              "Choose a valid category and enter text within the length limit.",
          });
          return;
        }
        const updated = await updateCustomPrompt(
          guildId,
          getRouteParam(req, "entryId"),
          entry,
        );
        if (!updated) {
          res.status(404).json({ error: "Prompt entry not found." });
          return;
        }
        res.json(updated);
      } catch (error) {
        next(error);
      }
    },
  );
}
