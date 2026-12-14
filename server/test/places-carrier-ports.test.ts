import { describe, expect, it } from "vitest";
import { CARRIER_PORTS, placeGroups, searchPlaces, type Place } from "@core/places";

// A picker offers a carrier-printed port code as the port on a document of the sea or the road, and as UN/LOCODE's place
// by air (run C4, 14 December: a bill of lading's port of loading read "Ningbo Lishe International Airport").

describe("the place picker names carrier-printed ports by the document's mode", () => {
  it("every code carriers print for a port", () => {
    for (const [code, port] of Object.entries(CARRIER_PORTS)) {
      const airport: Place = { code, name: `${port} International Airport`, fn: "a" };
      const list = [airport, { code: code.slice(0, 2) + "ZZZ", name: "Elsewhere", fn: "s" }];
      expect(searchPlaces(list, port, "sea")[0], code).toMatchObject({ code, name: port });
      expect(searchPlaces(list, port, "land")[0], code).toMatchObject({ code, name: port });
      expect(searchPlaces(list, port, "air")[0], code).toMatchObject({ code, name: airport.name });
      expect(placeGroups(list, "sea").flatMap((g) => g.places).find((p) => p.code === code)?.name, code).toBe(port);
    }
  });
});
