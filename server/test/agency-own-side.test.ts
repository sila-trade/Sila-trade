import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv, setEnv } from "@core/env";
import { usesHere } from "@core/gov";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import { fillAgencyDesks } from "../src/ops/columns";
import { freshDb } from "./db";

// Each sees its own and what is shared (the owner's decision on audit 228 KGV-14), held by the server: an agency's
// desk reads the documents its scheme reads and the invoice and packing list, never the rest customs has; customs'
// record of the file (who of its officers opened it, its notes, its review) and customs' officers stay customs'. Held
// for every agency's seat, its desk in preview and acting, over every file it is sent.

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { resetEnv(); ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); });
afterAll(async () => { resetEnv(); await close(); });

describe("an agency's desk reads its own side of the file", () => {
  for (const mode of ["preview", "act"] as const) {
    it(`its documents, never customs' record or officers (desks ${mode})`, async () => {
      // (the scenario loaded once; the desks switched as the server does on start: ops/columns.ts)
      setEnv({ agencyDesks: { pafn: mode, pai: mode } });
      if (mode === "preview") await loadScenario(pool, "demo"); else await fillAgencyDesks(pool);
      const seats = (await pool.query<{ id: string; org: string }>(`select id, org from people where org in (select id from orgs where kind = 'agency') and not "left"`)).rows;
      expect(seats.length).toBeGreaterThan(0);
      for (const p of seats) {
        const st = await projection(pool, { kind: "seat", ws: "agency", org: p.org, person: p.id });
        for (const s of st.shipments) {
          for (const id of s.docs) if (st.docs[id]) expect(usesHere(st, s, p.org, st.docs[id].type) ? "" : `${s.id} ${st.docs[id].type}`).toBe("");
          expect([s.customs.views, s.customs.notes, s.customs.reviewed ?? null]).toEqual([[], [], null]);
        }
        expect(Object.values(st.people).filter((x) => st.orgs[x.org]?.kind === "customs").map((x) => x.id)).toEqual([]);
      }
    });
  }
});
