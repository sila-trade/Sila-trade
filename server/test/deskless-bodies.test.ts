import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { authorityOf, bodyShort, DESKS, type BodyId } from "@core/law";
import { ownFilePage } from "@core/own-page";
import { REQUIREMENTS, meets } from "@core/regulation";
import { factsOf } from "@core/engine";
import { tariffLines } from "@core/tariff";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Line, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// What the law asks of the goods reaches the party that must act before they ship (SHIP-READY section 3): over every
// tariff line, each body with no desk on Sila whose own rule the line meets (the Precious Metals Department's
// hallmarking, the antiquity's report, the printed matter's deposit, the Ministry of Information's, the Interior's and
// the Fire Force's approvals, the other agency the tariff marks) is on the importer's own page, in its rule's words,
// unless the checklist asks that rule's document (audit r2 FG-107). Customs' own rules, bans and the importer's licence
// are said elsewhere on the page (the declaration, the checks, its papers).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("the bodies with no desk, on the importer's page (r2 FG-107)", () => {
  it("every rule of a body with no desk that a line meets is on the importer's Agencies card", () => {
    const s = st.shipments.find((x) => x.importer === "gulf" && !x.cancelled)!;
    const person = Object.values(st.people).find((p) => p.org === "gulf")!.id;
    const missing: string[] = [];
    const codes = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines as [string][]).map((l) => l[0]);
    for (const code of codes) {
      const l = { ...(s.lines[0] ?? {}), hs: code, desc: { en: "goods", ar: "" }, origin: "CN" } as Line, k = tariffLines([l])?.[0];
      if (!k) continue;
      const owed = REQUIREMENTS.filter((r) => { const body = authorityOf(r.body);
        return body !== "kgac" && !(body in DESKS) && !r.doc && r.kind !== "prohibition" && r.kind !== "origin" && r.id !== "import-licence" && meets(r.when, k, factsOf(s)) === true; });
      if (!owed.length) continue;
      const f = { ...s, lines: [l] };
      const card = ownFilePage(st, f, "gulf", { org: "gulf", person }).customs.find((b) => b.id === "the agencies");
      const said = ((card?.card as { tests?: { en: string; ar: string }[] } | undefined)?.tests ?? []);
      for (const r of owed) {
        const who = bodyShort(authorityOf(r.body) as BodyId);
        const line = said.find((t) => t.en.includes(`(${who.en})`) && t.ar.includes(`(${who.ar})`));
        if (!card?.shown || !line || !line.en.includes(r.what.en) || !line.ar.includes(r.what.ar)) missing.push(`${code} ${r.id}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
