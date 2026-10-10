import { describe, expect, it } from "vitest";
import { arFor } from "../../web/src/lib/i18n";

// "for" in Arabic joins the noun after it as Arabic writes it: "للاعتماد المستندي", never "لـالاعتماد المستندي"
describe("Arabic 'for' before a noun", () => {
  it("drops the article's alif, joins an Arabic word, and keeps a Latin name apart", () => {
    expect(arFor("الاعتماد المستندي")).toBe("للاعتماد المستندي");
    expect(arFor("التحصيل المستندي")).toBe("للتحصيل المستندي");
    expect(arFor("ميناء الشويخ")).toBe("لميناء الشويخ");
    expect(arFor("Warba Bank")).toBe("لـWarba Bank");
  });
});
