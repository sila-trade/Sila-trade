import { afterEach, describe, expect, it } from "vitest";
import { FATF_BEHIND_DAYS, fatfLists, riskOf, setCountryRisk } from "@core/diligence";
import { resetEnv, setEnv } from "@core/env";
import { installServerEnv } from "../src/core/env";
import type { DdCheck, Org } from "@core/types";

// The party's risk and diligence level by the fixed rules (diligence.ts riskOf, docs/adr/0021): each factor on a party
// that has only it, the level it leads to, and the reviewer's word taken off a finding. Core, beside the database tests
// in diligence.test.ts that run the checks themselves.

const base = { id: "x", kind: "trading", country: "DE", email: "a@b.de", name: { en: "X", ar: "X" } } as Org;
const t = { en: "", ar: "" };
const dd = (...checks: Partial<DdCheck>[]) => ({ checks: checks.map((c) => ({ state: "found", at: "2026-12-01T00:00:00Z", source: t, note: t, ...c })) }) as unknown as Org["dd"];
const on = (o: Org) => riskOf(o)!.factors.map((f) => `${f.risk}:${f.on}`);

afterEach(() => setCountryRisk());

describe("each factor, on a party that has only it", () => {
  const cases: [string, Partial<Org>, string[]][] = [
    ["a country under an embargo", { country: "CU" }, ["high:country"]],
    ["a country FATF calls to act on", { country: "MM" }, ["high:country"]],
    ["a country FATF monitors", { country: "VN" }, ["medium:country"]],
    ["a politically exposed person found", { dd: dd({ key: "pep" }) }, ["high:pep"]],
    ["a politically exposed person the reviewer found relevant", { dd: dd({ key: "pep", review: { relevant: true } } as never) }, ["high:pep"]],
    ["a registry record under another name or number", { dd: dd({ key: "registry" }) }, ["medium:registry"]],
    ["an LEI record no longer kept up", { dd: dd({ key: "registry", state: "clear", lei: "L1", entity: "INACTIVE", registration: "LAPSED" }) }, ["medium:registry"]],
    ["a parent on a list", { dd: dd({ key: "ownership" }) }, ["high:ownership"]],
    ["a parent in a country FATF monitors", { dd: dd({ key: "ownership", state: "clear", countries: ["VN", "VN"] }) }, ["medium:ownership"]],
    ["a free mail address", { dd: dd({ key: "domain", state: "clear", freeMail: true } as never) }, ["medium:domain"]],
    ["a domain registered weeks ago", { dd: dd({ key: "domain", state: "clear", ageDays: 30 } as never) }, ["medium:domain"]],
    ["a domain that doesn't exist", { dd: dd({ key: "domain", state: "clear", exists: false } as never) }, ["high:domain"]],
  ];
  for (const [what, x, want] of cases) it(what, () => {
    expect(on({ ...base, ...x })).toEqual(want);
    expect(riskOf({ ...base, ...x })!.level).toBe(want.some((w) => w.startsWith("high")) ? "enhanced" : "standard");
  });
  it("the LEI record's own states, said in words", () => {
    const f = riskOf({ ...base, dd: dd({ key: "registry", state: "clear", lei: "L1", entity: "INACTIVE", registration: "RETIRED" }) })!.factors[0];
    expect(f.text.en.length).toBeGreaterThan(10);
    expect(f.text.ar.length).toBeGreaterThan(5);
  });
});

describe("the reviewer's word and the regulated bank", () => {
  it("a finding the reviewer found not relevant no longer counts", () => {
    expect(on({ ...base, dd: dd({ key: "domain", state: "clear", freeMail: true, review: { relevant: false } } as never) })).toEqual([]);
    expect(on({ ...base, dd: dd({ key: "registry", state: "clear", lei: "L1", entity: "INACTIVE", review: { relevant: false } } as never) })).toEqual([]);
  });
  it("a bank with a kept-up LEI and nothing against it: simplified", () => {
    expect(riskOf({ ...base, kind: "bank", dd: dd({ key: "registry", state: "clear", lei: "L1", entity: "ACTIVE", registration: "ISSUED" }) })!.level).toBe("simplified");
    expect(riskOf({ ...base, kind: "trading", dd: dd({ key: "registry", state: "clear", lei: "L1", entity: "ACTIVE", registration: "ISSUED" }) })!.level).toBe("standard");
  });
});

describe("the FATF lists the rules weigh by", () => {
  it("the latest lists read replace those the release carries, and none brings them back", () => {
    const shipped = fatfLists();
    setCountryRisk({ ...shipped, callForAction: [...shipped.callForAction, "DE"] });
    expect(on(base)).toEqual(["high:country"]);
    setCountryRisk();
    expect(fatfLists()).toBe(shipped);
    expect(on(base)).toEqual([]);
  });
});

describe("a risk said by FATF's lists, by their age (audit 228 KRC-06)", () => {
  it("carries the day of the lists, and says they may be out of date exactly when a plenary has passed them by", () => {
    const lists = fatfLists(), day0 = Date.parse(`${lists.asOf}T12:00:00Z`);
    try {
      for (const country of ["MM", "VN", "IR"]) for (const age of [0, 1, FATF_BEHIND_DAYS - 1, FATF_BEHIND_DAYS, FATF_BEHIND_DAYS + 1, 400]) {
        setEnv({ now: () => day0 + age * 86_400_000 });
        const said = riskOf({ ...base, country } as Org)!.factors.find((f) => f.on === "country")!.text;
        for (const lang of ["en", "ar"] as const) {
          expect(said[lang], `${country} ${age} ${lang}`).toMatch(lang === "en" ? /\(FATF, [^)]+\)$/ : /\(مجموعة العمل المالي، [^)]+\)$/);
          expect(/out of date|قديمة/.test(said[lang]), `${country} ${age} ${lang}`).toBe(age > FATF_BEHIND_DAYS);
        }
      }
    } finally { resetEnv(); installServerEnv(); }
  });
});
