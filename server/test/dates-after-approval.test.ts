import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { recheck, transportDoc } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The shipping date moved after the declaration was approved (audit HRD-08): a check the new date contradicts (a health
// certificate dated after the goods left) was found only if someone ran the checks again; the stored checks every screen
// shows stayed as they were, and nobody was told. The checks now run again as the dates move, and a check an approved
// declaration now fails is told to the importer and its broker (documents not matching the declaration or the
// certificates are amended or the declaration cancelled: PAFN Resolution 6/2023, Art. 45).

const AT = "2026-10-01T09:00:00.000Z", DAY = 864e5, FILE = "SF-26-0398";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const importer = () => ({ org: file().importer, person: Object.values(st.people).find((p) => p.org === file().importer && !p.left)!.id });
const told = (org: string) => st.notices.filter((n) => n.org === org && /Dates moved after the declaration was approved/.test(n.title.en));

describe("the shipping date moved after the declaration was approved", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  // (the transport document still to come: once it is in, the certificates are compared with the day it shows the goods
  // shipped, whatever the file's ship date says, so only its own correction moves them; engine.ts leftOn, audit 228 KRL-09)
  beforeEach(() => {
    resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    const tr = transportDoc(st, file()), row = file().checklist.find((i) => i.doc === tr?.id);
    if (row) Object.assign(row, { doc: undefined, state: "to_submit" });
  });

  it("before the health certificate's date: the stored checks show it, and the broker is told", () => {
    file().declaration.state = "approved";
    recheck(st, file());
    expect(file().checks.some((c) => c.key === "certificate-goods" && c.state === "fail")).toBe(false);
    COMMANDS.updateDates(st, importer(), FILE, new Date(Date.parse(file().etd!) - 60 * DAY).toISOString(), file().eta);
    const c = file().checks.find((x) => x.key === "certificate-goods")!;
    expect(c.state).toBe("fail");
    expect(c.detail.en).toMatch(/Health certificate is dated 26 Sept 2026, after the goods left on /);
    const n = told(file().broker!)[0];
    expect(n.title.en).toBe(`Dates moved after the declaration was approved · ${FILE}`);
    expect(n.body.en).toMatch(/moved the dates, and the approved declaration's documents no longer agree with them: Health certificate is dated 26 Sept 2026/);
    expect(told(file().importer)).toEqual([]);
  });

  it("before approval: the stored checks follow, and no one is told of an approved declaration", () => {
    COMMANDS.updateDates(st, importer(), FILE, new Date(Date.parse(file().etd!) - 60 * DAY).toISOString(), file().eta);
    expect(file().checks.some((c) => c.key === "certificate-goods" && c.state === "fail")).toBe(true);
    expect(told(file().broker!)).toEqual([]);
    // the certificate is back with its sender, who is told at once, as for any document that no longer agrees
    const row = file().checklist.find((i) => i.type === "HEALTH")!;
    expect(row.state).toBe("needs_correction");
    expect(st.notices.some((n) => n.org === row.owner && n.title.en.includes(FILE))).toBe(true);
  });
});
