import type { Pool } from "pg";
import type { Config } from "../config";
import { open, seal } from "./crypto";
import { idpOf, refresh } from "./oidc";
import type { IdpCheck } from "./sessions";

// A Sila session lives as long as the Keycloak session it came from (docs/adr/0015): every few minutes its refresh
// token is used once; when Keycloak says no (signed out there, the person disabled, the session expired), Sila's ends.
// Keycloak being unreachable for a moment ends nobody's session.

const EVERY = 5 * 60_000;

export function idpCheck(pool: Pool, config: Config): IdpCheck {
  return async (s) => {
    if (!s.kcRefresh) return true;
    if (s.kcCheckedAt && Date.now() - Date.parse(s.kcCheckedAt) < EVERY) return true;
    try {
      const t = await refresh(await idpOf(config), open(config.APP_SECRET, "kc-refresh", s.kcRefresh));
      if (!t) return false;
      await pool.query("update sessions set kc_refresh = $2, kc_checked_at = now() where id = $1", [s.id, t.refresh_token ? seal(config.APP_SECRET, "kc-refresh", t.refresh_token) : s.kcRefresh]);
      return true;
    } catch {
      return true;
    }
  };
}
