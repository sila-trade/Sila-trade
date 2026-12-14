import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { paperValidityWords } from "@core/account-words";
import { paperOf } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// Run C8 (14 December): the brokerage's licence ran out on 2 March; the declaration sheet said so, but its team page,
// where the licence is renewed, showed the number and "Update" only.
describe("a company paper's validity, where the company keeps its papers", () => {
  it("run out, it says so; in force, until when; none, nothing", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    const org = Object.values(st.orgs).find((o) => o.kind === "broker" && paperOf(st, o.id, "CBL"))!.id;
    const d = paperOf(st, org, "CBL")!;
    d.validUntil = "2026-09-15";
    setEnv({ fabricate: false, now: () => Date.parse("2026-10-01T09:00:00.000Z") });
    expect(paperValidityWords(st, org, "CBL")).toMatchObject({ ran: true, said: { en: expect.stringMatching(/^Ran out on 15 Sept? 2026$/) } });
    d.validUntil = "2027-03-02";
    expect(paperValidityWords(st, org, "CBL")).toMatchObject({ ran: false, said: { en: "Valid until 2 Mar 2027" } });
    delete d.validUntil;
    expect(paperValidityWords(st, org, "CBL")).toBeUndefined();
  });
  it("the papers row shows it", () => {
    const src = readFileSync(new URL("../../web/src/components/sila/change-email.tsx", import.meta.url), "utf8");
    expect(src).toMatch(/paperValidityWords\(me\.st, me\.org\.id, type\)/);
    // (once, beside its number: the address and the name a registration gives say none)
    for (const page of ["../../web/src/app/broker/team/page.tsx", "../../web/src/app/trade/settings/page.tsx"]) {
      const p = readFileSync(new URL(page, import.meta.url), "utf8");
      for (const m of p.matchAll(/<PaperDetail key="(name|address)"[^>]*>/g)) expect(m[0], page).toContain("own={false}");
    }
  });
});

describe("the duty paid at the first point of entry and its entitlement number (Customs Instruction 104/2017; run C8)", () => {
  it("asked wherever the declaration shows the duty paid there; not for goods in transit", async () => {
    const { stillNeeded } = await import("@core/doc-fields");
    const needs = (value: object) => stillNeeded({ type: "ENTRYDECL", value: { number: "DMM-1", ...value } }).map((x) => x.key);
    expect(needs({ dutyPaid: true })).toContain("entitlement");
    expect(needs({ dutyPaid: true, entitlement: "4471029983" })).not.toContain("entitlement");
    expect(needs({ dutyPaid: false })).not.toContain("entitlement");
  });
});
