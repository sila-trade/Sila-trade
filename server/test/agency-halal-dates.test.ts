import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyChecks, suggestPath } from "@core/agency";
import { resetEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Doc, DocType, Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// PAFN's grounds to detain a consignment for its halal certificate's dates (Resolution 6/2023 Art. 54.5–54.6): issued
// after the goods shipped, or, for meat, a halal slaughter certificate dated before the meat it certifies was produced
// (Art. 23: its issue date after the slaughter or production; the manual run of 29 November found the reverse flagged).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

/** Frozen chicken from Brazil, shipped on 10 September, produced on 1 September, with its halal certificate of `issued`. */
function chicken(issued: string): Shipment {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "BR", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: ["020714000015"], payment: "open", billKind: "paper", share: false }) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  s.etd = "2026-09-10T09:00:00.000Z";
  const put = (type: DocType, extra: Partial<Doc>) => {
    const doc = { id: `D-${type}-T`, type, number: `${type}-1`, shipment: s.id, version: 1, at: AT, submittedBy: s.exporter, ...extra } as Doc;
    st.docs[doc.id] = doc; s.docs.push(doc.id);
    const it = s.checklist.find((i) => i.type === type);
    if (it) { it.doc = doc.id; it.state = "checked"; } else s.checklist.push({ key: type, type, owner: s.exporter, state: "checked", doc: doc.id, label: { en: type, ar: type } } as never);
  };
  put("PL", { lines: [{ ...s.lines[0], produced: "2026-09-01T09:00:00.000Z" }] } as Partial<Doc>);
  put("HALAL", { date: issued });
  return s;
}
const dates = (s: Shipment) => agencyChecks(st, s, st.orgs.pafn).find((c) => c.key === "halal-dates");

describe("the halal certificate's dates on PAFN's desk", () => {
  it("issued after the meat was produced and before it shipped: passes", () => {
    expect(dates(chicken("2026-09-05T09:00:00.000Z"))?.state).toBe("pass");
    // (on the day it was produced too)
    expect(dates(chicken("2026-09-01T15:00:00.000Z"))?.state).toBe("pass");
  });
  it("issued before the meat was produced: a ground to detain it, said in the plan", () => {
    const s = chicken("2026-08-30T09:00:00.000Z");
    expect(dates(s)).toMatchObject({ state: "fail", detail: { en: expect.stringMatching(/before the meat was produced/), ar: expect.stringMatching(/قبل إنتاج اللحوم/) } });
    expect(suggestPath(st, s, st.orgs.pafn)?.seizure?.some((r) => /halal certificate is dated wrongly/.test(r.text.en))).toBe(true);
  });
  it("issued after the goods shipped: a ground to detain it", () => {
    expect(dates(chicken("2026-09-12T09:00:00.000Z"))).toMatchObject({ state: "fail", detail: { en: expect.stringMatching(/after the goods shipped/) } });
  });
});
