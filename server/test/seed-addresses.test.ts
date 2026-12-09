import { describe, expect, it } from "vitest";
import { reservedEmail } from "@core/banks";
import { MESSAGES } from "@core/msg-catalogue";
import { seed } from "@core/seed";

// The demo's people and companies have addresses no mailbox can have (example.com), so no e-mail of the demo reaches a
// real inbox, a government's least of all (audit WRD-022: customs.gov.kw, pai.gov.kw, pafn.gov.kw); and no sentence a
// reader sees cites one of Sila's own working files (audit WRD-020: "(TRADE-FLOWS S3)").
describe("the demo's addresses and the reader's sources", () => {
  const st = seed("2026-10-01T09:00:00.000Z");
  it("every seeded person and company has an address at example.com", () => {
    const real = [...Object.values(st.people).map((p) => p.email), ...Object.values(st.orgs).map((o) => o.email)].filter((e) => e && !reservedEmail(e));
    expect(real).toEqual([]);
  });
  it("no message and no checklist source names a working file in docs/ or research/", () => {
    const files = /\b(TRADE-FLOWS|RUN-PLAN|PRACTICE-REVIEW|MVP-PLAN|REMAINING|NORTH_STAR)\b|docs\/|research\//;
    const said = [...Object.entries(MESSAGES).flatMap(([id, m]) => [[id, m.en], [id, m.ar]]),
      ...st.rules.flatMap((r) => r.source ? [[r.id, r.source.en], [r.id, r.source.ar]] : [])];
    expect(said.filter(([, t]) => files.test(t ?? "")).map(([id]) => id)).toEqual([]);
  });
});
