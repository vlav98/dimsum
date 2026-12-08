import type { Express } from "express";
import {
  deleteSavedPromptForGuild,
  listSavedPromptsForGuild,
} from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerGuildLibraryRoutes(app: Express): void {
  app.delete(
    "/api/guilds/:guildId/saved-prompts/:promptId",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const deleted = await deleteSavedPromptForGuild(
          guildId,
          getRouteParam(req, "promptId"),
        );
        if (!deleted) {
          res
            .status(404)
            .json({ error: "Saved prompt not found in this server." });
          return;
        }
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    },
  );

  app.get(
    "/api/guilds/:guildId/saved-prompts",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        res.json(await listSavedPromptsForGuild(guildId));
      } catch (error) {
        next(error);
      }
    },
  );
}
