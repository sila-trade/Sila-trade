import { TRANSPORT_ITEMS } from "./catalog";
import { docOf } from "./engine";
import { nameKey } from "./review";
import type { Bi } from "../i18n";
import type { Org, Shipment, State } from "./types";

// The carrier a file's transport document names, as a company on Sila: the one offered first to issue the delivery
// order (sailing.tsx AgentPicker). At the port of discharge it is the carrier's agent that issues it, often the line's own
// office there; the importer knows it from the bill or the arrival notice, and the carrier on the bill comes first (the
// owner, 7 November: W4, the line that carried the goods wasn't offered, being registered abroad).

/**
 * The company on Sila that carries the file's goods: the line that issued its transport document on Sila, or the one
 * whose name the transport document sent into the file states as its issuer. `undefined` where it isn't on Sila, or the
 * name fits more than one company.
 */
export function billCarrier(st: Pick<State, "orgs" | "docs">, s: Shipment): Org | undefined {
  if (s.line && st.orgs[s.line] && !st.orgs[s.line].removed) return st.orgs[s.line];
  const tr = TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find(Boolean);
  const named = tr?.issuingBody?.en?.trim();
  const key = named ? nameKey(named) : "";
  if (!key) return undefined;
  const same = Object.values(st.orgs).filter((o) => o.kind === "carrier" && !o.removed && nameKey(o.name.en) === key);
  return same.length === 1 ? same[0] : undefined;
}

/** The carrier as the agent list offers it: its name, and that it is the carrier the transport document names. */
export const carrierOptionWords = (o: Org): Bi => ({ en: `${o.short.en} (the carrier)`, ar: `${o.short.ar} (الناقل)` });
