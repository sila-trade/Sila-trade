import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { goodsLines, plainError, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { packedLines, sheetRows } from "@core/filing";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// A short or excess landing (audit HRD-05): the delivery order releases fewer or more packages, or another gross weight,
// than the transport document states. The shipmaster answers for a shortage against the manifest and justifies it
// (GCC Common Customs Law Arts. 33-34), and the declaration states what landed: flagged on the file for the carrier's
// side to explain, never holding the approval (the owner, 5 December), and the sheet shows what the order releases.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const FILE = "SF-26-0412";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const orderRow = () => file().checklist.find((i) => i.type === "DO")!;
const billRow = () => file().checklist.find((i) => ["BL", "SWB", "AWB"].includes(i.type))!;
const bill = () => st.docs[billRow().doc!];
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
const order = (entered: Record<string, unknown>) => FORM.submitDocument(st, actor(orderRow().owner), FILE, orderRow().key, { name: "do.pdf", size: 1000 }, "link", undefined,
  { number: "GMA-DO-26-0412", date: "2026-09-30", releases: bill().number, consignee: file().importer, ...entered });
const check = (key: string) => runChecks(st, file()).find((c) => c.key === key);
const words = { tx: (en: string) => en, lang: "en" as const, L: (x: { en: string }) => x.en };
const sheet = () => sheetRows(st, file(), st.orgs[file().broker ?? "mirqab"], words as never);

describe("what the delivery order releases, against the transport document", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => {
    resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    file().eta = new Date(Date.parse(AT) - DAY).toISOString();
    if (!billRow().doc) FORM.submitDocument(st, actor(billRow().owner), FILE, billRow().key, { name: "bl.pdf", size: 1000 }, "link", undefined, { number: "COSU6123456780", date: "2026-09-20", consignee: file().importer });
    Object.assign(bill(), { packages: 2400, grossKg: 25440 });
  });

  it("fewer packages and less weight: a short landing, flagged for the carrier's side, the approval not held", () => {
    order({ packages: 2160, grossKg: 22896 });
    expect(check("delivery-order")?.state).toBe("pass");
    const c = check("landed")!;
    expect(c.state).toBe("fail");
    expect(plainError(c)).toBe(false);
    expect(c.docs).toEqual([bill().id, st.docs[orderRow().doc!].id]);
    expect(c.detail.en).toMatch(/^Delivery order GMA-DO-26-0412 releases 2,160 packages and gross 22,896 kg, short of the 2,400 packages and gross 25,440 kg on the bill of lading: the declaration states what landed, once the carrier justifies the difference or amends the cargo manifest$/i);
    expect(c.detail.ar).toContain("أقل من");
    const row = sheet().find((r) => r.k === "Landed, as the delivery order releases: packages · gross")!;
    expect(row.v).toBe("2,160 · 22,896 kg");
  });

  it("more packages than the bill: an excess landing", () => {
    order({ packages: 2500 });
    expect(check("landed")!.detail.en).toMatch(/releases 2,500 packages, more than the 2,400 packages on the bill of lading/);
  });

  it("the same packages and weight: nothing to flag, no extra line on the sheet", () => {
    order({ packages: 2400, grossKg: 25440.4 });
    expect(check("landed")).toBeUndefined();
    // (the sheet declares the packing list's totals: an order releasing those adds no line)
    const { total } = packedLines(st, file(), goodsLines(st, file()));
    Object.assign(st.docs[orderRow().doc!], { packages: total.packages, grossKg: total.grossKg });
    expect(sheet().some((r) => r.k === "Landed, as the delivery order releases: packages · gross")).toBe(false);
  });

  it("an order that states neither: nothing to compare", () => {
    order({});
    expect(check("delivery-order")?.state).toBe("pass");
    expect(check("landed")).toBeUndefined();
  });
});
