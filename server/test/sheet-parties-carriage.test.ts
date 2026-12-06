import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { docOf } from "@core/engine";
import { packedLines, sheetRows } from "@core/filing";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The declaration sheet as the owner set it (6 December): the ship's agent is the one that issued the delivery order
// (OD-77); a house air waybill carries its master beside it (OD-79); bagged cargo on a chartered vessel declares the bags
// its bill states, "in bulk" only where it states none (OD-80).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const row = (id: string, k: string) => sheetRows(st, file(id), st.orgs[file(id).broker!], en as never).find((r) => r.k === k);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });

describe("the sheet's parties and carriage", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false }); st = seed(AT); });

  it("names the agent that issued the delivery order as the ship's agent (OD-77)", () => {
    const d = docOf(st, file("SF-26-0377"), "DO")!;
    d.issuingBody = { en: "Al-Jazeera Marine Agency", ar: "الجزيرة للوكالات البحرية" };
    expect(row("SF-26-0377", "Shipping agent")?.v).toBe("Al-Jazeera Marine Agency");
  });

  it("carries a house air waybill's master beside it (OD-79)", () => {
    const d = docOf(st, file("SF-26-0398"), "AWB")!;
    expect(row("SF-26-0398", "Master air waybill")).toBeUndefined();
    d.masterNo = "176-12345675";
    expect(row("SF-26-0398", "Master air waybill")?.v).toBe("176-12345675");
  });

  it("declares the bags a charter party bill states (OD-80)", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuaiba", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuaiba",
      codes: ["100630000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", bulk: true, etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
    const bl = file(id).checklist.find((i) => i.type === "BL")!;
    FORM.submitDocument(st, { org: bl.owner, person: Object.values(st.people).find((x) => x.org === bl.owner)!.id }, id, bl.key, pdf("cpbl"), "link", undefined,
      { number: "CP-26-0412", date: "2026-10-12", vessel: "MV Gulf Harvest", voyage: "12", consignee: "gulf", grossKg: 500_000, packages: 10_000 } as never);
    expect(packedLines(st, file(id), file(id).lines).lines[0].packages).toBe(10_000);
  });
});
