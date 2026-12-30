import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { recheck, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { sentBack } from "@core/rows";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// FD, third audit: coverage gap G7 (PST-013; docs/build/FINDINGS.md:145). Each of the check ids that no walk planted
// is planted here in a walk: the file opened by the importer, taken by its broker, the order accepted by the seller, each
// document sent by its own sender through its form, the defect in what that sender states (or in the importer's act),
// the check seen to fire with what differs, the document back with its sender where the check says so, and the check
// cleared by the sender's correction. `transfer-balance` no longer exists in the engine (REVIEW-ITEMS.md B.1): its row
// asserts it is no check. Belongs in: the core lane, a walk turn in server/test/journeys.test.ts per check.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" }, reviewer = { org: "sila", person: "p-mariam" };
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const check = (id: string, key: string) => { recheck(st, file(id)); return runChecks(st, file(id)).find((c) => c.key === key); };
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = (more: Partial<NewShipment> & Record<string, unknown>) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    payment: "open", billKind: "swb", share: true, broker: "mirqab", etd: "2026-10-20", eta: "2026-11-10", ...more } as NewShipment) as string;
  const s = file(id);
  if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s.awaitingBroker), id);
  COMMANDS.answerOrder(st, seller, id, true);
  return id;
};
/** the document's own sender sends it (again, once it was sent back) */
let n = 0;
const send = (id: string, type: string, e: Entered, by?: { org: string; person: string }) => {
  const it = item(id, type), who = by ?? actor(it.owner);
  if (it.doc && !sentBack(it)) COMMANDS.returnItem(st, imp, id, it.key, { en: "Correct it", ar: "صحّحوها" });
  FORM.submitDocument(st, who, id, item(id, type).key, pdf(`${type}-${++n}`), who.org === imp.org ? "member" : "link", undefined, structuredClone(e));
};
const L = (hs: string, over: Record<string, unknown> = {}) => ({ desc: { en: "Goods", ar: "بضاعة" }, hs, qty: 100, unit: "pcs", unitPrice: 10, value: 1000, netKg: 90, grossKg: 100, packages: 10, origin: "CN", ...over });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

