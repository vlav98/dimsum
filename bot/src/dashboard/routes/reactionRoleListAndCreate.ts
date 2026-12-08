import type { Express } from "express";
import type { Client } from "discord.js";
import {
  publishReactionRoleMessage,
  ReactionRoleSetupError,
} from "../../features/reactionRoles/reactionRoles";
import { listReactionRoleMessages } from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";
import { parseMappings } from "../parseMappings";

export function registerReactionRoleListAndCreateRoutes(
  app: Express,
  client: Client,
): void {
  app.get(
    "/api/guilds/:guildId/reaction-roles",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        res.json(await listReactionRoleMessages(guildId));
      } catch (error) {
        next(error);
      }
    },
  );

  app.post(
    "/api/guilds/:guildId/reaction-roles",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const channelId =
          req.body && typeof req.body.channelId === "string"
            ? req.body.channelId
            : "";
        const content =
          req.body && typeof req.body.content === "string"
            ? req.body.content
            : "";
        const mappings = parseMappings(req.body?.mappings);
        if (!channelId || !content || !mappings) {
          res.status(400).json({
            error:
              "Provide a channel, message text, and 1–10 emoji-role mappings.",
          });
          return;
        }
        const result = await publishReactionRoleMessage(
          client,
          guildId,
          channelId,
          content,
          mappings,
        );
        res.status(201).json(result);
      } catch (error) {
        if (error instanceof ReactionRoleSetupError) {
          res.status(400).json({ error: error.message });
          return;
        }
        next(error);
      }
    },
  );
}
