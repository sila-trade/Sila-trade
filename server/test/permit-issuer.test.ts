import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { namesBody } from "@core/law";
import { seed } from "@core/seed";
import type { Doc, DocType, Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// An approval, permit or release only one body issues (audit DOP-08): CITRA issues the type approval (its type approval
// service), EPA its import approval, PAAF its import permit, PAFN its food release, the Ministry of Health its
// clearance. One naming another issuer (a test lab, a broker's office, the importer itself) is flagged and back with its
// sender for the body's own.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

/** A file of `code` from `country`, with its `type` document as `issuer` names its issuer. */
function withPermit(code: string, country: string, type: DocType, issuer?: string, by?: string): Shipment {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: [code], payment: "open", billKind: "swb", share: false }) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  const doc = { id: `D-${type}-T`, type, number: `${type}-0441`, shipment: s.id, version: 1, at: AT, submittedBy: by ?? s.importer, date: "2026-09-01",
    ...(issuer ? { issuingBody: { en: issuer, ar: issuer } } : {}) } as Doc;
  st.docs[doc.id] = doc; s.docs.push(doc.id);
  const it = s.checklist.find((i) => i.type === type);
  if (it) { it.doc = doc.id; it.state = "checked"; } else s.checklist.push({ key: type, type, owner: s.importer, state: "checked", doc: doc.id, label: { en: type, ar: type } } as never);
  return s;
}
const check = (s: Shipment) => runChecks(st, s).find((c) => c.key === "permit-issuer");
const ROUTER = "851762200004", ORANGES = "080510000001", HELIUM = "280429100000";

describe("a permit only one body issues", () => {
  it("a type approval from a test lab: flagged, naming CITRA", () => {
    const c = check(withPermit(ROUTER, "CN", "TYPE", "Shenzhen Test Lab"))!;
    expect(c.state).toBe("fail");
    expect(c.ban).toBeFalsy();
    expect(c.detail.en).toBe("Type approval (CITRA) TYPE-0441 names Shenzhen Test Lab as its issuer: only Communication and Information Technology Regulatory Authority (CITRA) issues it");
    expect(c.detail.ar).toContain("ولا يصدره إلا الهيئة العامة للاتصالات وتقنية المعلومات");
  });

  it("a type approval CITRA issued, by its initials: passes", () => {
    expect(check(withPermit(ROUTER, "CN", "TYPE", "CITRA Kuwait"))?.state).toBe("pass");
  });

  it("PAAF's import permit from a broker's office: flagged; from PAAF or its plant sector, in either language: passes", () => {
    expect(check(withPermit(ORANGES, "ES", "PAAF", "Some broker office"))?.state).toBe("fail");
    expect(check(withPermit(ORANGES, "ES", "PAAF", "الهيئة العامة لشؤون الزراعة والثروة السمكية"))?.state).toBe("pass");
    expect(check(withPermit(ORANGES, "ES", "PAAF", "PAAF, Plant Resources Sector"))?.state).toBe("pass");
  });

  it("EPA's import approval naming the importer itself: flagged", () => {
    expect(check(withPermit(HELIUM, "CN", "CHEM", "Gulf Horizon Trading (ourselves)"))?.state).toBe("fail");
  });

  it("naming no issuer: left to the body's own release, no check", () => {
    expect(check(withPermit(ROUTER, "CN", "TYPE"))).toBeUndefined();
  });

  it("the names it takes", () => {
    expect(namesBody("Environment Public Authority", "epa")).toBe(true);
    expect(namesBody("Ministry of Health, Drug and Medical Products Registration", "moh")).toBe(true);
    expect(namesBody("Repairs Ltd", "epa")).toBe(false);
    expect(namesBody("PAFNX", "pafn")).toBe(false);
  });

  it("the usual spellings of a body's name, in either language (audit CR9-005)", () => {
    for (const [said, id] of [
      ["Public Authority for Agriculture Affairs & Fish Resources", "paaf"], ["Public Authority of Agriculture Affairs and Fish Resources", "paaf"],
      ["Public Authority for Food & Nutrition", "pafn"], ["Environmental Public Authority", "epa"],
      ["Communication & Information Technology Regulatory Authority", "citra"],
      ["الهيئه العامه لشئون الزراعه والثروه السمكيه", "paaf"], ["الهيئة العامة للغذاء و التغذية", "pafn"],
    ] as const) expect(namesBody(said, id), said).toBe(true);
    expect(namesBody("SGS Kuwait", "pafn")).toBe(false);
    expect(namesBody("Public Authority for Industry", "pafn")).toBe(false);
  });
});
