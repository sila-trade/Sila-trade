import { beforeAll, describe, expect, it } from "vitest";
import { landFilingLapse } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { overviewWords } from "@core/file-words";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A declaration filed ahead of goods coming by land is cancelled by customs 30 days after its registration if the goods
// haven't arrived (Customs Instruction 24/2026, item 2): the file's declaration line gives that day to the broker and the
// importer while the goods are still to come, and says nothing of it by sea or air or once they are in (round 2 FG-109).
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("a land declaration filed before arrival says the day customs cancels it (FG-109)", () => {
  resetEnv(); setEnv({ fabricate: false });
  const st = seed("2026-10-01T09:00:00.000Z");
  const base = st.shipments.find((s) => s.mode === "land" && !s.cancelled) ?? st.shipments[0];
  const filed = (over: Partial<typeof base>) => ({ ...base, mode: "land" as const, eta: "2026-10-20T08:00:00.000Z", ...over,
    declaration: { ...base.declaration, state: "filed" as const, tempNo: "TMP-1", filedAt: "2026-10-01T08:00:00.000Z", ...(over.declaration ?? {}) } });
  const now = "2026-10-05T09:00:00.000Z";

  it("30 days after the filing, while the goods are still to come", () => {
    expect(landFilingLapse(filed({}), now)?.slice(0, 10)).toBe("2026-10-31");
  });
  it("none by sea or air, once the goods are in, once released, or on a cancelled file", () => {
    expect(landFilingLapse(filed({ mode: "sea" }), now)).toBeUndefined();
    expect(landFilingLapse(filed({ mode: "air" }), now)).toBeUndefined();
    expect(landFilingLapse(filed({ eta: "2026-10-03T08:00:00.000Z" }), now)).toBeUndefined();
    expect(landFilingLapse(filed({ declaration: { ...base.declaration, state: "released", tempNo: "TMP-1", filedAt: "2026-10-01T08:00:00.000Z" } }), now)).toBeUndefined();
    expect(landFilingLapse(filed({ cancelled: { at: now, by: "x", reason: { en: "", ar: "" } } }), now)).toBeUndefined();
  });
  it("the file's declaration line names the day, in both languages", () => {
    const s = filed({ eta: "2099-01-01T08:00:00.000Z" }), w = overviewWords(st, s).declaration!;
    const day = landFilingLapse(s)!;
    // (the customs system may cancel it, never said as certain: audit 228 KWF-09)
    expect(w.en).toMatch(/Filed ahead of the goods \(Customs Instruction 24\/2026\): the customs system may cancel it if they haven't arrived by .+, so check its status there/);
    expect(w.ar).toContain("التعليمات الجمركية 24/2026");
    expect(day.slice(0, 10)).toBe("2026-10-31");
    expect(overviewWords(st, { ...s, mode: "sea" }).declaration!.en).not.toMatch(/cancel/);
  });
});
