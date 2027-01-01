import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { dayHeld } from "@core/day-typed";
import { closedOn } from "../../web/src/lib/format";
import { billsInLine } from "@core/workflow/act-words";
import { chargeWords } from "@core/billing-words";
import { FORM } from "./form";
import { planFor } from "@core/plan";
import { seesDoc, viewFor } from "@core/view";
import { requestsPage } from "@core/requests-card";
import { emptyForm, wizardModel } from "@core/wizard-page";
import { barredOrigin, samePlace } from "@core/engine";
import { canReceiveOriginals, canShare, canTopUp, mandateEndHeldBy, setsCustomsDetails } from "@core/policy";
import { reviewOf } from "@core/review";
import { actsNow } from "@core/workflow/acts";
import { isOpen } from "@core/engine";
import { sameCompany } from "@core/parties";
import { fragment, msg, renderBi } from "@core/msg";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The Kuwait readiness audit (21 December 2026, docs/build/AUDIT-PROMPT-READINESS-KW.md): each finding fixed at its
// root, proved here by the rule it broke.

const AT = "2026-12-21T09:00:00.000Z";
let st: State;
const code = (f: () => unknown) => { try { f(); } catch (e) { return (e as { code?: string }).code; } return undefined; };
const FILE = { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["940542000000"], share: true, payment: "open", billKind: "swb", etd: "2026-12-20", eta: "2027-01-10" } as NewShipment;
const seat = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("ws6-01: only a Kuwaiti importer opens its own file", () => {
  it("a supplier, a bank or a shipping line opening a file with itself as the importer is refused, as the screen refuses it", () => {
    for (const org of ["jebel", "qibla", "pearl"]) expect(code(() => COMMANDS.createShipment(st, seat(org), { ...FILE, exporter: "ningbo" })), org).toBe("not_importer");
    expect(st.shipments.filter((s) => ["jebel", "qibla", "pearl"].includes(s.importer))).toEqual([]);
    expect(code(() => COMMANDS.createShipment(st, seat("gulf"), FILE))).toBeUndefined();
  });
});

describe("ws5-01, ws4-13: a date field holds no day when it refuses the one typed", () => {
  it("a day after the latest allowed, before the earliest, or not a day: none, never the day held before", () => {
    const o = { min: "2026-12-18", max: "2026-12-21" };
    expect(dayHeld("21 Dec 2026", o)).toBe("2026-12-21");
    expect(dayHeld("25 Dec 2026", o)).toBe("");
    expect(dayHeld("17 Dec 2026", o)).toBe("");
    expect(dayHeld("32 Dec 2026", o)).toBe("");
    expect(dayHeld("abc", o)).toBe("");
    // while typing, a year cut short is no day yet (UI-02); on leaving the field it is read
    expect(dayHeld("20/12/26", { ...o, whole: true })).toBe("");
    expect(dayHeld("20/12/26", o)).toBe("2026-12-20");
  });
});


describe("ws4-14: the broker's mail on the originals names the bill's endorsement as the screens do", () => {
  it("a straight bill is signed by the consignee, never \"endorsed\"; a bill to the buyer's order is endorsed by it", () => {
    for (const [madeOut, said] of [["straight", /signed by the importer, the consignee it names, on taking delivery/], ["to_order", /endorsed by the importer/]] as const) {
      st.docs["d-bl"] = { id: "d-bl", type: "BL", consignee: "gulf", madeOut } as never;
      const s = { id: "SF-X", exporter: "ningbo", importer: "gulf", broker: "mirqab", agent: "gma", mode: "sea", checklist: [{ key: "bl", type: "BL", doc: "d-bl" }] } as never;
      const t = fragment(billsInLine(st, s), { st });
      expect(t.en, madeOut).toMatch(said);
      expect(t.ar, madeOut).not.toMatch(/[{}]/);
    }
  });
});

