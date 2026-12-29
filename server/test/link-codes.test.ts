import { beforeEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { byLink } from "@core/policy";
import { partiesCard } from "@core/parties-card";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { linksFor } from "../src/core/link-codes";

const AT = "2026-11-10T08:00:00.000Z";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("a link's code is its addressee's alone (audit KSEC-06)", () => {
  it("every company sees each link's code only where it went to it, or it sends a bank its own", () => {
    for (const org of Object.keys(st.orgs)) for (const r of linksFor(st, org)) {
      const keeps = r.to === org || (r.from === org && st.orgs[r.to]?.kind === "bank");
      expect(!!r.token, `${org} ${r.id}`).toBe(keeps && !!st.requests.find((x) => x.id === r.id)!.token);
    }
  });

  it("on every file, the side that sent a link still sees where Sila e-mailed it, and never the party's page or a link to share", () => {
    let seen = 0;
    for (const s of st.shipments) for (const org of [s.importer, s.broker].filter((o): o is string => !!o)) {
      const person = Object.values(st.people).find((p) => p.org === org && !p.left);
      if (!person) continue;
      const v = { ...st, requests: linksFor(st, org) };
      for (const row of partiesCard(v, s, org, { org, person: person.id }, st.orgs[org].kind === "broker" ? "broker" : "trade", Date.parse(AT)).rows) {
        const r = row.data.request;
        if (!r || !byLink(st, row.data.org) || r.from !== org || !row.link) continue;
        seen++;
        expect(row.link.emailed, `${s.id} ${row.data.org}`).toBeTruthy();
        expect([row.link.token, row.link.seesWhat], `${s.id} ${row.data.org}`).toEqual([undefined, undefined]);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
