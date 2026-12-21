import { describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { resetEnv, setEnv } from "@core/env";
import { linkClosedWords } from "@core/link-words";

// Run C26 (16 December): Qibla Bank recorded the draft paid and remitted the proceeds; its file then opened on "This space
// is closed. Gulf Horizon Trading can send you the file again." Its part had ended, with nothing to send again. A bank whose
// credit or collection ended reads that its part is done, with its last act and reference; one whose space lapsed before
// that still reads that the importer may send the file again.
describe("a bank's file once its space closed", () => {
  const setup = (settled: boolean) => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0389")!;
    s.payment = "cad"; s.bank = "qibla";
    if (settled) s.bankSettled = "2026-10-03T09:00:00.000Z";
    st.bankSets = [...(st.bankSets ?? []), { id: "BS-T", shipment: s.id, org: s.exporter, to: "qibla", docs: [],
      acts: [{ kind: "paid", at: "2026-10-02T09:00:00.000Z", ref: "QB-PAY-1" }, { kind: "remitted", at: "2026-10-03T09:00:00.000Z", ref: "QB-REM-1" }] } as never];
    return linkClosedWords(st, s, st.orgs.qibla).spaceClosed;
  };
  it("says the part is done, with the last act and its reference, once the collection ended", () => {
    const w = setup(true);
    expect(w.title.en).toBe("Your part on this file is done");
    expect(w.sub.en).toMatch(/QB-REM-1 · 3 Oct 2026$/);
    expect(w.sub.en).not.toMatch(/send you the file again/);
  });
  it("says the importer may send it again while the bank's part runs on", () => {
    const w = setup(false);
    expect(w.title.en).toBe("This space is closed");
    expect(w.sub.en).toMatch(/can send you the file again/);
  });
});
