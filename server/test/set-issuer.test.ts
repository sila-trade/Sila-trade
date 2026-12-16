import { beforeAll, describe, expect, it } from "vitest";
import { setIssuerOf } from "@core/bank-words";
import { docFields } from "@core/doc-fields";
import { seed } from "@core/seed";
import { installServerEnv } from "../src/core/env";

// A bank examines a set by who issued each document: a credit calls for "a certificate of weight issued by SGS". The
// set's list named the seller that sent SGS's certificate as its issuer (run C18), and the weight certificate's form never
// asked who issued it.
beforeAll(() => installServerEnv());

describe("who issued each document in a set", () => {
  const st = seed("2026-10-01T09:00:00.000Z");
  it("names the issuer the document states; the seller only for its own papers; otherwise who sent it", () => {
    expect(setIssuerOf(st, { type: "WEIGHT", issuer: "ningbo", issuingBody: { en: "SGS Romania S.A.", ar: "SGS Romania S.A." } }).en).toBe("SGS Romania S.A.");
    expect(setIssuerOf(st, { type: "WEIGHT", issuer: "ningbo" }).en).toMatch(/^Sent by /);
    expect(setIssuerOf(st, { type: "INV", issuer: "ningbo" }).en).toBe(st.orgs.ningbo.short.en);
    // (a party's own word or signature is issued by whoever sends it: the draft by its drawer, run C24)
    expect(setIssuerOf(st, { type: "BOE", issuer: "ningbo" }).en).toBe(st.orgs.ningbo.short.en);
  });
  it("asks a weight certificate's issuer on its form", () => {
    expect(docFields("WEIGHT").map((r) => r.key)).toContain("issuingBody");
  });
});
