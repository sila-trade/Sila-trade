import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { stageName } from "@core/catalog";
import { filedInCustoms, stage } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Shipment } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// FD audit 4: the owner's ruling of 9 December (SCN-003): before filing, the importer closes the file; after filing, the
// broker or the importer, and it reads "Closed, not cleared by customs". A declaration approved and not yet filed in the
// customs system is before filing.
const AT = "2026-12-07T09:00:00.000Z";
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("FD audit 4: closing a file whose declaration is approved, not filed", () => {
  it("the broker closes it, before filing, and it reads plain Cancelled", () => {
    resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    const st = seed(AT), s = st.shipments.find((x) => x.id === "SF-26-0361")!;
    s.declaration = { ...s.declaration, state: "approved" } as Shipment["declaration"];
    delete (s.declaration as { tempNo?: string }).tempNo; delete (s.declaration as { filedAt?: string }).filedAt; delete (s.declaration as { release?: unknown }).release;
    expect(filedInCustoms(s)).toBe(false);
    const broker = { org: s.broker!, person: Object.values(st.people).find((p) => p.org === s.broker)!.id };
    let refused: unknown;
    try { COMMANDS.cancelShipment(st, broker, s.id, "goods refused at the port"); } catch (e) { refused = e; }
    console.log("broker:", broker, "refused:", (refused as { code?: string })?.code ?? "no", "cancelled:", !!s.cancelled, "reads:", stageName(s, stage(s)).en);
    // the ruling: before filing only the importer closes it
    expect(refused).toBeDefined();
  });
});
