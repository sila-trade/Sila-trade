import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { goodsFor } from "@core/agency";
import { resetEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file's goods as each reader reads them, by the one formula that names a file's goods (agency.ts goodsFor): an agency
// the goods it releases, everyone else the file's name (manual run, 29 November: PAFN's file read "Luminaires and lighting
// fittings and 2 more" for its meat).

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("a file's goods as each reader reads them", () => {
  it("lamps, chilled beef and lipstick: PAI the lamps, PAFN the beef, customs and the trade the file's name", () => {
    resetEnv(); const st = seed("2026-10-01T09:00:00.000Z");
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["940542000000", "020130000000", "330410000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper" }) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    expect(goodsFor(st, s, st.orgs.pafn).en).toMatch(/bovine/i);
    expect(goodsFor(st, s, st.orgs.pafn).en).not.toMatch(/more/);
    expect(goodsFor(st, s, st.orgs.pai).en).toMatch(/lamp|light/i);
    expect(goodsFor(st, s, st.orgs.pai).en).not.toMatch(/bovine/i);
    for (const o of ["kgac", "gulf", "mirqab"]) expect(goodsFor(st, s, st.orgs[o])).toEqual(s.goods);
    expect(goodsFor(st, s, st.orgs.kgac, true)).toEqual(s.goodsWhole ?? s.goods);
    // (in both languages, by the same formula)
    expect(goodsFor(st, s, st.orgs.pafn).ar).toBeTruthy();
  });
});
