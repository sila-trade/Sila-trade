import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { transportRow } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { canDate } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// Who moves a file's shipping and arrival dates (audit PRC-03). The manifest and the arrival are the carrier's to state
// (GCC Common Customs Law Arts. 30, 39): once the goods ship, the dates follow the transport document, and a supplier
// that doesn't carry them no longer moves them; once the declaration is filed, only the carrier, its agent at arrival or
// the broker corrects them.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const FILE = "SF-26-0412";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const later = (days: number) => new Date(Date.parse(AT) + days * DAY).toISOString();
const move = (org: string, eta: string) => COMMANDS.updateDates(st, actor(org), FILE, undefined, eta);

describe("who moves the file's dates", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => {
    resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    file().etd = later(-5); file().eta = later(20);
  });

  it("before the goods ship: any party on the file, the supplier included", () => {
    expect(transportRow(file())?.doc).toBeUndefined();
    move(file().exporter, later(22));
    expect(file().eta).toBe(later(22));
  });

  it("once the transport document is in: no longer the supplier that doesn't carry the goods; the importer still", () => {
    const row = transportRow(file())!;
    // (the carrier issues the transport document; on this file the line's agent sends it, not the supplier)
    if (row.owner === file().exporter) row.owner = "pearl";
    FORM.submitDocument(st, actor(row.owner), FILE, row.key, { name: "bl.pdf", size: 1000 }, "link", undefined, { number: "COSU6123456780", date: "2026-09-26", consignee: file().importer });
    expect(canDate(file(), actor(file().exporter))).toBe(false);
    expect(() => move(file().exporter, later(25))).toThrow("The goods have shipped: the dates follow the transport document");
    move(file().importer, later(24));
    expect(file().eta).toBe(later(24));
  });

  it("once the declaration is filed: only the carrier, its agent or the broker; never the importer", () => {
    file().declaration.state = "filed";
    expect(() => move(file().importer, later(25))).toThrow("The declaration is filed: only the carrier, its agent at arrival or the broker corrects the dates");
    expect(file().eta).toBe(later(20));
    move(file().broker!, later(23));
    expect(file().eta).toBe(later(23));
  });
});
