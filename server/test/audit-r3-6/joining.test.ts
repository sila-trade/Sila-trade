import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv, withEnv } from "@core/env";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import { eblReady } from "@core/kyb";
import { papersMissing } from "@core/policy";
import { handChecks } from "@core/review";
import { AGENCY_BODIES } from "@core/law";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

// Property 16, audit round 3, agent 6 (invariants.md I16-16 to I16-18): every kind of company through joining and
// verification: registration, refusal, giving its papers again, verified, a sanctions alert raised, cleared, confirmed
// (suspended), reinstated; and what each stage holds back until it is done.
// - a Kuwaiti importer and a brokerage act on no shipment until verified (policy.ts:1424, actions.ts:9684);
// - a foreign supplier, a forwarder or a line passes no eBL until verified (kyb.ts:186 eblReady: "an eBL passes only
//   between verified companies", Law 20/2014 Art. 9, 11 as policy.ts:1446 reads it);
// - an open alert holds nothing ("only a suspension holds a company": the owner's decision, RELEASES.md batch G);
//   a confirmed one suspends, and the server then refuses every act (execute.ts:96); reinstated, it acts again;
// - customs and the agencies are public bodies: never Sila's to suspend or remove (policy.ts:1362: "never a public
//   body"; CLAUDE.md: decisions stay with whoever owns them).

const AT = "2026-10-01T09:00:00.000Z";
let st: State, n = 0;
const sila = { org: "sila", person: "p-mariam" };
const PDF = (name: string) => ({ name, size: 48_000, sha256: (++n).toString(16).padStart(64, "0"), mime: "application/pdf" }) as never;
const refusal = (f: () => unknown) => { try { f(); return null; } catch (e) { return e instanceof Refused ? e.code : "other"; } };
/** a trade command held by the verification gate (actions.ts:9684), or let through to its own rules */
const gated = (org: string, person: string) => ["not_verified", "papers_missing"].includes(refusal(() => COMMANDS.acceptShipment(st, { org, person }, "SF-NONE")) ?? "");
const pending = (org: string) => st.verifications.find((v) => v.org === org && !v.person && v.state === "pending_review");

function givePapers(org: string, person: string) {
  for (const t of papersMissing(st, org)) COMMANDS.addPaper(st, { org, person }, t, PDF(`${t}.pdf`), { number: `${t}-${n}`, validUntil: "2028-01-01T00:00:00.000Z" } as never,
    t === "SIG" ? { signatories: ["Hamad Al-Bayan"] } : t === "CARRIAGE" ? { code: "ASLU" } : undefined);
}
function decide(org: string, approve: boolean) {
  const v = pending(org)!;
  COMMANDS.screened(st, null, org, { name: st.orgs[org].name.en, matches: [] });
  for (const c of handChecks(st, v)) if (!c.done) COMMANDS.checkByHand(st, sila, v.id, c.key);
  COMMANDS.decideVerification(st, sila, v.id, approve, approve ? "Checked with its issuers" : "The registry extract names another signatory", st.orgs[org].kyb ? "trader" : undefined, approve ? "" : "مستخرج السجل يذكر مفوّضاً آخر بالتوقيع");
}
function alertThen(org: string, confirm: boolean) {
  COMMANDS.screened(st, null, org, { name: st.orgs[org].name.en, matches: [{ list: "un", ref: "QDe.161", listed: st.orgs[org].name.en.toUpperCase(),
    words: [{ ours: st.orgs[org].name.en, listed: st.orgs[org].name.en.toUpperCase(), how: "same" }], unmatched: { ours: [], listed: [] }, countries: [], programs: [] }] } as never);
  const al = [...(st.orgs[org].kyb?.alerts ?? []), ...(st.orgs[org].alerts ?? [])].find((x) => x.state === "open");
  return { open: !!al, decide: () => COMMANDS.decideAlert(st, sila, org, al!.id, !confirm, confirm ? "The same company as listed" : "A namesake: another country and registration") };
}

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ now: () => Date.parse(AT) + 3_600_000 }); st = seed(AT); });

describe("I16-16: a Kuwaiti importer and a brokerage, from registration to reinstatement", () => {
  for (const kind of ["trading", "broker"] as const) it(kind === "trading" ? "an importer" : "a brokerage", () => {
    const { org, person } = COMMANDS.registerCompany(st, null, { kind, name: "Bayan Co.", cr: `CR 41${kind === "broker" ? 1 : 2}233`, city: "Kuwait", email: `info@bayan-${kind}.example`,
      licence: kind === "broker" ? "CBL-2026-0412" : "IL-2026-120044", ...(kind === "trading" ? { customsCode: "120044" } : {}), person: { name: "Hamad Al-Bayan", role: "Manager", email: `hamad@bayan-${kind}.example` } }) as { org: string; person: string };
    const seen: Record<string, unknown> = { registered: gated(org, person) };
    givePapers(org, person); seen.papersGiven = { held: gated(org, person), toReviewer: !!pending(org)?.ready };
    decide(org, false); seen.refused = { held: gated(org, person), state: st.orgs[org].verified };
    COMMANDS.addPaper(st, { org, person }, "CR", PDF("cr2.pdf"), { number: "CR 999", validUntil: "2028-01-01T00:00:00.000Z" } as never);
    seen.givenAgain = { held: gated(org, person), application: !!pending(org) };
    decide(org, true); seen.verified = gated(org, person);
    const a = alertThen(org, true); seen.alertOpen = { open: a.open, held: gated(org, person), suspended: !!st.orgs[org].suspended };
    a.decide(); seen.confirmed = { suspended: !!st.orgs[org].suspended };
    COMMANDS.suspendOrg(st, sila, org, null); seen.reinstated = { suspended: !!st.orgs[org].suspended, held: gated(org, person) };
    expect(seen).toEqual({ registered: true, papersGiven: { held: true, toReviewer: true }, refused: { held: true, state: "unverified" }, givenAgain: { held: true, application: true },
      verified: false, alertOpen: { open: true, held: false, suspended: false }, confirmed: { suspended: true }, reinstated: { suspended: false, held: false } });
  });
});

