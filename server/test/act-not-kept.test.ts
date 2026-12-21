import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { LIVE_UI } from "../../web/src/lib/sila/live-ui";

// Audit t3b-02: an act the browser showed done that the server never kept. The browser applies an act to its own copy
// first and then sends it; when the send failed (Test restarting) and the fetch after it failed too, the act stayed on
// the screen as done ("Filed in the customs system"), and the broker left believing it was recorded. An act Sila didn't
// take is taken back off the screen, which shows Sila's own copy again, and the problem says why.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const FILE = "SF-26-0412";
const later = (days: number) => new Date(Date.parse(AT) + days * DAY).toISOString();
// (the browser's side loaded through a computed path, typed here: the server's typecheck has no DOM to check it with)
const web = (f: string) => new URL(`../../web/src/lib/${f}.ts`, import.meta.url).pathname;
type Actor = { org: string; person: string };
type Store = { updateDates: (a: Actor, file: string, etd?: string, eta?: string) => Promise<boolean>; shownState: () => State };
type Live = { ensureState: () => Promise<void> };
/** the screen's problem event (web/src/lib/problems.ts PROBLEM) */
const PROBLEM = "sila-problem";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

let server: State;
beforeAll(() => {
  installServerEnv(); loadTariffFile(tariffPath());
  resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
  server = seed(AT);
  const s = server.shipments.find((x) => x.id === FILE)!;
  s.etd = later(5); s.eta = later(20);
});
const real = globalThis.fetch;
afterEach(() => { globalThis.fetch = real; vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); });

/** the live store, its slice fetched from a server that answers the state, then `command` for the act, then nothing */
async function live(command: () => Response | Promise<Response>) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SILA_MODE", "live");
  const told: unknown[] = [];
  const win = Object.assign(new EventTarget(), { location: { pathname: "/trade/shipment/", search: "", origin: "http://localhost" } });
  win.addEventListener(PROBLEM, (e) => told.push((e as CustomEvent).detail));
  vi.stubGlobal("window", win);
  let gets = 0;
  globalThis.fetch = vi.fn(async (u: unknown, init?: RequestInit) => {
    if ((init?.method ?? "GET") === "POST") return command();
    // (the first read answers; every read after it fails: the server is down)
    if (gets++ === 0) return json({ state: JSON.parse(JSON.stringify(server)), viewer: {}, me: { org: "gulf", person: "p-fatima" } });
    throw new TypeError(`fetch failed: ${String(u)}`);
  }) as typeof fetch;
  expect((await import(web("problems")) as { PROBLEM: string }).PROBLEM).toBe(PROBLEM);
  const store = await import(web("sila/store")) as Store;
  const { ensureState } = await import(web("live/state")) as Live;
  await ensureState();
  return { store, told };
}
const eta = (st: State) => st.shipments.find((x) => x.id === FILE)!.eta;

describe("an act the browser showed before Sila had it", () => {
  it("is taken back when Sila didn't keep it and the fetch after it fails too, and the screen says so", async () => {
    const { store, told } = await live(() => new Response("<html>502 Bad Gateway</html>", { status: 502 }));
    const act = store.updateDates({ org: "gulf", person: "p-fatima" }, FILE, undefined, later(25));
    // shown at once, ahead of Sila
    expect(eta(store.shownState())).toBe(later(25));
    expect(await act).toBe(false);
    expect(eta(store.shownState())).toBe(later(20));
    expect(told.length).toBe(1);
    expect((told[0] as { en: string }).en).toMatch(/couldn't save this\. Try again/);
  });

  it("is taken back when the request never reached Sila", async () => {
    const { store, told } = await live(() => { throw new TypeError("fetch failed"); });
    expect(await store.updateDates({ org: "gulf", person: "p-fatima" }, FILE, undefined, later(25))).toBe(false);
    expect(eta(store.shownState())).toBe(later(20));
    expect((told[0] as { en: string }).en).toMatch(/didn't reach Sila/);
  });

  // (audit t4-15: the fetch after a done command that fails is tried again, and the screen told when it still fails)
  it("stays when Sila kept it, though the fetch after it fails: answered done at once, the fetch tried again, then said", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    try {
      const { store, told } = await live(() => json({ result: null, changed: true, refresh: { all: true } }));
      expect(await store.updateDates({ org: "gulf", person: "p-fatima" }, FILE, undefined, later(25))).toBe(true);
      expect(eta(store.shownState())).toBe(later(25));
      expect(told).toEqual([]);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(eta(store.shownState())).toBe(later(25));
      expect(told).toEqual([LIVE_UI.notUpToDate]);
    } finally { vi.useRealTimers(); }
  });
});
