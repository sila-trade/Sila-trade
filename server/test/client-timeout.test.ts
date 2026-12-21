import { afterEach, describe, expect, it, vi } from "vitest";

// (the browser's own modules, loaded by a path the server's typecheck doesn't follow: they are typed for the browser)
const browser = (path: string) => import(/* @vite-ignore */ new URL(`../../web/src/lib/${path}.ts`, import.meta.url).pathname);
type ApiError = Error & { status: number; code: string };
const { api, ApiError } = (await browser("live/api")) as {
  api: <T = unknown>(method: "GET" | "POST", path: string, body?: unknown) => Promise<T>; ApiError: new (...a: never[]) => ApiError };
const { fetchAgain } = (await browser("live/state")) as { fetchAgain: (fetch: () => Promise<void>, waits: number[]) => Promise<boolean> };
const { PROBLEM } = (await browser("problems")) as { PROBLEM: string };
import { LIVE_UI, REFUSAL_UI } from "../../web/src/lib/sila/live-ui";

// Audit t2-01 cause 3, t4-15: the browser hid a dead server. A request with no answer hung for ever ("Opening the
// file…"); work the server does in the background (202) is asked for again with the same request id; and after a done
// command, a fetch of what changed that fails is tried again, and the screen told when it still fails.

const real = globalThis.fetch;
afterEach(() => { globalThis.fetch = real; vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("the browser's requests to Sila", () => {
  it("are given up after 30 seconds with no answer, and said in words", async () => {
    vi.useFakeTimers();
    globalThis.fetch = vi.fn((_u: unknown, init?: RequestInit) => new Promise<Response>((_ok, fail) => {
      init?.signal?.addEventListener("abort", () => fail(new DOMException("aborted", "AbortError")));
    })) as typeof fetch;
    const out = api("POST", "/api/commands/x", { args: [] }).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(30_000);
    const e = await out;
    expect(e).toBeInstanceOf(ApiError);
    expect((e as ApiError).code).toBe("no_answer");
    expect(REFUSAL_UI.no_answer.en).toMatch(/didn't answer in time/);
    expect(REFUSAL_UI.no_answer.ar).toBeTruthy();
  });

  it("ask again while Sila answers 202, with the same request id, until it answers", async () => {
    vi.useFakeTimers();
    const ids: string[] = [];
    let n = 0;
    globalThis.fetch = vi.fn(async (_u: unknown, init?: RequestInit) => {
      ids.push((init?.headers as Record<string, string>)["x-sila-request"]);
      return ++n < 3 ? new Response(JSON.stringify({ working: true }), { status: 202, headers: { "retry-after": "3" } }) : new Response(JSON.stringify({ number: "IM-1" }), { status: 200 });
    }) as typeof fetch;
    const out = api<{ number: string }>("POST", "/api/reader/declaration", { sha256: "x" });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await out).toEqual({ number: "IM-1" });
    expect(ids.length).toBe(3);
    expect(new Set(ids).size).toBe(1);
    expect(ids[0]).toMatch(/^[\w-]{8,64}$/);
  });
});

describe("after a done command, a fetch of what changed that fails", () => {
  it("is tried again, and the screen is told it isn't up to date when it still fails", async () => {
    vi.useFakeTimers();
    const told: unknown[] = [];
    const win = new EventTarget();
    win.addEventListener(PROBLEM, (e) => told.push((e as CustomEvent).detail));
    vi.stubGlobal("window", win);
    let tries = 0;
    const failing = fetchAgain(async () => { tries++; throw new Error("no answer"); }, [10, 20, 30]);
    await vi.advanceTimersByTimeAsync(100);
    expect(await failing).toBe(false);
    expect(tries).toBe(3);
    expect(told).toEqual([LIVE_UI.notUpToDate]);
    // caught up on a later try: nothing said
    tries = 0;
    const later = fetchAgain(async () => { if (++tries < 2) throw new Error("no answer"); }, [10, 20, 30]);
    await vi.advanceTimersByTimeAsync(100);
    expect(await later).toBe(true);
    expect(told.length).toBe(1);
  });
});
