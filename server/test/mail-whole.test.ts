import { describe, expect, it } from "vitest";
import { inline } from "../src/mail/templates";

// In an e-mail, a day and a reference stay whole on one line, a reference left to right in an Arabic line too: the
// audit read "Shuwaikh Port · 28" / "Dec 2026" and "SF-26- / 0409" (round 2 FF-105).
const whole = (html: string, part: string) => new RegExp(`<span[^>]*white-space:nowrap[^>]*>${part.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}</span>`).test(html);

describe("days and references kept whole in e-mails (FF-105)", () => {
  it("days, in both languages", () => {
    expect(whole(inline("Shuwaikh Port · 28 Dec 2026"), "28 Dec 2026")).toBe(true);
    expect(whole(inline("ميناء الشويخ · 28 ديسمبر 2026"), "28 ديسمبر 2026")).toBe(true);
  });
  it("references, left to right", () => {
    for (const [line, ref] of [["Due within two days on SF-26-0409", "SF-26-0409"], ["مستحق خلال يومين في SF-26-0409", "SF-26-0409"], ["الرخصة IL-2025-097311", "IL-2025-097311"], ["CL-2026-0871", "CL-2026-0871"]]) {
      const html = inline(line);
      expect(whole(html, ref), line).toBe(true);
      expect(html, line).toContain(`dir="ltr"`);
    }
  });
  it("words and plain numbers stay as they are, escaped", () => {
    expect(inline("Packed in 200 cartons & 3 pallets")).toBe("Packed in 200 cartons &amp; 3 pallets");
  });
});
