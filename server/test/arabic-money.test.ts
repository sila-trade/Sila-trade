import { describe, expect, it } from "vitest";
import { fmtFils, fmtHomeAt, fmtMoney } from "../../web/src/lib/format";
import { msg, render } from "@core/msg";

// One way Arabic writes money (audit A to Z C8: ws2-24, ws3-07, t2-17): the figure, then the currency's Arabic name,
// as Kuwaiti banks write it. Before, the dinar came from Intl as "د.ك.‏" with its own stop ("10.000 د.ك.،"), and any
// other currency kept its Latin code ahead of the figure inside an Arabic sentence ("سدّدوا USD 49,968").

const LRM = "\u200E";
describe("money in Arabic", () => {
  it("the dinar: the figure, then د.ك, no stop of its own, the minus ahead of the digits", () => {
    expect(fmtFils(10, "ar")).toBe("10.000 د.ك");
    expect(fmtFils(-10, "ar").replace(LRM, "")).toBe("-10.000 د.ك");
    expect(fmtFils(1250.5, "ar")).toBe("1,250.500 د.ك");
    expect(fmtHomeAt(1250, "ar", 0)).toBe("≈ 1,250 د.ك");
    expect(fmtMoney(1250.5, "KWD", "ar")).toBe("1,250.500 د.ك");
    for (const x of [fmtFils(10, "ar"), fmtFils(-10, "ar"), fmtMoney(3, "kwd", "ar")]) expect(x).not.toMatch(/د\.ك\./);
  });
  it("another currency: the figure, then its Arabic name; a code with none keeps it, after the figure", () => {
    expect(fmtMoney(49968, "USD", "ar")).toBe("49,968 دولار أمريكي");
    expect(fmtMoney(3166.4, "eur", "ar")).toBe("3,166.40 يورو");
    expect(fmtMoney(5, "XAF", "ar")).toBe("5 XAF");
    expect(fmtMoney(5, undefined, "ar")).toBe("5");
  });
  it("English keeps the code ahead of the figure", () => {
    expect(fmtMoney(49968, "USD", "en")).toBe("USD 49,968");
    expect(fmtFils(10, "en")).toBe("KWD 10.000");
    expect(fmtHomeAt(1250, "en", 0)).toBe("≈ KWD 1,250");
  });
  it("an amount said in an Arabic sentence carries no Latin code", () => {
    expect(render(msg("filing.exempt.added", { amount: { money: 49968, currency: "USD" } }), "ar")).toBe("القيمة المضافة 49,968 دولار أمريكي");
    expect(render(msg("filing.exempt.added", { amount: { money: 10, fils: true } }), "ar")).toBe("القيمة المضافة 10.000 د.ك");
  });
});
