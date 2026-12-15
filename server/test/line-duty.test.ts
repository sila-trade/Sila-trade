import { describe, expect, it } from "vitest";
import { lineDutyWords } from "@core/watch-words";

// A tariff line picked for a file says the duty the file pays: its rate, and none on a GCC or Arab certificate of origin
// where the goods are made there (run C17: "5% duty" on milk made in Saudi Arabia, a GCC national product).
describe("a line's duty as the goods' origin makes it", () => {
  it("names the certificate that frees it, from a GCC or GAFTA origin; the rate alone otherwise", () => {
    expect(lineDutyWords(5, "SA")).toEqual({ en: "5% duty, none with its GCC certificate of origin", ar: "رسوم 5%، ولا رسوم مع شهادة المنشأ الخليجية" });
    expect(lineDutyWords(5, "EG").en).toBe("5% duty, none with its Arab certificate of origin (GAFTA)");
    expect(lineDutyWords(5, "NO").en).toBe("5% duty");
    expect(lineDutyWords(5).en).toBe("5% duty");
  });
});
