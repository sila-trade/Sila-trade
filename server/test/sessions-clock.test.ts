import type { Pool } from "pg";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createSession, readSession } from "../src/auth/sessions";
import { sweepSignatures } from "../src/auth/signing";
import { refreshLists } from "../src/screening/screening";
import { freshDb } from "./db";

// A time is compared by the clock that wrote it. A session's times are the database's, read against the database's own
// clock: a server clock off the database's by minutes or hours neither ends a session early nor keeps one past its idle
// limit (final audit round 2, FB-117: a server 31 minutes ahead ended every customs and staff session on its first
// request, 13 hours ahead every session; one behind kept a customs seat idle past its 30 minutes). The same for every
// other time a limit is read from: a signature being made (the server's, which it signs), a sanctions list's last check
// (the database's).

let pool: Pool, close: () => Promise<void>, user: string;
beforeAll(async () => {
  ({ pool, close } = await freshDb());
  user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('clock@sessions.b2.example', 'Clock', now()) returning id")).rows[0].id;
});
afterEach(() => { vi.restoreAllMocks(); });
afterAll(async () => { await close?.(); });

const MIN = 60_000, HOUR = 60 * MIN;
const OFFSETS = [-13 * HOUR, -2 * HOUR, -31 * MIN, 0, 5 * MIN, 31 * MIN, 2 * HOUR, 13 * HOUR];

describe("FB-117: every limit read by the clock that wrote its time, whatever the other's", () => {
  for (const off of OFFSETS) it(`a server ${off / MIN} minutes off the database: a signature being made lives its hour, a sanctions list is fetched when due`, async () => {
    const real = Date.now();
    vi.useFakeTimers({ toFake: ["Date"], now: real + off });
    try {
      // (begun just now and 61 minutes ago by the server's clock, as beginSigning writes it)
      await pool.query("delete from signatures");
      for (const [id, ago] of [["s-now", 0], ["s-old", 61 * MIN]] as const) {
        await pool.query("insert into signatures (id, org, title, fields, digest, nonce, state, created_at) values ($1, 'o', 't', '{}', 'd', 'n', 'pending', $2)", [id, new Date(Date.now() - ago).toISOString()]);
      }
      await sweepSignatures(pool);
      expect((await pool.query("select id from signatures order by id")).rows.map((r) => r.id)).toEqual(["s-now"]);
      // (checked a minute ago, or a day and an hour ago, by the database, which writes it; failed a minute ago)
      await pool.query("delete from sanction_lists");
      await pool.query(`insert into sanction_lists (id, url, sha256, checked_at, error, error_at) values ('un', 'x', 'a', now() - interval '1 minute', null, null),
        ('eu', 'x', 'a', now() - interval '25 hours', null, null), ('ofac', 'x', 'a', now() - interval '25 hours', 'down', now() - interval '1 minute'),
        ('uk', 'x', 'a', now() - interval '25 hours', 'down', now() - interval '31 minutes')`);
      const asked: string[] = [];
      await refreshLists(pool, { urls: { un: "un", eu: "eu", ofac: "ofac", uk: "uk", us: "us" }, everyHours: 24, get: async (url) => { asked.push(url); return { status: 503, body: Buffer.from(""), type: "text/plain", url }; } }, { info: () => {}, warn: () => {} }, false, () => {});
      expect(asked.sort()).toEqual(["eu", "uk", "us"]);
    } finally { vi.useRealTimers(); }
  });


  for (const off of OFFSETS) it(`a server ${off / MIN} minutes off the database: fresh sessions live, idle ones end at their limit`, async () => {
    const real = Date.now.bind(Date);
    vi.spyOn(Date, "now").mockImplementation(() => real() + off);
    for (const strict of [true, false]) {
      const s = await createSession(pool, user, { mfaDone: true, strict });
      expect(await readSession(pool, s.token), `${strict ? "strict" : "trade"} fresh`).not.toBeNull();
      // idle 31 minutes by the database's clock: a strict seat (customs, Sila's staff) ends, a trade seat lives
      await pool.query("update sessions set last_seen_at = now() - interval '31 minutes' where id = $1", [s.id]);
      expect(!!(await readSession(pool, s.token)), `${strict ? "strict" : "trade"} idle 31 min`).toBe(!strict);
      if (!strict) {
        await pool.query("update sessions set last_seen_at = now() - interval '13 hours' where id = $1", [s.id]);
        expect(await readSession(pool, s.token), "trade idle 13 h").toBeNull();
      }
    }
  });
});
