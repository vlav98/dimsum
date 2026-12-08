import type { Express } from "express";
import { deleteSavedPromptForUser, updateSavedOCNotes } from "../../storage";
import { requireLogin } from "../permissions";
import { getRouteParam } from "../routeParams";

export function registerPersonalLibraryRoutes(app: Express): void {
  app.put(
    "/api/me/characters/:promptId/notes",
    requireLogin,
    async (req, res, next) => {
      try {
        const notes: unknown = req.body?.notes;
        if (typeof notes !== "string" || notes.length > 4000) {
          res
            .status(400)
            .json({ error: "Notes must be at most 4000 characters." });
          return;
        }
        const prompt = await updateSavedOCNotes(
          req.session.user!.id,
          getRouteParam(req, "promptId"),
          notes,
        );
        if (!prompt) {
          res
            .status(404)
            .json({ error: "Character not found in your library." });
          return;
        }
        res.json(prompt);
      } catch (error) {
        next(error);
      }
    },
  );

  app.delete(
    "/api/me/saved-prompts/:promptId",
    requireLogin,
    async (req, res, next) => {
      try {
        const deleted = await deleteSavedPromptForUser(
          req.session.user!.id,
          getRouteParam(req, "promptId"),
        );
        if (!deleted) {
          res
            .status(404)
            .json({ error: "Saved prompt not found in your library." });
          return;
        }
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    },
  );
}
