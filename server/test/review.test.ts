import { beforeAll, describe, expect, it } from "vitest";
import { addPaper, joined, registerCompany as register, screened, takePaperNumber } from "@core/actions";
import { resetEnv } from "@core/env";
import { paperNumberDiffers, registrationNumberOk, reviewOf, reviewSummary } from "@core/review";
import { readFileSync } from "node:fs";
import type { State } from "@core/types";
import { installServerEnv } from "../src/core/env";
import { scenarioState } from "../src/core/fixtures";

// Sila checks a Kuwaiti company's registration itself, by fixed rules: the papers against what it registered, the same
// numbers under another company, the screening and the due diligence, each finding with its weight (high: it can't be
// right as given; medium: it needs a look). The reviewer reads the results and decides every application.

const pdf = (n: string) => ({ name: `${n}.pdf`, size: 40_000, sha256: n.padEnd(64, "0").replace(/[^0-9a-f]/g, "a").slice(0, 64) });
let st: State;
const brokerage = { kind: "broker" as const, name: "Fahaheel Clearing", cr: "CR 771020", city: "Fahaheel", email: "office@fahaheel.example", licence: "CB-2026-771", person: { name: "Yousef Al-Ali", role: "Licensed broker", email: "yousef@fahaheel.example" } };
const lines = (s: State, org: string) => reviewOf(s, s.verifications.find((v) => v.org === org && !v.person)!, "2026-10-06T08:00:00.000Z");
const states = (s: State, org: string) => Object.fromEntries(lines(s, org).map((c) => [c.key, c.state === "issue" ? c.severity : c.state]));

beforeAll(() => { resetEnv(); installServerEnv(); st = scenarioState("base"); });
// (a registration whose address its registrant confirmed: someone's company, signed in from that address)
const registerCompany = (...a: Parameters<typeof register>) => { const x = register(...a); joined(a[0], x); return x; };

