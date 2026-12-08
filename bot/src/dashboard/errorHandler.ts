import type { ErrorRequestHandler } from "express";

export const dashboardErrorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  console.error("Dashboard request failed:", error);
  res.status(500).json({ error: "Dashboard request failed." });
};
