import { permsOf } from "@core/roles";
import type { Perm } from "@core/types";
import { HttpError } from "../core/execute";
import type { Who } from "./caller";

/**
 * A seat at Sila holding one of these permissions (roles.ts permsOf: the owner holds every one), or refused: whoever is
 * not at Sila as each route refused them before (`code`), someone at Sila without the permission `no_permission`. Being
 * in Sila's workspace is not enough (audit SEC-02).
 */
export function staffWith(w: Who, perms: Perm[], code = "forbidden"): Extract<Who, { kind: "seat" }> {
  if (w.kind !== "seat" || w.viewer.kind !== "seat" || w.viewer.ws !== "admin") throw new HttpError(403, code);
  // (signed in, never through an API key: audit SEC-A002)
  if (w.key) throw new HttpError(403, "key_not_for_workspace");
  const has = permsOf(w.person, w.org.kind);
  if (!perms.some((p) => has.includes(p))) throw new HttpError(403, "no_permission");
  return w;
}
