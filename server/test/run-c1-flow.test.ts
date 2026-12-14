import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { endorsedMsg, endorsementOf } from "@core/bills";
import { fragment } from "@core/msg";
import { FORM } from "./form";
import { INCOTERMS, sellerCarries } from "@core/catalog";
import { planFor } from "@core/plan";
import { seesDoc, viewFor } from "@core/view";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Run C1, 14 December. N5: under CFR the supplier, who booked, read "There is nothing for you to do until then" with the dates
// the documents' due dates count from still blank.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((x) => x.id === id)!;
const open = (incoterm: string, extra: Record<string, unknown> = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm, codes: ["853952000001"],
    payment: "open", billKind: "paper", share: true, broker: "mirqab", ...extra } as never) as string;
  if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab" && !p.left)!.id }, id);
  return id;
};
const lead = (id: string, org: string, person: string, ws: "trade" | "broker" = "trade") => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!;
  return planFor(s, { ws, org: v.orgs[org], person: v.people[person], actor: { org, person }, admin: true, licensed: true, st: v } as never, Date.parse(AT),
    { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never);
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("the dates the booking party gives (N5)", () => {
  it("every term the seller carries under: with no dates and nothing else to do, the supplier is asked for them", () => {
    let n = 0;
    for (const term of INCOTERMS.filter((t) => sellerCarries(t))) {
      resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT);
      const id = open(`${term} Shuwaikh`);
      // (as in run C1: the supplier's documents in, the line asked for the bill)
      for (let round = 0; round < 3; round++) for (const it of [...file(id).checklist]) {
        if (it.doc || it.question || it.owner !== sup.org || ["BL", "SWB", "EBL"].includes(it.type)) continue;
        try { FORM.submitDocument(st, sup, id, it.key, { name: `${it.type}.pdf`, size: 1000 }, "link", undefined, { number: `${it.type}-1` }); } catch { /* one the test can't fill */ }
      }
      COMMANDS.askLine(st, sup, id, "pearl");
      const p = lead(id, sup.org, sup.person);
      expect(file(id).etd, term).toBeUndefined();
      if (p.tone === "wait") throw new Error(`${term}: the supplier waits with no dates: ${p.title}`);
      if (p.primary?.kind === "dates") { expect(p.title, term).toMatch(/dates/); n++; }
    }
    expect(n).toBeGreaterThan(0);
  });
});

// N8: the line read "collects the delivery order from you against one of them, endorsed by Gulf Horizon Trading" for a
// bill to the shipper's order. Who endorses goes by the bill's consignee box (ISBP 821 E13; the P&I clubs' guides).
describe("who endorses the bill the delivery order is collected against (N8)", () => {
  it("every consignee box: the shipper's order, a bank's, the buyer's own, straight to the buyer; said to the buyer and to others", () => {
    resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT);
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank")!;
    const named = (id: string) => st.orgs[id].short.en;
    const cases = [
      { consignee: "ningbo", madeOut: "to_order", kind: "shipper", en: [`endorsed by ${named("ningbo")} and signed by you on taking delivery`, `endorsed by ${named("ningbo")} and signed by ${named("gulf")} on taking delivery`] },
      { consignee: bank.id, madeOut: "to_order", kind: "bank", en: [`endorsed by ${named(bank.id)} to you, and signed by you on taking delivery`, `endorsed by ${named(bank.id)} to ${named("gulf")}, and signed by it on taking delivery`] },
      { consignee: "gulf", madeOut: "to_order", kind: "buyer", en: ["endorsed by you", `endorsed by ${named("gulf")}`] },
      { consignee: "gulf", madeOut: "straight", kind: "straight", en: ["signed by you, the consignee it names, on taking delivery", `signed by ${named("gulf")}, the consignee it names, on taking delivery`] },
    ] as const;
    for (const c of cases) {
      st.docs["d-bl"] = { id: "d-bl", type: "BL", consignee: c.consignee, madeOut: c.madeOut } as never;
      const s = { id: "SF-X", exporter: "ningbo", importer: "gulf", checklist: [{ key: "bl", type: "BL", doc: "d-bl" }] } as never;
      expect(endorsementOf(st, s).kind, c.consignee).toBe(c.kind);
      for (const you of [true, false]) {
        const t = fragment(endorsedMsg(st, s, you), { st });
        expect(t.en, `${c.kind} ${you}`).toBe(c.en[you ? 0 : 1]);
        expect(t.ar, `${c.kind} ${you}`).toMatch(/[؀-ۿ]/);
        expect(t.ar, `${c.kind} ${you}`).not.toMatch(/[{}]/);
      }
    }
    // (before the bill states its consignee: the buyer's endorsement, as before)
    expect(endorsementOf(st, { exporter: "ningbo", importer: "gulf", checklist: [] } as never).kind).toBe("buyer");
    // (the carrier's agent at the arrival port reads the bill it delivers against, so its own words name the right
    // endorsement: run C9, a straight bill's agent read "endorsed by it")
    const withAgent = { id: "SF-X", exporter: "ningbo", importer: "gulf", agent: "gma", checklist: [{ key: "bl", type: "BL", doc: "d-bl" }] } as never;
    expect(seesDoc(st, withAgent, "gma", "d-bl")).toBe(true);
  });
});
