import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv } from "@core/env";
import { canHandOwnership, changesSilaSeat, seatEndBlock, staffCan } from "@core/policy";
import { permsOf, silaOwner } from "@core/roles";
import { seed } from "@core/seed";
import { PERMS, type State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Sila's own seats and their permissions (the owner, 5 December; audit SEC-02): one owner holding every permission who
// can't be removed and hands the ownership over; seats added, changed and removed by someone holding "Manage admins",
// who never gives or takes a permission they don't hold, and never changes their own seat. Seats from before there were
// permissions keep what they did: every permission with the admin switch on, the everyday work without it.

const AT = "2026-10-01T09:00:00.000Z";
const mariam = { org: "sila", person: "p-mariam" }, omar = { org: "sila", person: "p-omar" }, fatima = { org: "gulf", person: "p-fatima" };
const SYSTEM = { org: "sila", person: "" };
let st: State;

/** A seat at Sila added by the owner with these permissions, signed in already. */
function seatWith(perms: (typeof PERMS)[number][], name = "Noura") {
  const id = COMMANDS.addMember(st, mariam, { name, email: `${name.toLowerCase()}@sila.example`, perms })!;
  delete st.people[id].invited;
  return { org: "sila", person: id };
}
const refusal = (f: () => unknown) => { try { f(); } catch (e) { return (e as { code?: string }).code; } return "allowed"; };

describe("the seats at Sila and what each may do", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); st = seed(AT); COMMANDS.fillOwner(st, SYSTEM, "p-mariam"); });

  it("keeps what seats did before: every permission with the admin switch, the everyday work without; none outside Sila", () => {
    expect(permsOf(st.people["p-mariam"], "operator")).toEqual([...PERMS]);
    expect(permsOf(st.people["p-omar"], "operator")).toEqual(["companies", "rules"]);
    expect(permsOf(st.people["p-fatima"], "trading")).toEqual([]);
    // a list on someone outside Sila gives them nothing
    expect(permsOf({ ...st.people["p-fatima"], perms: [...PERMS] }, "trading")).toEqual([]);
    expect(staffCan(st, fatima, "remove")).toBe(false);
  });

  it("refuses the rules editor what the audit found it could do, naming the permission; its everyday work stays", () => {
    // (SEC-02: any staff seat removed companies, deleted accounts, read Sila's e-mail)
    const why = (() => { try { COMMANDS.removeOrg(st, omar, "kap", "a test"); } catch (e) { return e as { code: string; reason?: { en: string } }; } })();
    expect(why?.code).toBe("no_permission");
    expect(refusal(() => COMMANDS.suspendOrg(st, omar, "kap", "a test"))).toBe("no_permission");
    expect(refusal(() => COMMANDS.deleteAccountOf(st, omar, "p-fatima", "asked"))).toBe("no_permission");
    expect(refusal(() => COMMANDS.decideRegChange(st, omar, "RC-x", "no_change", "nothing"))).toBe("no_permission");
    try { COMMANDS.suspendOrg(st, omar, "kap", "a test"); } catch (e) { expect((e as Error).message).toMatch(/Suspend and remove companies/); }
    // (the document rules are still the rules editor's)
    const rule = st.rules.find((r) => r.active)!.id;
    expect(refusal(() => COMMANDS.toggleRule(st, omar, rule))).toBe("allowed");
  });

  it("names its first admin owner at a start with none, once; never one without the admin switch", () => {
    expect(silaOwner(st)?.id).toBe("p-mariam");
    expect(st.audit[0].what.en).toBe("Mariam Al-Ali is Sila's owner, as its first admin");
    const lines = st.audit.length;
    COMMANDS.fillOwner(st, SYSTEM, "p-omar");
    expect(st.audit.length).toBe(lines);
    delete st.people["p-mariam"].owner;
    expect(refusal(() => COMMANDS.fillOwner(st, SYSTEM, "p-omar"))).toBe("not_admin");
  });

  it("adds a seat with the permissions it is given, recorded; the admin switch follows Manage admins", () => {
    const noura = seatWith(["ops", "mail"]);
    const p = st.people[noura.person];
    expect(permsOf(p, "operator")).toEqual(["mail", "ops"]);
    expect(p.admin).toBeUndefined();
    expect(st.audit[0].what.en).toBe("Noura's permissions at Sila: Sila's e-mail and Operations");
    const none = seatWith([], "Salem");
    expect(permsOf(st.people[none.person], "operator")).toEqual([]);
    expect(st.audit[0].what.en).toBe("Salem's permissions at Sila: none");
    COMMANDS.setPerms(st, mariam, none.person, ["admins"]);
    expect(st.people[none.person].admin).toBe(true);
    // the admin switch on a seat at Sila is that permission
    COMMANDS.setAccess(st, mariam, noura.person, { admin: true });
    expect(permsOf(st.people[noura.person], "operator")).toEqual(["admins", "mail", "ops"]);
  });

  it("never lets anyone give or take a permission they don't hold, nor change a seat holding more than they do", () => {
    const lead = seatWith(["admins", "ops"], "Lead");
    expect(refusal(() => COMMANDS.addMember(st, lead, { name: "Ali", email: "ali@sila.example", perms: ["mail"] }))).toBe("beyond_yours");
    const ali = COMMANDS.addMember(st, lead, { name: "Ali", email: "ali@sila.example", perms: ["ops"] })!;
    expect(refusal(() => COMMANDS.setPerms(st, lead, ali, ["ops", "mail"]))).toBe("beyond_yours");
    COMMANDS.setPerms(st, lead, ali, []);
    expect(permsOf(st.people[ali], "operator")).toEqual([]);
    // the rules editor holds "rules" and "companies", which the lead doesn't: their seat is out of the lead's reach
    expect(changesSilaSeat(st, lead, "p-omar")).toBe(false);
    expect(refusal(() => COMMANDS.setPerms(st, lead, "p-omar", []))).toBe("beyond_yours");
    expect(refusal(() => COMMANDS.removeMember(st, lead, "p-omar"))).toBe("beyond_yours");
    // nor deleting their account with fewer permissions than they hold
    const deleter = seatWith(["accounts"], "Deleter");
    expect(refusal(() => COMMANDS.deleteAccountOf(st, deleter, "p-omar", "asked"))).toBe("beyond_yours");
    // and nobody changes their own seat
    expect(refusal(() => COMMANDS.setPerms(st, lead, lead.person, ["admins", "ops", "mail"]))).toBe("own_access");
    // a seat without "Manage admins" changes none
    const ops = seatWith(["ops"], "Ops");
    expect(refusal(() => COMMANDS.setPerms(st, ops, ali, ["ops"]))).toBe("no_permission");
    expect(refusal(() => COMMANDS.addMember(st, ops, { name: "Huda", email: "huda@sila.example" }))).toBe("no_permission");
    // nor does anyone outside Sila
    expect(refusal(() => COMMANDS.setPerms(st, fatima, ali, ["ops"]))).toBe("not_sila");
  });

  it("keeps the owner: no one changes, removes or deletes them, nor do they close their own account", () => {
    const lead = seatWith(["admins", ...PERMS.filter((x) => x !== "admins")], "Lead");
    expect(refusal(() => COMMANDS.setPerms(st, lead, "p-mariam", []))).toBe("owner_stays");
    expect(refusal(() => COMMANDS.removeMember(st, lead, "p-mariam"))).toBe("owner_stays");
    expect(refusal(() => COMMANDS.deleteAccountOf(st, lead, "p-mariam", "asked"))).toBe("owner_stays");
    expect(refusal(() => COMMANDS.closeAccount(st, mariam))).toBe("owner_stays");
    expect(seatEndBlock(st, st.people["p-mariam"], "own")?.reason.en).toMatch(/hand ownership/);
  });

  it("hands the ownership over, by its owner, to someone signed in; the old owner stays an admin with every permission", () => {
    const invited = COMMANDS.addMember(st, mariam, { name: "Invited", email: "invited@sila.example", perms: [] })!;
    expect(canHandOwnership(st, mariam, invited)).toBe(false);
    expect(refusal(() => COMMANDS.handOwnership(st, mariam, invited))).toBe("owner_only");
    const noura = seatWith(["ops"]);
    expect(refusal(() => COMMANDS.handOwnership(st, noura, "p-omar"))).toBe("owner_only");
    COMMANDS.handOwnership(st, mariam, noura.person);
    expect(silaOwner(st)?.id).toBe(noura.person);
    expect(st.audit[0].what.en).toBe("Handed Sila's ownership to Noura");
    expect(permsOf(st.people[noura.person], "operator")).toEqual([...PERMS]);
    expect(st.people["p-mariam"].owner).toBeUndefined();
    expect(permsOf(st.people["p-mariam"], "operator")).toEqual([...PERMS]);
    // the new owner may now change the one before, who no longer changes the owner
    COMMANDS.setPerms(st, noura, "p-mariam", ["rules"]);
    expect(permsOf(st.people["p-mariam"], "operator")).toEqual(["rules"]);
    expect(refusal(() => COMMANDS.handOwnership(st, mariam, noura.person))).toBe("owner_only");
  });
});
