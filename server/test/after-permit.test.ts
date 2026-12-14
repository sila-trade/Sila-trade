import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { agencyChecks } from "@core/agency";
import { MADE_FROM } from "@core/engine";
import { DESK } from "@core/desk";
import { resetEnv, setEnv } from "@core/env";
import { authority } from "@core/law";
import { seed } from "@core/seed";
import type { ChecklistItem, Doc, DocType, Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A certificate made to meet a permit's conditions is issued once the permit is (GCC agricultural quarantine law Art. 15:
// the permit sets the conditions the exporting country's phytosanitary certificate must meet). Run C3, 14 December:
// nothing checked a phytosanitary certificate against its import permit's date. Over every desk check of that kind.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ agenciesAct: true, agencies: true }); st = seed(AT); });

describe("a certificate dated before the permit it meets fails; on or after it, it passes", () => {
  it("every after-permit check of every desk", () => {
    const kinds = Object.entries(DESK).flatMap(([body, d]) => (d.checks ?? []).filter((c) => c.kind === "after-permit").map((c) => ({ body, doc: c.doc! })));
    expect(kinds.length, "no after-permit check").toBeGreaterThan(0);
    for (const { body, doc } of kinds) {
      const from = MADE_FROM[doc]!;
      expect(from, `${doc} made from nothing`).toBeTruthy();
      const o = { ...(st.orgs.pafn as Org), id: "agency-x", agencies: body === "paaf" ? [26] : [] } as Org;
      expect(authority(o), `${body}: no org for it`).toBe(body);
      const s = st.shipments[0]!, base = s.checklist[0] as ChecklistItem;
      const put = (type: DocType, date: string) => {
        const id = `d-${type}`;
        st.docs[id] = { id, shipment: s.id, type, number: `${type}-1`, date, at: AT } as Doc;
        s.checklist = [...s.checklist.filter((i) => i.type !== type), { ...base, key: `k-${type}`, type, doc: id, status: "submitted", question: undefined, part: undefined } as ChecklistItem];
      };
      const run = () => agencyChecks(st, s, o).find((c) => c.key === `after-permit-${doc.toLowerCase()}`)!;
      put(from, "2026-09-10");
      put(doc, "2026-09-09");
      expect(run(), `${doc} before its ${from}`).toMatchObject({ state: "fail", detail: { en: expect.stringMatching(/^Issued on .* before the /) } });
      put(doc, "2026-09-10");
      expect(run().state, `${doc} the same day`).toBe("pass");
      put(doc, "2026-09-12");
      expect(run().state, `${doc} after`).toBe("pass");
    }
  });
});