describe("I16-17: a foreign supplier, a forwarder and a line: no eBL until verified, none while suspended", () => {
  it("a foreign supplier, invited by its buyer, from its link to its account", () => {
    const org = COMMANDS.inviteOrg(st, { org: "gulf", person: "p-fatima" }, "Hanoi Lacquer Co.", "VN", "sales@hanoi-lacquer.example") as string;
    const person = `p-${org}`;
    COMMANDS.claimAccount(st, { org, person }, org, "Nguyen Van An");
    const seen: Record<string, unknown> = { claimed: eblReady(st, org) };
    const g = { registryNo: "0101234567", authority: "National Business Registration Portal, Viet Nam", signatory: "Nguyen Van An", title: "Director" };
    COMMANDS.giveKyb(st, { org, person }, g as never, PDF("extract.pdf"));
    seen.given = { ebl: eblReady(st, org), application: !!pending(org) };
    decide(org, false); seen.refused = { ebl: eblReady(st, org), refused: !!st.orgs[org].kyb?.refused };
    COMMANDS.giveKyb(st, { org, person }, { ...g, signatory: "Tran Thi Binh" } as never, PDF("extract2.pdf"));
    seen.givenAgain = { application: !!pending(org), refused: !!st.orgs[org].kyb?.refused };
    decide(org, true); seen.verified = eblReady(st, org);
    const a = alertThen(org, true); seen.alertOpen = { open: a.open, ebl: eblReady(st, org) };
    a.decide(); seen.confirmed = { ebl: eblReady(st, org), suspended: !!st.orgs[org].suspended };
    COMMANDS.suspendOrg(st, sila, org, null); seen.reinstated = eblReady(st, org);
    expect(seen).toEqual({ claimed: false, given: { ebl: false, application: true }, refused: { ebl: false, refused: true }, givenAgain: { application: true, refused: false },
      verified: true, alertOpen: { open: true, ebl: true }, confirmed: { ebl: false, suspended: true }, reinstated: true });
  });

  it("a forwarder, invited by name, registering from its link and giving its papers", () => {
    const org = COMMANDS.inviteOrg(st, { org: "gulf", person: "p-fatima" }, "Shuwaikh Freight Co.", "KW", "ops@shuwaikh-freight.example", "forwarder") as string;
    const person = `p-${org}`;
    COMMANDS.claimAccount(st, { org, person }, org, "Bader Al-Enezi");
    const seen: Record<string, unknown> = { claimed: eblReady(st, org) };
    givePapers(org, person); seen.papersGiven = { ebl: eblReady(st, org), application: !!pending(org) };
    decide(org, false); seen.refused = eblReady(st, org);
    COMMANDS.addPaper(st, { org, person }, "CR", PDF("cr2.pdf"), { number: "CR 7788", validUntil: "2028-01-01T00:00:00.000Z" } as never);
    seen.givenAgain = !!pending(org);
    decide(org, true); seen.verified = eblReady(st, org);
    const a = alertThen(org, true); a.decide(); seen.confirmed = eblReady(st, org);
    COMMANDS.suspendOrg(st, sila, org, null); seen.reinstated = eblReady(st, org);
    expect(seen).toEqual({ claimed: false, papersGiven: { ebl: false, application: true }, refused: false, givenAgain: true, verified: true, confirmed: false, reinstated: true });
  });

  it("a line and a bank, opened by Sila's team: verified as opened; an alert confirmed suspends, reinstatement lifts it", () => {
    for (const kind of ["carrier", "bank"] as const) {
      const org = COMMANDS.addOrg(st, sila, { kind, name: { en: kind === "bank" ? "Burgan Bank" : "Kuwait Line Co.", ar: kind === "bank" ? "بنك برقان" : "شركة خط الكويت" }, country: "KW", email: `desk@${kind}-new.example` } as never) as string;
      const seen: Record<string, unknown> = { opened: st.orgs[org].verified };
      const a = alertThen(org, true); seen.alertOpen = { open: a.open, suspended: !!st.orgs[org].suspended };
      a.decide(); seen.confirmed = !!st.orgs[org].suspended;
      COMMANDS.suspendOrg(st, sila, org, null); seen.reinstated = !!st.orgs[org].suspended;
      expect(seen, kind).toEqual({ opened: "verified", alertOpen: { open: true, suspended: false }, confirmed: true, reinstated: false });
    }
  });
});

describe("I16-18: customs and the agencies are public bodies, never Sila's to suspend or remove", () => {
  it("customs: neither suspended nor removed", () => {
    expect(refusal(() => COMMANDS.suspendOrg(st, sila, "kgac", "Testing"))).toBe("not_suspendable");
    expect(refusal(() => COMMANDS.removeOrg(st, sila, "kgac", "Testing"))).toBe("not_removable");
  });
  it("an agency: neither suspended nor removed", () => {
    const org = withEnv({ agencies: true }, () => COMMANDS.addOrg(st, sila, { kind: "agency", body: AGENCY_BODIES[0].id, email: `desk@${AGENCY_BODIES[0].id}.gov.kw` } as never)) as string;
    expect({ remove: refusal(() => COMMANDS.removeOrg(st, sila, org, "Testing")), suspend: refusal(() => COMMANDS.suspendOrg(st, sila, org, "Testing")) })
      .toEqual({ remove: "not_removable", suspend: "not_suspendable" });
  });
});
