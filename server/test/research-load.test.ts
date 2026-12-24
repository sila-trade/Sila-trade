import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import { researchIds, type ResearchRecord } from "@core/regulation/research";
import { seed } from "@core/seed";
import { linesUnder } from "@core/tariff";
import type { RegChange, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Research records into decisions for Sila's reviewer (the audit's R0, and 2.2: MOCI's poultry decisions 138, 141, 142
// and 143 of 12 February 2026 on PAFN's list): each decision waits as a change with its measure read, the reviewer
// records it, and only then does it reach a file. A file loaded twice adds nothing; a record not in force, of an
// issuer Sila doesn't know, or lifting a ban Sila hasn't got, makes none.

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
const read = (f: string): ResearchRecord[] => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../research/kuwait", f), "utf8"));
const T2 = read("T2-moci-poultry-2026.json");
/** All kinds of live birds: poultry (0105) and the other birds (0106.31 to .39). */
const BIRDS = ["0105", "010631", "010632", "010633", "010639"];
let st: State;
const open = (codes: string[], country: string) => COMMANDS.createShipment(st, importer, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes }) as string;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const change = (id: string) => st.regChanges!.find((c) => c.id === id)!;
/** The reviewer approves a change as read (circulars.tsx approveReading). */
const approve = (c: RegChange) => {
  const r = c.proposal!;
  COMMANDS.publishBan(st, reviewer, { body: r.body!, ref: r.ref!, issued: `${r.issued}T09:00:00+03:00`, product: r.product!, hazard: r.hazard!, hs: r.hs, countries: r.countries, action: r.action as "ban", change: c.id,
    ...(r.issuer ? { issuer: r.issuer } : {}), ...(r.instrument ? { instrument: r.instrument } : {}), ...(r.regions?.length ? { regions: r.regions } : {}),
    ...(r.except ? { except: r.except, exceptOn: r.exceptOn ?? [] } : {}), ...(r.conditions ? { conditions: r.conditions } : {}) });
};

