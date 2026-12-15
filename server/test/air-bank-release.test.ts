import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetAs } from "@core/guide";
import { comingCard } from "@core/bank-card";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// By air the waybill is no document of title: goods consigned to the bank that issued the credit are delivered on that
// bank's release (Montreal Convention, Art. 13). The airline's cargo agent issues the delivery order on it, and its step
// says whose release it is, when and under what reference (run C16: Qibla Bank's release QB-REL-27-0471 was on the file,
// and the agent's step said only "Issue the delivery order").

const DAY = 86_400_000, AT = Date.parse("2026-10-01T09:00:00.000Z");
const iso = (t: number) => new Date(t).toISOString();
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State, now = AT;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.charCodeAt(0).toString(16).padStart(2, "0").repeat(32) });
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
const EN = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = AT; setEnv({ fabricate: false, now: () => now }); st = seed(iso(AT)); st.orgs.qibla.verified = "verified"; });

describe("goods consigned by air to the credit's bank", () => {
  it("the agent issues the delivery order on the bank's release, named with its day and reference", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "air", country: "NO", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait International Airport",
      codes: ["030214000000"], share: true, broker: "mirqab", payment: "lc", etd: iso(AT + 5 * DAY), eta: iso(AT + 6 * DAY) } as never) as string;
    COMMANDS.answerOrder(st, supplier, id, true);
    FORM.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1", currency: "USD", incoterm: "CPT", lines: file(id).lines } as Entered);
    COMMANDS.shareWithBank(st, imp, id, "qibla", [item(id, "PROFORMA").doc!], [item(id, "LC").key]);
    FORM.submitDocument(st, actor("qibla"), id, item(id, "LC").key, pdf("lc"), "link", undefined,
      { number: "QB-ILC-1", currency: "USD", total: 50000, latestShipment: iso(AT + 20 * DAY).slice(0, 10), validUntil: iso(AT + 40 * DAY).slice(0, 10) } as Entered);
    COMMANDS.correctDetails(st, imp, id, { agent: "gma" } as never);
    now = AT + 5 * DAY;
    FORM.submitDocument(st, supplier, id, item(id, "AWB").key, pdf("awb"), "link", undefined,
      { number: "865-44027130", date: iso(now).slice(0, 10), consignee: "qibla", packages: 10, grossKg: 110, pod: "Kuwait International Airport", pol: "Oslo" } as Entered);
    expect(file(id).bankHold?.bank).toBe("qibla");
    now = AT + 7 * DAY;
    COMMANDS.releaseGoods(st, actor("qibla"), id, "QB-REL-27-0471");
    const v = viewFor(st, "gma"), me = { ws: "trade", org: v.orgs.gma, person: Object.values(v.people).find((p) => p.org === "gma"), actor: actor("gma"), st: v };
    const plan = planFor(v.shipments.find((x) => x.id === id)!, me as never, now, EN as never)!;
    expect(plan.title).toMatch(/delivery order/i);
    expect(plan.body).toMatch(/Qibla Bank, the consignee, released the goods to the importer on .+ \(QB-REL-27-0471\)\. You issue it on that release/);
    // (and the delivery order's own guide says so, before any release is on the file)
    expect(sheetAs({ ...file(id), bankHold: { bank: "qibla" } }, "DO")?.you?.en).toMatch(/on the release of the bank the air waybill names as consignee/);
    expect(sheetAs({ ...file(id), bankHold: undefined }, "DO")?.you?.en).toMatch(/air waybill is presented/);
  });

  it("the set presented to the issuing bank stays in its view once its part is done, and the documents aren't read as still to come (run C16, on C13's and C14's files)", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "air", country: "NO", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait International Airport",
      codes: ["030214000000"], share: true, broker: "mirqab", payment: "lc" } as never) as string;
    COMMANDS.answerOrder(st, supplier, id, true);
    FORM.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1", currency: "USD", incoterm: "CPT", lines: file(id).lines } as Entered);
    COMMANDS.shareWithBank(st, imp, id, "qibla", [item(id, "PROFORMA").doc!], [item(id, "LC").key]);
    FORM.submitDocument(st, actor("qibla"), id, item(id, "LC").key, pdf("lc"), "link", undefined,
      { number: "QB-ILC-2", currency: "USD", total: 50000, latestShipment: iso(AT + 20 * DAY).slice(0, 10), validUntil: iso(AT + 40 * DAY).slice(0, 10) } as Entered);
    FORM.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1", currency: "USD", incoterm: "CPT", lines: file(id).lines } as Entered);
    const inv = item(id, "INV").doc!;
    const bank = () => { const v = viewFor(st, "qibla"); return { v, s: v.shipments.find((x) => x.id === id)! }; };
    expect(comingCard(bank().v, bank().s, "qibla")?.words.title.en).toBe("Documents under the credit");
    // presented, honoured and released: the bank's part done, the documents no longer its to see
    st.bankSets = [...(st.bankSets ?? []), { id: "BDS-1", shipment: id, org: "ningbo", to: "qibla", at: iso(AT + 7 * DAY), by: "p-chen", docs: [inv], acts: [] } as never];
    file(id).bankSettled = iso(AT + 9 * DAY);
    const after = bank();
    expect(after.v.bankSets?.map((x) => x.id)).toContain("BDS-1");
    expect(comingCard(after.v, after.s, "qibla")).toBeUndefined();
  });
});
