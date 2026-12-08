import type { Express } from "express";
import type { Client } from "discord.js";
import {
  ArtChallengeError,
  artChallengeParticipants,
  listGuildArtChallenges,
} from "../../features/community/artChallenges";
import { listArtChallengeHistory } from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerChallengeParticipantsRoutes(
  app: Express,
  client: Client,
): void {
  app.get(
    "/api/guilds/:guildId/art-challenges/:threadId/participants",
    requireLogin,
    async (req, res) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        if (!client.guilds.cache.has(guildId)) {
          res.status(404).json({ error: "DimSum is not in this server." });
          return;
        }
        const threadId = getRouteParam(req, "threadId");
        const active = (await listGuildArtChallenges(client, guildId)).find(
          (entry) => entry.threadId === threadId,
        );
        const history = active
          ? undefined
          : (await listArtChallengeHistory(guildId)).find(
              (entry) => entry.threadId === threadId,
            );
        const endedAt = active
          ? Math.min(Date.now(), active.endAt)
          : history?.endedAt;
        if (endedAt === undefined)
          throw new ArtChallengeError("Challenge not found.", 404);
        res.json({
          participants: await artChallengeParticipants(
            client,
            guildId,
            threadId,
            endedAt,
          ),
        });
      } catch (error) {
        if (error instanceof ArtChallengeError) {
          res.status(error.status).json({ error: error.message });
          return;
        }
        console.error("Could not count challenge participants:", error);
        res.status(502).json({
          error:
            "Could not count participants. Check the thread and bot permissions.",
        });
      }
    },
  );
}
