import type { Express } from "express";
import { getDefaultPrefix, setGuildPrefix } from "../../storage";
import { requireLogin, userCanManageGuild } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerPrefixRoutes(app: Express): void {
  app.put(
    "/api/guilds/:guildId/settings/prefix",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        const prefix =
          req.body && typeof req.body.prefix === "string"
            ? req.body.prefix
            : null;
        if (
          prefix === null ||
          prefix.length < 1 ||
          prefix.length > 5 ||
          /[\s@/<>]/u.test(prefix)
        ) {
          res.status(400).json({
            error:
              "Prefix must be 1–5 characters and cannot contain spaces, mentions, or slashes.",
          });
          return;
        }
        await setGuildPrefix(guildId, prefix);
        res.json({ prefix, isCustom: true });
      } catch (error) {
        next(error);
      }
    },
  );

  app.delete(
    "/api/guilds/:guildId/settings/prefix",
    requireLogin,
    async (req, res, next) => {
      try {
        const guildId = getRouteParam(req, "guildId");
        if (!(await userCanManageGuild(req, res, guildId))) return;
        await setGuildPrefix(guildId, null);
        res.json({ prefix: getDefaultPrefix(), isCustom: false });
      } catch (error) {
        next(error);
      }
    },
  );
}
