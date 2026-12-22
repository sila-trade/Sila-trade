import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { flagsOnFile } from "@core/open";
import { approveBlockers } from "@core/procedure";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Documents that no longer agree are told live to everyone who needs to know (the owner, 5 December: "everyone necessary
// is notified live on doc misalignment"). Before, only the importer heard, and only of the document just sent: a
// forwarder whose bill of lading the supplier's packing list showed wrong heard nothing, nor did the broker.

const NOW = "2026-11-02T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => [...file(id).checklist].reverse().find((x) => x.type === t && !x.doc) ?? file(id).checklist.find((x) => x.type === t)!;
let k = 0;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...`${n}-${k++}`].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, a: { org: string; person: string }, t: string, e: Record<string, unknown>, dates?: { etd: string; eta: string }) =>
  COMMANDS.submitDocument(st, a, id, item(id, t).key, pdf(`${id}-${t}`), "member", dates ? { dates } : undefined, e as never);
const L = (desc: string, hs: string, qty: number, price: number, pk: number, gross: number, net: number) =>
  ({ desc: { en: desc, ar: desc }, hs, qty, unit: "m", unitPrice: price, value: Math.round(qty * price * 100) / 100, packages: pk, grossKg: gross, netKg: net, origin: "CN" });
const INV = [L("Cotton poplin white", "520821000000", 10000, 1.2, 50, 1000, 900), L("Cotton poplin dyed", "520822000000", 5000, 1.6, 25, 500, 450)];
const BANK = { payBank: "Bank of Ningbo", payBic: "BKNBCN2NXXX", payAccount: "6222 0212 3456 7890" };
const BL = { issuedAs: "house" as const, number: "COSU6123456780", date: "2026-10-22", vessel: "MSC ANNA", voyage: "123W", container: "CSNU6903312", packages: 75, grossKg: 1500, pol: "Ningbo", polCode: "CNNGB", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "gulf" };
const DATES = { etd: "2026-10-22T00:00:00.000Z", eta: "2026-11-20T00:00:00.000Z" };
let seen = new Set<string>();
/** The notices since the last call: who, and what it is about. */
const told = () => { const r = st.notices.filter((n) => !seen.has(n.id)); seen = new Set(st.notices.map((n) => n.id)); return r.map((n) => `${n.org}: ${n.title.en}`); };

function opened() {
  const id = COMMANDS.createShipment(st, imp, { country: "CN", from: "CN", exporter: "ningbo", forwarder: "wafra", currency: "USD", incoterm: "FOB Ningbo", codes: ["520821000000", "520822000000"],
    value: 20000, share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as never) as string;
  COMMANDS.answerOrder(st, sup, id, true);
  // (the broker takes the file on)
  if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
  return id;
}

describe("documents that disagree are told at once", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); seen = new Set(); });

  it("tells the forwarder its bill of lading is back, and the importer, when the supplier's documents show it wrong", () => {
    const id = opened();
    const fw = { org: item(id, "BL").owner, person: "p-wafra" };
    expect(fw.org).toBe("wafra");
    send(id, fw, "BL", { ...BL, packages: 90, grossKg: 2500 }, DATES);
    send(id, sup, "INV", { number: "NB-INV-1", date: "2026-10-20", currency: "USD", incoterm: "FOB Ningbo", total: 20000, lines: INV, ...BANK });
    told();
    send(id, sup, "PL", { number: "NB-PL-1", date: "2026-10-20", lines: INV });
    expect(item(id, "BL").state).toBe("needs_correction");
    const now = told();
    expect(now).toContain(`wafra: Bill of lading sent back to Al-Wafra Logistics · ${id}`);
    expect(now).toContain(`gulf: Bill of lading sent back to Al-Wafra Logistics · ${id}`);
    // (the supplier, who sent the packing list, sees the result on its screen as it sends; it isn't told of the bill)
    expect(now.filter((n) => n.startsWith("ningbo:"))).toEqual([]);
    // the forwarder's notice goes as a correction e-mail, at once
    expect(st.notices.find((n) => n.org === "wafra" && /Bill of lading sent back/.test(n.title.en))).toBeDefined();
  });

  it("tells the broker of a document it works with, once the importer released it", () => {
    const id = opened();
    send(id, sup, "INV", { number: "NB-INV-2", date: "2026-10-20", currency: "USD", incoterm: "FOB Ningbo", total: 20000, lines: INV, ...BANK });
    const inv = item(id, "INV").doc!;
    COMMANDS.releaseDocuments(st, imp, id, ["mirqab"], [inv]);
    told();
    // the packing list shows the invoice's weights wrong: the invoice goes back, and the broker, who has it, hears
    send(id, sup, "PL", { number: "NB-PL-2", date: "2026-10-20", lines: INV.map((l) => ({ ...l, grossKg: l.grossKg + 300 })) });
    const back = file(id).checklist.filter((i) => i.doc && i.state === "needs_correction").map((i) => i.type);
    expect(back).toContain("INV");
    const now = told();
    for (const t of back) if (t === "INV") expect(now).toContain(`mirqab: Commercial invoice sent back to Ningbo Everbright Lighting · ${id}`);
    // a document the broker doesn't have yet isn't told to it
    for (const t of back) if (t !== "INV") expect(now.filter((n) => n.startsWith("mirqab:") && n.includes(t === "PL" ? "Packing list" : "?"))).toEqual([]);
  });

  it("flags a bill naming another consignee, once an error that held the broker: said on its approval, never holding it", () => {
    const id = opened();
    send(id, sup, "INV", { number: "NB-INV-3", date: "2026-10-20", currency: "USD", incoterm: "FOB Ningbo", total: 20000, lines: INV, ...BANK });
    send(id, sup, "PL", { number: "NB-PL-3", date: "2026-10-20", lines: INV });
    told();
    send(id, { org: "wafra", person: "p-wafra" }, "BL", { ...BL, consignee: "dhow" }, DATES);
    const c = file(id).checks.find((x) => x.key === "consignee")!;
    expect(c.state).toBe("fail");
    expect(item(id, "BL").state).toBe("needs_correction");
    // the importer hears at once (the forwarder sent it, and sees it on its screen)
    expect(told()).toContain(`gulf: Bill of lading needs correction · ${id}`);
    // nothing holds the licensed broker's approval for it: it is a finding to settle, the forwarder's, said on the approval
    const f = flagsOnFile(st, file(id)).filter((x) => x.check.key === "consignee");
    expect(f.map((x) => [x.kind, x.holds, x.settles])).toEqual([["error", false, "wafra"]]);
    expect(approveBlockers(st, file(id), { org: "mirqab", person: "p-khalid" }).some((b) => b.code === "plain_error")).toBe(false);
  });
});
