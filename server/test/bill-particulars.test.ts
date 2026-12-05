import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { postNamed } from "@core/catalog";
import { stillNeeded } from "@core/doc-fields";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The particulars a bill of lading must state, and the place it brings the goods in (audit DCT-04): a transport document
// is refused without its port of loading, its packages (goods in bulk have none) and its gross weight, the manifest's
// particulars (Common Customs Law Art. 30(b)); a port of discharge typed rather than picked is read by its name, and one
// that is none of Kuwait's posts is said.

const supplier = { org: "ningbo", person: "p-chen" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const open = () => COMMANDS.createShipment(st, importer, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "paper", share: true, etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", codes: ["940542000000"] }) as string;
const f = (id: string) => st.shipments.find((x) => x.id === id)!;
const blRow = (id: string) => f(id).checklist.find((i) => i.type === "BL")!;
const BL = { number: "GRL26DMM0533", date: "2026-10-01", consignee: "gulf" };
const place = (id: string) => runChecks(st, f(id)).find((c) => c.key === "place");

describe("a transport document's particulars", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed("2026-10-01T09:00:00.000Z"); setEnv({ fabricate: false, now: () => Date.parse("2026-10-01T09:00:00.000Z") }); });

  it("the port of loading, the packages and the gross weight are asked; in bulk, no packages", () => {
    const keys = (value: object, bulk?: boolean) => stillNeeded({ type: "BL", value, bulk }).map((x) => x.key);
    expect(keys(BL)).toEqual(expect.arrayContaining(["pol", "packages", "grossKg"]));
    expect(keys(BL, true)).not.toContain("packages");
    expect(keys({ ...BL, polCode: "CNNGB", pol: "Ningbo", packages: 0, grossKg: 1200 })).toEqual(["packages"]);
    expect(keys({ ...BL, polCode: "CNNGB", pol: "Ningbo", packages: 40, grossKg: 1200 })).toEqual([]);
    expect(stillNeeded({ type: "AWB", value: { number: "176-12345675" } }).map((x) => x.key)).toEqual(expect.arrayContaining(["pol", "packages", "grossKg"]));
  });

  it("a bill without its packages is refused, in both languages", () => {
    const id = open();
    let refused: unknown;
    try { COMMANDS.submitDocument(st, supplier, id, blRow(id).key, { name: "bl.pdf", size: 1000 }, "link", undefined, { ...BL, polCode: "CNNGB", pol: "Ningbo", grossKg: 1200 }); } catch (e) { refused = e; }
    expect(refused).toMatchObject({ code: "incomplete", reason: { en: "Enter the number of packages the document states.", ar: "أدخلوا عدد الطرود الوارد في المستند." } });
    expect(blRow(id).doc).toBeUndefined();
  });

  it("reads a typed port of discharge by its name, in either language", () => {
    expect(postNamed("Shuaiba")).toBe("shuaiba");
    expect(postNamed("SHUAIBA PORT, KUWAIT")).toBe("shuaiba");
    expect(postNamed("ميناء الشعيبة")).toBe("shuaiba");
    expect(postNamed("Shuwaikh Port")).toBe("shuwaikh");
    expect(postNamed("Kuwait Airport")).toBe("airport");
    expect(postNamed(undefined, "KWSAA")).toBe("shuaiba");
    expect(postNamed("Jebel Ali")).toBeUndefined();
  });

  it("a bill discharging at Shuaiba, typed, on a Shuwaikh file: the check fails", () => {
    const id = open();
    FORM.submitDocument(st, supplier, id, blRow(id).key, { name: "bl.pdf", size: 1000 }, "link", undefined, { ...BL, pod: "Shuaiba" });
    expect(place(id)).toMatchObject({ state: "fail", detail: { en: "B/L: Shuaiba Port, not Shuwaikh Port, the file's port of entry" } });
  });

  it("a bill discharging at a place that isn't one of Kuwait's posts: said", () => {
    const id = open();
    FORM.submitDocument(st, supplier, id, blRow(id).key, { name: "bl.pdf", size: 1000 }, "link", undefined, { ...BL, pod: "Jebel Ali" });
    const c = place(id)!;
    expect(c.state).toBe("warn");
    expect(c.detail.en).toBe("Bill of lading: Jebel Ali, which isn't one of Kuwait's ports of entry; the file's is Shuwaikh Port");
    expect(c.detail.ar).toContain("Jebel Ali، وهو ليس من منافذ الدخول في الكويت");
  });
});
