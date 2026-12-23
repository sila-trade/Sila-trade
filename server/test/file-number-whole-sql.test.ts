import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { linksFile, namesFile } from "@core/engine";
import { linksFileSql, namesFileSql } from "../src/core/slice";
import { freshDb } from "./db";
import { IDS, linking, naming, neighbours } from "./file-numbers";

// The slice loads a deleted file's notices by the same rule the rules remove them by (audit FB-120: its LIKE loaded
// SF-26-100003's notices with SF-26-10000's, and the rules removed what was loaded): over every number and its
// neighbours, the SQL says what namesFile and linksFile say.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); });
afterAll(async () => { await close?.(); });

describe("a file's number, whole, in SQL as in the rules", () => {
  it("agrees with namesFile and linksFile on every number and its neighbours", async () => {
    const cases: [string, string, "text" | "href"][] = [];
    for (const id of IDS) for (const other of [id, ...neighbours(id)]) {
      for (const t of naming(other)) cases.push([t, id, "text"]);
      for (const h of linking(other)) cases.push([h, id, "href"]);
    }
    const { rows } = await pool.query<{ i: number; named: boolean; linked: boolean }>(
      `select c.i, ${namesFileSql("c.t", "c.id")} as named, ${linksFileSql("c.id")} as linked
         from unnest($1::text[], $2::text[]) with ordinality as c(t, id, i), lateral (select jsonb_build_object('href', c.t) as data) d`,
      [cases.map((c) => c[0]), cases.map((c) => c[1])]);
    const wrong = rows.filter((r) => { const [t, id, how] = cases[r.i - 1]; return how === "text" ? r.named !== namesFile(t, id) : r.linked !== linksFile(t, id); });
    expect(rows.length).toBe(cases.length);
    expect(wrong.map((r) => cases[r.i - 1].join(" · "))).toEqual([]);
  });
});
