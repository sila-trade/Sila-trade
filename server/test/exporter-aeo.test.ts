import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { sheetRows } from "@core/filing";
import { canSetAeo } from "@core/policy";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// On an import from a GCC authorised economic operator, the declaration names the exporter's GCC AEO code in the
// exporter's field, and the truck takes the AEO lane (Customs Circular 25/2026; round 2, circular C005). The Saudi
// supplier gives its own code; a Chinese supplier has none to give.
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("the GCC exporter's AEO code on the declaration sheet (C005)", () => {
  it("a Saudi supplier gives it, the sheet names it; a Chinese one may not", () => {
    resetEnv(); const at = "2026-12-10T09:00:00.000Z", now = Date.parse(at); setEnv({ now: () => now } as never);
    const st = seed(at); setEnv({ fabricate: false });
    const najd = { org: "najd", person: "p-qahtani" };
    expect(canSetAeo(st, najd)).toBe(true);
    expect(canSetAeo(st, { org: "ningbo", person: "p-chen" })).toBe(false);
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country: "SA", post: "nuwaiseeb", exporter: "najd", currency: "SAR", incoterm: "DAP",
      payment: "open", share: true, etd: "2026-12-13T06:00:00.000Z", eta: "2026-12-15T06:00:00.000Z", codes: ["040630000010"] } as never) as string;
    const rows = () => sheetRows(st, st.shipments.find((x) => x.id === id)!, st.orgs.mirqab, en as never);
    const aeoRow = () => rows().find((r) => r.k === "Exporter's authorised economic operator code");
    expect(aeoRow()).toBeUndefined();
    COMMANDS.setAeo(st, najd, "SA-AEO-0042", "SA");
    // (a verified company's AEO certificate waits on Sila's reviewer: audit KON-01)
    expect(aeoRow()).toBeUndefined();
    (() => { const v = st.verifications.find((x) => x.org === "najd" && !x.person && x.state === "pending_review")!; COMMANDS.decideVerification(st, { org: "sila", person: "p-mariam" }, v.id, true, "Checked with its issuer"); })();
    expect(aeoRow()).toMatchObject({ v: "SA-AEO-0042 · Saudi Arabia" });
  });
});
