import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import type { Ws } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { tx } from "../src/db/q";
import { queueWorkflowMails, RECIPIENT_HOURLY, SENDER_HOURLY } from "../src/mail/burst";
import { freshDb } from "./db";
import { deltaHolds, everyone } from "./delta";

// No bursts of e-mail: the same e-mail to the same address goes once in half an hour, a conversation e-mails once until
// it is read, an address gets a bounded number of Sila's e-mails an hour and a company has a bounded number sent for it.
// Past an hour's number an e-mail waits for the next hour and goes with the others held for that person, as one; the
// same e-mail again is held, never sent twice. The work itself goes on.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

const seat = (ws: Ws, org: string, person: string): Caller => ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws, actor: { org, person } });
const link = (shipment: string, org: string, person: string): Caller => ({ kind: "link", requestId: `REQ-${org}`, shipment, actor: { org, person } });
let k = 0;
// (every step: each company's screen brought up to date from the files it changed is its screen read again; delta.ts)
const run = async (c: Caller, name: string, args: unknown[]) => deltaHolds(pool, await everyone(pool), () => execute(pool, c, name as never, args, `burst-${k++}`));
/** what the outbox holds for these mails: going out, or held and why */
const fate = async (ids: string[]) => (await pool.query<{ status: string; held: string | null; batch: string | null; later: boolean }>("select status, payload->>'held' as held, payload->>'batch' as batch, next_at > now() as later from outbox where kind = 'mail' and ref = any($1) order by id", [ids])).rows;

describe("e-mail without bursts", () => {
  it("sends the same e-mail to the same address once in half an hour", async () => {
    const chen = link("SF-26-0412", "ningbo", "p-chen");
    const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
    const first = await run(chen, "updateDates", ["SF-26-0412", day(3), day(24)]);
    const again = await run(chen, "updateDates", ["SF-26-0412", day(4), day(25)]);
    expect(first.mails.length).toBeGreaterThan(0);
    expect((await fate(first.mails)).every((r) => r.status === "pending")).toBe(true);
    // news of its own minutes later (the dates moved again): it goes, never held as "the same" (audit UI-03)
    const second = await fate(again.mails);
    expect(second.length).toBe(again.mails.length);
    expect(second.some((r) => r.held === "same")).toBe(false);
    // the same e-mail again, its subject and body: in Sila, not in their inbox again
    const copies = await tx(pool, async (q) => {
      const ids = (await q.query<{ id: string }>("insert into mails (id, data, to_org, shipment, at) select id || '-again', data, to_org, shipment, at from mails where id = any($1) returning id", [first.mails])).rows.map((r) => r.id);
      await pool.query("update outbox set status = 'sent' where kind = 'mail' and ref = any($1)", [[...first.mails, ...again.mails]]);
      await queueWorkflowMails(q, ids, null);
      return ids;
    });
    expect((await fate(copies)).every((r) => r.status === "held" && r.held === "same")).toBe(true);
  });

  it("e-mails a conversation once until it is read, however many messages", async () => {
    const chen = link("SF-26-0412", "ningbo", "p-chen");
    const one = await run(chen, "sendMessage", ["gulf", { en: "The invoice is ready", ar: "The invoice is ready" }, "SF-26-0412"]);
    const two = await run(chen, "sendMessage", ["gulf", { en: "And the packing list", ar: "And the packing list" }, "SF-26-0412"]);
    const three = await run(chen, "sendMessage", ["gulf", { en: "Both are uploaded", ar: "Both are uploaded" }, "SF-26-0412"]);
    expect(one.mails.length).toBeGreaterThan(0);
    expect(two.mails).toEqual([]);
    expect(three.mails).toEqual([]);
    // read, the next message e-mails again
    await run(seat("trade", "gulf", "p-fatima"), "readMessages", ["ningbo", "SF-26-0412"]);
    const four = await run(chen, "sendMessage", ["gulf", { en: "One more thing", ar: "One more thing" }, "SF-26-0412"]);
    expect(four.mails.length).toBeGreaterThan(0);
  });

  it("holds an address's e-mails past its hourly number, and a company's past its own, for the next hour", async () => {
    const insert = (n: number, email: (i: number) => string, token?: (i: number) => string) => tx(pool, async (q) => {
      const ids: string[] = [];
      for (let i = 0; i < n; i++) {
        const id = `ML-BURST-${k}-${i}`;
        await q.query("insert into mails (id, data, version, to_org, at) values ($1, $2, 1, 'gulf', now())",
          [id, { id, at: new Date().toISOString(), to: "gulf", email: email(i), subject: { en: `Update ${k}-${i}`, ar: `Update ${k}-${i}` }, body: { en: "", ar: "" }, kind: "update", ...(token ? { token: token(i) } : {}) }]);
        ids.push(id);
      }
      k++;
      return ids;
    });
    // one address, many different e-mails in the hour
    const many = await insert(RECIPIENT_HOURLY + 5, () => "ops@burst-one.example");
    expect(await tx(pool, (q) => queueWorkflowMails(q, many, "org:burst-a"))).toBe(RECIPIENT_HOURLY);
    // (held past the hour's number, never dropped: they wait for the next hour, together, as one e-mail; audit t8-10)
    const waiting = (await fate(many)).filter((r) => r.held === "recipient");
    expect(waiting).toHaveLength(5);
    expect(waiting.every((r) => r.status === "pending" && r.later)).toBe(true);
    expect(new Set(waiting.map((r) => r.batch)).size).toBe(1);
    // one company, many addresses
    const wide = await insert(SENDER_HOURLY + 3, (i) => `p${i}@burst-wide.example`);
    expect(await tx(pool, (q) => queueWorkflowMails(q, wide, "org:burst-b"))).toBe(SENDER_HOURLY);
    expect((await fate(wide)).filter((r) => r.held === "sender" && r.status === "pending" && r.later)).toHaveLength(3);
    // Sila's own acts (a ban its staff record) tell everyone at once: no company's budget
    const told = await insert(SENDER_HOURLY + 3, (i) => `s${i}@burst-sila.example`);
    expect(await tx(pool, (q) => queueWorkflowMails(q, told, "org:sila"))).toBe(SENDER_HOURLY + 3);
    // a party by link is held past the hour's number like anyone: a busy shipping agent asked on many files gets the rest
    // at the next hour as one e-mail, each file's line with its own link (audit run 2 t8-04)
    const links = await insert(RECIPIENT_HOURLY + 5, () => "ops@burst-agent.example", (i) => `tok-burst-${i}`);
    expect(await tx(pool, (q) => queueWorkflowMails(q, links, "org:burst-c"))).toBe(RECIPIENT_HOURLY);
    expect((await fate(links)).filter((r) => r.held === "recipient" && r.status === "pending" && r.later)).toHaveLength(5);
    // Sila's own rounds have no sender budget
    const round = await insert(5, (i) => `r${i}@burst-round.example`);
    expect(await tx(pool, (q) => queueWorkflowMails(q, round, null))).toBe(5);
  });

  it("refuses the same person on a team twice", async () => {
    await expect(run(seat("trade", "gulf", "p-fatima"), "addMember", [{ name: "Fatima again", email: "FATIMA@gulfhorizon.example.com" }])).rejects.toMatchObject({ code: "refused" });
  });
});
