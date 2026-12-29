import { describe, expect, it } from "vitest";
import { fmtAmount, fmtFils, fmtHomeAt, fmtMoney } from "../../web/src/lib/format";
import { msg, renderBi } from "@core/msg";
import { MESSAGES } from "@core/msg-catalogue";

// Audit 228 KUX-04: the dinar is written one way on every screen, e-mail and PDF, to the fils: "KWD 1,250.500",
// "1,250.500 د.ك"; an amount rounded for a figure at stake says so ("≈"). Every way an amount is written, every amount.
const AMOUNTS = [0, 1, 7.5, 12.25, 1250.5, 1250, 1_000_000, 0.001, 99.999, 3166.4];
const FILS = /(?:^|[^\d.,])\d{1,3}(?:,\d{3})*\.\d{3}(?![\d.])/;

describe("a dinar amount", () => {
  it("is written to the fils, in English and Arabic, by every formatter and as a message's value", () => {
    for (const n of AMOUNTS) for (const lang of ["en", "ar"] as const) {
      // (a message's money value with no currency named: the home currency's)
      const said = renderBi(msg("customs.dutyAtStakeWords.1", { k: { money: n } }))[lang];
      for (const [how, s] of [["fmtMoney", fmtMoney(n, "KWD", lang)], ["fmtAmount", fmtAmount(n, "KWD", lang)], ["fmtFils", fmtFils(n, lang)], ["fmtHomeAt", fmtHomeAt(n, lang)], ["message", said]] as const) {
        expect(s, `${how} ${n} ${lang}`).toMatch(FILS);
        expect(s, `${how} ${n} ${lang}`).not.toMatch(/[\u200e\u200f\u061c]|د\.ك\./);
        if (how !== "fmtAmount" && how !== "message") expect(s, `${how} ${n} ${lang}`).toMatch(lang === "en" ? /^KWD \d/ : /\d د\.ك$/);
      }
    }
  });
  it("rounded, says it is: to the dinar for a figure at stake, never passed off as exact", () => {
    for (const n of AMOUNTS) for (const lang of ["en", "ar"] as const) for (const digits of [0, 1, 2]) {
      const s = fmtHomeAt(n, lang, digits);
      expect(s, `${n} ${lang} ${digits}`).toMatch(/^≈ /);
      expect(s, `${n} ${lang} ${digits}`).not.toMatch(FILS);
    }
  });
  it("is never said as rounded twice: no message puts \"about\" before an amount, the rounded value says it", () => {
    for (const [id, m] of Object.entries(MESSAGES) as [string, { en: string; ar: string; p?: Record<string, string> }][]) {
      for (const [name, kind] of Object.entries(m.p ?? {})) if (kind === "money") {
        expect(m.en, id).not.toMatch(new RegExp(`\\babout\\s+\\{${name}\\}`, "i"));
        expect(m.ar, id).not.toMatch(new RegExp(`نحو\\s+\\{${name}\\}`));
      }
    }
  });
});
