import { existsSync } from "node:fs";
import path from "node:path";
import express, { type Express } from "express";

export function serveStaticDashboard(app: Express): void {
  const dashboardDist = path.resolve(__dirname, "../../../dashboard/dist");
  const dashboardIndex = path.join(dashboardDist, "index.html");
  if (!existsSync(dashboardIndex)) return;
  app.use(express.static(dashboardDist));
  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      !req.path.startsWith("/api/") &&
      !path.extname(req.path)
    ) {
      res.sendFile(dashboardIndex);
      return;
    }
    next();
  });
}
