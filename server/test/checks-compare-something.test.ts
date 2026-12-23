import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A check passes only on what it compared (round 2, M3: the packing codes passed with no codes, FH-103; a value called
// complete before the insurance was answered, FA-101). A file just opened, with no document in, has nothing to compare:
// no check on it reads "passed", for every payment, transport document and carriage.
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("no check passes with nothing compared (M3)", () => {
  const AT = "2026-10-01T09:00:00.000Z";
  const imp = { org: "gulf", person: "p-fatima" };
  for (const [mode, billKind, payment] of [["sea", "paper", "open"], ["sea", "swb", "lc"], ["sea", "ebl", "cad"], ["air", "awb", "open"], ["land", "cmr", "open"]] as const)
    it(`${mode}, ${billKind}, ${payment}`, () => {
      resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
      const st = seed(AT);
      const id = COMMANDS.createShipment(st, imp, { mode, country: mode === "land" ? "SA" : "CN", post: mode === "air" ? "airport" : mode === "land" ? "nuwaiseeb" : "shuwaikh", exporter: "ningbo", currency: "USD",
        incoterm: mode === "sea" ? "CFR Shuwaikh" : "FCA", payment, ...(mode === "sea" ? { billKind } : {}), share: true, codes: ["940542000000"] } as never) as string;
      const s = st.shipments.find((x) => x.id === id)!;
      expect(s.checklist.filter((i) => i.doc).length, "a document already in").toBe(0);
      const passed = runChecks(st, s).filter((c) => c.state === "pass").map((c) => `${c.key}: ${c.detail?.en ?? c.label?.en ?? ""}`);
      expect(passed).toEqual([]);
    });
});
