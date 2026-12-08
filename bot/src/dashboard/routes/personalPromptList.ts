import type { Express } from "express";
import { listSavedPromptsForUser } from "../../storage";
import { requireLogin } from "../permissions";

export function registerPersonalPromptListRoutes(app: Express): void {
  app.get("/api/me/saved-prompts", requireLogin, async (req, res, next) => {
    try {
      res.json(await listSavedPromptsForUser(req.session.user!.id));
    } catch (error) {
      next(error);
    }
  });
}
