import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { FORM } from "./form";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Audit AG-03, its proof test moved here. What was wrong: PAFN's desk acting (AGENCY_DESKS=pafn=act) marks the documents of SF-26-0389 (dates by road from Saudi Arabia)
// checked; the supplier then sends a corrected health certificate (version 2). The certificate PAFN checked is replaced,
// so its "checked" mark must come off, as customs' review does (audit M7-C-07, said fixed for OD-22). On 7f1b7a95 the
// mark survives: submitDocument clears it only for a document the declaration is made from (actions.ts changesIt),
// and with PAFN on Sila the health certificate is PAFN's, not customs'.

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0389";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT), agencyDesks: { pafn: "act" } }); });

describe("AG-03 an agency's checked mark and a corrected certificate it read", () => {
  it("comes off when the health certificate PAFN checked is replaced", () => {
    const pafn = { org: "pafn", person: Object.values(st.people).find((p) => p.org === "pafn" && !p.left)!.id };
    expect(file().customs.agencies).toContain("pafn");
    COMMANDS.markAgencyChecked(st, pafn, FILE);
    expect(file().agencies?.pafn?.checked).toBeTruthy();
    const hc = file().checklist.find((i) => i.type === "HEALTH" && !i.question)!;
    const by = { org: hc.owner, person: Object.values(st.people).find((p) => p.org === hc.owner && !p.left)!.id };
    FORM.submitDocument(st, by, FILE, hc.key, { name: "health-certificate-corrected.pdf", size: 1000 }, "member", undefined, { number: "SFDA-HC-2" } as never);
    expect(st.docs[file().checklist.find((i) => i.key === hc.key)!.doc!].version).toBe(2);
    // the desk's mark, and what the importer reads of it
    expect(file().agencies?.pafn?.checked, "PAFN's checked mark after a new health certificate").toBeUndefined();
    expect(viewFor(st, file().importer).shipments.find((s) => s.id === FILE)?.agencies?.pafn?.checked).toBeUndefined();
  });
});
