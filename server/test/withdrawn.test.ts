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

// Customs' tab "Arriving, no access" (the owner, 5 December): files arriving that customs can't open, never shared or
// withdrawn, by number and the companies on them alone.
// The importer withdraws customs' access to a file that had reached it (audit PRC-02): the file leaves customs' desk, and
// the desk keeps its number alone, "Access withdrawn", on the desk, in look-up and at its address (the owner, 5 December:
// not the file frozen, "access withdrawn" and nothing more).

const FILE = "SF-26-0389";
let pool: Pool, close: () => Promise<void>;
const importer: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "t", ws: "trade", actor: { org: "dhow", person: "p-saud" } };
const officer: Viewer = { kind: "seat", ws: "customs", org: "kgac", person: "p-fahad", post: "shuwaikh" };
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
    // (its number, its post, the day it arrives, the companies on it by name, the day access was withdrawn: nothing
    // else of the file)
    expect(Object.keys(row!).every((k) => ["id", "post", "eta", "importer", "exporter", "broker", "withdrawnAt"].includes(k))).toBe(true);
    expect(row!.withdrawnAt).toBeTruthy();
    expect(row!.importer?.en).toBeTruthy();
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

  it("lists the arriving files never shared with customs, by number and the companies on them, as not granted", async () => {
    const st = await projection(pool, officer, { posts: ["all"] });
    const never = (st.noAccess ?? []).filter((w) => !w.withdrawnAt);
    expect(never.length).toBeGreaterThan(0);
    for (const w of never) {
      expect(Object.keys(w).every((k) => ["id", "post", "eta", "importer", "exporter", "broker"].includes(k))).toBe(true);
      expect(w.importer?.en && w.exporter?.en && w.eta).toBeTruthy();
      // (and nothing of the file itself reaches customs: not the file, not one document)
      expect(st.shipments.some((s) => s.id === w.id)).toBe(false);
      expect(Object.values(st.docs).some((d) => d.shipment === w.id)).toBe(false);
    }
    // an agency's desk gets no such list
    expect((await projection(pool, { kind: "seat", ws: "agency", org: "pafn", person: "p-pafn" })).noAccess).toBeUndefined();
  });
});