describe("ws4-01: the importer's mail on a file its broker opened asks for a supplier only when none is named", () => {
  it("with the supplier named: \"opened a file for you\"; without: \"… name your supplier\"", () => {
    const broker = seat("mirqab");
    COMMANDS.appointBroker(st, seat("gulf"), "mirqab", true);
    const named = COMMANDS.createShipment(st, broker, { ...FILE, importer: "gulf" }) as string;
    const { exporter: _e, ...rest } = FILE;
    const unnamed = COMMANDS.createShipment(st, broker, { ...rest, importer: "gulf" } as NewShipment) as string;
    const title = (id: string) => st.mails.filter((m) => m.shipment === id && m.kind === "new_file" && m.to === "gulf").map((m) => m.subject.en).join(" | ");
    expect(title(named)).toMatch(/opened a file for you/);
    expect(title(named)).not.toMatch(/name your supplier/);
    expect(title(unnamed)).toMatch(/name your supplier/);
  });
});

describe("ws4-03, t2-04: a broker opening a file for its client never charges the client's balance", () => {
  it("the broker pays from its own account and the client's is untouched (decision 2; the owner, 22 December: whoever opens it pays)", () => {
    setEnv({ billing: { fee: 10000, free: 3 } });
    COMMANDS.appointBroker(st, seat("gulf"), "mirqab", true);
    for (let i = 0; i < 3; i++) COMMANDS.createShipment(st, seat("gulf"), FILE);
    const before = JSON.stringify(st.orgs.gulf.billing), charges = (st.charges ?? []).length;
    const id = COMMANDS.createShipment(st, seat("mirqab"), { ...FILE, importer: "gulf" }) as string;
    expect(st.shipments.some((s) => s.id === id)).toBe(true);
    expect(JSON.stringify(st.orgs.gulf.billing)).toBe(before);
    expect((st.charges ?? []).slice(0, (st.charges ?? []).length - charges).map((c) => c.org)).toEqual(["mirqab"]);
    // (the importer opening its own fourth file pays for it, and is refused when short)
    expect(() => COMMANDS.createShipment(st, seat("gulf"), FILE)).toThrow(expect.objectContaining({ code: "payment_needed" }));
  });
});

describe("ws3-05: every check has a name, on the file's Record and the filing package", () => {
  it("each key the engine names a check by reads a name in both languages; every check on the seeded files has one", () => {
    const src = readFileSync(join(import.meta.dirname, "../../web/src/lib/sila/engine.ts"), "utf8");
    const keys = [...new Set([...src.matchAll(/checkLabel\("([a-z-]+)"\)/g)].map((m) => m[1]))];
    expect(keys.length).toBeGreaterThan(10);
    for (const k of keys) { const b = renderBi(msg("check.label", { k: { key: k.split("-").pop()! } })); expect(b.en, k).not.toBe(""); expect(b.ar, k).not.toBe(""); }
    for (const s of st.shipments) for (const c of s.checks ?? []) expect(c.label?.en, `${s.id} ${c.key}`).toBeTruthy();
  });
});

describe("ws2-12: a payment made in the simulation reads as a test payment on the statement", () => {
  it("\"Test payment, no money moved\", never \"Paid by KNET\"; a real one keeps its method", () => {
    expect(chargeWords({ orgs: {} }, { kind: "topup", pay: { gateway: "sim", method: "knet", ref: "SIM_1" } }).en).toBe("Test payment, no money moved (SIM_1)");
    expect(chargeWords({ orgs: {} }, { kind: "topup", pay: { gateway: "tap", method: "knet", ref: "chg_1" } }).en).toBe("Paid by KNET (chg_1)");
  });
});

describe("ws5-03: a document asked of another company by its name is named so in the file's history", () => {
  it("\"Pre-shipment inspection report submitted and signed\", never \"Other document\"", () => {
    const id = COMMANDS.createShipment(st, seat("gulf"), FILE) as string;
    COMMANDS.askDocument(st, seat("gulf"), id, "OTHER", "ningbo", "Pre-shipment inspection report");
    const s = () => st.shipments.find((x) => x.id === id)!;
    const it = s().checklist.find((i) => i.type === "OTHER")!;
    expect(it.label?.en).toBe("Pre-shipment inspection report");
    FORM.submitDocument(st, seat(it.owner), id, it.key, { name: "PSI.pdf", size: 1000, sha256: "e".repeat(64) }, "link", undefined, { number: "EQS-1", date: "2026-12-16" } as never);
    const said = JSON.stringify(s());
    expect(said).toMatch(/Pre-shipment inspection report submitted and signed/);
    expect(said).not.toMatch(/Other document submitted/);
  });
});

