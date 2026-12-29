import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { sharedAt, withdrawnAt } from "@core/brief";
import { ALL_POSTS } from "@core/customs-card";
import { lookupPage } from "@core/lookup";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { execute, type Caller } from "../src/core/execute";
import { loadScenario } from "../src/core/fixtures";
import { projection, type Viewer } from "../src/core/projection";
import { freshDb } from "./db";

// Customs' tab "Arriving, no access" (the owner, 5 December): files arriving that customs can't open. Those withdrawn by
// number alone; of those never shared, how many are expected at each post each day, no company, goods or number (audit
// 228 KGV-03).
// The importer withdraws customs' access to a file that had reached it (audit PRC-02): the file leaves customs' desk, and
// the desk keeps its number alone, "Access withdrawn", on the desk, in look-up and at its address (the owner, 5 December:
// not the file frozen, "access withdrawn" and nothing more).

const FILE = "SF-26-0389";
let pool: Pool, close: () => Promise<void>;
const importer: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "t", ws: "trade", actor: { org: "dhow", person: "p-saud" } };
// (customs' pre-arrival desk, every post's files; an officer at a post reads its own alone, audit 228 KGV-02)
const officer: Viewer = { kind: "seat", ws: "customs", org: "kgac", person: "p-noura" };
const atShuwaikh: Viewer = { kind: "seat", ws: "customs", org: "kgac", person: "p-fahad", post: "shuwaikh" };
let k = 0;
const share = (on: boolean) => execute(pool, importer, "setShared", [FILE, on], `withdrawn-${k++}`);

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("access withdrawn from customs", () => {
  it("leaves customs the file's number and post alone, on its desk and in look-up; the importer sees no such list", async () => {
    const before = await projection(pool, officer, { posts: ["all"] });
    expect(before.shipments.some((s) => s.id === FILE)).toBe(true);
    expect((before.noAccess ?? []).filter((w) => w.id === FILE)).toEqual([]);

    await share(false);
    const st = await projection(pool, officer, { posts: ["all"] });
    expect(st.shipments.some((s) => s.id === FILE)).toBe(false);
    expect(Object.values(st.docs).some((d) => d.shipment === FILE)).toBe(false);
    const row = st.noAccess?.find((w) => w.id === FILE);
    expect(row).toBeDefined();
    // (its number, its post, the day it arrives, the day access was withdrawn: nothing else of the file, no company)
    expect(Object.keys(row!).every((k) => ["id", "post", "eta", "withdrawnAt"].includes(k))).toBe(true);
    expect(row!.withdrawnAt).toBeTruthy();
    expect(withdrawnAt(st, ALL_POSTS).map((w) => w.id)).toContain(FILE);
    expect(withdrawnAt(st, "shuaiba").map((w) => w.id)).not.toContain(FILE);
    // look-up by its number finds it, as withdrawn; an agency's look-up never lists customs' withdrawn files
    expect(lookupPage(st, sharedAt(st, ALL_POSTS), FILE.toLowerCase(), false)!.data).toEqual({ files: [], withdrawn: [FILE] });
    expect(lookupPage(st, sharedAt(st, ALL_POSTS), FILE, true)!.data.withdrawn).toEqual([]);
    // the importer's own state carries no such list
    expect((await projection(pool, { kind: "seat", ws: "trade", org: "dhow", person: "p-saud" })).noAccess).toBeUndefined();
    // a change's read carries the list as a whole read does
    expect((await projection(pool, officer, { only: [FILE] })).noAccess?.map((w) => w.id)).toContain(FILE);
  });

  it("drops the line once the importer shares the file again", async () => {
    await share(true);
    const st = await projection(pool, officer, { posts: ["all"] });
    expect(st.shipments.some((s) => s.id === FILE)).toBe(true);
    expect((st.noAccess ?? []).map((w) => w.id)).not.toContain(FILE);
  });

  it("counts the arriving files never shared with customs by post and day alone, at the officer's own post", async () => {
    const st = await projection(pool, officer), own = await projection(pool, atShuwaikh);
    expect((st.expected ?? []).reduce((n, x) => n + x.n, 0)).toBeGreaterThan(0);
    for (const x of st.expected ?? []) {
      expect(Object.keys(x).sort()).toEqual(["day", "n", "post"]);
      expect(x.day).toMatch(/^\d{4}-\d\d-\d\d$/);
    }
    // (none of them is in the withdrawn list either: nothing names a file never shared)
    expect((st.noAccess ?? []).every((w) => !!w.withdrawnAt)).toBe(true);
    // (an officer at a post: its post's count alone, audit 228 KGV-02)
    expect((own.expected ?? []).every((x) => x.post === "shuwaikh")).toBe(true);
    expect(own.expected).toEqual((st.expected ?? []).filter((x) => x.post === "shuwaikh"));
    // an agency's desk gets no such list
    const agency = await projection(pool, { kind: "seat", ws: "agency", org: "pafn", person: "p-pafn" });
    expect(agency.noAccess).toBeUndefined();
    expect(agency.expected).toBeUndefined();
  });
});
