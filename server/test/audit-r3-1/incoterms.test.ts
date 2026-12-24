// Round-3 audit, agent 1 (Flow), property 1: I1.1 every Incoterms 2020 rule under the modes it allows. FAS, FOB, CFR
// and CIF are "rules for sea and inland waterway transport" (Incoterms 2020, introduction; web/src/lib/sila/incoterms.ts
// INCOTERM_RULES seaOnly, which cites it): a file by air or road is never opened, or moved, on one of them. The screens
// offer them by sea only (incoterms.ts offeredIncoterms); the commands, which every channel uses (the API, the server's
// command route), are held to the same rule here.
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { INCOTERM_RULES } from "@core/incoterms";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const imp = { org: "gulf", person: "p-fatima" };
const open = (incoterm: string, mode: string, post: string) => {
  try { return COMMANDS.createShipment(st, imp, { mode, country: "CN", post, exporter: "ningbo", currency: "USD", incoterm, payment: "open", codes: ["940542000000"], share: false } as never) as string; }
  catch { return undefined; }
};
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

describe("I1.1 the sea rules (FAS, FOB, CFR, CIF) are never a file's rule by air or road", () => {
  const SEA = Object.entries(INCOTERM_RULES).filter(([, r]) => r.seaOnly).map(([k]) => k);
  it("the table names the four sea rules", () => { expect(SEA.sort()).toEqual(["CFR", "CIF", "FAS", "FOB"]); });
  it("opening a file by air or road on a sea rule is refused", () => {
    const opened = SEA.flatMap((r) => [["air", "airport"], ["land", "nuwaiseeb"]].map(([mode, post]) => ({ r, mode, id: open(`${r} Ningbo`, mode, post) }))).filter((x) => !!x.id).map((x) => `${x.r} by ${x.mode}`);
    expect(opened).toEqual([]);
  });
  it("moving a sea file on FOB to air keeps no sea rule", () => {
    const id = open("FOB Ningbo", "sea", "shuwaikh")!;
    let moved = true;
    try { COMMANDS.setCarriage(st, imp, id, { mode: "air", post: "airport" }); } catch { moved = false; }
    const s = st.shipments.find((x) => x.id === id)!;
    expect(moved && s.mode === "air" ? s.incoterm : "refused or changed", "the file moved to air on FOB").not.toMatch(/^FOB/);
  });
  it("correcting an air file's rule to CIF is refused", () => {
    const id = open("CIP Kuwait", "air", "airport")!;
    try { COMMANDS.correctDetails(st, imp, id, { terms: { rule: "CIF" } }); } catch { /* refused */ }
    expect(st.shipments.find((x) => x.id === id)!.incoterm, "the air file's rule corrected to CIF").not.toMatch(/^CIF/);
  });
});
