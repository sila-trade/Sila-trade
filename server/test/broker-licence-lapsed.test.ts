import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { isOpen, paperOf } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { approveBlockers, fileBlockers } from "@core/procedure";
import { declarationCard } from "@core/declaration-card";
import { planFor } from "@core/plan";
import { viewFor } from "@core/view";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A brokerage whose customs broker licence has run out (audit PRC-04). The profession is exercised on a licence from
// customs, which accepts declarations only from licensed brokers (GCC Common Customs Law Arts. 109, 110(2)): once the
// licence on Sila has run out, the declaration says so, and the approval and filing go ahead, customs being the one to
// refuse (audit 228 KON-08, the owner).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const broker = () => ({ org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab" && !p.left && p.licence)!.id });
function draft() {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD",
    incoterm: "CFR Shuwaikh", codes: ["940330100000"], payment: "open", billKind: "swb", share: true, broker: "mirqab" } as never) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  s.broker = "mirqab";
  return s;
}
const codes = (bs: { code: string }[]) => bs.map((x) => x.code);

describe("a brokerage's customs broker licence that has run out", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

  it("in force: no refusal for it", () => {
    expect(Date.parse(paperOf(st, "mirqab", "CBL")!.validUntil!)).toBeGreaterThan(Date.parse(AT));
    expect(codes(approveBlockers(st, draft(), broker()))).not.toContain("licence_lapsed");
  });

  it("run out: approving and filing are flagged, saying when it ran out, never refused", () => {
    const cbl = paperOf(st, "mirqab", "CBL")!;
    cbl.validUntil = "2026-09-15";
    const s = draft();
    const said = approveBlockers(st, s, broker()).find((x) => x.code === "licence_lapsed")!;
    expect(said.flag).toBe(true);
    expect(said.reason.en).toMatch(/customs broker licence CB-2231 ran out on 15 Sept 2026: customs takes declarations from licensed brokers only/);
    expect(said.reason.ar).toContain("انتهت رخصة التخليص الجمركي CB-2231");
    s.declaration.state = "approved";
    expect(fileBlockers(st, s, broker(), "TD-26-118842").find((x) => x.code === "licence_lapsed")?.flag).toBe(true);
  });

  it("run out: the broker's lead says to renew it, never to approve a declaration the sheet refuses (run C24)", () => {
    const lead = () => { const b = broker(), v = viewFor(st, "mirqab"), id = "SF-26-0398";
      const me = { ws: "broker", org: v.orgs.mirqab, person: v.people[b.person], actor: b, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
      return planFor(v.shipments.find((x) => x.id === id)!, me, Date.parse(AT), { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en } as never)!; };
    expect(lead().title).toBe("Approve the customs declaration");
    paperOf(st, "mirqab", "CBL")!.validUntil = "2026-09-15";
    const p = lead();
    expect(p.title).toBe("Renew your customs broker licence");
    expect(p.body).toMatch(/ran out on 15 Sept 2026/);
  });

  // Run C27 (16 December): on a D/A collection waiting for the bank's release, Al-Mirqab's lead read "Nothing needed from
  // you right now. Next for you: approve the customs declaration" with its licence lapsed. The act table's
  // "broker:licensed" counted a person's licence only, while the sheet refused on the company's: one fact now (trace.ts
  // reads policy.ts licenceLapsed), and the lead says to renew whatever else the approval waits on; never once the
  // collection ended with the documents away from the importer, where no approval comes (run C25).
  it("run out, the approval still waiting on other things: the lead says to renew it now, not once the collection ended", () => {
    setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) });
    const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
    const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["100630000000"], share: true, broker: "mirqab", payment: "cad", collection: "da", billKind: "swb" } as never) as string;
    const s = () => st.shipments.find((x) => x.id === id)!;
    const b = broker();
    if (s().awaitingBroker) COMMANDS.acceptShipment(st, b, id);
    FORM.submitDocument(st, supplier, id, s().checklist.find((i) => i.type === "PROFORMA")!.key, pdf("P"), "link", undefined, { number: "PI-1", date: AT.slice(0, 10), currency: "USD", total: 30000 });
    COMMANDS.nameBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" });
    const bank = s().bank!; st.orgs[bank].verified = "verified";
    COMMANDS.setCollectionTerms(st, supplier, id, { account: "IN12", charges: "drawer", protest: false, onUnpaid: "hold", tenor: { days: 60, from: "sight" } } as never);
    COMMANDS.answerCollection(st, { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id }, id, true, "C-1");
    for (const i of s().checklist.filter((x) => isOpen(x) && x.owner === "ningbo")) try { FORM.submitDocument(st, supplier, id, i.key, pdf(i.type), "link", undefined, { number: `${i.type}-1`, currency: "USD", total: 30000 }); } catch { /* not its to send now */ }
    const lead = () => { const v = viewFor(st, "mirqab");
      const me = { ws: "broker", org: v.orgs.mirqab, person: v.people[b.person], actor: b, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
      return planFor(v.shipments.find((x) => x.id === id)!, me, Date.parse(AT), { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en } as never)!; };
    expect(lead().title).not.toBe("Renew your customs broker licence");
    paperOf(st, "mirqab", "CBL")!.validUntil = "2026-09-15";
    expect(lead().title).toBe("Renew your customs broker licence");
    // the documents returned to the seller unaccepted, the importer closes the file: no approval comes, and nothing is
    // asked of the broker for it (the broker's view carries no collection: it learns it as the file closes; view.ts)
    st.bankSets = [...(st.bankSets ?? []), { id: "BS-T", shipment: id, org: st.shipments.find((x) => x.id === id)!.exporter, to: bank, docs: [], acts: [{ kind: "returned", at: AT }] } as never];
    s().bankSettled = AT;
    COMMANDS.cancelShipment(st, imp, id, "The documents came back unaccepted");
    expect(lead().title).not.toBe("Renew your customs broker licence");
  });

  // Run C27: Al-Mirqab's seat without a licence read "Waiting for Khalid Al-Mirqab to approve and sign" while the
  // brokerage's lapsed licence held Khalid too. The sheet's holds are taken as the brokerage's licensed broker meets them,
  // for every seat, and the unlicensed one reads the same hold.
  it("run out: the seat without a licence reads the licence said beside the signing, never holding it", () => {
    const unlicensed = Object.values(st.people).find((p) => p.org === "mirqab" && !p.left && !p.licence);
    if (!unlicensed) return;
    const s = st.shipments.find((x) => x.id === "SF-26-0398")!;
    paperOf(st, "mirqab", "CBL")!.validUntil = "2026-09-15";
    const c = declarationCard(st, s, { org: "mirqab", person: unlicensed.id });
    expect(c.data.held.map((x) => x.code)).not.toContain("licence_lapsed");
    expect(c.data.flagged.find((x) => x.code === "licence_lapsed")?.reason.en).toMatch(/ran out on 15 Sept 2026/);
  });
});

