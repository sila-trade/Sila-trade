import { describe, expect, it } from "vitest";

// Names that follow a company's role.

describe("the page of the companies a trading company works with", () => {
  it("is named by the company's role: an importer's partners and broker, a supplier's buyers, a line's customers", async () => {
    // (a shipping line read "Buyers and partners" in its menu and "Partners and broker" on the page, 7 November)
    const { partnersName } = await import("@core/roles");
    expect(partnersName({ kind: "trading", profile: "importer" }).en).toBe("Partners and broker");
    expect(partnersName({ kind: "trading", profile: "exporter" }).en).toBe("Buyers and partners");
    expect(partnersName({ kind: "carrier" })).toEqual({ en: "Customers and partners", ar: "العملاء والشركاء" });
  });
});