describe("research records loaded for review", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  it("MOCI's four poultry decisions wait as four changes, each read in full: issuer, PAFN applying it, codes, exception, regions", () => {
    const raw = open(["020714000015"], "PT");
    const out = COMMANDS.loadResearch(st, reviewer, { records: T2 });
    expect(out.skipped).toEqual([]);
    expect(out.loaded).toHaveLength(4);
    expect(out.loaded).toEqual(researchIds(T2));
    const pt = change(out.loaded[0]);
    expect(pt).toMatchObject({ source: "research", state: "open", title: { en: "MOCI Administrative Decision 138/2026", ar: "قرار إداري وزارة التجارة والصناعة رقم 138/2026" } });
    expect(pt.proposal).toMatchObject({ action: "ban", body: "pafn", issuer: "moci", ref: "138/2026", issued: "2026-02-12", countries: ["PT"], exceptOn: ["1501", "1601", "160231", "160232", "160239009999"], missing: [] });
    expect(pt.proposal!.hs).toEqual(["0207", "020990", "150190", "16010030", "160231", "160232", "160239", "040721"]);
    expect(pt.added[0]).toContain("فيما عدا المعالجة حراريا");
    const us = change(out.loaded[3]);
    expect(us.proposal!.regions).toHaveLength(41);
    expect(us.proposal!.regions!.at(-1)).toEqual({ en: "Volusia County, Florida", ar: "مقاطعة فولوشا، فلوريدا" });
    expect(us.proposal!.regions![5]).toEqual({ en: "Kandiyohi County, Minnesota", ar: "مقاطعة كانديوهاي، مينيسوتا" });
    // nothing reaches a file until the reviewer records it
    expect(runChecks(st, file(raw)).find((x) => x.key === "measures")).toBeUndefined();
    approve(pt);
    expect(change(pt.id).state).toBe("measure");
    const held = runChecks(st, file(raw)).find((x) => x.key === "measures")!;
    expect(held).toMatchObject({ state: "fail", ban: true });
    expect(held.detail.en).toContain("MOCI 138/2026");
    // the audit says what was loaded
    expect(st.audit.some((x) => x.what.en === "Loaded 4 decisions from 4 research records for review")).toBe(true);
  });

  it("a measure entered in error is withdrawn, with why: the file is no longer held, and its change waits for the reviewer again", () => {
    const raw = open(["020714000015"], "PT");
    const pt = change(COMMANDS.loadResearch(st, reviewer, { records: T2 }).loaded[0]);
    approve(pt);
    expect(runChecks(st, file(raw)).find((x) => x.key === "measures")).toMatchObject({ ban: true });
    expect(() => COMMANDS.withdrawMeasure(st, importer, { body: "pafn", ref: "138/2026", why: "wrong" })).toThrow();
    COMMANDS.withdrawMeasure(st, reviewer, { body: "pafn", ref: "138/2026", why: "recorded against the wrong decision", changes: [pt.id] });
    expect((st.measures ?? []).some((m) => m.ref === "138/2026")).toBe(false);
    expect(runChecks(st, file(raw)).find((x) => x.key === "measures")).toBeUndefined();
    expect(change(pt.id)).toMatchObject({ state: "open" });
    expect(file(raw).events.at(-1)!.action.en).toMatch(/entered on Sila in error \(recorded against the wrong decision\)/);
    expect(st.audit[0].what.en).toMatch(/^Withdrew MOCI 138\/2026, entered on Sila in error/);
  });

  it("a file loaded twice adds nothing; a decision recorded is not offered again", () => {
    const first = COMMANDS.loadResearch(st, reviewer, { records: T2 });
    approve(change(first.loaded[0]));
    const again = COMMANDS.loadResearch(st, reviewer, { records: T2 });
    expect(again.loaded).toEqual([]);
    expect(again.skipped.map((x) => x.why)).toEqual(["already_on_sila", "already_waiting", "already_waiting", "already_waiting"]);
  });

  it("leaves out a record not in force, not found, of an unknown issuer, or lifting a ban Sila hasn't got; lifts one it has", () => {
    const base = T2[2];
    const out = COMMANDS.loadResearch(st, reviewer, { records: [
      { ...base, id: "X-1", status: "expired" }, { ...base, id: "X-2", grade: "Not found" }, { ...base, id: "X-3", issuer: "Ministry of Nowhere" },
      { ...base, id: "X-4", status: "lifted", lifted_or_amended_by: "900/2026" }] });
    expect(out.skipped).toEqual([{ id: "X-1", why: "not_in_force" }, { id: "X-2", why: "not_found" }, { id: "X-3", why: "no_issuer" }, { id: "X-4", why: "nothing_to_lift" }]);
    // once Austria's ban is on Sila, a record that it was lifted makes a lift for the reviewer
    approve(change(COMMANDS.loadResearch(st, reviewer, { records: [base] }).loaded[0]));
    const lift = COMMANDS.loadResearch(st, reviewer, { records: [{ ...base, id: "X-5", status: "lifted", lifted_or_amended_by: "900/2026" }] });
    expect(change(lift.loaded[0]).proposal).toMatchObject({ action: "lift", body: "pafn", ref: "900/2026", lifts: ["142/2026"], missing: ["issued"] });
  });

  it("a record without the Arabic of what it bans or why waits with those for the reviewer to give", () => {
    const { goods_ar: _g, ...scope } = T2[1].scope!;
    const out = COMMANDS.loadResearch(st, reviewer, { records: [{ ...T2[1], scope, hazard_ar: undefined }] });
    expect(change(out.loaded[0]).proposal!.missing).toEqual(["product", "hazard"]);
  });

  it("is Sila's reviewer's to load", () => {
    expect(() => COMMANDS.loadResearch(st, importer, { records: T2 })).toThrow();
    expect(st.regChanges ?? []).toEqual([]);
  });
});

