import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { latinDigits, typedCodes, typedDigits } from "@core/paper-number";
import { tariffCodes } from "@core/catalog";
import { findCirculars } from "@core/kb";
import { lookupPage, registered } from "@core/lookup";
import { searchTariff } from "@core/tariff";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { amountText, parseAmount } from "../../web/src/lib/format";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Numbers typed on an Arabic keyboard (audit DAT-12): a browser's number field left Arabic-Indic digits empty, so an
// Arabic-keyboard user couldn't type an amount; and a declaration number or release reference in those digits was
// refused. Amounts are now read with Arabic-Indic and Persian digits and the Arabic separators (the amount fields,
// components/sila/number-field.tsx), and the customs system's references are kept in its digits.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const FILE = "SF-26-0398", broker = { org: "mirqab", person: "p-khalid" };
const file = () => st.shipments.find((s) => s.id === FILE)!;

describe("numbers typed on an Arabic keyboard", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

  it("an amount in Arabic-Indic or Persian digits, with the Arabic separators, reads as the amount", () => {
    expect(parseAmount("١٣٦٠٠")).toBe(13600);
    expect(parseAmount("١٣٬٦٠٠")).toBe(13600);
    expect(parseAmount("١٣٦٠٠٫٥٠٠")).toBe(13600.5);
    expect(amountText("١٣٦٠٠٫٥٠٠")).toBe("13600.500");
    expect(parseAmount("۱۳۶۰۰")).toBe(13600);
    expect(parseAmount("13,600")).toBe(13600);
    expect(parseAmount("13 600")).toBe(13600);
    expect(parseAmount("12.")).toBe(12);
    expect(parseAmount("")).toBeUndefined();
    expect(parseAmount("abc")).toBeUndefined();
    expect(latinDigits("TD-٢٦-١١٨٢٠٤")).toBe("TD-26-118204");
  });

  it("the declaration number in Arabic digits: accepted, kept as the customs system shows it", () => {
    COMMANDS.approveDeclaration(st, broker, FILE);
    COMMANDS.recordFiled(st, broker, FILE, "IM-٢٠٢٦-١١٨٢٠٤");
    expect(file().declaration.tempNo).toBe("IM-2026-118204");
  });
});

// Every number typed or pasted, read by one rule (audit CR3-010, CR7-004, DEF-005, CR5-007, CR10-005, RUN-009,
// SCR-016): Arabic-Indic and Persian digits as 0-9, and a reference matched whatever spaces, hyphens or look-alike
// dashes it is written with.
describe("numbers and codes, read by one rule", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

  it("a code, a one-time code and a list of codes in Arabic digits keep their digits", () => {
    expect(typedDigits("٤٨٢٩١٣")).toBe("482913");
    expect(typedDigits("۸۵۱۷۶۲")).toBe("851762");
    expect(typedCodes("٢٥٢٣، ٢٥٢٣٢٩؛ 8418")).toEqual(["2523", "252329", "8418"]);
    expect(tariffCodes("٢٥٢٣، ٢٥٢٣٢٩")).toEqual(["2523", "252329"]);
  });

  it("the tariff search and the circulars search find the same in Arabic digits as in Latin ones", () => {
    const codes = (q: string) => searchTariff(q).map((l) => l.code);
    expect(codes("8418").length).toBeGreaterThan(0);
    expect(codes("٨٤١٨")).toEqual(codes("8418"));
    expect(codes("۸۴۱۸")).toEqual(codes("8418"));
    const lib = [{ number: 3, date: "2022-05-01", title: { en: "Tyres", ar: "إطارات" }, subject: "x" }, { number: 4, date: "2023-01-01", title: { en: "Oil", ar: "زيت" }, subject: "x" }] as unknown as Parameters<typeof findCirculars>[0];
    expect(findCirculars(lib, "٣/٢٠٢٢").map((c) => c.number)).toEqual([3]);
  });

  it("customs' look-up finds a file by its number in Arabic digits, a pasted dash, and a container or air waybill written plain", () => {
    const visible = st.shipments;
    const found = (q: string) => lookupPage(st, visible, q, false)?.data.files ?? [];
    const awb = st.shipments.find((s) => s.refs.awb)!, box = st.shipments.find((s) => s.refs.container && /\s|-/.test(s.refs.container))!;
    const arabic = (x: string) => x.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
    expect(found(awb.id)).toContain(awb.id);
    expect(found(arabic(awb.id))).toContain(awb.id);
    expect(found(awb.id.replace(/-/g, "‐"))).toContain(awb.id);
    expect(found(awb.refs.awb!.replace(/\D/g, ""))).toContain(awb.id);
    expect(found(box.refs.container!.replace(/[\s-]/g, ""))).toContain(box.id);
    expect(found(box.refs.container!.toLowerCase())).toContain(box.id);
    // a document registered under its number, typed in Arabic digits
    const doc = Object.values(st.docs).find((d) => /\d/.test(d.number))!;
    expect(registered(st, arabic(doc.number)).map((d) => d.id)).toContain(doc.id);
  });
});
