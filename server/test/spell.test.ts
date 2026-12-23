import { describe, expect, it } from "vitest";
import { spellOut } from "@core/spell";

describe("initials spelled out", () => {
  it("a body named alone, once, the abbreviation after", () => {
    expect(spellOut("PAFN Resolution 6/2023; PAFN plans")).toBe("Public Authority for Food and Nutrition (PAFN) Resolution 6/2023; PAFN plans");
  });
  it("a reference keeps its initials", () => {
    expect(spellOut("Measure PAFN-PM-26-021 and CBK-BL-26-0031")).toBe("Measure PAFN-PM-26-021 and CBK-BL-26-0031");
  });
  it("a word made with the name still names the body", () => {
    expect(spellOut("books the inspection with a PAI-approved body")).toBe("books the inspection with a Public Authority for Industry (PAI)-approved body");
  });
  it("a standard's number keeps its initials, the body named alone is spelled out (FG-114)", () => {
    expect(spellOut("meet KWS GSO 151:2023, GSO 150-2 and KWS GSO ISO 6935-2")).toBe("meet KWS GSO 151:2023, GSO 150-2 and KWS GSO ISO 6935-2");
    expect(spellOut("from a GSO notified body under KWS GSO 151:2023")).toBe("from a GCC Standardization Organization (GSO) notified body under KWS GSO 151:2023");
  });
});
