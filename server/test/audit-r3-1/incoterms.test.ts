// Round-3 audit, agent 1 (Flow), property 1: I1.1 every Incoterms 2020 rule under the modes it allows. FAS, FOB, CFR
// and CIF are "rules for sea and inland waterway transport" (Incoterms 2020, introduction; web/src/lib/sila/incoterms.ts
// INCOTERM_RULES seaOnly, which cites it). A file by air or road on one of them is the parties' contract, so Sila says
// it and names the rule for any transport that stands for it (ANY_MODE_RULE), never refuses it (audit 228 KRL-07, the
// owner): on opening, on moving the file to air or road, on correcting its terms; and a file by sea is never told so.
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { ANY_MODE_RULE, INCOTERM_RULES, INCOTERMS } from "@core/incoterms";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const imp = { org: "gulf", person: "p-fatima" };
const open = (incoterm: string, mode: string, post: string) => COMMANDS.createShipment(st, imp, { mode, country: "CN", post, exporter: "ningbo", currency: "USD", incoterm, payment: "open", codes: ["940542000000"], share: false } as never) as string;
const file = (id: string) => st.shipments.find((x) => x.id === id)!;
const said = (id: string) => file(id).checks.find((c) => c.key === "terms-carriage");
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

const SEA = Object.entries(INCOTERM_RULES).filter(([, r]) => r.seaOnly).map(([k]) => k as keyof typeof ANY_MODE_RULE);
const OFF_SEA = [["air", "airport"], ["land", "nuwaiseeb"]] as const;

describe("I1.1 a sea rule (FAS, FOB, CFR, CIF) by air or road is said, with the rule that stands for it", () => {
  it("the table names the four sea rules, each with the rule for any transport", () => {
    expect(SEA.sort()).toEqual(["CFR", "CIF", "FAS", "FOB"]);
    expect(Object.keys(ANY_MODE_RULE).sort()).toEqual(SEA);
  });
  it("a file opened on each by air or road is opened, and its checks say the rule that stands for it", () => {
    for (const r of SEA) for (const [mode, post] of OFF_SEA) {
      const c = said(open(`${r} Ningbo`, mode, post));
      expect(c?.state, `${r} by ${mode}`).toBe("warn");
      expect(c?.detail.en, `${r} by ${mode}`).toContain(ANY_MODE_RULE[r]);
    }
  });
  it("a file by sea is never told so, on any rule", () => {
    for (const r of INCOTERMS) expect(said(open(`${r} Ningbo`, "sea", "shuwaikh")), r).toBeUndefined();
  });
  it("moving a file on a sea rule to air keeps its rule and says it; correcting an air file onto one does too", () => {
    for (const r of SEA) {
      const id = open(`${r} Ningbo`, "sea", "shuwaikh");
      COMMANDS.setCarriage(st, imp, id, { mode: "air", post: "airport" });
      expect(file(id).incoterm, r).toMatch(new RegExp(`^${r}`));
      expect(said(id)?.state, r).toBe("warn");
      const air = open("CIP Kuwait", "air", "airport");
      COMMANDS.correctDetails(st, imp, air, { terms: { rule: r } });
      expect(said(air)?.state, `${r} on an air file`).toBe("warn");
    }
  });
});
