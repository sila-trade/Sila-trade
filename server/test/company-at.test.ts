import { beforeAll, describe, expect, it } from "vitest";
import { companyAt, foundOf, inviteBroker, inviteOrg, type CompanyRole } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Runs C2, N21 and N28: a supplier and a brokerage on Sila, named by e-mail, read as strangers on the form, and the
// importer signed an appointment naming an address. The form now asks the look-up (core companyAt, server
// /api/companies/at) before anything is signed; the act itself follows the same rule. Over every company in the demo, by
// its own address and by each of its people's: what the look-up finds is the company the act lands on.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const roleOf = (o: Org): CompanyRole | undefined => o.kind === "broker" ? "broker" : o.kind === "carrier" ? "carrier" : o.kind === "bank" ? "bank"
  : o.kind === "trading" && (o.profile === "exporter" || o.profile === "forwarder") ? o.profile : undefined;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("a company named by its e-mail", () => {
  it("the look-up and the act find the same company, by its own address and by its people's", () => {
    resetEnv(); setEnv({ now: () => Date.parse(AT) });
    const base = seed(AT);
    let n = 0;
    for (const o of Object.values(base.orgs).filter((x) => x.member && !x.removed && x.id !== imp.org)) {
      const role = roleOf(o);
      if (!role) continue;
      // (a carrier's or a bank's desk is its own mailbox; a trading company or a brokerage, its people's too)
      const mails = [o.email, ...(role === "carrier" || role === "bank" ? [] : Object.values(base.people).filter((p) => p.org === o.id && !p.left && p.email).map((p) => p.email!))].filter(Boolean);
      for (const mail of mails) {
        const st: State = structuredClone(base);
        const found = foundOf(companyAt(st, mail.toUpperCase(), role));
        expect(found?.id, `${o.id} by ${mail}`).toBe(o.id);
        expect(found?.name, o.id).toEqual(o.name);
        if (role === "exporter" || role === "forwarder") expect(inviteOrg(st, imp, "Typed Name", "CN", mail, role), `${o.id} by ${mail}`).toBe(o.id);
        if (role === "broker" && !o.suspended && !st.mandates.some((m) => m.importer === imp.org && m.broker === o.id && m.state === "active")) expect(inviteBroker(st, imp, "", mail), `${o.id} by ${mail}`).toBe(o.id);
        // (no second record made for it)
        expect(Object.keys(st.orgs).length, `${o.id} by ${mail}`).toBe(Object.keys(base.orgs).length);
        n++;
      }
    }
    expect(n).toBeGreaterThan(10);
  });

  it("a company not on Sila is never found as one: the form asks its name and country", () => {
    resetEnv(); setEnv({ now: () => Date.parse(AT) });
    const st = seed(AT);
    for (const o of Object.values(st.orgs).filter((x) => !x.member)) {
      const role = roleOf({ ...o, member: true });
      if (role) expect(foundOf(companyAt(st, o.email, role)), o.id).toBeUndefined();
    }
    expect(companyAt(st, "nobody@nowhere.example", "exporter")).toBeUndefined();
  });
});