describe("ws4-17, ws4-18, ws2-06: recording a client takes its registration as printed and a licence in force", () => {
  const rec = (cr: string, until: string) => code(() => COMMANDS.recordClient(st, seat("mirqab"), { name: "Al-Rayyan General Trading Co.", cr, licence: "IL-2026-561207", address: "Block 2, Street 21, Shuwaikh", customsCode: "118734",
    authorization: { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: until }));
  it("letters in the CR are refused, never dropped; its CR label and separators are not letters", () => {
    expect(rec("ABC-12", "2027-12-31")).toBe("bad_cr");
    expect(rec("CR 561207", "2027-12-31")).toBeUndefined();
    expect(rec("561-207", "2027-12-31")).toBeUndefined();
  });
  it("an import licence that ran out is refused with its day; one running to today is in force", () => {
    expect(rec("561207", "2025-01-31")).toBe("licence_expired");
    expect(rec("561207", "2026-12-21")).toBeUndefined();
  });
});

describe("ws2-05: the broker of a client off Sila whose licence runs out before arrival is told the client renews it", () => {
  it("\"… renews its import licence\", the client recorded again, never \"your company's papers\"", () => {
    const words = { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en };
    const client = COMMANDS.recordClient(st, seat("mirqab"), { name: "Al-Waha Trading Co.", cr: "644520", licence: "IL-2026-551200", address: "Block 2, Street 21, Shuwaikh", customsCode: "118799",
      authorization: { no: "TF-2026/400", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2026-12-25" }) as string;
    const id = COMMANDS.createShipment(st, seat("mirqab"), { ...FILE, importer: client } as NewShipment) as string;
    const v = viewFor(st, "mirqab"), s = v.shipments.find((x) => x.id === id)!, o = v.orgs.mirqab, p = Object.values(v.people).find((x) => x.org === "mirqab")!;
    expect(s.checks.find((c) => c.key === "licence")?.state, JSON.stringify(s.checks.map((c) => [c.key, c.state]))).toBe("fail");
    const plan = planFor(s, { ws: "broker", org: o, person: p, actor: { org: "mirqab", person: p.id }, admin: true, licensed: true, st: v } as never, Date.parse(AT), words as never)!;
    expect(plan.title).toMatch(/^Al-Waha Trading Co\.? renews its import licence/);
    expect(`${plan.title} ${plan.body}`).not.toMatch(/your company's papers/);
  });
});

describe("ws6-02: the wizard's approximate value is a positive amount or none", () => {
  it("\"-500\" and \"abc\" hold the goods step, saying so; none or 12,500 let it on", () => {
    const at = (value: string) => wizardModel(st, "gulf", { ...emptyForm(), exporter: "ningbo", origin: "CN", codes: ["940542000000"], value } as never, "");
    for (const v of ["-500", "abc", "0"]) { const m = at(v); expect(m.ok.goods, v).toBe(false); expect(m.stepNeeds.goods?.en, v).toMatch(/Approximate value/); }
    for (const v of ["", "12,500"]) expect(at(v).ok.goods, v).toBe(true);
  });
});

describe("ws5-36: a Kuwaiti port named in Arabic on an invoice is the port", () => {
  it("\"ميناء الشعيبة\" is Shuaiba Port, never Shuwaikh Port", () => {
    expect(samePlace("ميناء الشعيبة", "Shuaiba Port")).toBe(true);
    expect(samePlace("Shuaiba Port", "ميناء الشعيبة")).toBe(true);
    expect(samePlace("ميناء الشعيبة", "Shuwaikh Port")).toBe(false);
  });
});

describe("ws5-37: a company named in both languages, one in brackets, is the company", () => {
  it("\"شركة نور التجارية (Nour Trading Co)\" is Nour Trading Co; another name in brackets isn't", () => {
    const nour = { name: { en: "Nour Trading Co", ar: "شركة نور التجارية" }, short: { en: "Nour Trading", ar: "نور التجارية" } };
    expect(sameCompany(nour, "شركة نور التجارية (Nour Trading Co)")).toBe(true);
    expect(sameCompany(nour, "Nour Trading Co")).toBe(true);
    expect(sameCompany(nour, "Gulf Star Trading (Gulf Star)")).toBe(false);
  });
});

describe("ws3-17: an eBL the line switched to paper is a paper presentation at the bank", () => {
  it("the bank records the paper originals received once the eBL is on paper; while it is live, the register is the set received", () => {
    const s = { id: "SF-P", exporter: "jebel", importer: "gulf", bank: "qibla", mode: "sea", payment: "lc", docs: ["d-ebl"], checklist: [{ key: "bl", type: "BL", doc: "d-ebl" }] } as never;
    const set = { id: "BDS-P", shipment: "SF-P", to: "qibla", docs: ["d-ebl"] } as never;
    st.shipments.push(s);
    const bank = seat("qibla");
    for (const [state, can] of [["active", false], ["paper", true]] as const) {
      st.docs["d-ebl"] = { id: "d-ebl", type: "BL", ebl: { state, steps: [] } } as never;
      expect(canReceiveOriginals(st, s, bank, set), state).toBe(can);
    }
  });
});

describe("ws3-16: a collection returned to the seller unpaid asks nobody to clear the goods", () => {
  it("the importer's permits and the broker's declaration wait once the documents went back, as on a cancelled file", () => {
    setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) });
    const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
    const imp = { org: "gulf", person: "p-fatima" }, supplier = seat("ningbo");
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["100630000000"], share: true, broker: "mirqab", payment: "cad", collection: "dp", billKind: "swb" } as never) as string;
    const s = () => st.shipments.find((x) => x.id === id)!;
    if (s().awaitingBroker) COMMANDS.acceptShipment(st, seat("mirqab"), id);
    FORM.submitDocument(st, supplier, id, s().checklist.find((i) => i.type === "PROFORMA")!.key, pdf("P"), "link", undefined, { number: "PI-1", date: AT.slice(0, 10), currency: "USD", total: 30000 });
    COMMANDS.nameBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" });
    const bank = s().bank!; st.orgs[bank].verified = "verified";
    COMMANDS.setCollectionTerms(st, supplier, id, { account: "IN12", charges: "drawer", protest: false, onUnpaid: "hold" } as never);
    COMMANDS.answerCollection(st, { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id }, id, true, "C-1");
    for (const i of s().checklist.filter((x) => isOpen(x) && x.owner === "ningbo")) try { FORM.submitDocument(st, supplier, id, i.key, pdf(i.type), "link", undefined, { number: `${i.type}-1`, currency: "USD", total: 30000 }); } catch { /* not its to send now */ }
    const clearing = () => actsNow(st, s(), Date.parse(AT)).filter((a) => a.state === "open" && ["papers", "approvals", "asked", "declaration", "arrival"].includes(a.act.stage) && (a.org === "gulf" || a.org === "mirqab")).map((a) => a.act.id);
    expect(clearing().length).toBeGreaterThan(0);
    st.bankSets = [...(st.bankSets ?? []), { id: "BS-R", shipment: id, org: "ningbo", to: bank, docs: [], acts: [{ kind: "unpaid", at: AT }, { kind: "returned", at: AT, ref: "QB-RET-1" }] } as never];
    expect(clearing()).toEqual([]);
  });
});

