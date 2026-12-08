import type { Express } from "express";
import type { Client } from "discord.js";
import {
  deleteReactionRoleMessage,
  editReactionRoleMessage,
  ReactionRoleSetupError,
} from "../../features/reactionRoles/reactionRoles";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";
import { parseMappings } from "../parseMappings";

export function registerReactionRoleChangesRoutes(
  app: Express,
  client: Client,
): void {
  app.delete(
    "/api/guilds/:guildId/reaction-roles/:messageId",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        const messageId = getRouteParam(req, "messageId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        await deleteReactionRoleMessage(client, guildId, messageId);
        res.status(204).end();
      } catch (error) {
        if (error instanceof ReactionRoleSetupError) {
          res.status(404).json({ error: error.message });
          return;
        }
        next(error);
      }
    },
  );

  app.put(
    "/api/guilds/:guildId/reaction-roles/:messageId",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const content =
          typeof req.body?.content === "string" ? req.body.content : "";
        const mappings = parseMappings(req.body?.mappings);
        if (!content || !mappings) {
          res.status(400).json({
            error: "Provide message text and 1–10 emoji-role mappings.",
          });
          return;
        }
        await editReactionRoleMessage(
          client,
          guildId,
          getRouteParam(req, "messageId"),
          content,
          mappings,
        );
        res.status(204).end();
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