// Fawaz's research of 5 December 2026 (research/kuwait/source-2026-12-05, curated by scripts/research/kuwait-curate.mjs)
describe("the Kuwait research of 5 December 2026", () => {
  it("its Arabic says what customs' lines say: highly pathogenic only where the line does; customs' «بيض التفريخ» (audit W1-005)", () => {
    const dir = path.join(__dirname, "../../research/kuwait");
    const recs = fs.readdirSync(dir).filter((f) => /^T\d.*\.json$/.test(f)).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as ResearchRecord[]);
    expect(recs.length).toBeGreaterThan(50);
    const bad = recs.filter((r) => (/الضراوة/.test(r.hazard_ar ?? "") && !/الضراوة/.test(r.text_ar ?? "")) || /التفقيس/.test(r.scope?.goods_ar ?? "")).map((r) => r.id);
    expect(bad).toEqual([]);
  });
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  it("MOCI's March decisions 216 and 217 wait with the 13 UK and 12 French areas their tables name, read as February's", () => {
    const out = COMMANDS.loadResearch(st, reviewer, { records: read("T2-moci-poultry-2026-march.json") });
    expect(out.loaded).toHaveLength(2);
    // 139 and 140 lift bans Sila hasn't got (nine US counties' poultry, New Zealand's snails): nothing to lift
    expect(out.skipped.filter((x) => x.why === "nothing_to_lift")).toHaveLength(2);
    const gb = change("RC-R-moci-216-2026-GB"), fr = change("RC-R-moci-217-2026-FR");
    expect(gb.proposal).toMatchObject({ action: "ban", body: "pafn", issuer: "moci", ref: "216/2026", issued: "2026-03-08", countries: ["GB"], exceptOn: ["1501", "1601", "160231", "160232", "160239009999"], missing: [] });
    expect(gb.proposal!.hs).toEqual(T2[0].scope!.hs);
    expect(gb.proposal!.regions!.map((x) => x.en)).toContain("Breckland");
    expect(gb.proposal!.regions).toHaveLength(13);
    expect(fr.proposal!.regions).toHaveLength(12);
  });

  it("PAAF's live-animal bans: a ban read from its decision blocks; one known only from customs' 2012 list shows as a condition", () => {
    const out = COMMANDS.loadResearch(st, reviewer, { records: read("T1-paaf-live-animals.json") });
    // (customs' Instructions 52 to 54 of 2021, read as live ruminants from the list's subject lines, relay MOCI's poultry
    // and ruminant-meat bans: their texts, read 21 December, put them with PAFN's food bans)
    // (and the three lifts on conditions, each a condition: round 2 FA-127)
    expect(out.loaded).toHaveLength(42);
    // lifts in force whose bans Sila hasn't got make nothing, never a ban; a lift of a ban in the same file is taken off it:
    // PAAF 240/2022 lifts German cattle (0102) from customs circular 9/2019, whose sheep, goats and camels stay banned
    expect(out.skipped.filter((x) => x.why !== "nothing_to_lift")).toEqual([{ id: "T1-008", why: "applied_in_load" }]);
    expect(change("RC-R-kgac-9-2019-DE").proposal).toMatchObject({ issuer: "kgac", ref: "9/2019", hs: ["0104", "010613"], countries: ["DE"] });
    const pt = change("RC-R-paaf-2241-2021-PT");
    expect(pt.proposal).toMatchObject({ action: "ban", body: "kgac", issuer: "paaf", countries: ["PT"], hs: [...BIRDS, "040711", "040719"] });
    expect(pt.proposal!.conditions).toBeUndefined();
    const birds = open(["010511000000"], "PT");
    // the decision's own day isn't printed: PAAF's letter sending it is dated 30 December 2021
    expect(pt.proposal).toMatchObject({ issued: "2021-12-30", missing: [] });
    approve(pt);
    expect(runChecks(st, file(birds)).find((x) => x.key === "measures")).toMatchObject({ state: "fail", ban: true });
    // a row of the 2012 list is recorded under the instrument it names, never under its row number (audit W1-003)
    const dj = change("RC-R-kgac-45-2011-DJ");
    expect(dj.proposal).toMatchObject({ issuer: "kgac", ref: "45/2011" });
    expect(dj.proposal!.conditions!.en).toContain("2012");
    const horses = open(["010121100001"], "DJ");
    // in force from the list's day, its cause as the list leaves it: unstated
    expect(dj.proposal).toMatchObject({ issued: "2012-02-01", hazard: { en: "cause not stated in customs' list" }, missing: [] });
    approve(dj);
    expect(runChecks(st, file(horses)).find((x) => x.key === "measures")?.ban).not.toBe(true);
    // the rows of the 2012 list keep only the countries no later decision lifted
    expect(change("RC-R-paaf-154-2006-IQITNG").proposal!.countries).toEqual(["IQ", "IT", "NG"]);
    expect(change("RC-R-paaf-181-2007-ERKETZ").proposal!.countries).toEqual(["ER", "KE", "TZ"]);
    // a subject line's area and exception come with it
    expect(change("RC-R-kgac-31-2019-US").proposal!.regions).toEqual([{ en: "California", ar: "كاليفورنيا" }]);
    // customs' circulars 82/2020, 82/2018 and 58/2018: all live birds, hatching eggs and day-old chicks from North
    // Carolina, Texas and Missouri, each state its own ban; no circular in customs' list lifts their live birds (96/2018
    // lifts Missouri's and Texas's poultry meat only), and California's ban ends none of them (round 2 C380, C756, C771)
    for (const [id, en, ar] of [["RC-R-kgac-82-2020-US", "North Carolina", "كارولينا الشمالية"], ["RC-R-kgac-82-2018-US", "Texas", "تكساس"], ["RC-R-kgac-58-2018-US", "Missouri", "ميسوري"]])
      expect(change(id).proposal, id).toMatchObject({ action: "ban", body: "kgac", issuer: "kgac", countries: ["US"], hs: [...BIRDS, "040711", "040719"], regions: [{ en, ar }], missing: [] });
    expect(change("RC-R-kgac-82-2020-US").proposal).toMatchObject({ issued: "2020-06-29", hazard: { en: "low-pathogenic avian influenza (H7N3)" } });
    // Texas's and Missouri's texts let birds in for personal use, under PAAF's veterinary procedures; North Carolina's doesn't
    for (const id of ["RC-R-kgac-82-2018-US", "RC-R-kgac-58-2018-US"]) expect(change(id).proposal!.except?.en, id).toMatch(/personal use/);
    expect(change("RC-R-kgac-82-2020-US").proposal!.except).toBeUndefined();
  });

  it("a lift on conditions leaves the goods under them: East Africa's live ruminants (round 2 FA-127)", () => {
    COMMANDS.loadResearch(st, reviewer, { records: read("T1-paaf-live-animals.json") });
    for (const [id, country] of [["RC-R-kgac-88-2007-ET", "ET"], ["RC-R-kgac-88-2007-UG", "UG"], ["RC-R-kgac-79-2008-SO", "SO"]])
      expect(change(id).proposal, id).toMatchObject({ action: "ban", body: "kgac", issuer: "kgac", countries: [country], hs: ["0102", "0104"] });
    expect(change("RC-R-kgac-88-2007-ET").proposal!.conditions!.en).toMatch(/at least 21 days.+Rift Valley fever/);
    expect(change("RC-R-kgac-79-2008-SO").proposal!.conditions!.ar).toContain("بربارة");
    const c = change("RC-R-kgac-88-2007-ET");
    approve({ ...c, proposal: { ...c.proposal!, hazard: { en: "Rift Valley fever", ar: "حمى الوادي المتصدع" } } });
    const cattle = open(["010229000003"], "ET");
    expect(st.measures!.find((m) => !m.lifted && m.ref === "88/2007" && m.country === "ET")?.conditions?.en).toMatch(/import permit/);
    expect(runChecks(st, file(cattle)).find((x) => x.key === "measures")?.ban).not.toBe(true);
  });
  it("each record is recorded under the instrument read, and all kinds of live birds are every bird (audit W1-003, W1-004)", () => {
    const records = read("T1-paaf-live-animals.json");
    for (const r of records) {
      const source = r.notes?.match(/read from "([^"]*)"/)?.[1] ?? "", n = (r.number ?? "").split("/")[0];
      // PAAF's own decision number, or customs' circular or instruction: never a row of customs' 2012 list
      const from = r.issuer === "PAAF" ? new RegExp(`PAAF decisions? ${n}\\b`) : new RegExp(`(تعاميم|تعليمات|instructions?) ${n}\\b`, "i");
      expect(source, r.id).toMatch(from);
      expect(source.match(/item (\d+)/)?.[1], r.id).not.toBe(n);
      if (/جميع\s+([اأ]نواع\s+)?الطيور/.test(r.text_ar ?? "")) expect(r.scope?.hs, r.id).toEqual(expect.arrayContaining(BIRDS));
    }
    expect(records.filter((r) => r.issuer === "PAAF").length).toBeGreaterThan(0);
    expect(records.filter((r) => r.issuer === "KGAC").length).toBeGreaterThan(0);
    // a falcon from a country banned for all kinds of live birds is banned too
    COMMANDS.loadResearch(st, reviewer, { records });
    const pt = change("RC-R-paaf-2241-2021-PT");
    approve(pt);
    const falcon = open([linesUnder("010631", 1)[0].code], "PT");
    expect(runChecks(st, file(falcon)).find((x) => x.key === "measures")).toMatchObject({ state: "fail", ban: true });
  });

  it("PAFN's food bans in force since 2018 (the November chains): every one waits for the reviewer, and once approved a ban blocks (audit LKW-006, PST-010, W1-007)", () => {
    const records = read("T3-pafn-food-bans-2018-2026.json");
    const out = COMMANDS.loadResearch(st, reviewer, { records });
    // one decision for each chain in force, none left out; South Korea's and Russia's bans of 2018, lifted that
    // November (Circulars 201 and 199 of 4 November 2018), are no decision (round 2 C628, C631)
    expect(out.skipped).toEqual([{ id: "T3-KR", why: "nothing_to_lift" }, { id: "T3-RU", why: "nothing_to_lift" }]);
    expect(out.loaded).toHaveLength(records.length - 2);
    expect(out.loaded.filter((id) => /-(KR|RU)$/.test(id))).toEqual([]);
    for (const id of out.loaded) expect(change(id).proposal, id).toMatchObject({ action: "ban", body: "pafn" });
    // Spain's instruction 44/2025: frozen chicken held, chicken heat-treated at 70 °C (1602) let through as its exception says
    const es = change("RC-R-kgac-44-2025-ES");
    expect(es.proposal).toMatchObject({ issuer: "kgac", ref: "44/2025", issued: "2025-10-05", countries: ["ES"], exceptOn: ["1501", "1601", "160231", "160232", "160239009999"], missing: [] });
    approve(es);
    const chicken = open([linesUnder("020712", 1)[0].code], "ES");
    expect(runChecks(st, file(chicken)).find((x) => x.key === "measures")).toMatchObject({ state: "fail", ban: true });
    // Mexico: MOCI's own decision 2166/2025, relayed by customs' circular 57/2026
    expect(change("RC-R-moci-2166-2025-MX").proposal).toMatchObject({ issuer: "moci", ref: "2166/2025", countries: ["MX"] });
    // England and Scotland: regional bans on the United Kingdom (England's on the areas its Art. 1 names: round 2 FA-128)
    expect(change("RC-R-kgac-13-2021-GB").proposal!.regions).toEqual([{ en: "Nr Hawes – Richmond, England", ar: "(Nr Hawes – Richmond) بإنجلترا" }]);
    // Laos and Kenya, once flagged for a subject line that left their scope open: their texts settle it, a ban each
    for (const id of ["RC-R-kgac-130-2020-LA", "RC-R-kgac-14-2021-KE"]) expect(change(id).proposal!.conditions, id).toBeUndefined();
    // Madagascar's text names the disease
    expect(change("RC-R-kgac-57-2021-MG").proposal).toMatchObject({ hazard: { en: "Rift Valley fever" }, missing: [] });
    // customs' Instruction 52/2021: MOCI's ban on poultry meat and table eggs from Hungary's Nádudvar area, not live ruminants
    expect(change("RC-R-moci-879-2021-HU").proposal).toMatchObject({ body: "pafn", issuer: "moci", ref: "879/2021", countries: ["HU"], regions: [{ en: "Nádudvar" }], exceptOn: ["1501", "1601", "160231", "160232", "160239009999"] });
    // MOCI's bans on goods from one country, relayed by customs in 2018 and never lifted: romaine lettuce from the US
    // (other lettuce, 0705.19: romaine isn't head lettuce), shrimp and all crustaceans and their products from North
    // Macedonia, all melons other than watermelons from Australia (round 2 C617, C698, C766)
    expect(change("RC-R-kgac-216-2018-US").proposal).toMatchObject({ issuer: "kgac", ref: "216/2018", issued: "2018-12-30", countries: ["US"], hs: ["070519"], missing: [] });
    // (romaine is part of 0705.19: a condition naming it, never a ban on the whole line)
    expect(change("RC-R-kgac-216-2018-US").proposal!.conditions?.en).toMatch(/romaine/);
    expect(change("RC-R-kgac-119-2018-MK").proposal).toMatchObject({ issuer: "kgac", ref: "119/2018", issued: "2018-07-15", countries: ["MK"], missing: [] });
    expect(change("RC-R-kgac-119-2018-MK").proposal!.hs).toEqual(["0306", "160510000001", "160510000002", "160510009999", "160521", "160529", "160530", "160540"]);
    const au = change("RC-R-kgac-63-2018-AU");
    expect(au.proposal).toMatchObject({ issuer: "kgac", ref: "63/2018", issued: "2018-04-24", countries: ["AU"], hs: ["080719"], hazard: { en: "Listeria" }, missing: [] });
    approve(au);
    const melons = open(["080719100000"], "AU");
    expect(runChecks(st, file(melons)).find((x) => x.key === "measures")).toMatchObject({ state: "fail", ban: true });
    // MOCI's bans of 2018 and 2019 on one maker's or one brand's goods, relayed by customs "until further notice" or with
    // no end, and never lifted in customs' list (PAFN's answer sheet, Appendix A): each a decision with a condition naming
    // the producer, never a ban on the whole line (Greenyard Frozen's European frozen and processed vegetables and fruit,
    // LIOT's liquid egg yolk from France, Al-Burj tahini and halawa from Syria, Waitrose dark chocolate chunks)
    const made = (ref: string) => change(out.loaded.find((id) => id.startsWith(`RC-R-kgac-${ref}-`))!);
    const producers: [string, string, string[], string[], RegExp, RegExp][] = [
      ["139-2018", "2018-08-08", ["0710", "0811", "2001", "2002", "2003", "2004", "2005", "2006", "2007", "2008"], ["BE", "FR", "GB", "HU", "PL"], /Greenyard Frozen/, /Greenyard Frozen/],
      ["135-2018", "2018-08-08", ["040819"], ["FR"], /LIOT/, /LIOT/],
      ["124-2018", "2018-07-15", ["130219300000", "170490610000", "170490620000"], ["SY"], /Al-Burj/, /البرج/],
      ["60-2019", "2019-04-28", ["180632", "180690"], ["GB"], /Waitrose/, /Waitrose/],
    ];
    for (const [ref, issued, hs, countries, en, ar] of producers) {
      const c = made(ref);
      expect(c.proposal, ref).toMatchObject({ action: "ban", body: "pafn", issuer: "kgac", ref: ref.replace("-", "/"), issued, hs, missing: [] });
      expect(c.proposal!.countries, ref).toEqual(expect.arrayContaining(countries));
      expect(c.proposal!.conditions?.en, ref).toMatch(en);
      expect(c.proposal!.conditions?.ar, ref).toMatch(ar);
      expect(c.proposal!.conditions?.en, ref).toMatch(/not covered$/);
    }
    // "of European origin": the European Union's 28 states of August 2018
    expect(made("139-2018").proposal!.countries).toHaveLength(28);
    // once recorded, LIOT's ban asks for the certificate's word on the maker: a condition on French egg yolk, not a ban
    approve(made("135-2018"));
    const yolk = runChecks(st, file(open([linesUnder("040819", 1)[0].code], "FR")));
    expect(yolk.find((x) => x.key === "measures")).toBeUndefined();
    expect(yolk.find((x) => x.key === "conditions")).toMatchObject({ state: "warn" });
    expect(yolk.find((x) => x.key === "conditions")!.detail!.en).toMatch(/LIOT/);
  });

  it("no decision in force rests on a subject line or a list's row without saying so: each was read from its own text, or says why it couldn't be", () => {
    // (21 December 2026: the circulars behind the bans were read from customs' PDFs. Three of customs' list's subject
    // lines named the wrong goods (Instructions 52 to 54 of 2021: poultry and ruminant meat, not live ruminants), twelve
    // left out the table eggs and the heat-treatment exception their texts state, and three rows linked another notice)
    const silent: string[] = [];
    for (const f of ["T1-paaf-live-animals.json", "T2-moci-poultry-2026.json", "T2-moci-poultry-2026-march.json", "T3-pafn-food-bans-2018-2026.json"])
      for (const r of read(f)) if (r.status === "in force" && (r as { grade?: string }).grade !== "Text"
        && !/^(The circular's own text isn't published|Customs' list of prohibited imports \(3\.2\)|Its source is customs' list 3\.2)/.test(r.notes ?? "")) silent.push(r.id);
    expect(silent).toEqual([]);
  });

  it("the research as delivered makes no ban of what isn't one: country summaries, searches, names, lifts in force", () => {
    const raw = read("source-2026-12-05/T2-food-bans.json");
    const out = COMMANDS.loadResearch(st, reviewer, { records: raw });
    expect(out.loaded.sort()).toEqual(["RC-R-moci-138-2026-PT", "RC-R-moci-141-2026-LR", "RC-R-moci-142-2026-AT", "RC-R-moci-143-2026-US", "RC-R-moci-216-2026-GB", "RC-R-moci-217-2026-FR"]);
    expect(out.skipped.filter((x) => x.why === "not_a_decision").map((x) => x.id).sort()).toEqual(["T2-027", "T2-028", "T2-029", "T2-036", "T2-037"]);
    const t1 = COMMANDS.loadResearch(st, reviewer, { records: read("source-2026-12-05/T1-paaf-bans.json") });
    expect(t1.loaded.every((id) => !id.endsWith("-lift"))).toBe(true);
    expect(t1.skipped.filter((x) => x.why === "not_a_decision")).toHaveLength(13);
  });
});

