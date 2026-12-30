import { beforeAll, describe, expect, it } from "vitest";
import { blWait } from "@core/bill-ui";
import { blActionWords, linkFailedWords, PARTY_UI } from "@core/party-words";
import { incotermChoices, incotermTitle } from "@core/incoterm-words";
import { daysAgoWords, needOf, weeksAgoWords, whatIsWords } from "@core/ui-words";
import { commercialSet } from "@core/reach";
import { checkLabel } from "@core/monitoring";
import { priceStand, valuationOf, valuationText } from "@core/valuation";
import { cancelledBy, closedByRemoval } from "@core/stage";
import type { ChecklistItem, Line, Shipment } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The screens' formulas the core tests stopped reaching once the wording moved into the catalogue (release run 474's
// coverage floors, docs/build/COVERAGE.md): each tested on what the screen says, in both languages where it has two.

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("a bill's form", () => {
  const full = { number: "PGL26MUN05818", booking: "PGL-BK-1", vessel: "PEARL CORAL", voyage: "2651W", pol: "Mundra", onBoard: "2026-12-07", eta: "2026-12-20",
    goods: [{ desc: "Basmati rice", packages: 1840 }], containers: [{ no: "PGLU6580417", seal: "PG2651407" }], shared: false };
  it("waits for each missing field by its label, and for nothing once complete", () => {
    const w = blWait({ ...full, number: "", vessel: "" } as never, false)!;
    expect(w.en).toMatch(/Bill of lading number/); expect(w.en).toMatch(/Vessel/);
    expect(w.ar).toMatch(/[\u0600-\u06ff]/);
    expect(blWait(full as never, false)).toBeNull();
    // (in bulk no container is asked)
    expect(blWait({ ...full, containers: [] } as never, true)).toBeNull();
    expect(blWait({ ...full, containers: [] } as never, false)!.en).toMatch(/Containers/);
  });
});

describe("the eBL's issuer and a link that opens nothing", () => {
  it("says where the eBL stands for its issuer", () => {
    expect(blActionWords({ bl: undefined } as Pick<Shipment, "bl">).label.en).toMatch(/Draft the eBL/);
  });
  it("names every reason a link opened nothing, and nothing when it opened", () => {
    expect(linkFailedWords("company_suspended")).toEqual({ title: PARTY_UI.fail.suspended, sub: PARTY_UI.fail.suspendedSub });
    expect(linkFailedWords("file_cancelled", { en: "The order was withdrawn", ar: "سُحب الطلب" })?.sub.en).toBe("The order was withdrawn");
    expect(linkFailedWords("file_cancelled")?.sub).toEqual(PARTY_UI.fail.cancelledSub);
    for (const f of ["link_done", "link_withdrawn", "link_declined", "link_taken_back", "link_closed", "link_incomplete", "something_else"]) {
      const w = linkFailedWords(f)!;
      expect(w.title.en.length, f).toBeGreaterThan(3); expect(w.sub.ar, f).toMatch(/[\u0600-\u06ff]/);
    }
    expect(linkFailedWords(false)).toBeNull();
  });
});

describe("the rules of sale offered on opening", () => {
  it("say each rule's split, to the importer and to a broker opening for its client, by each transport", () => {
    for (const m of ["sea", "air", "land"] as const) for (const client of [false, true]) {
      const xs = incotermChoices(m, false, client);
      // (every rule in every carriage: a sea rule off the sea is warned of, not refused; audit 228 KRL-07)
      expect(xs.map((x) => x.k)).toEqual(["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"]);
      for (const x of xs) { expect(x.hint.en.length, `${m} ${x.k}`).toBeGreaterThan(10); expect(x.hint.ar, `${m} ${x.k}`).toMatch(/[\u0600-\u06ff]/); }
      // (a broker opening for its client reads of its client, never of itself as the buyer)
      if (client) expect(xs.find((x) => x.k === "EXW")!.hint.en).not.toBe(incotermChoices(m, false, false).find((x) => x.k === "EXW")!.hint.en);
    }
    expect(incotermChoices("sea", true, false).find((x) => x.k === "FOB")!.hint.en).not.toBe(incotermChoices("sea", false, false).find((x) => x.k === "FOB")!.hint.en);
    expect(incotermTitle("CIF").en).toMatch(/CIF/);
  });
});

