import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPlaces, placesFailed, placesOf } from "@core/places";

// A country's places that didn't arrive are not kept as an empty list: the picker says so, and the next call fetches
// again (audit CR1-006: one network error left the form unable to sign until the page was reloaded).
describe("a failed load of a country's places", () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  it("is tried again, and the second load's places are kept", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", vi.fn(async () => {
      if (++calls === 1) throw new Error("network");
      return { ok: true, json: async () => [["CN", "SHA", "Shanghai", "Shanghai", "1-3-----", "", ""]] };
    }));
    expect(await loadPlaces("ZZ")).toEqual([]);
    expect([placesOf("ZZ"), placesFailed("ZZ")]).toEqual([undefined, true]);
    await loadPlaces("ZZ");
    expect(calls).toBe(2);
    expect(placesFailed("ZZ")).toBe(false);
    expect(placesOf("ZZ")).toBeDefined();
  });
});
