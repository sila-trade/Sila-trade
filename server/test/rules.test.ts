import { describe, expect, it } from "vitest";
import { approvedBody } from "@core/agency";
import { blComplete } from "@core/engine";

// Fixed rules on what documents say, as the live runs found them wanting.

describe("PAI's approved inspection bodies", () => {
  it("are recognised by their name's words in the issuer's full legal name", () => {
    expect(approvedBody("SGS-CSTC Standards Technical Services, Shenzhen")).toBe("SGS");
    expect(approvedBody("Intertek Testing Services Shanghai")).toBe("Intertek");
    expect(approvedBody("TUV Rheinland (Shanghai) Co., Ltd.")).toBe("TÜV Rheinland");
    expect(approvedBody("TÜV SÜD Product Service GmbH")).toBe("TÜV SÜD");
    expect(approvedBody("Bureau Veritas Consumer Products Services")).toBe("Bureau Veritas");
  });
  it("and not by a name that only begins the same", () => {
    expect(approvedBody("SGSX Trading Ltd")).toBeUndefined();
    expect(approvedBody("Bureau of Veritas")).toBeUndefined();
    expect(approvedBody("")).toBeUndefined();
  });
});

describe("a bill of lading ready to send or issue", () => {
  const bl = { number: "OLKNB2604417", booking: "OLK-BK-260417", vessel: "MSC AURORA", voyage: "FA642W", onBoard: "2026-10-04T00:00:00.000Z",
    goods: [{ desc: "LED panel lights", packages: 240 }], containers: [] as { no: string; seal: string }[] };
  it("has its number, booking, vessel, voyage, date and goods; a full container its number and seal", () => {
    expect(blComplete(bl as never)).toBe(true);
    expect(blComplete({ ...bl, number: " " } as never)).toBe(false);
    expect(blComplete({ ...bl, goods: [] } as never)).toBe(false);
    expect(blComplete({ ...bl, goods: [{ desc: "LED panel lights", packages: 0 }] } as never)).toBe(false);
    expect(blComplete({ ...bl, containers: [{ no: "MSKU1234565", seal: "" }] } as never)).toBe(false);
    expect(blComplete({ ...bl, containers: [{ no: "MSKU1234565", seal: "SL4417201" }] } as never)).toBe(true);
  });
});