describe("ws2-30: a broker inviting an address whose company is on Sila", () => {
  it("is told the company is on Sila and appoints it there, as recording it is; no second company is made", () => {
    const fatima = Object.values(st.people).find((p) => p.org === "gulf" && !p.left)!;
    const before = Object.keys(st.orgs).length;
    expect(code(() => COMMANDS.inviteClient(st, seat("mirqab"), "Gulf Horizon", fatima.email!.toUpperCase()))).toBe("client_on_sila");
    expect(Object.keys(st.orgs).length).toBe(before);
    expect(code(() => COMMANDS.inviteClient(st, seat("mirqab"), "New Client Co.", "owner@new-client.example"))).toBeUndefined();
  });
});

describe("ws1-24: an application Sila rejected doesn't flag the genuine company as its duplicate", () => {
  it("the same CR on a company Sila rejected and never verified is no duplicate; on one it verified, or still reviewing, it is", () => {
    const gulf = st.orgs.gulf, at = "2026-12-20T09:00:00.000Z";
    st.orgs.imp4 = { ...gulf, id: "imp4", verified: "unverified", member: true, ids: { cr: gulf.ids.cr } } as never;
    const v = { id: "KYB-G", org: "gulf", at, state: "pending_review", evidence: [] } as never;
    const unique = () => reviewOf(st, v, AT).find((c) => c.key === "unique")!;
    st.verifications.push({ id: "KYB-I", org: "imp4", at, state: "pending_review", evidence: [] } as never);
    expect(unique().state).toBe("issue");
    st.verifications.find((x) => x.id === "KYB-I")!.state = "rejected";
    expect(unique().state).toBe("pass");
  });
});

