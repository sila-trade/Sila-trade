import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyChecks } from "@core/agency";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Doc, DocType, Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A certificate whose validity is printed on it, sent without its expiry (audit DOP-07): flagged, never passed as in
// force. A Gulf type-examination certificate shows its dates of issue and expiry (GSO guidance for the low-voltage
// regulation, §1.4); CITRA's type approval is valid three years from its issue (CITRA Decision 153/2021).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

/** A file of `code` from China, arriving on 20 November, with its `type` certificate as `extra` gives it. */
function withCert(code: string, model: string, type: DocType, extra: Partial<Doc>): Shipment {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: [code], payment: "open", billKind: "swb", share: false }) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  s.eta = "2026-11-20T09:00:00.000Z";
  s.lines = s.lines.map((l) => ({ ...l, model }));
  const doc = { id: `D-${type}-T`, type, number: `${type}-0441`, shipment: s.id, version: 1, at: AT, submittedBy: s.exporter, issuer: s.exporter, covers: { models: [model] }, ...extra } as Doc;
  st.docs[doc.id] = doc; s.docs.push(doc.id);
  const it = s.checklist.find((i) => i.type === type);
  if (it) { it.doc = doc.id; it.state = "checked"; } else s.checklist.push({ key: type, type, owner: s.exporter, state: "checked", doc: doc.id, label: { en: type, ar: type } } as never);
  return s;
}
const check = (s: Shipment, key: string) => runChecks(st, s).find((c) => c.key === key);
const ROUTER = "851762200004", FRIDGE = "841821000000";

describe("a certificate sent without its expiry", () => {
  it("a type approval with no expiry of its own runs three years from its issue: one from 2019 has run out", () => {
    const s = withCert(ROUTER, "RT-AX3000", "TYPE", { date: "2019-01-10" });
    const c = check(s, "validity")!;
    expect(c.state).toBe("fail");
    expect(c.detail.en).toMatch(/ran out on 10 Jan 2022$/);
  });

  it("a type approval within its three years: in force, and says it is its term", () => {
    const s = withCert(ROUTER, "RT-AX3000", "TYPE", { date: "2025-03-01" });
    const c = check(s, "validity")!;
    expect(c.state).toBe("pass");
    expect(c.detail.en).toMatch(/valid to 1 Mar 2028, three years from its issue$/);
    expect(c.detail.ar).toContain("ثلاث سنوات من تاريخ الإصدار");
  });

  it("a G-mark certificate with no expiry: flagged on the file and on PAI's desk, never said to be in force", () => {
    const s = withCert(FRIDGE, "RF-420", "GTEC", { date: "2025-03-01" });
    expect(check(s, "validity")).toMatchObject({ state: "warn", detail: { en: expect.stringMatching(/gives no expiry date: whether it is in force when the goods arrive isn't known$/) } });
    const g = check(s, "gmark")!;
    expect(g.state).toBe("warn");
    expect(g.detail.en).toContain("gives no expiry date");
    const desk = agencyChecks(st, s, st.orgs.pai).find((c) => c.key === "gmark")!;
    expect(desk.state).toBe("warn");
    expect(desk.detail.en).toContain("gives no expiry date");
  });

  it("a G-mark certificate with its expiry: in force, as before", () => {
    const s = withCert(FRIDGE, "RF-420", "GTEC", { date: "2025-03-01", validUntil: "2027-03-01" });
    expect(check(s, "validity")?.state).toBe("pass");
    expect(check(s, "gmark")?.state).toBe("pass");
  });
});