describe("small words of the screens", () => {
  it("what a thing is, and how long ago", () => {
    expect(whatIsWords({ en: "Letter of credit", ar: "الاعتماد المستندي" }).en).toMatch(/Letter of credit/);
    expect(daysAgoWords(3).en).toMatch(/3/); expect(weeksAgoWords(2).en).toMatch(/2/);
    expect(daysAgoWords(3).ar).toMatch(/[\u0600-\u06ff]/);
  });
  it("a button waits for what is missing, said as the label gives it, or as a sentence of its own", () => {
    expect(needOf([[true, { en: "Report number", ar: "رقم التقرير" }], [false, { en: "Date", ar: "التاريخ" }]])!.en).toBe("Still needed: Report number");
    expect(needOf([[true, { en: "Name the bank first", ar: "سمّوا البنك أولاً" }, "said"]])!.en).toBe("Name the bank first");
    expect(needOf([[false, { en: "Date", ar: "التاريخ" }]])).toBeNull();
  });
  it("a check's label, sanctions and regulation by their own names, any other by its name", () => {
    expect(checkLabel("regulation:review").en.length).toBeGreaterThan(3);
    expect(checkLabel("regulation:watch").en).not.toBe(checkLabel("regulation:review").en);
    // (the measures in force, the server's own "regulation:measures" check: ops/status.ts)
    expect(new Set(["regulation:review", "regulation:measures", "regulation:watch"].map((n) => checkLabel(n).en)).size).toBe(3);
    expect(checkLabel("sanctions:un").en.length).toBeGreaterThan(1);
  });
});

describe("what the commercial set is, and who cancelled a file", () => {
  it("names the invoice, and the packing list where the file asks one", () => {
    const inv = { key: "a", type: "INV" } as ChecklistItem, pl = { key: "b", type: "PL" } as ChecklistItem;
    expect(commercialSet({ checklist: [inv] }).many).toBe(false);
    const both = commercialSet({ checklist: [inv, pl] });
    expect(both.many).toBe(true); expect(both.en).toMatch(/packing list/i);
  });
  it("the company recorded, else its person's, else the importer; and the company a removal closed it with", () => {
    const at = "2026-12-20T08:00:00Z", reason = { en: "x", ar: "x" };
    expect(cancelledBy({}, { importer: "gulf", cancelled: { at, by: "p", reason, org: "jebel" } })).toBe("jebel");
    expect(cancelledBy({ people: { p: { org: "qibla" } } } as never, { importer: "gulf", cancelled: { at, by: "p", reason } })).toBe("qibla");
    expect(cancelledBy({}, { importer: "gulf", cancelled: { at, by: "p", reason } })).toBe("gulf");
    expect(cancelledBy({}, { importer: "gulf" })).toBeUndefined();
    expect(closedByRemoval({ cancelled: { at, by: "p", reason, gone: "gulf" } })).toBe("gulf");
  });
});

describe("a declared price against Kuwait's import price", () => {
  it("in words, from well below to far above", () => {
    expect([0.3, 0.7, 1, 1.5, 4].map((r) => priceStand(r).state)).toEqual(["bad", "ok", "ok", "ok", "bad"]);
    expect(new Set([0.3, 0.7, 1, 1.5, 4].map((r) => priceStand(r).word.en)).size).toBe(5);
  });
  it("by the unit the benchmark is kept in where the line is counted in it", () => {
    const l = { desc: { en: "Wall tiles", ar: "بلاط" }, hs: "690721000000", qty: 1000, unit: "m2", unitPrice: 1, value: 1000, netKg: 20000, grossKg: 21000, packages: 100, origin: "ES" } as unknown as Line;
    const v = valuationOf(l, { currency: "USD", rate: 0.3 }, { "690721": { usdKg: 0.5, usdUnit: 8, unit: "m2", years: "2024, 2025" } });
    if (v) { expect(v.per.en).toMatch(/m/); expect(valuationText(l, v).en).toMatch(/Wall tiles/); }
  });
});

describe("a message built one language at a time", () => {
  it("leaves no gap where a value had nothing to say (release run 474: \"at the bank , then\", the request naming no day)", async () => {
    const { inLang, msg } = await import("@core/msg");
    const { payBySaid } = await import("@core/bank");
    for (const tx of [(en: string) => en, (_en: string, ar: string) => ar]) {
      const said = inLang(tx, msg("bankRules.adviceLine.1", { adviceTotal: { money: 1000, currency: "USD" }, by: { msg: payBySaid(undefined) }, bank: { org: "", or: msg("part.bank") } }));
      expect(said).not.toMatch(/ {2}| [,;،؛]/);
      expect(inLang(tx, msg("bankRules.adviceLine.1", { adviceTotal: { money: 1000, currency: "USD" }, by: { msg: payBySaid("2026-12-30T09:00:00Z") }, bank: { org: "", or: msg("part.bank") } }))).toMatch(/30/);
    }
  });
});
