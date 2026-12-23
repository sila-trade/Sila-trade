import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Message } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { capsOf, olderMessages, projection, type Viewer } from "../src/core/projection";
import { freshDb } from "./db";

// A conversation reads back to its start (audit FB-118: the state carries a viewer's newest 1,000 messages across every
// conversation, and a thread past them read no further back: 2,336 of a 3,336-message thread were on no screen of
// either party). Its older messages come a page at a time, from the oldest the thread shows: every conversation read so,
// whole, each message once, and only the viewer's own, as its state reads them.

let pool: Pool, close: () => Promise<void>;
const T0 = Date.parse("2026-06-01T08:00:00.000Z");
/** a thread Gulf Horizon and Al-Mirqab wrote, past the window: on a file, about no file, and one written to a person */
const THREAD: Message[] = [];
beforeAll(async () => {
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  const file = (await pool.query<{ id: string }>("select id from shipments where importer = 'gulf' order by id limit 1")).rows[0].id;
  const n = capsOf({ kind: "seat", ws: "trade", org: "gulf", person: "p-fatima" }).messages + 700;
  for (let i = 0; i < n; i++) {
    const mine = i % 2 === 0;
    // (some at the same moment as the one before: the page's order is the time, then the id)
    const at = new Date(T0 + Math.floor(i / 3) * 60_000).toISOString();
    THREAD.push({ id: `MSG-O-${String(i).padStart(5, "0")}`, from: mine ? "gulf" : "mirqab", by: mine ? "p-fatima" : "p-khalid", to: mine ? "mirqab" : "gulf", at,
      text: { en: `message ${i}`, ar: `رسالة ${i}` }, read: true, ...(i % 5 === 0 ? {} : { shipment: file }), ...(i % 7 === 0 ? { toPerson: mine ? "p-mona" : "p-yousef" } : {}) } as Message);
  }
  for (let i = 0; i < THREAD.length; i += 500) {
    const part = THREAD.slice(i, i + 500);
    await pool.query(`insert into messages (id, data, from_org, to_org, by_person, to_person, shipment, at)
      select x.id, x.data, x.data->>'from', x.data->>'to', x.data->>'by', x.data->>'toPerson', x.data->>'shipment', (x.data->>'at')::timestamptz from jsonb_to_recordset($1::jsonb) as x(id text, data jsonb)`,
    [JSON.stringify(part.map((m) => ({ id: m.id, data: m })))]);
  }
});
afterAll(async () => { await close?.(); });

/** what the viewer may read of the thread, as its state reads messages */
const sees = (v: Viewer, m: Message) => v.kind === "seat"
  ? (m.from === v.org || m.to === v.org) && (!m.toPerson || m.toPerson === v.person || m.by === v.person)
  : m.shipment === v.shipment && (m.from === v.org || m.to === v.org);
const about = (m: Message, file?: string) => file === undefined || (file === "general" ? !m.shipment : m.shipment === file);

describe("a conversation, read back to its start", () => {
  it("its state carries the newest; the rest come a page at a time from its oldest, whole, each once, the viewer's own", async () => {
    const file = THREAD.find((m) => m.shipment)!.shipment!;
    const viewers: [Viewer, string][] = [
      [{ kind: "seat", ws: "trade", org: "gulf", person: "p-fatima" }, "mirqab"], [{ kind: "seat", ws: "trade", org: "gulf", person: "p-yousef" }, "mirqab"],
      [{ kind: "seat", ws: "broker", org: "mirqab", person: "p-khalid" }, "gulf"], [{ kind: "seat", ws: "broker", org: "mirqab", person: "p-mona" }, "gulf"],
    ];
    let pagesRead = 0;
    for (const [v, other] of viewers) for (const f of [undefined, "general", file]) {
      const st = await projection(pool, v);
      const want = THREAD.filter((m) => sees(v, m) && about(m, f)).map((m) => m.id).sort();
      const shown = st.messages.filter((m) => THREAD.some((t) => t.id === m.id) && about(m, f)).sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
      const got = shown.map((m) => m.id);
      let oldest = shown[0], more = true;
      while (more && oldest) {
        const page = await olderMessages(pool, v, { with: other, file: f, before: { at: oldest.at, id: oldest.id } });
        pagesRead++;
        got.push(...page.messages.map((m) => m.id));
        more = page.more;
        oldest = page.messages[page.messages.length - 1];
      }
      const label = `${v.kind === "seat" ? v.person : ""} with ${other} on ${f ?? "every file"}`;
      expect(got.length, label).toBe(new Set(got).size);
      expect([...got].sort(), label).toEqual(want);
    }
    // (the window held fewer than the thread: the pages were read)
    expect(pagesRead).toBeGreaterThan(viewers.length * 3);
  });

  it("a request link reads its file's conversation back to its start, and no other", async () => {
    const file = THREAD.find((m) => m.shipment)!.shipment!;
    const v: Viewer = { kind: "link", org: "mirqab", shipment: file, request: "REQ-OLDER" };
    const want = THREAD.filter((m) => sees(v, m)).map((m) => m.id).sort();
    const st = await projection(pool, v);
    const shown = st.messages.filter((m) => THREAD.some((t) => t.id === m.id)).sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
    const got = shown.map((m) => m.id);
    for (let oldest = shown[0], more = true; more && oldest;) {
      const page = await olderMessages(pool, v, { with: "gulf", file, before: { at: oldest.at, id: oldest.id } });
      got.push(...page.messages.map((m) => m.id));
      more = page.more; oldest = page.messages[page.messages.length - 1];
    }
    expect([...got].sort()).toEqual(want);
  });
});
