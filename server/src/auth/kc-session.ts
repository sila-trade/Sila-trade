import type { Pool } from "pg";
import type { Config } from "../config";
import { openAny, seal } from "./crypto";
import { endAtIdp, idpOf, refresh } from "./oidc";
import type { IdpCheck } from "./sessions";

// A Sila session lives as long as the Keycloak session it came from (docs/adr/0015): every few minutes its refresh
// token is used once; when Keycloak says no (signed out there, the person disabled, the session expired), Sila's ends.
// Keycloak being unreachable for a moment ends nobody's session. A session that runs out in Sila ends at Keycloak too.

const EVERY = 5 * 60_000;
/** A strict seat (customs, Sila's staff: 30 idle minutes) keeps working this long past its last good check while Keycloak
 * can't be reached, then ends: a person disabled there never works on through an outage (audit SEC-A010). */
export const GRACE = 15 * 60_000;

export function idpCheck(pool: Pool, config: Config): IdpCheck {
  // (the requests a page sends together, on a session due its check, wait for one check, not one each: audit SC-07)
  const checking = new Map<string, Promise<boolean>>();
  const one: IdpCheck = async (s) => {
    const now = checking.get(s.id);
    if (now) return now;
    const p = check(s).finally(() => checking.delete(s.id));
    checking.set(s.id, p);
    return p;
  };
  const check: IdpCheck = async (s) => {
    if (!s.kcRefresh) return true;
    if (s.kcCheckedAt && Date.now() - Date.parse(s.kcCheckedAt) < EVERY) return true;
    // a refresh token Sila can't open any more (sealed under an earlier key) proves nothing: the session ends
    let rt: string;
    try { rt = openAny([config.APP_SECRET, config.APP_SECRET_PREVIOUS], "kc-refresh", s.kcRefresh); } catch { return false; }
    try {
      const t = await refresh(await idpOf(config), rt);
      if (!t) return false;
      await pool.query("update sessions set kc_refresh = $2, kc_checked_at = now() where id = $1", [s.id, t.refresh_token ? seal(config.APP_SECRET, "kc-refresh", t.refresh_token) : s.kcRefresh]);
      return true;
    } catch {
      // (unreachable: every seat keeps working a while; a strict one ends past the grace since its last good check)
      return !s.strict || !s.kcCheckedAt || Date.now() - Date.parse(s.kcCheckedAt) < GRACE;
    }
  };
  return one;
}

/** End the Keycloak session behind a Sila session that ran out (best effort: Keycloak may be asleep). */
export function idpEnd(config: Config) {
  return async (kcRefresh: string) => {
    let rt: string;
    try { rt = openAny([config.APP_SECRET, config.APP_SECRET_PREVIOUS], "kc-refresh", kcRefresh); } catch { return; }
    await endAtIdp(await idpOf(config), rt);
  };
}
