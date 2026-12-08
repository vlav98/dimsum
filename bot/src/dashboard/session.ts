import type { Request } from "express";

export const sessionCookieName = "dimsum.sid";
export const sessionMaxAgeMs = 30 * 24 * 60 * 60 * 1000;

export function saveSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.save((error) => (error ? reject(error) : resolve()));
  });
}

export function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}
