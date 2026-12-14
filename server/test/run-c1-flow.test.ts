import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { INCOTERMS, sellerCarries } from "@core/catalog";
import { isHome } from "@core/home";
import { planFor } from "@core/plan";
import { viewFor } from "@core/view";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Run C1, 14 December. N7: the delivery order was asked of Pearl Gulf Line, in Dubai; in Kuwait the line's local agent
// issues it. N5: under CFR the supplier, who booked, read "There is nothing for you to do until then" with the dates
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

describe("the agent at arrival (N7)", () => {
  it("every shipping line asked for the bill: it is the agent at arrival only where it is in Kuwait", () => {
    resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT);
    const lines = Object.values(st.orgs).filter((o) => o.kind === "carrier" && !o.removed && (!o.modes || o.modes.includes("sea")));
    expect(lines.some((o) => isHome(o.country)) && lines.some((o) => !isHome(o.country))).toBe(true);
    for (const line of lines) {
      st = seed(AT);
      const id = open("CFR Shuwaikh");
      COMMANDS.askLine(st, sup, id, line.id);
      const order = file(id).checklist.find((i) => i.type === "DO")!;
      expect(file(id).agent === line.id, line.id).toBe(isHome(line.country));
      expect(order.owner === line.id, line.id).toBe(isHome(line.country));
    }
  });
});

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