describe("Sila's review of a brokerage's registration", () => {
  it("checks its papers against what it registered, as they come in", () => {
    const { org, person } = registerCompany(st, null, brokerage);
    const a = { org, person };
    // (registering makes no one a broker: the licence line waits on a broker giving their own, audit 228 KON-03)
    expect(states(st, org)).toMatchObject({ cr: "waiting", sig: "waiting", licence: "medium", unique: "pass", sanctions: "waiting", dd: "waiting" });
    // the registration paper with another number, then expired, then right
    addPaper(st, a, "CR", pdf("cr1"), { number: "CR 771021", validUntil: "2027-01-01T00:00:00.000Z" });
    expect(states(st, org).cr).toBe("high");
    expect(lines(st, org).find((c) => c.key === "cr")?.note.en).toBe("The paper says CR 771021; the company registered 771020");
    addPaper(st, a, "CR", pdf("cr2"), { number: "CR-771020", validUntil: "2026-09-30T00:00:00.000Z" });
    expect(states(st, org).cr).toBe("high");
    // the number as the ministry prints it, without the register's label the company typed before it (M32)
    addPaper(st, a, "CR", pdf("cr3"), { number: "771020", validUntil: "2027-09-30T00:00:00.000Z" });
    expect(states(st, org).cr).toBe("manual");
    addPaper(st, a, "CR", pdf("cr3"), { number: "cr771020", validUntil: "2027-09-30T00:00:00.000Z" });
    // right as registered and in date, which is all Sila can see: never a pass, as the ministry can't be asked; the
    // reviewer checks it by hand, told with whom
    expect(states(st, org).cr).toBe("manual");
    expect(lines(st, org).find((c) => c.key === "cr")?.note.en).toMatch(/Sila can't check it with the Ministry of Commerce and Industry: confirm the paper with the issuer$/);
  });

  it("weighs a paper that runs out within 60 days, as its holder is warned of it (audit t1-25)", () => {
    const { org, person } = registerCompany(st, null, { ...brokerage, name: "Wafra Clearing", cr: "CR 662011", licence: "CB-2026-662", email: "office@wafra-clearing.example", person: { ...brokerage.person, email: "owner@wafra-clearing.example" } });
    addPaper(st, { org, person }, "KCCI", pdf("kcci1"), { number: "KCCI-66201", validUntil: "2026-10-16T00:00:00.000Z" });
    expect(states(st, org).kcci).toBe("medium");
    expect(lines(st, org).find((c) => c.key === "kcci")?.note.en).toMatch(/^Runs out on .+, 10 days from now: ask for the renewed paper, or verify knowing it$/);
    addPaper(st, { org, person }, "KCCI", pdf("kcci2"), { number: "KCCI-66201", validUntil: "2027-01-04T00:00:00.000Z" });
    expect(states(st, org).kcci).toBe("manual");
  });

  it("says when another company on Sila holds the same registration or licence", () => {
    const { org } = registerCompany(st, null, { ...brokerage, name: "Fahaheel Clearing Again", email: "x@fahaheel2.example", person: { ...brokerage.person, email: "y@fahaheel2.example" } });
    expect(states(st, org).unique).toBe("high");
  });

  it("finds the same registration typed with Arabic-Indic digits and a register's label, and the same customs code (audit DAT-07)", () => {
    const { org } = registerCompany(st, null, { ...brokerage, name: "Fahaheel Clearing Arabic", cr: "س.ت ٧٧١٠٢٠", licence: "CB-2026-990", email: "x@fahaheel3.example", person: { ...brokerage.person, email: "y@fahaheel3.example" } });
    expect(states(st, org).unique).toBe("high");
    expect(lines(st, org).find((c) => c.key === "unique")?.note.en).toBe("Commercial registration 771020 is Fahaheel Clearing's on Sila");
    // two importers under one customs code: the code their declarations are filed under
    const trader = { kind: "trading" as const, name: "Jahra Foodstuff Trading", cr: "CR 66120", city: "Jahra", email: "office@jahra-food.example", licence: "IL-2026-4410", customsCode: "445120", person: { name: "Hessa Al-Mutairi", role: "Manager", email: "hessa@jahra-food.example" } };
    registerCompany(st, null, trader);
    const second = registerCompany(st, null, { ...trader, name: "Salmiya Fine Foods", cr: "CR 99001", licence: "IL-2026-7781", customsCode: "٤٤٥١٢٠", email: "office@salmiya-fine.example", person: { ...trader.person, email: "noor@salmiya-fine.example" } }).org;
    expect(states(st, second).unique).toBe("high");
    expect(lines(st, second).find((c) => c.key === "unique")?.note.en).toBe("Customs code 445120 is Jahra Foodstuff Trading's on Sila");
  });

  it("counts no registration nobody confirmed: another's numbers and name are checked against it only once it is (audit t2-02, t3-10)", () => {
    const squat = register(st, null, { ...brokerage, name: "Mangaf Clearing", cr: "CR 551199", licence: "CB-2026-551", email: "x@mangaf.example", person: { ...brokerage.person, email: "y@mangaf.example" } });
    expect(st.orgs[squat.org].unconfirmed).toBeTruthy();
    const real = registerCompany(st, null, { ...brokerage, name: "Mangaf Clearing Co", cr: "551199", licence: "CB-2026-552", email: "office@mangaf-clearing.example", person: { ...brokerage.person, email: "owner@mangaf-clearing.example" } });
    expect(st.orgs[real.org].unconfirmed).toBeUndefined();
    expect(states(st, real.org).unique).toBe("pass");
    // its registrant confirms after all: two companies hold one registration, and the review says so
    joined(st, squat);
    expect(states(st, real.org).unique).toBe("high");
  });

  it("tells the sender, as it tells the reviewer, when a paper's number isn't the one registered (audit t1-02)", () => {
    const o = { kind: "trading" as const, ids: { cr: "771020", importLicence: "2026/731905" } };
    expect(paperNumberDiffers(o, "IL", "2026/731950")).toBe("2026/731905");
    expect(paperNumberDiffers(o, "IL", "2026 / 731905")).toBeUndefined();
    expect(paperNumberDiffers(o, "CR", "س.ت ٧٧١٠٢٠")).toBeUndefined();
    expect(paperNumberDiffers(o, "KCCI", "123")).toBeUndefined();
    // the paper dialog reads the same fact before the paper is added
    expect(readFileSync(new URL("../../web/src/components/sila/paper-upload.tsx", import.meta.url), "utf8")).toMatch(/paperNumberDiffers\(me\.org, type, entered\.number\)/);
  });

  it("takes the paper's number as the one registered with one press, until Sila verifies the company (the owner's decision 9; final audit FC-01)", () => {
    const s = scenarioState("demo");
    const { org, person } = registerCompany(s, null, { ...brokerage, name: "Jahra Clearing", cr: "CR 771099", email: "office@jahra.example", licence: "CB-2026-799", person: { ...brokerage.person, email: "yousef@jahra.example" } });
    const a = { org, person };
    expect(paperNumberDiffers(s.orgs[org], "CR", "771090")).toBe("771099");
    takePaperNumber(s, a, "CR", "س.ت ٧٧١٠٩٠");
    expect(s.orgs[org].ids.cr).toBe("771090");
    expect(paperNumberDiffers(s.orgs[org], "CR", "771090")).toBeUndefined();
    takePaperNumber(s, a, "CBL", "CB-2026-790");
    expect(s.orgs[org].ids.brokerLicence).toBe("CB-2026-790");
    expect(() => takePaperNumber(s, a, "CR", "N/A")).toThrow(expect.objectContaining({ code: "bad_number" }));
    // verified, the number is locked: Sila's team changes it
    s.orgs[org].verified = "verified";
    expect(() => takePaperNumber(s, a, "CR", "771091")).toThrow(expect.objectContaining({ code: "number_locked" }));
  });

  it("takes as a registration number only what can be one: three letters or digits at least, one a digit", () => {
    for (const ok of ["771020", "CR 771020", "س.ت ٧٧١٠٢٠", "CB-2026-771", "KW/445120"]) expect(registrationNumberOk(ok), ok).toBe(true);
    for (const bad of ["", "-", "N/A", "none", "12", "CR", "٧٧"]) expect(registrationNumberOk(bad), bad).toBe(false);
  });

  it("passes the screening once it found nothing, and asks for a look at a possible match", () => {
    const org = Object.values(st.orgs).find((o) => o.name.en === "Fahaheel Clearing")!.id;
    screened(st, null, org, { name: "Fahaheel Clearing", matches: [] });
    expect(states(st, org).sanctions).toBe("pass");
    // the failures left: the second registration with its numbers, and no broker of its own who gave their licence
    const v = st.verifications.find((x) => x.org === org && !x.person)!;
    expect(reviewOf(st, v, "2026-10-06T08:00:00.000Z").filter((c) => c.state === "issue").map((c) => c.key)).toEqual(["licence", "unique"]);
    expect(reviewSummary(reviewOf(st, v, "2026-10-06T08:00:00.000Z"))).toMatchObject({ high: 1, medium: 1 });
    const twin = Object.values(st.orgs).find((o) => o.name.en === "Fahaheel Clearing Again")!.id;
    screened(st, null, twin, { name: "Fahaheel Clearing Again", matches: [{ list: "ofac", ref: "SDN-1", listed: "FAHAHEEL CLEARING AGAIN", words: [{ ours: "fahaheel", listed: "fahaheel", how: "same" }, { ours: "clearing", listed: "clearing", how: "same" }, { ours: "again", listed: "again", how: "same" }], unmatched: { ours: [], listed: [] } }] as never });
    expect(states(st, twin).sanctions).toBe("high");
  });

  it("reaches Sila's reviewers once every paper is given, and nothing decides it but the reviewer", () => {
    const { org, person } = registerCompany(st, null, { ...brokerage, name: "Jahra Clearing", cr: "CR 880011", licence: "CB-2026-880", email: "office@jahra.example", person: { ...brokerage.person, name: "Ali Al-Enezi", email: "ali@jahra.example" } });
    const v = () => st.verifications.find((x) => x.org === org && !x.person)!;
    const told = () => st.notices.filter((n) => n.ws === "admin" && /Jahra Clearing/.test(n.title.en));
    expect(v().ready).toBeUndefined();
    expect(told()).toEqual([]);
    const a = { org, person };
    addPaper(st, a, "CR", pdf("jcr"), { number: "CR 880011", validUntil: "2027-09-30T00:00:00.000Z" });
    addPaper(st, a, "CBL", pdf("jcbl"), { number: "CB-2026-881", validUntil: "2027-09-30T00:00:00.000Z" });
    addPaper(st, a, "SIG", pdf("jsig"), { number: "SIG-1" });
    expect(v().ready).toBeUndefined();
    addPaper(st, a, "KCCI", pdf("jkcci"), { number: "KCCI-1" });
    // complete: Sila's checks run on it now; the reviewers hear once they are in (the server's due diligence)
    expect(v()).toMatchObject({ state: "pending_review", ready: expect.any(String) });
    expect(v().checked).toBeUndefined();
    // a licence paper with another number weighs high; the application stays the reviewer's to decide
    expect(states(st, org).cbl).toBe("high");
    expect(st.orgs[org].verified).toBe("pending");
  });
});
