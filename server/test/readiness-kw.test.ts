import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { dayHeld } from "@core/day-typed";
import { billsInLine } from "@core/workflow/act-words";
import { chargeWords } from "@core/billing-words";
import { FORM } from "./form";
import { planFor } from "@core/plan";
import { viewFor } from "@core/view";
import { emptyForm, wizardModel } from "@core/wizard-page";
import { samePlace } from "@core/engine";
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

describe("ws4-03: a broker opening a file for a client short of the fee is told so, never the client's balance", () => {
  it("the refusal names the client and its account, with no amounts", () => {
    setEnv({ billing: { fee: 10000, free: 3 } });
    COMMANDS.appointBroker(st, seat("gulf"), "mirqab", true);
    for (let i = 0; i < 3; i++) COMMANDS.createShipment(st, seat("gulf"), FILE);
    let said = "";
    try { COMMANDS.createShipment(st, seat("mirqab"), { ...FILE, importer: "gulf" }); } catch (e) { said = `${(e as { code?: string }).code} ${(e as Error).message}`; }
    expect(said).toMatch(/^payment_needed/);
    expect(said).not.toMatch(/KWD|د\.ك|\d+\.\d{3}/);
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
    expect(chargeWords({ kind: "topup", pay: { gateway: "sim", method: "knet", ref: "SIM_1" } }).en).toBe("Test payment, no money moved (SIM_1)");
    expect(chargeWords({ kind: "topup", pay: { gateway: "tap", method: "knet", ref: "chg_1" } }).en).toBe("Paid by KNET (chg_1)");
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
  const rec = (cr: string, until: string) => code(() => COMMANDS.recordClient(st, seat("mirqab"), { name: "Al-Rayyan General Trading Co.", cr, licence: "IL-2026-561207", customsCode: "118734",
    authorization: { no: "TF-2026/311", on: "2026-09-01" } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: until }));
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
    const client = COMMANDS.recordClient(st, seat("mirqab"), { name: "Al-Waha Trading Co.", cr: "644520", licence: "IL-2026-551200", customsCode: "118799",
      authorization: { no: "TF-2026/400", on: "2026-09-01" } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2026-12-25" }) as string;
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
