import type { Express } from "express";
import type { Client } from "discord.js";
import { listGuildArtChallenges } from "../../features/community/artChallenges";
import { listArtChallengeHistory } from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerChallengeListsRoutes(
  app: Express,
  client: Client,
): void {
  app.get(
    "/api/guilds/:guildId/art-challenges",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const challenges = await listGuildArtChallenges(client, guildId);
        res.json(
          challenges.map(({ threadId, hideAt, endAt, hidden }) => ({
            threadId,
            hideAt,
            endAt,
            hidden,
          })),
        );
      } catch (error) {
        next(error);
      }
    },
  );

  app.get(
    "/api/guilds/:guildId/art-challenges/history",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        res.json((await listArtChallengeHistory(guildId)).reverse());
      } catch (error) {
        next(error);
      }
    },
  );
}
