import session from "express-session";
import { database } from "../storage/database";

export class DashboardSessionStore extends session.Store {
  private lastCleanup = 0;

  constructor(private readonly ttlSeconds: number) {
    super();
  }

  private expires(data: session.SessionData): Date {
    return data.cookie.expires
      ? new Date(data.cookie.expires)
      : new Date(Date.now() + this.ttlSeconds * 1000);
  }

  private cleanup(): void {
    if (Date.now() - this.lastCleanup < 60 * 60 * 1000) return;
    this.lastCleanup = Date.now();
    void database()
      .query("DELETE FROM dashboard_sessions WHERE expires_at <= now()")
      .catch((error: unknown) =>
        console.error("Could not remove expired dashboard sessions:", error),
      );
  }

  get(
    id: string,
    callback: (error: unknown, data?: session.SessionData | null) => void,
  ): void {
    this.cleanup();
    void database()
      .query<{ data: session.SessionData }>(
        "SELECT data FROM dashboard_sessions WHERE sid = $1 AND NOT revoked AND expires_at > now()",
        [id],
      )
      .then((result) => callback(null, result.rows[0]?.data ?? null), callback);
  }

  set(
    id: string,
    data: session.SessionData,
    callback?: (error?: unknown) => void,
  ): void {
    void database()
      .query(
        `INSERT INTO dashboard_sessions (sid, data, expires_at) VALUES ($1, $2, $3)
       ON CONFLICT (sid) DO UPDATE SET data = EXCLUDED.data, expires_at = EXCLUDED.expires_at
       WHERE NOT dashboard_sessions.revoked AND dashboard_sessions.expires_at > now()`,
        [id, data, this.expires(data)],
      )
      .then(
        (result) => {
          if (result.rowCount !== 1)
            callback?.(
              new Error(
                "Cannot write a destroyed or expired dashboard session.",
              ),
            );
          else callback?.();
        },
        (error: unknown) => callback?.(error),
      );
  }

  touch(
    id: string,
    data: session.SessionData,
    callback?: (error?: unknown) => void,
  ): void {
    void database()
      .query(
        "UPDATE dashboard_sessions SET data = jsonb_set(data, '{cookie}', $2::jsonb), expires_at = $3 WHERE sid = $1 AND NOT revoked AND expires_at > now()",
        [id, data.cookie, this.expires(data)],
      )
      .then(
        () => callback?.(),
        (error: unknown) => callback?.(error),
      );
  }

  destroy(id: string, callback?: (error?: unknown) => void): void {
    void database()
      .query(
        `INSERT INTO dashboard_sessions (sid, data, expires_at, revoked) VALUES ($1, NULL, $2, true)
       ON CONFLICT (sid) DO UPDATE SET data = NULL, expires_at = EXCLUDED.expires_at, revoked = true`,
        [id, new Date(Date.now() + this.ttlSeconds * 1000)],
      )
      .then(
        () => callback?.(),
        (error: unknown) => callback?.(error),
      );
  }
}