describe("the research's instruments are connected", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("each decision loaded from the research resolves to its instrument; every link between instruments points to one", async () => {
    const { decisionLaw, INSTRUMENT, INSTRUMENTS } = await import("@core/law");
    for (const f of ["T2-moci-poultry-2026.json", "T2-moci-poultry-2026-march.json"])
      for (const r of read(f).filter((x) => x.status === "in force" && /ban/.test(x.topic ?? ""))) expect(decisionLaw("moci", `${r.number}/2026`), r.id).toBeTruthy();
    for (const i of INSTRUMENTS) for (const id of [...(i.relays ?? []), ...(i.amends ?? [])]) expect(INSTRUMENT[id], `${i.id} -> ${id}`).toBeTruthy();
    expect(INSTRUMENT["kgac-instr-18-2026"].relays).toEqual(["moci-216-2026"]);
    // a measure recorded from MOCI 216/2026 names it, and the customs instruction relaying it, on its card (audit CR9-009)
    const { measureLaw } = await import("@core/agency");
    expect(measureLaw({ org: "paaf", issuer: "moci", ref: "216/2026" })?.en).toMatch(/216\/2026.*Customs Instruction 18\/2026/);
    expect(INSTRUMENT["kgac-instr-101-2022"].amends).toEqual(["kgac-instr-3-2022", "kgac-instr-72-2022"]);
    // an instrument amends only what was issued before it, and no two amend each other (audit CR9-008)
    const late = INSTRUMENTS.flatMap((i) => (i.amends ?? []).filter((id) => i.issued && INSTRUMENT[id]?.issued && INSTRUMENT[id].issued! > i.issued!).map((id) => `${i.id} -> ${id}`));
    const cycles = INSTRUMENTS.flatMap((i) => (i.amends ?? []).filter((id) => INSTRUMENT[id]?.amends?.includes(i.id)).map((id) => `${i.id} <-> ${id}`));
    expect([...late, ...cycles]).toEqual([]);
  });
});

describe("each area a ban names reads in Arabic (audit W1-006)", () => {
  it("every research record with areas gives each its Arabic name, one for one", () => {
    const dir = path.resolve(__dirname, "../../research/kuwait");
    const bare = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).flatMap((f) => read(f).filter((r) => (r.scope?.regions?.length ?? 0) > 0 && (r.scope?.regions_ar?.length !== r.scope?.regions?.length || r.scope?.regions_ar?.some((x) => !/[؀-ۿ]/.test(x)))).map((r) => `${f} ${r.id}`));
    expect(bare).toEqual([]);
  });
});
