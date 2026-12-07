import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

// Kuwait's tariff loading in the browser (audit CR10-006): a load that fails is said to whoever waits on it, and a second
// try loads it; never "loading" for ever.

describe("the whole tariff's load in the browser", () => {
  it("fails, is said, and loads on a second try", async () => {
    vi.stubGlobal("window", {});
    const lines = JSON.parse(readFileSync(new URL("../../web/public/data/kw-tariff.json", import.meta.url), "utf8"));
    let calls = 0;
    vi.stubGlobal("fetch", async () => (++calls === 1 ? { ok: false, status: 503, json: async () => ({}) } : { ok: true, status: 200, json: async () => lines }));
    const t = await import("@core/tariff");
    let heard = 0;
    const off = t.subscribeTariff(() => { heard++; });
    await t.loadTariff();
    expect(t.tariffFailed()).toBe(true);
    expect(heard).toBe(1);
    await t.loadTariff().catch(() => {});
    expect(calls).toBe(2);
    expect(t.tariffFailed()).toBe(false);
    off(); vi.unstubAllGlobals();
  });
});
