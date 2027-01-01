import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyChecks } from "@core/agency";
import { listedOrgs, unconfirmedOrgs } from "@core/admin-words";
import { answerOf, decidedFindings, openFindings, riskOf } from "@core/diligence";
import { handChecks } from "@core/review";
import { resetEnv, setEnv } from "@core/env";
import { sheetGroups } from "@core/filing";
import { linesUnder } from "@core/tariff";
import { seed } from "@core/seed";
import { billNotHeld } from "@core/policy";
import { spellOut } from "@core/spell";
import { DESK } from "@core/desk";
import { partyFilePage } from "@core/file-page";
import { DD_KEYS, type Org, type State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The open findings of 22 December, each fixed where the class of it is made, not on the screen that showed it.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("a check runs under the law of the goods it reads (SIM-S3-015)", () => {
  const paaf = () => ({ ...(st.orgs.pafn as Org), id: "agency-paaf", agencies: [24, 26] }) as Org;
  const plant = () => linesUnder("0804").find((l) => l.agencies?.includes(26) && !l.agencies?.includes(24))!;
  const animal = () => ["01", "05"].flatMap((p) => linesUnder(p, 400)).find((l) => l.agencies?.includes(24) && !l.agencies?.includes(26))!;
  const permit = (lines: { hs: string }[]) => {
    const s = st.shipments[0];
    s.lines = lines.map((l, i) => ({ ...(s.lines[0] ?? {}), hs: l.hs, desc: { en: `line ${i}`, ar: "" } })) as typeof s.lines;
    s.checklist = [...s.checklist, { ...s.checklist[0], key: "k-paaf", type: "PAAF", doc: undefined, status: "pending" } as (typeof s.checklist)[number]];
    return agencyChecks(st, s, paaf()).filter((c) => c.key === "in-force-paaf");
  };
  it("the import permit for dates cites the agricultural quarantine law alone; for animals, the veterinary regulation", () => {
    const dates = permit([{ hs: plant().code }]);
    expect(dates).toHaveLength(1);
    expect(dates[0].cite.map((c) => c.law)).not.toContain("kw-decree-151-2015");
    const meat = permit([{ hs: animal().code }]);
    expect(meat).toHaveLength(1);
    expect(meat[0].cite.map((c) => c.law)).toEqual(["kw-decree-151-2015"]);
  });
  it("a file with both is one check citing both laws", () => {
    const both = permit([{ hs: plant().code }, { hs: animal().code }]);
    expect(both).toHaveLength(1);
    expect(new Set(both[0].cite.map((c) => c.law)).size).toBe(2);
  });
  it("every PAAF desk check scoped to its goods", () => {
    expect(DESK.paaf.checks.filter((c) => c.kind === "in-force").every((c) => !!c.on)).toBe(true);
  });
});

describe("a registration counts once confirmed (FC-22)", () => {
  it("one no one confirmed is listed apart and in no count", () => {
    const o = Object.values(st.orgs).find((x) => x.kind === "trading" && x.member)!;
    o.unconfirmed = AT;
    expect(listedOrgs(st.orgs).map((x) => x.id)).not.toContain(o.id);
    expect(unconfirmedOrgs(st.orgs).map((x) => x.id)).toEqual([o.id]);
  });
});

describe("a due diligence finding is decided once (SIM-S3-008), and answered only by the reviewer (FE-101)", () => {
  // every application Sila's seed holds, every check that can find something, decided each way, then answered each way
  const reviewer = () => Object.values(st.people).find((p) => p.org === "sila" && p.admin)!;
  const cases = () => st.verifications.filter((x) => x.state === "pending_review" && !x.person).flatMap((v) =>
    DD_KEYS.flatMap((key) => [true, false].flatMap((approve) => [true, false].map((relevant) => ({ v: v.id, key, approve, relevant })))));
  it("the verification keeps the reviewer's reason as written, answers nothing about the finding, and Screening's two answers stay open", () => {
    let approved = 0;
    const all = cases();
    expect(all.length).toBeGreaterThan(0);
    for (const c of all) {
      resetEnv(); st = seed(AT); setEnv({ fabricate: false });
      const v = st.verifications.find((x) => x.id === c.v)!, o = st.orgs[v.org], who = { org: "sila", person: reviewer().id };
      o.dd = { at: AT, checks: [{ key: c.key, state: "found", at: AT, source: { en: "", ar: "" }, note: { en: "Found", ar: "وُجد" }, items: [{ label: "A namesake" }] }] } as unknown as typeof o.dd;
      const why = `Checked with its issuers; ${c.key}: a namesake, not the same person`;
      if (c.approve) {
        for (const h of handChecks(st, v)) if (!h.done) COMMANDS.checkByHand(st, who, v.id, h.key);
        try { COMMANDS.decideVerification(st, who, v.id, true, why); approved++; } catch { continue; }
      } else COMMANDS.decideVerification(st, who, v.id, false, why, undefined, why);
      const f = o.dd!.checks[0], tag = `${v.id} ${c.key} ${c.approve ? "verified" : "refused"}`;
      expect(answerOf(f), tag).toBeUndefined();
      expect(f.weighed, tag).toMatchObject({ verification: v.id, note: why });
      expect(openFindings(o), tag).toHaveLength(0);
      expect(decidedFindings(o), tag).toHaveLength(1);
      // the reviewer answers it on Screening, as it is: recorded as answered, the verification's reason kept as written
      COMMANDS.reviewFinding(st, who, o.id, c.key, c.relevant, "Different date of birth");
      expect(answerOf(f), tag).toMatchObject({ relevant: c.relevant, note: "Different date of birth" });
      expect(f.weighed, tag).toMatchObject({ verification: v.id, note: why });
      if (riskOf(o) && (c.key === "pep" || c.key === "ownership"))
        expect(riskOf(o)!.factors.some((x) => x.on === c.key && x.risk === "high"), tag).toBe(c.relevant);
    }
    expect(approved, "no application could be verified").toBeGreaterThan(0);
  });
  it("a record from before, the verification standing in for the answer, is read as its weighing and stays answerable", () => {
    const o = Object.values(st.orgs).find((x) => x.kind === "trading" && x.member)!, who = { org: "sila", person: reviewer().id };
    o.dd = { at: AT, checks: [{ key: "pep", state: "found", at: AT, source: { en: "", ar: "" }, note: { en: "", ar: "" },
      review: { relevant: true, by: who.person, at: AT, note: "Weighed on the application", verification: "KYB-OLD" } }] } as unknown as typeof o.dd;
    const f = o.dd!.checks[0];
    expect(answerOf(f)).toBeUndefined();
    COMMANDS.reviewFinding(st, who, o.id, "pep", false, "A namesake");
    expect(answerOf(f)).toMatchObject({ relevant: false });
    expect(f.weighed).toMatchObject({ verification: "KYB-OLD", note: "Weighed on the application" });
    expect(riskOf(o)!.factors.some((x) => x.on === "pep")).toBe(false);
  });
});

describe("a credit available by acceptance calls for the beneficiary's draft (FE-106)", () => {
  it("every credit file of the seed, under every availability: the draft is called for exactly where the bank honours by accepting it", () => {
    const credits = st.shipments.filter((x) => x.payment === "lc");
    expect(credits.length).toBeGreaterThan(0);
    for (const s of credits) for (const availableBy of [undefined, "sight", "deferred", "acceptance", "negotiation"] as const) {
      const calls = creditCallsFor(st, { ...s, creditAsked: { ...s.creditAsked, availableBy } });
      expect(calls.includes("BOE"), `${s.id} ${availableBy}`).toBe(availableBy === "acceptance");
    }
  });
});

describe("the declaration sheet's parts, each its own list (FC-17)", () => {
  it("rows in runs by part, in their order", () => {
    const g = sheetGroups([{ group: "declaration" as const, k: 1 }, { group: "declaration" as const, k: 2 }, { group: "parties" as const, k: 3 }, { group: "declaration" as const, k: 4 }]);
    expect(g.map((x) => [x.group, x.rows.length])).toEqual([["declaration", 2], ["parties", 1], ["declaration", 1]]);
  });
});

describe("one name for one scheme (FA-13)", () => {
  it("KUCAS is spelled as PAI's own guideline spells it", () => {
    expect(spellOut("a KUCAS certificate")).toBe("a Kuwait Conformity Assurance Scheme (KUCAS) certificate");
  });
});

describe("a link page leads with the party's work, its offers folded last (SIM-S2-001, FC-08)", () => {
  it("every offer shown comes after every block of the party's own work, and is marked so", () => {
    let pages = 0;
    for (const s of st.shipments) for (const org of [s.exporter, s.forwarder].filter((x): x is string => !!x)) {
      const person = Object.values(st.people).find((p) => p.org === org);
      if (!person) continue;
      const page = partyFilePage(st, s, org, { org, person: person.id }).filter((b) => b.shown && !b.opens);
      const firstOffer = page.findIndex((b) => b.offer);
      if (firstOffer < 0) continue;
      pages++;
      expect(page.slice(firstOffer).every((b) => b.offer), `${s.id} ${org}: ${page.map((b) => b.id).join(", ")}`).toBe(true);
      expect(page.filter((b) => b.offer).every((b) => ["how the goods travel", "its account line", "who sends its documents", "its verification"].includes(b.id))).toBe(true);
    }
    expect(pages, "no page with an offer").toBeGreaterThan(0);
  });
});

import { creditCallsFor, shipsFromUnder } from "@core/engine";
import { docOn } from "@core/catalog";
import { placesIn, searchPlaces } from "@core/places";
import { REQUIREMENTS } from "@core/regulation/requirements";
describe("names and places said as what they are (R8)", () => {
  it("the goods' place under a company elsewhere is said as theirs (FL-06)", () => {
    const s = { ...st.shipments[0], origin: { country: "BR" } };
    expect(shipsFromUnder(s, { country: "AE" }).en).toMatch(/^Ships from /);
    expect(shipsFromUnder(s, { country: "BR" }).en).not.toMatch(/^Ships from /);
  });
  it("goods trucked in from a free zone ask for a transit declaration from the first (SIM-S2-014)", () => {
    expect(docOn({ mode: "land", billKind: undefined, origin: { country: "CN", from: "AE", freeZone: true } } as never, "ENTRYDECL").en).toBe("Transit declaration");
    expect(docOn({ mode: "land", billKind: undefined, origin: { country: "CN", from: "AE" } } as never, "ENTRYDECL").en).not.toBe("Transit declaration");
  });
  it("by road the city typed comes before its dry port; of two ports of one name, the code carriers print (SIM-S2-013)", () => {
    const sa = placesIn("SA", { regions: {}, places: [["RYP", "Riyadh Dry Port", "r", []], ["RUH", "Riyadh", "a", []]] });
    expect(searchPlaces(sa, "Riyadh", "land")[0].code).toBe("SARUH");
    const cn = placesIn("CN", { regions: {}, places: [["NBO", "Ningbo", "s", []], ["NGB", "Ningbo", "a", []]] });
    expect(searchPlaces(cn, "Ningbo", "sea")[0].code).toBe("CNNGB");
  });
  it("the GCC origin claim cites the 2001 Agreement that keeps the 1981 rule applied (FA-10)", () => {
    expect(REQUIREMENTS.find((r) => r.id === "gcc-origin")!.cite.map((c) => c.law)).toContain("gcc-ea-2001");
  });
});

// A bank holds originals only of a bill of title: on a file under a sea waybill it never waits for originals, whether
// the waybill is on the file yet or not (policy.ts billNotHeld; the full walks of 22 December met the bank "waiting for
// the original bills of lading" on a waybill file cancelled before its waybill came).
describe("a bank waits for originals only of a bill of title", () => {
  it("on every sea file under a waybill, with or without its waybill on file, nothing is held for originals", () => {
    const st = seed("2026-10-01T09:00:00.000Z");
    const sea = st.shipments.filter((s) => s.mode === "sea");
    expect(sea.length).toBeGreaterThan(0);
    for (const s0 of sea) {
      const s = { ...s0, billKind: "swb" as const };
      for (const bank of Object.values(st.orgs).filter((o) => o.kind === "bank").map((o) => o.id))
        expect(billNotHeld({ ...st, docs: Object.fromEntries(Object.entries(st.docs).filter(([, d]) => d.shipment !== s.id)) }, s, bank), `${s.id} ${bank}`).toBe(false);
    }
  });
});
