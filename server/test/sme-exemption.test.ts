import { describe, expect, it } from "vitest";
import { DUTY_BASIS } from "@core/exemptions";
import { INSTRUMENT } from "@core/law";
import { DUTY_BASES } from "@core/types";

// Projects the National Fund for SMEs supports import duty-free on the Fund's exemption certificate naming the goods
// (MOCI Decision 45/2020's regulation, Art. 11; Customs Instruction 41/2021, read from its scan: round 2, circular C297).
describe("the SME exemption (C297)", () => {
  it("is a duty basis, the Fund's certificate its reference, citing Instruction 41/2021", () => {
    expect(DUTY_BASES).toContain("sme");
    expect(DUTY_BASIS.sme.body.en).toMatch(/National Fund for Small and Medium Enterprise/);
    expect(DUTY_BASIS.sme.law.map((c) => c.law)).toEqual(["kgac-instr-41-2021"]);
    expect(INSTRUMENT["kgac-instr-41-2021"]).toMatchObject({ issued: "2021-04-19" });
  });
});
