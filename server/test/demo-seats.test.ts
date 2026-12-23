import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { permsOf } from "@core/roles";
import { DEMO_SEATS, DEMO_SILA_PERMS, demoPerson, demoSeats } from "../src/demo/seats";

// The demo account holds one seat for each role (the owner, 17 December), and the demo packs are written for the
// companies of those seats: a seat renamed or a company changed in the cast fails here, not in the owner's run.
const P = createRequire(import.meta.url)("../../scripts/packs/demo-53-57.cjs");

describe("the demo account's seats", () => {
  const st = seed();
  it("one seat for each role, each a person of the cast, no company twice but customs and the agencies' bodies", () => {
    const { people, orgs } = demoSeats(st);
    expect(new Set(people).size).toBe(Object.keys(DEMO_SEATS).length);
    expect(orgs.size).toBe(people.length);
    const kind = (role: keyof typeof DEMO_SEATS) => { const o = st.orgs[st.people[DEMO_SEATS[role]].org]; return `${o.kind}/${o.profile ?? ""}`; };
    expect([kind("importer"), kind("supplier"), kind("forwarder"), kind("broker"), kind("bank"), kind("customs"), kind("sila")])
      .toEqual(["trading/importer", "trading/exporter", "trading/forwarder", "broker/", "bank/", "customs/", "operator/"]);
    // (the line and the two agents at arrival: carriers, by the modes they serve)
    expect(st.orgs[st.people[DEMO_SEATS.shippingAgent].org].modes).toEqual(["sea"]);
    expect(st.orgs[st.people[DEMO_SEATS.airCargoAgent].org].modes).toEqual(["air"]);
    // (customs' seat covers every post: the pre-arrival desk)
    expect(st.people[DEMO_SEATS.customs].post).toBeUndefined();
  });
  it("the demo packs name the seats' companies", () => {
    const name = (role: keyof typeof DEMO_SEATS) => st.orgs[st.people[DEMO_SEATS[role]].org].name.en;
    expect(P.SUPPLIER.name).toBe(name("supplier"));
    expect(P.SUPPLIER.email).toBe(st.orgs[st.people[DEMO_SEATS.supplier].org].email);
    expect(P.IMPORTER.name).toBe(name("importer"));
    expect(P.BANK.name).toBe(name("bank"));
    expect(P.S54.carrier.name).toBe(name("line"));
  });
  // its sign-in is published (demo / demo): no seat of it holds a staff permission beyond a reviewer's (FB-116)
  it("every seat holds no staff permission beyond the reviewer's, the Sila seat the reviewer's alone", () => {
    for (const id of Object.values(DEMO_SEATS)) {
      const p = demoPerson(st, id), held = permsOf(p, st.orgs[p.org].kind);
      expect(held.filter((x) => !DEMO_SILA_PERMS.includes(x)), id).toEqual([]);
      expect(p.owner, id).toBeFalsy();
    }
    expect(permsOf(demoPerson(st, DEMO_SEATS.sila), "operator")).toEqual([...DEMO_SILA_PERMS]);
  });
  it("a seat the cast doesn't have is an error", () => {
    expect(() => demoSeats({ people: {}, orgs: st.orgs })).toThrow(/not in the cast/);
  });
});
