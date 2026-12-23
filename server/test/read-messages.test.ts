import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { COMMANDS, GENERAL, messagesBetween } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A conversation opened is read (components/sila/messages.tsx → store.ts readMessages → the command): the store tests
// first whether anything there is unread, and it tested a conversation about no file (Help's, and the general one,
// `GENERAL`) as a file numbered "general", so nothing in it was ever read; Sila's Help kept its "1", and the company's
// Messages too (FD-119). Held over every conversation of the example scenario, with a Help question added: whenever the
// rules count something unread in it for its reader, opening it sends the read.

const AT = "2026-10-01T09:00:00.000Z";
const web = (f: string) => new URL(`../../web/src/lib/${f}.ts`, import.meta.url).pathname;
type Actor = { org: string; person: string };
type Store = { readMessages: (a: Actor, other: string, shipment?: string, person?: string) => void };
type Live = { ensureState: () => Promise<void> };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

let server: State;
beforeAll(() => {
  installServerEnv(); loadTariffFile(tariffPath());
  resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
  server = seed(AT);
  // a company's question to Sila from Help: the general conversation, about no file
  COMMANDS.sendMessage(server, { org: "gulf", person: "p-fatima" }, "sila", { en: "How do I add a second broker?", ar: "How do I add a second broker?" });
});
const real = globalThis.fetch;
afterEach(() => { globalThis.fetch = real; vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); });

/** the live store as one reader has it, and the commands it sends */
async function storeOf(me: Actor) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SILA_MODE", "live");
  vi.stubGlobal("window", Object.assign(new EventTarget(), { location: { pathname: "/", search: "", origin: "http://localhost" } }));
  const sent: string[] = [];
  globalThis.fetch = vi.fn(async (u: unknown, init?: RequestInit) => {
    if ((init?.method ?? "GET") === "POST") { sent.push(String(u)); return json({ result: null, changed: true, refresh: { none: true } }); }
    return json({ state: JSON.parse(JSON.stringify(server)), viewer: {}, me });
  }) as typeof fetch;
  const store = await import(web("sila/store")) as Store;
  const { ensureState } = await import(web("live/state")) as Live;
  await ensureState();
  return { store, sent };
}

describe("a conversation opened is read (FD-119)", () => {
  it("every conversation with something unread for its reader sends the read", async () => {
    const off: string[] = [];
    const pairs = new Set(server.messages.map((m) => `${m.to}|${m.from}|${m.shipment ?? GENERAL}`));
    expect([...pairs].some((p) => p.endsWith(`|${GENERAL}`))).toBe(true);
    for (const pair of pairs) {
      const [to, from, shipment] = pair.split("|");
      const reader = Object.values(server.people).find((p) => p.org === to && !p.left);
      if (!reader) continue;
      const unread = messagesBetween(server, to, from, shipment).some((m) => m.to === to && !m.read);
      if (!unread) continue;
      const { store, sent } = await storeOf({ org: to, person: reader.id });
      store.readMessages({ org: to, person: reader.id }, from, shipment);
      await new Promise((r) => setTimeout(r, 0));
      if (!sent.some((u) => u.includes("/api/commands/readMessages"))) off.push(`${to} reading ${from} about ${shipment}`);
    }
    expect(off).toEqual([]);
  });
});
