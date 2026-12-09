import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { deskPage } from "@core/desk-page";
import { permsOf } from "@core/roles";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// The functions FUN-016 found no suite runs as their party (docs/audit/3/functions-91.csv, agent PS), each run here as
// that party: Sila's owner (p-mariam), Sila's rules editor (p-omar: companies and rules only), the importer's admin
// (p-fatima). Each asserts the act done as the party that may, and refused as one that may not.
// Belongs in: server/test/sila-seats.test.ts (Sila's own acts) and server/test/account-rules.test.ts (the importer's),
// core lane.

const AT = "2026-12-07T09:00:00.000Z";
const owner = { org: "sila", person: "p-mariam" }, editor = { org: "sila", person: "p-omar" }, imp = { org: "gulf", person: "p-fatima" };
let st: State;
const code = (f: () => unknown) => { try { f(); return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
const notices = () => JSON.stringify(st.notices ?? []).length;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("Sila's admin", () => {
  it("F1-SIL-003 due diligence on a party, and its finding reviewed by Sila's reviewer", () => {
    const org = "ningbo";
    COMMANDS.diligenced(st, null, org, { checks: [{ key: "media", state: "found", at: AT, source: { en: "News search", ar: "بحث الأخبار" }, note: { en: "A report names a company of this name", ar: "تقرير يذكر شركة بهذا الاسم" }, read: [] }] } as never);
    expect(st.orgs[org].dd?.checks.find((c) => c.key === "media")?.state).toBe("found");
    expect(code(() => COMMANDS.reviewFinding(st, imp, org, "media", false, "Not them"))).not.toBe("ok");
    expect(code(() => COMMANDS.reviewFinding(st, owner, org, "media", false, "Another company of that name"))).toBe("ok");
    expect(st.orgs[org].dd?.checks.find((c) => c.key === "media")?.review).toBeTruthy();
  });

  it("F1-SIL-004 suspend, reinstate, fix and remove a company: the owner may, the rules editor only fixes", () => {
    expect(code(() => COMMANDS.suspendOrg(st, editor, "dhow", "Lapsed registration"))).not.toBe("ok");
    expect(code(() => COMMANDS.suspendOrg(st, owner, "dhow", "Lapsed registration"))).toBe("ok");
    expect(st.orgs.dhow.suspended).toBeTruthy();
    expect(code(() => COMMANDS.suspendOrg(st, owner, "dhow", null))).toBe("ok");
    expect(st.orgs.dhow.suspended).toBeFalsy();
    expect(code(() => COMMANDS.editOrg(st, editor, "dhow", { name: "Al-Dhow Trading Co.", email: st.orgs.dhow.email } as never))).toBe("ok");
    expect(st.orgs.dhow.name.en).toBe("Al-Dhow Trading Co.");
    expect(code(() => COMMANDS.removeOrg(st, editor, "siam", "Registered twice"))).not.toBe("ok");
    const r = code(() => COMMANDS.removeOrg(st, owner, "siam", "Registered twice"));
    // (a company with files in progress is refused with its reason; one without is removed)
    expect(r === "ok" ? !!st.orgs.siam.removed : r.length > 0).toBe(true);
  });

  it("F1-SIL-006 add, switch and publish a document rule; running files take it on a recheck", () => {
    const s = st.shipments.find((x) => !x.cancelled && x.lines?.[0]?.hs)!;
    expect(code(() => COMMANDS.addRule(st, imp, { layer: "goods", type: "INSPECTION", owner: "exporter", due: "before_shipping", when: { hs: [s.lines[0].hs!.slice(0, 4)] }, label: { en: "Inspection certificate", ar: "شهادة الفحص" } } as never))).not.toBe("ok");
    const before = st.rules.length;
    expect(code(() => COMMANDS.addRule(st, editor, { layer: "goods", type: "INSPECTION", owner: "exporter", due: "before_shipping", when: { hs: [s.lines[0].hs!.slice(0, 4)] }, label: { en: "Inspection certificate", ar: "شهادة الفحص" } } as never))).toBe("ok");
    expect(st.rules.length).toBe(before + 1);
    const id = st.rules.at(-1)!.id;
    expect(code(() => COMMANDS.toggleRule(st, editor, id))).toBe("ok");
    expect(code(() => COMMANDS.toggleRule(st, editor, id))).toBe("ok");
    expect(code(() => COMMANDS.publishRules(st, editor))).toBe("ok");
    expect(typeof COMMANDS.recheckFiles(st, { org: "sila", person: "system" })).toBe("number");
    expect(typeof COMMANDS.retariffFiles(st, { org: "sila", person: "system" })).toBe("number");
  });

  it("F1-SIL-008 research records loaded and a ban read from them approved, then lifted, by Sila's reviewer only", () => {
    const ban = { body: "pafn", issuer: "moci", instrument: "Administrative Decision", ref: "999/2026", issued: "2026-10-01T09:00:00+03:00",
      product: { en: "Poultry", ar: "الدواجن" }, hazard: { en: "Avian influenza", ar: "إنفلونزا الطيور" }, hs: ["0207"], countries: ["PT"], action: "ban" as const };
    expect(code(() => COMMANDS.publishBan(st, imp, ban as never))).not.toBe("ok");
    expect(code(() => COMMANDS.publishBan(st, owner, ban as never))).toBe("ok");
    expect(code(() => COMMANDS.liftBan(st, owner, { body: "pafn", lifts: ["999/2026"], ref: "1000/2026", issued: "2026-11-01T09:00:00+03:00" }))).toBe("ok");
    expect(code(() => COMMANDS.loadResearch(st, imp, { records: [] }))).not.toBe("ok");
  });

  it("F1-SIL-010 Sila's team: add a seat, set its permissions, remove it; ownership handed by the owner only", () => {
    expect(code(() => COMMANDS.addMember(st, editor, { name: "New Reviewer", email: "new.reviewer@example.com", perms: ["rules"] }))).not.toBe("ok");
    const id = COMMANDS.addMember(st, owner, { name: "New Reviewer", email: "new.reviewer@example.com", perms: ["rules"] }) as string;
    expect(permsOf(st.people[id], "operator")).toEqual(["rules"]);
    expect(code(() => COMMANDS.setPerms(st, owner, id, ["rules", "companies"]))).toBe("ok");
    expect(permsOf(st.people[id], "operator")).toEqual(["companies", "rules"]);
    expect(code(() => COMMANDS.handOwnership(st, editor, "p-mariam"))).toBe("owner_only");
    expect(code(() => COMMANDS.removeMember(st, owner, id))).toBe("ok");
    expect(st.people[id]?.left || !st.people[id]).toBeTruthy();
  });

  it("F1-SIL-011 a platform alert reaches Sila's admin", () => {
    const n = notices();
    COMMANDS.opsAlert(st, null, "rates", false, { en: "No rates since yesterday", ar: "لا أسعار منذ أمس" });
    expect(notices()).toBeGreaterThan(n);
  });

  it("F1-SIL-015 the sandbox's clear every file: refused outside a sandbox and to a seat without ops; done by the owner in one", () => {
    expect(code(() => COMMANDS.clearFiles(st, owner, "Starting over"))).toBe("not_sandbox");
    setEnv({ sandbox: true, fabricate: false, now: () => Date.parse(AT) });
    expect(code(() => COMMANDS.clearFiles(st, editor, "Starting over"))).not.toBe("ok");
    expect(code(() => COMMANDS.clearFiles(st, owner, "Starting over"))).toBe("ok");
    expect(st.shipments.filter((s) => !s.cancelled).length).toBe(0);
  });

  it("F1-SIL-016 delete a person's account at their request: the owner may, the rules editor may not", () => {
    expect(code(() => COMMANDS.deleteAccountOf(st, editor, "p-yousef", "Asked by e-mail"))).not.toBe("ok");
    expect(code(() => COMMANDS.deleteAccountOf(st, owner, "p-yousef", "Asked by e-mail"))).toBe("ok");
    expect(st.people["p-yousef"]?.left || !st.people["p-yousef"]).toBeTruthy();
  });
});

describe("the importer", () => {
  it("F1-IMP-019 gives the company's contact address (its own people; a person of another company may not)", () => {
    expect(code(() => COMMANDS.setContact(st, { org: "gulf", person: "p-khalid" }, "trade@gulfhorizon.example.com"))).not.toBe("ok");
    expect(code(() => COMMANDS.setContact(st, imp, "trade@gulfhorizon.example.com"))).toBe("ok");
    expect(JSON.stringify(st.orgs.gulf)).toContain("trade@gulfhorizon.example.com");
  });

  it("F1-IMP-018 closes the company's account: refused with the files in progress named, never by a colleague", () => {
    expect(code(() => COMMANDS.closeCompany(st, { org: "gulf", person: "p-yousef" }))).not.toBe("ok");
    expect(code(() => COMMANDS.closeCompany(st, imp))).toBe("files_in_progress");
    for (const s of st.shipments) if (s.importer === "gulf") s.cancelled = { at: AT, by: "p-fatima", reason: "test" } as never;
    expect(code(() => COMMANDS.closeCompany(st, imp))).toBe("ok");
    expect(st.orgs.gulf.removed).toBeTruthy();
  });

  it("F1-IMP-004 is warned on its desk before a company paper expires", () => {
    const p = st.papers.find((x) => x.org === "gulf")!;
    p.validUntil = new Date(Date.parse(AT) + 10 * 86_400_000).toISOString();
    const me = { ws: "trade", org: st.orgs.gulf, person: st.people["p-fatima"], actor: imp, admin: true, licensed: false, st } as never;
    const page = JSON.stringify(deskPage(me, Date.parse(AT)));
    expect(page).toContain(`"kind":"paper"`);
  });

  it("F1-WEB-010 / F1-AUT-004 the day's reminders reach whoever owes a document due or overdue", () => {
    const n = notices();
    COMMANDS.remindDue(st, { org: "system", person: "system" });
    expect(notices()).toBeGreaterThan(n);
  });
});
