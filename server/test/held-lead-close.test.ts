import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file a ban holds: its lead offers closing it where the file can be closed, the goods arrived or not (audit SCN-003;
// the owner, 9 December: what becomes of goods at the port is customs' and the broker's, in customs' system).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

const leadFor = (s: Shipment) => {
  const v = viewFor(st, s.importer), vs = v.shipments.find((x) => x.id === s.id)!, o = v.orgs[s.importer], p = Object.values(v.people).find((x) => x.org === s.importer)!;
  const me = { ws: "trade", org: o, person: p, actor: { org: s.importer, person: p.id }, admin: true, licensed: true, st: v } as never;
  return JSON.stringify(planFor(vs, me, Date.parse(AT), { L: (b: { en: string }) => b.en, lang: "en", tx: (en: string) => en } as never));
};
const ban = (s: Shipment) => s.checks.push({ key: "measures", label: { en: "Measures", ar: "التدابير" }, state: "fail", detail: { en: "Imports of these goods are suspended", ar: "استيراد هذه البضاعة موقوف" }, docs: [] } as never);

describe("a file a ban holds", () => {
  it("offers closing while the goods are still to ship, and once they have arrived", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", payment: "open", codes: ["940330100000"], share: false } as never) as string;
    const coming = st.shipments.find((s) => s.id === id)!;
    ban(coming);
    expect(leadFor(coming)).toMatch(/You can also close the file/);
    const here = st.shipments.find((s) => s.id === "SF-26-0398")!;
    ban(here);
    expect(leadFor(here)).toMatch(/You can also close the file/);
  });
});
