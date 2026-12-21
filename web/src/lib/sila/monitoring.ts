import type { Bi } from "../i18n";
import { SANCTION_LIST } from "./kyb";
import type { SanctionList } from "./types";
import { catalogued } from "./catalogued";
import { fragment, msg } from "./msg";

/** A check of the server's own running (server/src/ops/status.ts), by its name ("outbox:mail") in words: the admin's
 * monitoring page and its alerts. */
export function checkLabel(n: string): Bi {
  const [kind, what] = n.split(":");
  if (kind === "sanctions" && what in SANCTION_LIST) return SANCTION_LIST[what as SanctionList];
  if (kind === "regulation") return what === "review" ? catalogued("monitoring.t1") : what === "measures" ? catalogued("monitoring.t3") : catalogued("monitoring.t2");
  // (by the check's own name, each as the catalogue says it; one added later reads as its name)
  return fragment(msg("ops.check", { k: { key: n.replace(/[^A-Za-z0-9]/g, "_") }, raw: { code: n } }));
}
