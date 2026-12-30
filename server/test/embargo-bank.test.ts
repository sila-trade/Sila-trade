import { beforeEach, describe, expect, it } from "vitest";
import { givenProblems, riskOf, verdict } from "@core/diligence";
import { resetEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Org } from "@core/types";
import { installServerEnv } from "../src/core/env";

// A supplier's bank account in a country the US embargoes (audit LWC-03). The US Treasury's (OFAC) country programmes
// bind US persons, not a buyer in Kuwait, and Sila already treats a match on US lists alone as a risk, not a failure:
// an account in Cuba is a risk the bank weighs, said as the US's. An account in Iran or North Korea, which FATF calls on
// every jurisdiction to apply countermeasures to, still fails, said as FATF's.

let supplier: Org;
const banking = (bank: string) => { supplier.kyb = { ...(supplier.kyb ?? {}), given: { iban: "0012345678", bank } } as never; return supplier; };

describe("a supplier's bank account in an embargoed country", () => {
  beforeEach(() => { resetEnv(); installServerEnv(); supplier = structuredClone(seed("2026-10-01T09:00:00.000Z").orgs.ningbo); });

  it("in Cuba, under a US embargo alone: a high risk to review, said as the US's, not a failure", () => {
    const o = banking("Banco Nacional de Cuba, BNCUCUHH");
    expect(givenProblems(o).bank).toBeUndefined();
    expect(verdict(o).fail.map((x) => x.en).join(" ")).not.toContain("Cuba");
    const f = riskOf(o)!.factors.find((x) => x.on === "bank")!;
    expect(f.risk).toBe("high");
    expect(f.text.en).toContain("Cuba, under a US embargo (OFAC)");
    expect(f.text.ar).toContain("تحت حظر أمريكي");
  });

  it("in Iran, where FATF calls for countermeasures: fails, said as FATF's", () => {
    const o = banking("Bank Melli Iran, MELIIRTH");
    // (said with the day of FATF's lists it is on: audit 228 KRC-06)
    const said = /^The bank account is in Iran, on FATF's list of high-risk jurisdictions \(FATF, [^)]+\)$/;
    expect(givenProblems(o).bank?.en).toMatch(said);
    expect(verdict(o).fail.map((x) => x.en).some((x) => said.test(x))).toBe(true);
  });
});