describe("G7: each check planted in a walk and seen to fire", () => {
  it("duplicate: the same supplier's invoice on a second file fails the second; another number clears it", () => {
    const a = open({ codes: ["940542000000"] }), b = open({ codes: ["940542000000"] });
    const INV = { number: "NB-INV-DUP-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 1000, lines: [L("940542000000")] };
    send(a, "INV", INV);
    now += DAY;
    send(b, "INV", INV);
    expect(check(b, "duplicate")).toMatchObject({ state: "fail" });
    expect(check(b, "duplicate")!.detail.en).toContain(a);
    send(b, "INV", { ...INV, number: "NB-INV-DUP-2" });
    expect(check(b, "duplicate")?.state).toBe("pass");
  });

  it("export: the export declaration's quantity differs from the invoice's (its correction not cleared: FD-01)", () => {
    const id = open({ codes: ["940542000000"] });
    send(id, "INV", { number: "INV-EXP-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 1000, lines: [L("940542000000")] });
    FORM.addDocument(st, seller, id, "EXPORTDECL" as never, pdf("exp1"), { number: "EXP-1", currency: "USD", lines: [L("940542000000", { qty: 140 })] } as never);
    expect(check(id, "export")).toMatchObject({ state: "fail" });
    expect(check(id, "export")!.detail.en).toBe("Goods: 140 pcs on the export declaration, 100 on the invoice");
  });

  it("references: an air waybill whose serial fails its check digit is flagged with the digit; corrected, it passes", () => {
    const id = open({ mode: "air", post: "airport", incoterm: "CPT", codes: ["940542000000"], billKind: undefined });
    const awb = item(id, "AWB");
    FORM.submitDocument(st, actor(awb.owner), id, awb.key, pdf("awb1"), "link", { dates: { etd: "2026-10-01", eta: "2026-10-02" } }, { number: "512-33018842" });
    expect(check(id, "references")).toMatchObject({ state: "warn" });
    expect(check(id, "references")!.detail.en).toContain("should be 5");
    COMMANDS.returnItem(st, imp, id, awb.key, { en: "Check it", ar: "راجعها" });
    FORM.submitDocument(st, actor(awb.owner), id, awb.key, pdf("awb2"), "link", { dates: { etd: "2026-10-01", eta: "2026-10-02" } }, { number: "512-33018845" });
    expect(check(id, "references")?.state).toBe("pass");
  });

  it("issuer: the importer adds the supplier's invoice received outside Sila; the supplier's own copy clears it", () => {
    const id = open({ codes: ["940542000000"] });
    const INV = { number: "INV-ISS-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 1000, lines: [L("940542000000")] };
    st.orgs.ningbo.member = false;
    for (const r of st.requests) if (r.to === "ningbo") delete (r as { opened?: unknown }).opened;
    send(id, "INV", INV, imp);
    expect(st.docs[item(id, "INV").doc!].addedFor).toBe("ningbo");
    expect(check(id, "issuer")).toMatchObject({ state: "warn" });
    send(id, "INV", INV, seller);
    expect(check(id, "issuer")?.state).toBe("pass");
  });

  it("licence: the importer's licence renewed to a day before the goods arrive fails; renewed past it, passes", () => {
    const id = open({ codes: ["940542000000"] });
    COMMANDS.renewPaper(st, imp, "IL", pdf("il1"), { number: "IL-2026-118835", date: "2026-09-29", validUntil: "2026-11-05" } as never);
    expect(check(id, "licence")).toMatchObject({ state: "fail" });
    COMMANDS.renewPaper(st, imp, "IL", pdf("il2"), { number: "IL-2026-118836", date: "2026-09-30", validUntil: "2027-09-30" } as never);
    expect(check(id, "licence")?.state ?? "pass").not.toBe("fail");
  });

  it("licence: renewed from the file, as a new version of the copy it shows, it is renewed on the account and the file passes (run C14)", () => {
    const id = open({ codes: ["940542000000"] });
    COMMANDS.renewPaper(st, imp, "IL", pdf("il1"), { number: "IL-2026-118835", date: "2026-09-29", validUntil: "2026-11-05" } as never);
    expect(check(id, "licence")).toMatchObject({ state: "fail" });
    const old = st.papers.find((p) => p.org === "gulf" && p.type === "IL")!.doc;
    // (on the file as its copy went to the bank with the request for the credit)
    file(id).docs.push(old);
    COMMANDS.addDocument(st, imp, id, "IL", pdf("il3"), { number: "IL-2026-118835", date: "2026-10-01", validUntil: "2027-09-30" } as never, old);
    expect(st.papers.find((p) => p.org === "gulf" && p.type === "IL")!.validUntil).toBe("2027-09-30");
    expect(check(id, "licence")?.state ?? "pass").not.toBe("fail");
  });

  it("invoice-maker: a cosmetics invoice without its maker, agent and batch dates is flagged; corrected, it passes", () => {
    const LIPSTICK = "330410000000";
    const id = open({ codes: [LIPSTICK], country: "FR", incoterm: "CFR Shuwaikh" });
    // (the form refuses an invoice without each line's batch and dates: the maker and agent are what can be left out)
    send(id, "INV", { number: "INV-MK-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 1000, lines: [L(LIPSTICK, { origin: "FR", batch: "LR-2610", produced: "2026-08-01", expires: "2029-07-31" })] } as never);
    expect(check(id, "invoice-maker")?.state).toMatch(/warn|fail/);
    expect(check(id, "invoice-maker")!.detail.en).toMatch(/local agent or distributor/);
    send(id, "INV", { number: "INV-MK-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 1000, producerName: "Laboratoires Rive Gauche SAS", agentName: "Al-Shifa Medical Supplies Co.",
      lines: [L(LIPSTICK, { origin: "FR", batch: "LR-2610", produced: "2026-08-01", expires: "2029-07-31" })] } as never);
    expect(check(id, "invoice-maker")?.state).toBe("pass");
  });

  it("type-approval: CITRA's approval leaving out a model on the invoice goes back to the importer; covering it, passes", () => {
    const PHONE = "851711000000";
    const id = open({ codes: [PHONE] });
    send(id, "TYPE", { number: "CITRA-TA-25-3310", validUntil: "2028-09-01", covers: { models: ["X-100"] } } as never, imp);
    send(id, "INV", { number: "INV-TA-1", date: "2026-10-01", currency: "USD", incoterm: "CFR Shuwaikh", total: 10000,
      lines: ["X-100", "X-200"].map((model) => L(PHONE, { model, value: 5000, unitPrice: 50 })) } as never);
    expect(check(id, "type-approval")).toMatchObject({ state: "fail" });
    expect(check(id, "type-approval")!.detail.en).toBe("Type approval CITRA-TA-25-3310 doesn't cover model X-200 on the invoice");
    expect(item(id, "TYPE").state).toBe("needs_correction");
    send(id, "TYPE", { number: "CITRA-TA-25-3310", validUntil: "2028-09-01", covers: { models: ["X-100", "X-200"] } } as never, imp);
    expect(check(id, "type-approval")?.state).toBe("pass");
  });

  it("vehicle-age: a used car past the age limit is warned naming the resolution; the year corrected, it passes (audit 228 KRG-07)", () => {
    const CAR = "870322120000";
    const id = open({ codes: [CAR], country: "JP" });
    const car = (year: number) => L(CAR, { desc: { en: "Used passenger car, 1,600 cc", ar: "سيارة مستعملة" }, qty: 1, unit: "unit", unitPrice: 6500, value: 6500, netKg: 1200, grossKg: 1250, packages: 1, origin: "JP", year });
    send(id, "INV", { number: "INV-CAR-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 6500, lines: [car(2012)] });
    expect(check(id, "vehicle-age")).toMatchObject({ state: "warn" });
    send(id, "INV", { number: "INV-CAR-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 6500, lines: [car(2021)] });
    expect(check(id, "vehicle-age")?.state).toBe("pass");
  });

  it("entry: live sheep for a port without a veterinary quarantine fail; the importer moves the post and it clears", () => {
    const SHEEP = "010410100001";
    const id = open({ codes: [SHEEP], country: "AU", post: "shuaiba", incoterm: "CFR Shuaiba" });
    expect(check(id, "entry")).toMatchObject({ state: "fail" });
    COMMANDS.setCarriage(st, imp, id, { post: "shuwaikh" } as never);
    expect(check(id, "entry")).toBeUndefined();
  });

  it("measures and conditions: a ban published on raw poultry from Portugal holds the file; prepared poultry carries the condition", () => {
    const raw = open({ codes: ["020714000015"], country: "PT" }), prepared = open({ codes: ["160232100000"], country: "PT" });
    expect(check(raw, "measures")).toBeUndefined();
    COMMANDS.publishBan(st, reviewer, { body: "pafn", issuer: "moci", instrument: "Administrative Decision", ref: "138/2026", issued: "2026-02-12T09:00:00+03:00",
      product: { en: "Poultry meat, its products and table eggs", ar: "لحوم الدواجن" }, hazard: { en: "highly pathogenic avian influenza", ar: "إنفلونزا الطيور" },
      hs: ["0207", "1602"], countries: ["PT"], except: { en: "products heat-treated enough to kill the virus", ar: "المنتجات المعالجة حرارياً" }, exceptOn: ["1602"] } as never);
    expect(check(raw, "measures")).toMatchObject({ state: "fail", ban: true });
    expect(check(prepared, "conditions")).toMatchObject({ state: "warn" });
    // the importer changes the origin to one the ban doesn't name: no ban, no condition
    COMMANDS.correctDetails(st, imp, raw, { origin: "ES" } as never);
    expect(check(raw, "measures")).toBeUndefined();
  });

  it("shelf-life, inspection-report and gmark: planted by the senders on the seed's food and fridge files (trader-agency-checks's), sent back to them", () => {
    // (the seed's documents with their lines, as trader-agency-checks.test.ts reads them)
    resetEnv(); st = seed(AT); setEnv({ sandbox: true, now: () => now });
    // food: the packing list states an expiry on the arrival day
    const food = st.shipments.find((s) => s.id === "SF-26-0398")!;
    const pl = st.docs[food.checklist.find((i) => i.type === "PL")!.doc!];
    const plEntered = { number: pl.number, lines: structuredClone(pl.lines) } as Entered;
    plEntered.lines![0].expires = food.eta!.slice(0, 10);
    const plRow = food.checklist.find((i) => i.type === "PL")!;
    COMMANDS.returnItem(st, actor(food.importer), food.id, plRow.key, { en: "Check it", ar: "راجعها" });
    FORM.submitDocument(st, actor(plRow.owner), food.id, plRow.key, pdf("pl-food"), "link", undefined, plEntered);
    recheck(st, food);
    expect(food.checks.find((c) => c.key === "shelf-life")?.state).toBe("fail");
    expect(food.checklist.find((i) => i.type === "PL")!.state).toBe("needs_correction");
    // fridges: the KUCAS report from a body PAI doesn't approve; the G-mark certificate lapsing before arrival
    const fr = st.shipments.find((s) => s.id === "SF-26-0377")!;
    fr.declaration = { ...fr.declaration, state: "not_ready" };
    for (const [type, key, bad] of [["KTIR", "inspection-report", { body: "Acme Testing Labs" }], ["GTEC", "gmark", { validUntil: new Date(Date.parse(fr.eta ?? AT) - DAY).toISOString().slice(0, 10) }]] as const) {
      const row = fr.checklist.find((i) => i.type === type)!, d = st.docs[row.doc!];
      const keep = ["number", "date", "body", "covers", "ter", "gcc", "validUntil", "issuedIn"] as const;
      const e = { ...Object.fromEntries(keep.filter((k) => (d as Record<string, unknown>)[k] !== undefined).map((k) => [k, structuredClone((d as Record<string, unknown>)[k])])), ...bad } as unknown as Entered;
      if (!sentBack(row)) COMMANDS.returnItem(st, actor(fr.importer), fr.id, row.key, { en: "Check it", ar: "راجعها" });
      FORM.submitDocument(st, actor(row.owner), fr.id, row.key, pdf(`${type}-bad`), row.owner === fr.importer ? "member" : "link", undefined, e);
      recheck(st, fr);
      expect(fr.checks.find((c) => c.key === key)?.state, key).toBe("fail");
      expect(fr.checklist.find((i) => i.type === type)!.state, type).toBe("needs_correction");
    }
  });

  it("transfer-balance: no such check any more (the engine names none)", () => {
    const id = open({ codes: ["940542000000"] });
    expect(runChecks(st, file(id)).some((c) => c.key === "transfer-balance")).toBe(false);
  });
});
