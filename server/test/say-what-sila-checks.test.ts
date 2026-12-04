import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { agencyChecks } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Sila says only what it checks (audit PLN-01, EAA-03; the owner, 5 December): a file's fingerprint proves it is unchanged
// since it was uploaded, not who issued it; a halal certificate is present, and whether Kuwait accredits its issuer is not
// something Sila checks.

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => [...file(id).checklist].reverse().find((x) => x.type === t && !x.doc) ?? file(id).checklist.find((x) => x.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const web = (p: string) => fs.readFileSync(path.join(import.meta.dirname, "../../web/src", p), "utf8");

describe("Sila says only what it checks", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

  it("calls a halal certificate present, with its issuer, and says the issuer's accreditation isn't checked", () => {
    const id = COMMANDS.createShipment(st, imp, { country: "BR", from: "BR", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: ["020714000015"], value: 10000,
      share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as unknown as NewShipment) as string;
    COMMANDS.submitDocument(st, sup, id, item(id, "HALAL").key, pdf(`${id}-HALAL`), "member", undefined,
      { number: "HS-0001", date: "2026-11-15", issuingBody: "Any Office Not Accredited By Anyone" } as never);
    const pafn = Object.values(st.orgs).find((o) => o.kind === "agency" && /food/i.test(o.name.en))!;
    const halal = agencyChecks(st, file(id), pafn).find((c) => c.key === "halal")!;
    expect(halal.label.en).toBe("Halal certificate present");
    expect(halal.detail.en).toBe("HS-0001, issued by Any Office Not Accredited By Anyone · issuer's accreditation not checked by Sila");
    expect(halal.label.en).not.toMatch(/accredit/);
  });

  it("never calls an uploaded file genuine: unchanged since it was uploaded to Sila", () => {
    for (const p of ["app/verify/live-verify.tsx", "app/verify/verify-box.tsx", "app/verify/page.tsx", "app/verify/layout.tsx", "lib/sila/library-ui.ts", "lib/sila/lookup.ts"])
      expect([p, /Genuine|confirm who issued it/.test(web(p))]).toEqual([p, false]);
    expect(web("app/verify/live-verify.tsx")).toMatch(/Unchanged since it was uploaded to Sila/);
    expect(web("app/page.tsx")).not.toMatch(/verified at its source|prove a document is genuine/);
  });
});
