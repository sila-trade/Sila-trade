import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { latinDigits } from "@core/paper-number";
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
