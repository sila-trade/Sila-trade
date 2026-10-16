import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { applicationComplete, leftFile } from "@core/policy";
import { handChecks, highOn } from "@core/review";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// What the compliance check of 16 Oct found, as rules: Sila's reviewer verifies only a complete application, each paper
// checked with its issuer first (who and when, on the record); another company by the same name weighs high; and a file
// whose documents went to other parties is cancelled, never deleted.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, mariam = { org: "sila", person: "p-mariam" };
let st: State;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = () => COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["100630000000"], share: false, broker: "mirqab", payment: "cad", collection: "dp", billKind: "swb" }) as string;
/** a bank the importer names on a file, which then claims its account on its link: its application, to decide */
const bankApplying = (email: string) => {
  const id = open();
  COMMANDS.nameBank(st, imp, id, { name: "Sila Test Bank", email, country: "KW" });
  const bank = st.shipments.find((s) => s.id === id)!.bank!;
  const person = Object.values(st.people).find((p) => p.org === bank)!.id;
  COMMANDS.claimAccount(st, { org: bank, person }, bank, "Mona Al-Fadhli");
  return { bank, person, v: () => st.verifications.find((x) => x.org === bank && !x.person && x.state === "pending_review")! };
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("verifying a company", () => {
  it("only once its application is complete, and each paper is checked with its issuer, with who and when", () => {
    const { bank, person, v } = bankApplying("tester@example.com");
    // nothing uploaded: a bank's licence and authority to sign are still to come
    expect(applicationComplete(st, v())).toBe(false);
    expect(() => COMMANDS.decideVerification(st, mariam, v().id, true, "")).toThrow(expect.objectContaining({ code: "incomplete" }));
    COMMANDS.addPaper(st, { org: bank, person }, "BANKLIC", pdf("banklic"), { number: "CBK-BL-26-0031", validUntil: "2027-06-30T00:00:00.000Z" }, { bic: "SILTKWKW" });
    COMMANDS.addPaper(st, { org: bank, person }, "AUTH", pdf("auth"), { number: "SILT-BR-2026-07" }, { signatories: ["Mona Al-Fadhli"] });
    expect(applicationComplete(st, v())).toBe(true);
    // complete, but its papers aren't checked with their issuers yet
    const papers = handChecks(st, v());
    expect(papers.map((c) => c.key)).toEqual(expect.arrayContaining(["Banking licence", "Authority to sign"]));
    expect(papers.every((c) => !c.done)).toBe(true);
    expect(() => COMMANDS.decideVerification(st, mariam, v().id, true, "")).toThrow(expect.objectContaining({ code: "not_checked" }));
    // only Sila's staff check them
    expect(() => COMMANDS.checkByHand(st, imp, v().id, handChecks(st, v())[0].key)).toThrow(expect.objectContaining({ code: "not_sila" }));
    for (const c of handChecks(st, v())) COMMANDS.checkByHand(st, mariam, v().id, c.key);
    expect(handChecks(st, v()).every((c) => c.done?.by === "p-mariam" && c.done.at === new Date(AT).toISOString())).toBe(true);
    expect(st.audit.filter((x) => /with its issuer$/.test(x.what.en))).toHaveLength(papers.length);
    const id = v().id;
    COMMANDS.decideVerification(st, mariam, id, true, "");
    expect(st.orgs[bank].verified).toBe("verified");
    expect(() => COMMANDS.checkByHand(st, mariam, id, "BANKLIC")).toThrow(expect.objectContaining({ code: "not_sila" }));
  });

  it("another company by the same name weighs high: verified only with the reviewer's reason", () => {
    const first = bankApplying("tester@example.com");
    const second = bankApplying("tester2@example.com");
    expect(first.bank).not.toBe(second.bank);
    expect(highOn(st, second.v())).toBeGreaterThan(0);
    COMMANDS.addPaper(st, { org: second.bank, person: second.person }, "BANKLIC", pdf("banklic2"), { number: "CBK-BL-26-0032", validUntil: "2027-06-30T00:00:00.000Z" }, { bic: "SILTKWKX" });
    COMMANDS.addPaper(st, { org: second.bank, person: second.person }, "AUTH", pdf("auth2"), { number: "SILT-BR-2026-08" }, { signatories: ["Mona Al-Fadhli"] });
    for (const c of handChecks(st, second.v())) COMMANDS.checkByHand(st, mariam, second.v().id, c.key);
    expect(() => COMMANDS.decideVerification(st, mariam, second.v().id, true, "")).toThrow(expect.objectContaining({ code: "no_reason" }));
    COMMANDS.decideVerification(st, mariam, second.v().id, true, "Two branches of the same bank, each licensed");
    expect(st.orgs[second.bank].verified).toBe("verified");
  });
});

describe("deleting a file", () => {
  it("while nothing on it went to anyone; once a document did, the file is cancelled instead", () => {
    const quiet = open();
    expect(leftFile(st, st.shipments.find((s) => s.id === quiet)!)).toBe(false);
    COMMANDS.deleteShipment(st, imp, quiet);
    expect(st.shipments.some((s) => s.id === quiet)).toBe(false);
    // a file shared with customs, and one whose documents went to the broker: both stay
    for (const id of ["SF-26-0398", "SF-26-0409"]) {
      const s = st.shipments.find((x) => x.id === id)!;
      expect(leftFile(st, s)).toBe(true);
      expect(() => COMMANDS.deleteShipment(st, { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer)!.id }, id))
        .toThrow(expect.objectContaining({ code: "documents_out" }));
    }
  });
});
