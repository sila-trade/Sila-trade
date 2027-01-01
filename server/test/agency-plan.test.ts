import { beforeAll, describe, expect, it } from "vitest";
import { agencyChecks, suggestPath } from "@core/agency";
import { bodyName, bodyShort, type BodyId, DESKS } from "@core/law";
import { seed } from "@core/seed";
import type { Doc, Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// PAI's suggested plan reads its checks on the file: a report that fails one decides it, whatever else is still to
// check, and the reason says what is wrong rather than that no report came.

describe("PAI's suggested plan", () => {
  it("an inspection report from a body not on PAI's list: inspection and testing, said so, even with checks to come", () => {
    const st: State = seed();
    const s = st.shipments.find((x) => x.id === "SF-26-0412")!;
    const it = s.checklist.find((i) => i.type === "KTIR");
    expect(it).toBeDefined();
    const doc = { id: "D-KTIR-TEST", type: "KTIR", number: "XX-KUCAS-1", body: "Unlisted Testing House", shipment: s.id, version: 1, at: "2026-10-01T09:00:00.000Z", submittedBy: s.exporter } as unknown as Doc;
    st.docs[doc.id] = doc; it!.doc = doc.id; it!.state = "checked"; s.docs.push(doc.id);
    const checks = agencyChecks(st, s, st.orgs.pai);
    expect(checks.find((c) => c.key === "tir")?.state).toBe("fail");
    const p = suggestPath(st, s, st.orgs.pai)!;
    expect(p.path).toBe("sample");
    expect(p.why.en).toMatch(/doesn't stand/);
    expect(p.why.en).not.toMatch(/No inspection report yet/);
  });
});

// Each department's plan by its own law (audit t7-08, t7-14): the Ministry of Health's Resolution 340/2025 is its drug
// administration's (29); tobacco goes through the Occupational Health Department (Customs Instruction 26/2026), public-
// health pesticides (37) and radiation sources (38) on their licences. PAAF's plants by the agricultural law, its animal
// products by the veterinary law. The Environment Public Authority's ozone (31) and waste (32) lines on its approval under
// their own articles, not its chemical release.
describe("a desk's plan by the department whose goods they are", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  const deskOrg = (body: string) => ({ id: body, kind: "agency", name: bodyName(body as BodyId), short: bodyShort(body as BodyId), agencies: DESKS[body], country: "KW", city: { en: "", ar: "" } }) as unknown as Org;
  const planFor = (body: string, ...codes: string[]) => {
    const st: State = seed();
    const s = st.shipments.find((x) => x.id === "SF-26-0389")!;
    s.lines = codes.map((hs) => ({ ...s.lines[0], hs }));
    return suggestPath(st, s, deskOrg(body));
  };
  const laws = (p?: { cite: { law: string }[] }) => [...new Set(p?.cite.map((c) => c.law))];

  it("MOH: medicines on Resolution 340/2025; fungicides and cigarettes never", () => {
    const med = planFor("moh", "300490110001");
    expect([med?.path, laws(med)]).toEqual(["sample", ["moh-340-2025"]]);
    const fungicide = planFor("moh", "380892900000");
    expect([fungicide?.path, fungicide?.set, laws(fungicide)]).toEqual(["documents", true, ["egov-moh-pesticides"]]);
    const cigarettes = planFor("moh", "240220000000");
    expect([cigarettes?.path, cigarettes?.set, laws(cigarettes)]).toEqual(["documents", true, ["kgac-instr-26-2026"]]);
    expect(cigarettes?.always).toEqual([]);
    const phosphates = planFor("moh", "251010000001");
    expect([phosphates?.path, laws(phosphates)]).toEqual(["documents", ["egov-moh-radiation"]]);
    // a file with medicines and tobacco: each its own department's plan, on its own lines (run 2, t7-02)
    const both = planFor("moh", "300490110001", "240220000000");
    expect(both?.parts?.map((p) => [p.path, laws(p), p.lines?.map((l) => l.hs)])).toEqual([["sample", ["moh-340-2025"], ["300490110001"]], ["documents", ["kgac-instr-26-2026"], ["240220000000"]]]);
    expect(both?.path).toBeUndefined();
  });

  it("PAAF: rice by the agricultural law alone; crabs by the veterinary law", () => {
    const rice = planFor("paaf", "100630000000");
    expect(laws(rice)).toEqual(["gcc-agri-quarantine"]);
    expect(rice?.altWhen?.cite.map((c) => c.law)).not.toContain("gcc-vet-quarantine");
    expect(rice?.why.en).not.toMatch(/animal/i);
    const crabs = planFor("paaf", "030614000000");
    expect(laws(crabs)).toEqual(["gcc-vet-quarantine"]);
  });

  it("EPA: ozone and waste lines on its approval, never the chemical release", () => {
    const ozone = planFor("epa", "290314000000"), waste = planFor("epa", "720410000000"), chem = planFor("epa", "281511000000");
    expect([ozone?.path, ozone?.set, laws(ozone)]).toEqual(["documents", true, ["kw-law-42-2014"]]);
    expect(ozone?.cite.map((c) => c.art)).toEqual(["58", "59", "62"]);
    expect(waste?.cite.map((c) => c.art)).toEqual(["25", "27"]);
    expect(laws(chem)).toContain("epa-chem-release");
  });
});
