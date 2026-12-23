import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { goodToAdd, isActionable, reterms, servedOut } from "@core/engine";
import { stepOfRow } from "@core/process";
import { docActs } from "@core/workflow/acts";
import { resetEnv, setEnv } from "@core/env";
import { approveBlockers, refusals } from "@core/procedure";
import { declarationCard } from "@core/declaration-card";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { customsValue } from "@core/value";
import { sheetRows } from "@core/filing";
import { FORM } from "./form";
import { formRequires } from "@core/agency";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Where the terms of sale leave the insurance to the buyer (EXW, FCA, FAS, FOB, CFR, CPT), the buyer insures at its own
// choice (Incoterms 2020 B5) and customs adds the premium paid to the value, nothing where none was (GCC Common Customs
// Law, Rules of Implementation on value, general provisions 5). So its certificate is a document good to add, not one
// asked: the importer adds it where it insured, and it holds nothing up (the owner, 2 November).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const importerOf = (s: Shipment) => ({ org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer && !p.left)!.id });
const buyerInsures = (s: Shipment) => /^(EXW|FCA|FAS|FOB|CFR|CPT)\b/.test((s.incoterm ?? "").toUpperCase());
const item = (s: Shipment) => s.checklist.find((i) => i.rule === "T-INSBUYER");
const file = (id: string) => st.shipments.find((x) => x.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("the importer's own insurance under the buyer's terms", () => {
  it("is good to add where the terms leave the insurance to the buyer, and never asked", () => {
    const open = st.shipments.filter((s) => !s.cancelled && s.declaration.state === "not_ready");
    expect(open.some(buyerInsures)).toBe(true);
    for (const s of open) {
      expect(item(s)).toBeUndefined();
      expect(goodToAdd(st, s).some((r) => r.id === "T-INSBUYER")).toBe(buyerInsures(s));
    }
  });

  it("joins the importer's own list when it adds it, and stays there when the terms are applied again", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    const it = item(file(s.id))!;
    expect(it.owner).toBe(s.importer);
    expect(it.type).toBe("INSCERT");
    expect(file(s.id).events.at(-1)?.action.en).toMatch(/added the insurance certificate or policy to its documents/);
    expect(reterms(st, file(s.id)).added).toEqual([]);
    expect(file(s.id).checklist.filter((i) => i.type === "INSCERT")).toHaveLength(1);
    // (with the declaration, whose value it feeds, never the supplier's documents; nor once its insurer is asked for it:
    // run C9)
    expect(stepOfRow(file(s.id), it)).toBe("declaration");
    expect(stepOfRow(file(s.id), { ...it, owner: "insurer-x" })).toBe("declaration");
  });

  it("is asked no more once customs has released the goods: the value it served is settled (run C9)", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    const f = file(s.id), it = item(f)!, now = Date.parse(AT);
    const before = isActionable(it, f, now);
    f.declaration = { ...f.declaration, state: "released" };
    expect(isActionable(it, f, now)).toBe(false);
    expect(docActs(f).some((x) => x.id === `send.${it.key}`)).toBe(false);
    // (and once the release is recorded it leaves the checklist: no list, count or reminder asks for it after; a filed CFR
    // file of the seed, its insurance added, released by its importer)
    const g = file("SF-26-0377");
    expect(g.declaration.state).toBe("filed");
    g.asked = [...(g.asked ?? []), "T-INSBUYER"];
    g.checklist.push({ key: "ins-x", type: "INSCERT", rule: "T-INSBUYER", owner: g.importer, due: "before_declaration", state: "to_submit", label: { en: "Insurance certificate or policy", ar: "" } } as never);
    expect(servedOut(item(g)!, { ...g, declaration: { ...g.declaration, state: "released" } })).toBe(true);
    g.eta = "2026-09-20T00:00:00.000Z";
    COMMANDS.recordRelease(st, importerOf(g), g.id, { ref: "REL-26-0377" });
    expect(item(file("SF-26-0377"))).toBeUndefined();
    expect(before || it.due === "before_declaration").toBe(true);
  });

  it("asked of the importer's insurer, its own row passes to the insurer: never a second one left for the importer (run C9)", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    COMMANDS.askDocument(st, importerOf(s), s.id, "INSCERT", { name: "Al-Sour Insurance Co. K.S.C.", email: "marine@alsour-insurance.example.com", country: "KW" } as never);
    const rows = file(s.id).checklist.filter((i) => i.type === "INSCERT" || i.type === "INSPOL");
    expect(rows).toHaveLength(1);
    expect(rows[0].owner).not.toBe(s.importer);
    expect(st.orgs[rows[0].owner]?.name.en).toBe("Al-Sour Insurance Co. K.S.C.");
  });

  it("is never added by the terms on their own, and holds no approval once added", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    expect(reterms(st, file(s.id)).added.map((i) => i.rule)).not.toContain("T-INSBUYER");
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    const f = file(s.id);
    f.declaration = { ...f.declaration, state: "draft" };
    const broker = { org: f.broker!, person: Object.values(st.people).find((p) => p.org === f.broker && !p.left)!.id };
    const codes = (x: ReturnType<typeof approveBlockers>) => x.map((b) => b.code);
    expect(codes(approveBlockers(st, f, broker))).toContain("missing");
    expect(refusals(approveBlockers(st, f, broker)).some((b) => b.reason.en.includes("insurance"))).toBe(false);
    // (and the sheet says the same in every line: run C9 read "Ready to sign once 1 more is in" over "You can approve and
    // sign it now, or once these are in")
    const g = file("SF-26-0415");
    COMMANDS.askOptional(st, importerOf(g), g.id, "T-INSBUYER");
    g.checklist = g.checklist.filter((i) => i.type !== "DO");
    const gb = { org: g.broker!, person: Object.values(st.people).find((p) => p.org === g.broker && !p.left)!.id };
    const card = declarationCard(st, g, gb);
    expect(card.status?.en).toBe("Ready for you to approve and sign");
    expect(card.open?.sub.en).toMatch(/approve and sign it now/);
  });
});

