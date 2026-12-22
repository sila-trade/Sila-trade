import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Line, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A packing list of several items that gives no HS codes (audit DCT-07): taken, never blocked (the owner's rule for a
// packing list, 5 December), its lines matched to the file's goods by description; each line whose code is the file's
// says so, and the file is flagged: a packing list of several items states each code (GCC unified guide, procedure 1010).

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0412";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const row = (type: string) => file().checklist.find((i) => i.type === type && !i.question)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
// the file's own goods, as a packing list lists them, in reverse order, with or without their codes
const packed = (coded: boolean): Line[] => [...file().lines].reverse().map((l) => ({ ...l, hs: coded ? l.hs : "", unitPrice: 0, value: 0, packages: 10, grossKg: 100, netKg: 90 }));
const send = (lines: Line[]) => COMMANDS.submitDocument(st, actor(row("PL").owner), FILE, row("PL").key, { name: "pl.pdf", size: 1000 }, "link", undefined,
  { number: "NB-PL-26-0091", date: "2026-09-28", lines });
const flag = () => runChecks(st, file()).find((c) => c.key === "packing-codes");

describe("a packing list of several items without its codes", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

  it("is taken; each line's code is the file's goods', and says so", () => {
    expect(file().lines.length).toBeGreaterThan(1);
    send(packed(false));
    const pl = st.docs[row("PL").doc!];
    expect(pl.lines!.every((l) => l.fileCode)).toBe(true);
    // matched by description, not by place: the reversed lines take their own goods' codes
    expect(pl.lines!.map((l) => l.hs)).toEqual([...file().lines].reverse().map((l) => l.hs));
  });

  // (said, never a warning: no customs rule asks a packing list for HS codes, and a warning sent suppliers to re-issue
  // good papers; simulation SIM-S2-008)
  it("says so on the file, in both languages, as a note that asks the supplier for nothing", () => {
    send(packed(false));
    const c = flag()!;
    expect(c.state).toBe("pass");
    expect(c.detail.en).toBe(`Packing list NB-PL-26-0091 gives no HS code for ${file().lines.length} items: the codes shown are the file's, matched by the goods' description`);
    expect(c.detail.ar).toContain("الرموز المعروضة هي رموز الملف");
    expect(c.docs).toEqual([row("PL").doc]);
  });

  it("with its codes: no flag, and no line says its code is the file's", () => {
    send(packed(true));
    expect(flag()).toBeUndefined();
    expect(st.docs[row("PL").doc!].lines!.some((l) => l.fileCode)).toBe(false);
  });
});