describe("ws5-30: the GCC certificate of origin is asked of the supplier whose goods are GCC-made", () => {
  it.each([[true], [false]])("Chinese goods from the Jebel Ali free zone beside a Saudi supplier's (named at opening: %s): the Saudi supplier sends it, never the free-zone seller", (named) => {
    const imp = seat("gulf");
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", from: "AE", freeZone: true, post: "shuwaikh", exporter: "jebel", currency: "USD", incoterm: "CFR Shuwaikh",
      payment: "open", billKind: "swb", share: true, codes: ["392410100002"], ...(named ? { others: [{ exporter: "najd", codes: ["392490900005"], origin: "SA" }] } : {}) } as never) as string;
    if (!named) COMMANDS.addInvoice(st, imp, id, "najd", ["392490900005"], "SA");
    const rows = (org: string) => st.shipments.find((x) => x.id === id)!.checklist.filter((i) => i.owner === org).map((i) => i.rule ?? i.type);
    expect(rows("jebel")).not.toContain("O-COO-GCC");
    expect(rows("najd")).toContain("O-COO-GCC");
  });
});

describe("ws4-26: a broker ending a client off Sila's appointment with a file open", () => {
  it("is refused while a file isn't declared: nobody would hold it; once none is open, it ends", () => {
    const b = seat("mirqab"), until = "2027-12-31";
    const client = COMMANDS.recordClient(st, b, { name: "Nour Trading Co", cr: "771234", licence: "IL-2026-7712", address: "Block 2, Street 21, Shuwaikh", customsCode: "771234", authorization: { no: "A-1", on: "2026-12-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } },
      { file: { name: "il.pdf", size: 1000, sha256: "a".repeat(64) } as never, validUntil: until });
    const m = st.mandates.find((x) => x.importer === client && x.broker === "mirqab")!;
    const id = COMMANDS.createShipment(st, b, { ...FILE, importer: client } as never) as string;
    expect(code(() => COMMANDS.endMandate(st, b, m.id))).toBe("client_files_open");
    // (the client page reads the same rule: it says why, with no button the command refuses; audit t2-08)
    expect(mandateEndHeldBy(st, m).map((x) => x.id)).toEqual([id]);
    expect(readFileSync(join(import.meta.dirname, "../../web/src/app/broker/clients/page.tsx"), "utf8")).toMatch(/mandateEndHeldBy\(st, m\)\.length \?/);
    expect(st.shipments.find((x) => x.id === id)!.broker).toBe("mirqab");
    st.shipments.find((x) => x.id === id)!.cancelled = AT as never;
    expect(mandateEndHeldBy(st, m)).toEqual([]);
    expect(code(() => COMMANDS.endMandate(st, b, m.id))).toBeUndefined();
  });
});

describe("owner, 21 December: the admin alone changes the customs details; no top-up before verification", () => {
  it("a member who isn't admin is refused the customs code; the admin sets it", () => {
    const admin = Object.values(st.people).find((p) => p.org === "gulf" && !p.left && p.admin)!;
    st.people["p-maryam"] = { ...admin, id: "p-maryam", admin: false, email: "maryam@gulfhorizon.example.com" } as never;
    const member = st.people["p-maryam"];
    expect(setsCustomsDetails(st, { org: "gulf", person: admin.id })).toBe(true);
    expect(setsCustomsDetails(st, { org: "gulf", person: member.id })).toBe(false);
    expect(code(() => COMMANDS.setCustomsCode(st, { org: "gulf", person: member.id }, "40123457"))).toBe("not_yours");
    expect(code(() => COMMANDS.setCustomsCode(st, { org: "gulf", person: admin.id }, "40123457"))).toBeUndefined();
  });
  it("a company Sila hasn't verified doesn't top up; once verified it does", () => {
    const a = seat("gulf");
    expect(canTopUp(st, a)).toBe(true);
    st.orgs.gulf.verified = "pending";
    expect(canTopUp(st, a)).toBe(false);
  });
  it("any member tops up, not the admin alone (the owner, 1 January, R1)", () => {
    const a = seat("gulf"), admin = st.people[a.person]!;
    st.people["p-clerk"] = { ...admin, id: "p-clerk", admin: false, email: "clerk@gulfhorizon.example.com" } as never;
    expect(canTopUp(st, { org: "gulf", person: "p-clerk" })).toBe(canTopUp(st, a));
  });
});

describe("owner, 21 December: no new company in a country the boycott law bars", () => {
  it("the country list for a new company leaves out Israel (Law 21/1964), keeps the rest", () => {
    expect(barredOrigin("IL")).toBeTruthy();
    expect(barredOrigin("CN")).toBeUndefined();
    expect(barredOrigin("SA")).toBeUndefined();
  });
});

describe("owner, 21 December: for a client off Sila, the broker chooses whether customs sees each file (ws4-21)", () => {
  it("the file is shared as the broker chose at opening, and the broker may switch it later", () => {
    const b = seat("mirqab");
    const client = COMMANDS.recordClient(st, b, { name: "Vas Trading Co", cr: "771299", licence: "IL-2026-7799", address: "Block 2, Street 21, Shuwaikh", customsCode: "771299", authorization: { no: "A-9", on: "2026-12-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } },
      { file: { name: "il.pdf", size: 1000, sha256: "b".repeat(64) } as never, validUntil: "2027-12-31" });
    const shared = (share: boolean) => { const id = COMMANDS.createShipment(st, b, { ...FILE, importer: client, share } as never) as string; return st.shipments.find((x) => x.id === id)!; };
    expect(!!shared(false).customs.shared).toBe(false);
    expect(!!shared(true).customs.shared).toBe(true);
    expect(canShare(st, b, shared(false))).toBe(true);
  });
});

describe("t6-03: the January 2027 holidays the Cabinet set on 8 December 2026", () => {
  it("3 and 7 January 2027 are closed days (New Year's and Isra' and Mi'raj, in lieu); 4 to 6 January are working days", () => {
    for (const d of ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-07", "2027-01-08", "2027-01-09"]) expect(closedOn(`${d}T09:00:00Z`), d).toBe(true);
    for (const d of ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-10"]) expect(closedOn(`${d}T09:00:00Z`), d).toBe(false);
  });
});

describe("t2-18: a colleague answering a file the brokerage already accepted", () => {
  it("is told who accepted it and when, not that it wasn't asked", () => {
    const id = COMMANDS.createShipment(st, seat("gulf"), { ...FILE, broker: "mirqab" } as never) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    if (s.awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    expect(s.broker).toBe("mirqab");
    let said = "";
    try { COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-mona" }, id); } catch (e) { said = `${(e as { code?: string }).code} ${(e as Error).message}`; }
    expect(said).toMatch(/^already_accepted Khalid Al-Mirqab accepted this file for your brokerage on /);
  });
});

describe("t3-06: a brokerage asked to accept an appointment weighs the client first", () => {
  it("its request shows the client's registration, import licence with its validity, customs code, signatory and verification", () => {
    COMMANDS.appointBroker(st, seat("gulf"), "bahar", true);
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "bahar")!;
    expect(m.state).toBe("requested");
    const block = requestsPage(st, "bahar").find((b) => b.id === "an appointment" && b.key === "gulf")!;
    const lines = (block.text ?? []).map((t) => t.en);
    const cr = st.papers.find((p) => p.org === "gulf" && p.type === "CR")!, il = st.papers.find((p) => p.org === "gulf" && p.type === "IL")!;
    expect(lines).toEqual(expect.arrayContaining([expect.stringContaining(cr.number), expect.stringMatching(new RegExp(`${il.number.replace(/[/.]/g, "\\\\$&")}, valid until `)),
      `Customs code ${st.orgs.gulf.ids.customsCode}`, expect.stringMatching(/^Appointment signed by /), "Verified by Sila"]));
    // and the papers reach the brokerage's view from the signature on (view.ts, the server's projection alike)
    expect(viewFor(st, "bahar").papers.some((p) => p.org === "gulf" && p.type === "IL")).toBe(true);
  });
});

describe("t2-05: recording a client off Sila keeps the authorization it signed", () => {
  it("is refused without the authorization's copy, and keeps it as the appointment's document", () => {
    const b = seat("mirqab"), il = { file: { name: "il.pdf", size: 1000, sha256: "a".repeat(64) } as never, validUntil: "2027-12-31" };
    const c = { name: "Qurain Trading Co", cr: "771555", licence: "IL-2026-7755", address: "Block 2, Street 21, Shuwaikh", customsCode: "771555" };
    expect(code(() => COMMANDS.recordClient(st, b, { ...c, authorization: { no: "A-5", on: "2026-09-01" } }, il))).toBe("no_authorization_copy");
    const id = COMMANDS.recordClient(st, b, { ...c, authorization: { no: "A-5", on: "2026-09-01", file: { name: "auth.pdf", size: 1000, sha256: "c".repeat(64) } } }, il);
    const m = st.mandates.find((x) => x.importer === id && x.broker === "mirqab")!;
    expect(st.docs[m.doc!]).toMatchObject({ type: "MANDATE", number: "A-5", file: { name: "auth.pdf" } });
  });
});

describe("t5-01: a broker's file for a client off Sila, set to send documents on as they come in", () => {
  it("sends the supplier's documents to customs as they come in, in the broker's name", () => {
    const b = seat("mirqab");
    const client = COMMANDS.recordClient(st, b, { name: "Nour Trading Co", cr: "771234", licence: "IL-2026-7712", address: "Block 2, Street 21, Shuwaikh", customsCode: "771234",
      authorization: { no: "A-1", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "il.pdf", size: 1000, sha256: "a".repeat(64) } as never, validUntil: "2027-12-31" });
    const id = COMMANDS.createShipment(st, b, { ...FILE, importer: client, share: true, autoRelease: true } as never) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    expect(s.clientOff).toBeTruthy();
    // (customs gets the file from the commercial set on: the invoice, and the packing list it asks; reach.ts)
    for (const [t, number] of [["INV", "NB-INV-26-77"], ["PL", "NB-PL-26-77"]] as const) {
      const it = s.checklist.find((i) => i.type === t && !i.doc);
      if (it) FORM.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, it.key, { name: `${t}.pdf`, size: 1000 }, "member", undefined, { number, date: "2026-10-01" });
    }
    const doc = s.checklist.find((i) => i.type === "INV")!.doc!;
    expect(seesDoc(st, s, "kgac", doc)).toBe(true);
  });
});
