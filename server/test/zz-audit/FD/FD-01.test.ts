import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { FORM } from "../../form";
import { exportDeclOf, exportGaps, recheck, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// FD-01: a corrected export declaration (a new version the seller adds over its first) is ignored: the export check,
// customs' export card, the value review's signals and the WCO data keep reading the first version
// (engine.ts:2937 exportDeclOf takes the first EXPORTDECL in s.docs, never the one that supersedes it).
// Fails on fbaa3707 at the first expect: the check still reads "140 pcs on the export declaration".

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const L = (over: object = {}) => ({ desc: { en: "LED panel lights", ar: "أضواء" }, hs: "940542000000", qty: 100, unit: "pcs", unitPrice: 10, value: 1000, netKg: 90, grossKg: 100, packages: 10, origin: "CN", ...over });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("FD-01: the export declaration's latest version is the one checked", () => {
  it("a corrected export declaration clears the difference its first version showed", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      payment: "open", billKind: "swb", share: true, broker: "mirqab", codes: ["940542000000"] } as NewShipment) as string;
    if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    COMMANDS.answerOrder(st, seller, id, true);
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    FORM.submitDocument(st, seller, id, inv.key, { name: "inv.pdf", size: 1000 }, "link", undefined, { number: "INV-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 1000, lines: [L()] } as never);
    // the seller adds its export declaration with a mistyped quantity, then a new version with the right one
    FORM.addDocument(st, seller, id, "EXPORTDECL" as never, { name: "exp1.pdf", size: 1000 }, { number: "EXP-26-1", currency: "USD", lines: [L({ qty: 140 })] } as never);
    const first = file(id).docs.map((d) => st.docs[d]).find((d) => d?.type === "EXPORTDECL")!;
    expect(runChecks(st, file(id)).find((c) => c.key === "export")?.state).toBe("fail");
    FORM.addDocument(st, seller, id, "EXPORTDECL" as never, { name: "exp2.pdf", size: 1000 }, { number: "EXP-26-1", currency: "USD", lines: [L()] } as never, first.id);
    recheck(st, file(id));
    const c = runChecks(st, file(id)).find((x) => x.key === "export")!;
    expect(c.detail.en).not.toContain("140 pcs");
    expect(c.state).toBe("pass");
    expect(exportDeclOf(st, file(id))?.version).toBe(2);
    expect(exportGaps(st, file(id))?.qty).toEqual([]);
  });
});
