import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { paperNumber } from "@core/paper-number";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// A paper's number, however it was typed or copied (audit DAT-03): the seven forms the audit found passing as different
// papers are the same paper, on the duplicate check too. The database's side of the same rule is checked against this
// one in duplicate-race.test.ts.

const SAME = "NEL64P5L101";
const FORMS: [string, string][] = [
  ["spaces", "NEL 64P5L 101"],
  ["Arabic-Indic digits", "NEL-64P5L-١٠١"],
  ["Persian digits, lower case", "nel-64p5l-۱۰۱"],
  ["en dashes", "NEL–64P5L–101"],
  ["underscores", "NEL_64P5L_101"],
  ["zero-width spaces", "NEL​64P5L​101"],
  ["no-break spaces", "NEL 64P5L 101"],
  ["full-width", "ＮＥＬ－６４Ｐ５Ｌ－１０１"],
  ["a No. label", "No. NEL-64P5L-101"],
  ["an Arabic label", "رقم NEL-64P5L-101"],
  ["a minus sign and a right-to-left mark", "‏NEL−64P5L−101"],
];

describe("a paper's number as Sila compares it", () => {
  it.each(FORMS)("%s: the same number", (_, form) => {
    expect(paperNumber(form)).toBe(SAME);
  });

  it("a label is taken off only where it is one: No before a digit or with its mark, not letters of the number", () => {
    expect(paperNumber("No 123")).toBe("123");
    expect(paperNumber("No: 7")).toBe("7");
    expect(paperNumber("NO123")).toBe("NO123");
    expect(paperNumber("NOR-123")).toBe("NOR123");
    expect(paperNumber("Number 55")).toBe("55");
    expect(paperNumber("")).toBe("");
    expect(paperNumber(undefined)).toBe("");
  });
});

describe("the duplicate check, on numbers typed differently", () => {
  const supplier = { org: "ningbo", person: "p-chen" }, importer = { org: "gulf", person: "p-fatima" };
  let st: State;
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed("2026-10-01T09:00:00.000Z"); });

  const open = () => COMMANDS.createShipment(st, importer, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: ["940542000000"] }) as string;
  const send = (id: string, number: string) => {
    const s = st.shipments.find((x) => x.id === id)!;
    FORM.submitDocument(st, supplier, id, s.checklist.find((i) => i.type === "INV")!.key, { name: "INV.pdf", size: 1000 }, "link", undefined,
      { number, currency: "USD", incoterm: "CFR Shuwaikh", lines: [{ desc: { en: "LED lamps", ar: "مصابيح LED" }, hs: "940542000000", qty: 100, unit: "pcs", unitPrice: 2, value: 200, netKg: 0, grossKg: 0, packages: 0, origin: "CN" }] });
  };

  it.each(FORMS)("%s on the second file: told it is the first file's invoice", (_, form) => {
    setEnv({ now: () => Date.parse("2026-10-02T08:00:00.000Z") });
    const first = open(); send(first, "NEL-64P5L-101");
    setEnv({ now: () => Date.parse("2026-10-03T08:00:00.000Z") });
    const second = open(); send(second, form);
    const dup = runChecks(st, st.shipments.find((x) => x.id === second)!).find((c) => c.key === "duplicate")!;
    expect(dup.state).toBe("fail");
    expect(dup.detail.en).toContain(`is also on file ${first}`);
  });
});
