import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyGoods } from "@core/agency";
import { linesOf } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file whose declared goods are no longer the agency's leaves its desk (audit RUN-010): the importer corrected the dates
// and date molasses of SF-26-0389 to lamps, and the food authority's certificates sent for the dates no longer make it
// the authority's file.

describe("an agency's file once its goods change", () => {
  it("is the agency's while the goods are its own, and no longer once they are corrected to another's", () => {
    installServerEnv(); loadTariffFile(tariffPath());
    const AT = "2026-10-01T09:00:00.000Z";
    resetEnv(); const st = seed(AT); setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0389")!, pafn = st.orgs.pafn;
    expect(agencyGoods(st, s, pafn)).toBe(true);
    const p = Object.keys(st.people).find((k) => st.people[k].org === s.importer)!;
    COMMANDS.correctDetails(st, { org: s.importer, person: p }, s.id, { codes: linesOf(s).map(() => "940542000000") });
    expect(agencyGoods(st, s, pafn)).toBe(false);
  });
});
