// Round-3 audit, agent 3 (money and documents): a file built by Sila's own commands, then its documents varied in
// memory for each case. Nothing here changes Sila's code.
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { Doc, Line, Shipment, State } from "@core/types";
import { FORM } from "../form";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

export const AT = "2026-10-01T09:00:00.000Z";
export const RATES = { USD: 0.30695, EUR: 0.33612, SAR: 0.08185 };
export const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
export const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };
let n = 0;
const pdf = () => ({ name: `a3-${++n}.pdf`, size: 1000, sha256: (n + 31000).toString(16).padStart(64, "0") });

export function boot() { installServerEnv(); loadTariffFile(tariffPath()); }
export function fresh(): State {
  resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
  const st = seed(AT);
  setRates(RATES, { date: "2026-10-01", source: "Central Bank of Kuwait" });
  return st;
}

export type L = { hs: string; value: number; origin?: string; qty?: number; unit?: string; netKg?: number; grossKg?: number; packages?: number; currency?: string };
export const line = (x: L): Line => ({ desc: { en: "Goods", ar: "بضاعة" }, hs: x.hs, qty: x.qty ?? 1, unit: x.unit ?? "PCE", unitPrice: x.value / (x.qty ?? 1), value: x.value,
  origin: x.origin ?? "CN", packages: x.packages ?? 1, grossKg: x.grossKg ?? 10, netKg: x.netKg ?? 9, ...(x.currency ? { currency: x.currency } : {}) }) as unknown as Line;

/** A sea file under CIF, opened by the importer through `createShipment`, its invoice sent by the supplier through the form. */
export function fileWith(st: State, lines: L[], o: { currency?: string; incoterm?: string; payment?: string } = {}): string {
  const currency = o.currency ?? "USD", incoterm = o.incoterm ?? "CIF Shuwaikh";
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency, incoterm,
    codes: [...new Set(lines.map((l) => l.hs))], share: true, broker: "mirqab", payment: o.payment ?? "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  const it = s.checklist.find((i) => i.type === "INV" && !i.part && !i.question)!;
  const total = Math.round(lines.reduce((a, l) => a + l.value, 0) * 1000) / 1000;
  FORM.submitDocument(st, seller, id, it.key, pdf(), "link", undefined, { number: `INV-A3-${n}`, currency, incoterm, total, lines: lines.map(line) } as Entered);
  return id;
}
export const ship = (st: State, id: string) => st.shipments.find((s) => s.id === id)!;
export const invOf = (st: State, s: Shipment) => st.docs[s.checklist.find((i) => i.type === "INV" && i.doc && !i.part && !i.question)!.doc!] as Doc;

/** A copy of the state with the file's invoice (and the file) replaced: the commands' file, its documents varied. */
export function vary(st: State, id: string, f: (s: Shipment, inv: Doc, add: (type: Doc["type"], extra: Partial<Doc>) => void) => void): { st: State; s: Shipment } {
  const s0 = ship(st, id), inv0 = invOf(st, s0);
  const s = structuredClone(s0) as Shipment, inv = structuredClone(inv0) as Doc;
  const docs = { ...st.docs, [inv.id]: inv };
  const add = (type: Doc["type"], extra: Partial<Doc>) => { const did = `a3-${type}-${++n}`; docs[did] = { ...inv, id: did, type, lines: [], number: `${type}-${n}`, ...extra } as Doc; s.docs = [...s.docs, did]; };
  f(s, inv, add);
  return { st: { ...st, docs, shipments: st.shipments.map((x) => (x.id === id ? s : x)) }, s };
}
