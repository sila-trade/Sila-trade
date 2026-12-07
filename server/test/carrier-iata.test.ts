import { describe, expect, it } from "vitest";
import { validCarrierCode } from "@core/parties";

// An airline is a carrier on Sila: its IATA designator has two characters, a digit allowed (J9, G9, 5X; OD-88).

describe("an airline's carrier code (OD-88)", () => {
  it("is two characters under IATA, a line's or an NVOCC's two to four letters", () => {
    for (const c of ["J9", "g9", "5X", "KU"]) expect(validCarrierCode(c, "IATA"), c).toBe(true);
    for (const c of ["55", "J9X", "K"]) expect(validCarrierCode(c, "IATA"), c).toBe(false);
    expect(validCarrierCode("MAEU", "SMDG")).toBe(true);
    expect(validCarrierCode("J9", "SMDG")).toBe(false);
    expect(validCarrierCode("MAEU")).toBe(true);
  });
});
