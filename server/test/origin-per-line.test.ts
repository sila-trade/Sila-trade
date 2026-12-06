import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A rule on the goods' origin reads each supplier's goods, not the file's first origin (audit CR9-003): Saudi dates from
// Najd and Indian ground pepper from Mumbai on one file. Najd's goods call for the GCC certificate of origin; Mumbai's
// for PAFN's certificate of origin with food, never a GCC certificate.

const AT = "2026-10-01T09:00:00.000Z";
const importer = { org: "dhow", person: "p-khalid" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const rows = (id: string, org: string) => file(id).checklist.filter((i) => i.owner === org).map((i) => i.rule ?? i.type);

describe("origin rules per supplier", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  it("Indian pepper beside Saudi dates: Mumbai sends PAFN's certificate of origin with food, no GCC certificate", () => {
    const person = Object.values(st.people).find((p) => p.org === importer.org)!.id;
    const a = { org: importer.org, person };
    const id = COMMANDS.createShipment(st, a, { mode: "sea", country: "SA", post: "shuwaikh", exporter: "najd", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: ["080410100000"] }) as string;
    expect(rows(id, "najd")).toContain("O-COO-GCC");
    COMMANDS.addInvoice(st, a, id, "mumbai", ["090422000000"], "IN");
    const mumbai = rows(id, "mumbai");
    expect(mumbai).not.toContain("O-COO-GCC");
    expect(mumbai).toContain("G-COO-FOOD");
    // alone, the same pepper asks the same of Mumbai
    const alone = COMMANDS.createShipment(st, a, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "mumbai", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: ["090422000000"] }) as string;
    expect(rows(alone, "mumbai")).toContain("G-COO-FOOD");
  });
});