// The owner's decision 19: insurance is added to the customs value only to the extent incurred, on objective and
// quantifiable data (GCC Rules of Implementation, Art. 1 IV.B.1(viii) and IV.B.2). Under terms leaving it to the buyer,
// Sila asks whether the importer insured the goods: yes, its insurance document is asked with the premium, which the
// value waits for; no, nothing is added and the sheet says why.
describe("whether the importer insured the goods (decision 19)", () => {
  const imp = { org: "gulf", person: "p-fatima" };
  const open = (incoterm: string, insured?: boolean) => COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm,
    codes: ["940542000000"], share: true, payment: "open", billKind: "swb", ...(insured === undefined ? {} : { insured }) }) as string;
  const words = { L: (b: { en: string }) => b.en, tx: (en: string) => en, lang: "en" as const };

  it("insured: its document is asked, the premium required and owed to the value until it is in", () => {
    const id = open("FOB Ningbo", true), s = file(id), it = item(s)!;
    expect(s.insured).toBe(true);
    expect(it).toMatchObject({ owner: "gulf", type: "INSCERT" });
    expect(customsValue(st, s).insurance.state).toBe("owed");
    expect(customsValue(st, s).complete).toBe(false);
    // (the premium is what customs adds: the importer's form, and the server however it is sent, don't take it without)
    expect(formRequires(st, s, "INSCERT", {}).map((r) => r.key)).toContain("premium");
    setEnv({ fabricate: false });
    expect(() => COMMANDS.submitDocument(st, imp, id, it.key, { name: "ins.pdf", size: 1000 }, "member", undefined, { number: "POL-1", date: "2026-09-28", currency: "USD", total: 1100 }))
      .toThrow(expect.objectContaining({ code: "law_requires" }));
    resetEnv();
    FORM.submitDocument(st, imp, id, it.key, { name: "ins2.pdf", size: 1000 }, "member", undefined, { number: "POL-2", date: "2026-09-28", currency: "USD", total: 1100, premium: 12.5 });
    expect(customsValue(st, file(id)).insurance).toMatchObject({ state: "in", amount: 12.5 });
  });

  it("not insured: nothing asked, nothing added, and the sheet says the importer didn't insure", () => {
    const id = open("CFR Shuwaikh", false), s = file(id);
    expect(s.insured).toBe(false);
    expect(item(s)).toBeUndefined();
    expect(customsValue(st, s).insurance).toMatchObject({ state: "none", kwd: 0, declined: true });
    expect(sheetRows(st, s, st.orgs.mirqab, words).find((r) => r.k === "Insurance")?.v).toBe("None: the importer didn't insure the goods");
  });

  it("isn't asked where the seller insures (CIF): the answer isn't kept", () => {
    expect(file(open("CIF Shuwaikh", true)).insured).toBeUndefined();
  });

  it("unanswered: never read as \"no\"; the sheet says it isn't known, and the importer's side answers it on the checklist (final audit FA-03)", () => {
    const id = open("FOB Ningbo"), s = file(id);
    expect(s.insured).toBeUndefined();
    expect(customsValue(st, s).insurance).toMatchObject({ state: "none", kwd: 0, unanswered: true });
    expect(sheetRows(st, s, st.orgs.mirqab, words).find((r) => r.k === "Insurance")?.v).toBe("Not known: the importer hasn't said whether it insured the goods");
    // the supplier doesn't answer it; the importer says no, once, and the sheet then says it didn't insure
    expect(() => COMMANDS.declineInsurance(st, { org: "ningbo", person: "p-chen" }, id)).toThrow(expect.objectContaining({ code: "not_importer_side" }));
    COMMANDS.declineInsurance(st, imp, id);
    expect(file(id).insured).toBe(false);
    expect(customsValue(st, file(id)).insurance).toMatchObject({ declined: true });
    expect(file(id).events.at(-1)?.action.en).toMatch(/said the goods aren't insured/);
    expect(() => COMMANDS.declineInsurance(st, imp, id)).toThrow(expect.objectContaining({ code: "insurance_answered" }));
    // terms corrected to the seller's insurance: nothing to answer
    expect(customsValue(st, file(open("CIF Shuwaikh"))).insurance.unanswered).toBeUndefined();
  });

  it("the insurance added later says the importer insured", () => {
    const id = open("EXW Ningbo");
    expect(file(id).insured).toBeUndefined();
    COMMANDS.askOptional(st, imp, id, "T-INSBUYER");
    expect(file(id).insured).toBe(true);
  });
});

// The premium is the buyer's own insurance's: customs adds what the buyer paid (decision 19). A certificate the seller
// sends, which a credit may ask of it under any terms, states the seller's cover and is never held for a premium the
// buyer paid (release run 493: the seller under a CFR credit couldn't sign the certificate the bank asked for).
describe("who the premium is asked of", () => {
  it("the buyer's insurance document under every rule leaving the insurance to it, never the seller's", () => {
    const s0 = st.shipments.find((s) => !s.cancelled)!;
    for (const rule of ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"])
      for (const type of ["INSCERT", "INSPOL"] as const) {
        const s = { ...s0, incoterm: `${rule} Shuwaikh` };
        const keys = (seller: boolean) => formRequires(st, s, type, {}, seller).map((r) => r.key);
        expect(keys(false).includes("premium"), `${rule} ${type}, the buyer's`).toBe(buyerInsures(s));
        expect(keys(true), `${rule} ${type}, the seller's`).not.toContain("premium");
      }
  });
});
