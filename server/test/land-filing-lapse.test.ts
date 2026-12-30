import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { landFilingLapse } from "@core/engine";
import { kwDays } from "../../web/src/lib/format";
import { PERIODS } from "@core/periods";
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
    setEnv({ fabricate: false, now: () => Date.parse(now) });
    const s = filed({ eta: "2099-01-01T08:00:00.000Z" }), w = overviewWords(st, s).declaration!;
    // (and once the day has passed, it says so in the past: the goods weren't in, the system may have cancelled it)
    setEnv({ fabricate: false, now: () => Date.parse("2026-11-02T09:00:00.000Z") });
    expect(overviewWords(st, s).declaration!.en).toMatch(/the goods weren't in by .+, so the customs system may have cancelled it: check its status there/);
    setEnv({ fabricate: false, now: () => Date.parse(now) });
    const day = landFilingLapse(s)!;
    // (the customs system may cancel it, never said as certain: audit 228 KWF-09)
    expect(w.en).toMatch(/Filed ahead of the goods \(Customs Instruction 24\/2026\): the customs system may cancel it if the goods are not in by .+, so check its status there/);
    expect(w.ar).toContain("التعليمات الجمركية 24/2026");
    expect(day.slice(0, 10)).toBe("2026-10-31");
    expect(overviewWords(st, { ...s, mode: "sea" }).declaration!.en).not.toMatch(/cancel/);
  });
  // every day from the filing to five days past the window: its importer and broker are reminded only within the days
  // before it ends and once it has passed, each once, and nothing else on the file moves (audit 228 KWF-09)
  it("the reminder goes in its days only, once before the window ends and once after", () => {
    const s = st.shipments.find((x) => x.id === base.id)!;
    Object.assign(s, filed({ eta: "2099-01-01T08:00:00.000Z" }));
    const lapse = landFilingLapse(s, now)!, start = Date.parse("2026-10-01T09:00:00.000Z"), seen: string[] = [];
    for (let d = 0; d <= 35; d++) {
      const at = start + d * 86_400_000, before = new Set(st.notices.map((n) => n.id)), state = s.declaration.state;
      setEnv({ fabricate: false, now: () => at }); COMMANDS.remindDue(st, null as never);
      const sent = st.notices.filter((n) => !before.has(n.id) && /filing's window/.test(n.title.en) && n.title.en.endsWith(s.id));
      const left = kwDays(lapse, at), due = left < 0 ? "past" : left <= PERIODS.landFilingRemindDays ? "soon" : "";
      if (sent.length) seen.push(due);
      if (!due) expect(sent, `day ${d}`).toEqual([]);
      expect(new Set(sent.map((n) => n.org)), `day ${d}`).toEqual(sent.length ? new Set([s.importer, s.broker].filter(Boolean)) : new Set());
      expect(s.declaration.state).toBe(state);
    }
    expect(seen).toEqual(["soon", "past"]);
    resetEnv(); setEnv({ fabricate: false });
  });
});
