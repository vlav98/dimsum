import type { Express } from "express";
import type { Client } from "discord.js";
import {
  ArtChallengeError,
  editArtChallengeDeadlines,
  manageArtChallenge,
} from "../../features/community/artChallenges";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerChallengeActionsRoutes(
  app: Express,
  client: Client,
): void {
  app.post(
    "/api/guilds/:guildId/art-challenges/:threadId/:action",
    requireLogin,
    async (req, res) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const action = getRouteParam(req, "action");
        if (action !== "hide" && action !== "end") {
          res.status(400).json({ error: "Unknown challenge action." });
          return;
        }
        await manageArtChallenge(
          client,
          guildId,
          getRouteParam(req, "threadId"),
          action,
        );
        res.status(204).end();
      } catch (error) {
        if (error instanceof ArtChallengeError) {
          res.status(error.status).json({ error: error.message });
          return;
        }
        console.error("Could not update drawing challenge:", error);
        res.status(502).json({
          error:
            "Could not complete the challenge update. The reference may already be hidden; refresh and retry.",
        });
      }
    },
  );

  app.put(
    "/api/guilds/:guildId/art-challenges/:threadId/deadlines",
    requireLogin,
    async (req, res) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        await editArtChallengeDeadlines(
          client,
          guildId,
          getRouteParam(req, "threadId"),
          req.body?.hideAt,
          req.body?.endAt,
        );
        res.status(204).end();
      } catch (error) {
        if (error instanceof ArtChallengeError) {
          res.status(error.status).json({ error: error.message });
          return;
        }
        console.error("Could not edit drawing challenge deadlines:", error);
        res.status(502).json({
          error: "Could not update challenge deadlines; refresh and retry.",
        });
      }
    },
  );
}
