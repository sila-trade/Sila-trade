import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Diligenced } from "@core/actions";
import { accountOf, bicOf } from "@core/diligence";
import { resetEnv } from "@core/env";
import { kybStatus, UNCHECKED } from "@core/kyb";
import { reviewOf, reviewSummary } from "@core/review";
import { seed } from "@core/seed";
import type { DdCheck, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { readText } from "../src/diligence/extract";
import { vatOf } from "../src/registries/vies";

// A foreign supplier's four checks made by fixed rules: the registry from the extract's own text (or the EU's VAT
// register), the signatory named on the extract, the bank account by its digits and its bank's letter, the chamber of
// commerce from a chamber's certificate of origin. What the rules can't make says why, with its weight (high: it can't
// be right as given; medium: a look), and the supplier hears what would settle it. The checklist it gave is its
// application: Sila's reviewer decides it, and a changed bank account holds until the reviewer confirms the new one.

const AT = "2026-10-01T09:00:00.000Z";
const chen = { org: "ningbo", person: "p-chen" };
const mariam = { org: "sila", person: "p-mariam" };
const application = () => st.verifications.find((v) => v.org === "ningbo" && !v.person && v.state === "pending_review");
const pdf = (name: string) => ({ name, size: 48_000, sha256: "a".repeat(63) + name.length.toString(16).slice(-1), mime: "application/pdf" });
const given = { registryNo: "91330212MA2H000006", authority: "Ningbo Administration for Market Regulation", signatory: "Chen Wei", title: "Legal representative", iban: "6222 0210 0112 3456 789", bank: "Bank of Ningbo, BKNBCN2N" };
let st: State;
const nb = () => st.orgs.ningbo;
/** what the papers check found: each paper the company's own, these read with their number printed */
const papers = (read: string[], items: DdCheck["items"] = []): DdCheck => ({ key: "papers", state: items.length ? "found" : "clear", at: AT, source: { en: "", ar: "" }, note: { en: "", ar: "" }, read, ...(items.length ? { items } : {}) });
const ran = (r: Partial<Diligenced>, read: string[] = []) => COMMANDS.diligenced(st, null, "ningbo", { checks: [papers(read)], ...r });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => {
  resetEnv(); st = seed(AT);
  // Ningbo as a supplier Sila hasn't checked yet
  nb().kyb = { checks: UNCHECKED(), alerts: [] };
});

describe("the rules on a document's own text", () => {
  const lines = ["Zhejiang Administration for Market Regulation", "Business licence", "Unified social credit code\t91330000733796106P", "Name\tHangzhou Hikvision Digital",
    "Technology Co., Ltd.", "Legal representative\tHu", "Yangzhong", "Authorised officer"];
  const as = (name: string, registryNo: string, signatory: string) => readText(lines, { name: { en: name, ar: "" }, kyb: { checks: UNCHECKED(), alerts: [], given: { at: AT, registryNo, signatory } } });
  it("the number given, the company's name (without its legal form) and the signatory, across a wrapped cell", () => {
    expect(as("Hangzhou Hikvision Digital Technology Co., Ltd.", "9133 0000 7337 9610 6P", "Hu Yangzhong")).toEqual({ read: true, number: true, name: true, signatory: true });
  });
  it("another company's number or name, or a title for a name, is not on it", () => {
    expect(as("Zhejiang Dahua Technology Co., Ltd.", "91330000727215176K", "Fu Liquan")).toEqual({ read: true, number: false, name: false, signatory: false });
    expect(as("Hangzhou Hikvision Digital Technology Co., Ltd.", "91330000733796106P", "Authorised officer").signatory).toBe(false);
  });
  it("an Arabic name with its article, and Arabic-Indic digits, as printed", () => {
    const ar = readText(["شركة السنابل للمواد الغذائية", "رقم السجل ١٠١٠٤٤٥٥٦٦"], { name: { en: "Sanabel Foodstuff", ar: "شركة السنابل" }, kyb: { checks: UNCHECKED(), alerts: [], given: { at: AT, registryNo: "1010445566" } } });
    expect(ar).toMatchObject({ number: true, name: true });
  });
});

describe("the registers' and the banks' own forms", () => {
  it("the VAT number VIES is asked for: given as such, or by the member state's rule from the registration number", () => {
    expect(vatOf("552 100 554", "FR")).toEqual({ code: "FR", number: "96552100554" });
    expect(vatOf("556012-5790", "SE")).toEqual({ code: "SE", number: "556012579001" });
    expect(vatOf("0403.170.701", "BE")).toEqual({ code: "BE", number: "0403170701" });
    expect(vatOf("DE811198934", "DE")).toEqual({ code: "DE", number: "811198934" });
    expect(vatOf("HRB 1234", "DE")).toBeUndefined();
    expect(vatOf("91330000733796106P", "CN")).toBeUndefined();
  });
  it("a SWIFT code written in capitals, its country one Sila knows; the account's country by its IBAN or its SWIFT code", () => {
    expect(bicOf("Bank of Ningbo, BKNBCN2N")).toEqual({ bic: "BKNBCN2N", country: "CN" });
    expect(bicOf("Bank of China, Zhejiang branches")).toBeUndefined();
    expect(accountOf("6222 0210 0112 3456 789", "Bank of Ningbo, BKNBCN2N")).toMatchObject({ country: "CN", bic: "BKNBCN2N" });
    expect(accountOf("6222 0210 0112 3456 789", "Bank of Ningbo").problem?.en).toBe("Give the bank's SWIFT code beside an account number that isn't an IBAN");
    expect(accountOf("TR33 0006 1005 1978 6457 8413 26", "Ziraat Bankasi, TCZBTR2A")).toMatchObject({ country: "TR" });
    expect(accountOf("TR33 0006 1005 1978 6457 8413 26", "Barclays, BARCGB22").problem?.en).toMatch(/^The SWIFT code BARCGB22 is a bank in/);
  });
});

describe("a supplier's four checks, made by the rules", () => {
  /** a certificate of origin from a chamber, given by Ningbo on its file, not yet read */
  const coo = () => {
    const s = st.shipments.find((x) => x.id === "SF-26-0412")!, it = s.checklist.find((i) => i.type === "COO")!;
    const id = "DOC-COO-T1";
    st.docs[id] = { id, type: "COO", number: "CCPIT-NB-26-118204", shipment: s.id, issuer: "ningbo", submittedBy: "ningbo", person: "p-chen", at: AT, version: 1, fingerprint: "f", source: "link", date: AT,
      issuingBody: { en: "China Council for the Promotion of International Trade, Ningbo", ar: "مجلس الصين لتعزيز التجارة الدولية، نينغبو" }, issuedIn: "CN", file: pdf("coo.pdf") };
    Object.assign(it, { doc: id, state: "checked" });
    return id;
  };

  it("given: the bank waits for its letter to be read, the chamber for a chamber's certificate", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"), pdf("letter.pdf"));
    const k = nb().kyb!;
    expect(k.given).toMatchObject({ iban: "6222021001123456789", letter: expect.any(String), extract: expect.any(String) });
    expect(st.docs[k.given!.letter!]).toMatchObject({ type: "BANKREF", number: "6222021001123456789", issuingBody: { en: "Bank of Ningbo, BKNBCN2N" } });
    expect(k.checks.bank).toMatchObject({ state: "pending" });
    expect(k.checks.chamber).toMatchObject({ state: "missing", source: { en: "Made from the first certificate of origin a chamber of commerce in China issues for one of its shipments" } });
  });

  it("read: the registry and the signatory from the extract, the account from the bank's letter, the chamber from its certificate; Sila's reviewer verifies it, and it is told", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"), pdf("letter.pdf"));
    // its application, complete as given: Sila's checks run on it
    expect(application()).toMatchObject({ ready: expect.any(String) });
    const cert = coo();
    ran({ extract: { read: true, number: true, name: true, signatory: true }, letter: { read: true, account: true, name: true } }, [cert]);
    const k = nb().kyb!;
    expect(k.checks.registry).toMatchObject({ state: "ok", ref: "91330212MA2H000006", source: { en: expect.stringMatching(/^Ningbo Administration for Market Regulation, no\. 91330212MA2H000006: printed on the extract issued .*, under the company's name$/) } });
    expect(k.checks.signatory).toMatchObject({ state: "ok", source: { en: "Chen Wei, Legal representative: named on the registry extract" } });
    expect(k.checks.bank).toMatchObject({ state: "ok", source: { en: "6222021001123456789 · BKNBCN2N: an account in China in the company's name, on its bank's letter" } });
    expect(k.checks.chamber).toMatchObject({ state: "ok", ref: "CCPIT-NB-26-118204" });
    expect(st.audit.some((a) => a.who.en === "Sila's automatic checks" && /^Checked Ningbo Everbright Lighting by the fixed rules: /.test(a.what.en))).toBe(true);
    // every check passed, and nothing is decided by them: the reviewers hear the results are in
    expect(kybStatus(nb())).toBe("review");
    expect(k.since).toBeUndefined();
    expect(application()!.checked).toBeTruthy();
    expect(st.notices.some((n) => n.ws === "admin" && /^Ready to review: Ningbo Everbright/.test(n.title.en) && /^Sila's checks are in: /.test(n.body.en))).toBe(true);
    expect(reviewSummary(reviewOf(st, application()!))).toMatchObject({ high: 0, medium: 0 });
    COMMANDS.decideVerification(st, mariam, application()!.id, true, "");
    expect(kybStatus(nb())).toBe("verified");
    expect(nb().kyb!.since).toBeTruthy();
    // a supplier on links hears it by e-mail, with its link
    expect(st.mails.some((m) => m.to === "ningbo" && /^Your company is verified on Sila/.test(m.subject.en) && m.kind === "verification")).toBe(true);
  });

  it("a certificate not read, or from a body that isn't a chamber: the chamber waits", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"), pdf("letter.pdf"));
    const cert = coo();
    ran({ extract: { read: true, number: true, name: true, signatory: true } });
    expect(nb().kyb!.checks.chamber.state).toBe("missing");
    st.docs[cert].issuingBody = { en: "Ningbo Customs", ar: "جمارك نينغبو" };
    ran({ extract: { read: true, number: true, name: true, signatory: true } }, [cert]);
    expect(nb().kyb!.checks.chamber.state).toBe("missing");
  });

  it("what the extract doesn't carry weighs on the application, and the supplier hears what would settle it", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"), pdf("letter.pdf"));
    ran({ extract: { read: true, number: false, name: true, signatory: false }, letter: { read: true, account: false, name: true } });
    let k = nb().kyb!;
    expect(k.checks.registry).toMatchObject({ state: "missing", severity: "high", source: { en: "The registration number given, 91330212MA2H000006, isn't on the extract" } });
    expect(k.checks.signatory).toMatchObject({ state: "missing", severity: "medium", source: { en: "Chen Wei isn't named on the extract: give an extract that names who signs for the company" } });
    expect(k.checks.bank).toMatchObject({ state: "missing", severity: "high", source: { en: "The account given, 6222021001123456789, isn't on the bank's letter" } });
    const lines = reviewOf(st, application()!);
    expect(lines.filter((c) => c.state === "issue").map((c) => [c.key, c.severity])).toEqual(expect.arrayContaining([["registry", "high"], ["signatory", "medium"], ["bank", "high"]]));
    // the supplier hears what to give, with its link, once for what is new
    const told = () => st.mails.filter((m) => m.to === "ningbo" && /^What Sila needs to verify your company/.test(m.subject.en));
    expect(told()).toHaveLength(1);
    expect(told()[0]?.body?.en).toMatch(/^The registration number given, 91330212MA2H000006, isn't on the extract\. Chen Wei isn't named on the extract/);
    expect(told()[0]?.token).toBeTruthy();
    ran({ extract: { read: true, number: false, name: true, signatory: false }, letter: { read: true, account: false, name: true } });
    expect(told()).toHaveLength(1);
    ran({ extract: { read: false }, letter: { read: false } });
    k = nb().kyb!;
    // a scan: Sila can't read it, a look for the reviewer
    expect(k.checks.registry).toMatchObject({ severity: "medium", source: { en: "Sila couldn't read the extract's text (a scan or a photo): give the PDF the registry issued" } });
    expect(k.checks.bank).toMatchObject({ severity: "medium", source: { en: "Sila couldn't read the bank's letter (a scan or a photo): give the PDF the bank issued" } });
    expect(kybStatus(nb())).toBe("review");
  });

  it("an extract that is another company's file makes nothing and weighs high; the reviewer rejects it, and its buyers' files show why", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"), pdf("letter.pdf"));
    COMMANDS.diligenced(st, null, "ningbo", { checks: [papers([], [{ label: "Registry extract 91330212MA2H000006", paper: "EXTRACT", finding: "copied" }])], extract: { read: true, number: true, name: true, signatory: true } });
    const k = nb().kyb!;
    expect(k.checks.registry.state).not.toBe("ok");
    expect(k.checks.signatory.state).not.toBe("ok");
    // nothing refused it: it is the reviewer's, with the finding at the top
    expect(k.refused).toBeUndefined();
    const lines = reviewOf(st, application()!);
    expect(lines.find((c) => c.key === "paper-EXTRACT-copied")).toMatchObject({ state: "issue", severity: "high", note: { en: "Trade-registry extract: the same file another company gave Sila first" } });
    // verifying with what weighs high takes a reason; rejecting always does
    expect(() => COMMANDS.decideVerification(st, mariam, application()!.id, true, "")).toThrow(expect.objectContaining({ code: "no_reason" }));
    expect(() => COMMANDS.decideVerification(st, mariam, application()!.id, false, "")).toThrow(expect.objectContaining({ code: "no_reason" }));
    const id = application()!.id;
    COMMANDS.decideVerification(st, mariam, id, false, "The registry extract is another company's file");
    expect(kybStatus(nb())).toBe("refused");
    expect(nb().kyb!.refused?.reasons.map((r) => r.en)).toEqual(["The registry extract is another company's file"]);
    expect(st.shipments.find((x) => x.id === "SF-26-0412")!.events.some((e) => /^Sila couldn't verify Ningbo Everbright.*: The registry extract is another company's file$/.test(e.action.en))).toBe(true);
  });

  it("a refusal the checks made by themselves, before the reviewer decided every application, goes back to the reviewer", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"), pdf("letter.pdf"));
    for (const v of st.verifications.filter((x) => x.org === "ningbo")) v.state = "rejected";
    nb().kyb!.refused = { at: AT, reasons: [{ en: "The account number given isn't a valid IBAN", ar: "" }] };
    expect(kybStatus(nb())).toBe("review");
    ran({ extract: { read: true, number: true, name: true, signatory: true } });
    expect(nb().kyb!.refused).toBeUndefined();
    expect(application()).toMatchObject({ state: "pending_review", ready: expect.any(String) });
  });

  it("in the EU, the VAT register under its name makes the registry check", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"));
    ran({ vat: { number: "BE0403170701", valid: true, name: "SA ELECTRABEL", fits: true } });
    expect(nb().kyb!.checks.registry).toMatchObject({ state: "ok", ref: "VAT BE0403170701", source: { en: "EU VAT register (VIES): BE0403170701, valid, SA ELECTRABEL" } });
  });

  it("an account that isn't an IBAN comes with its bank's SWIFT code; an IBAN and a SWIFT code in two countries weighs high", () => {
    expect(() => COMMANDS.giveKyb(st, chen, { ...given, bank: "Bank of Ningbo" }, pdf("extract.pdf"))).toThrow(expect.objectContaining({ code: "account_bank" }));
    COMMANDS.giveKyb(st, chen, { ...given, iban: "TR02 0006 1005 1978 6457 8413 99", bank: "Barclays, BARCGB22" }, pdf("extract.pdf"));
    expect(reviewOf(st, application()!).find((c) => c.key === "bank")).toMatchObject({ state: "issue", severity: "high", note: { en: expect.stringMatching(/^The SWIFT code BARCGB22 is a bank in/) } });
    // an IBAN failing its own digits, too
    COMMANDS.giveKyb(st, chen, { ...given, iban: "SA00 1234 5678 9012 3456 7890", bank: "Al Rajhi Bank, RJHISARI" }, pdf("extract.pdf"));
    expect(reviewOf(st, application()!).find((c) => c.key === "bank")).toMatchObject({ state: "issue", severity: "high", note: { en: "The account number given, SA0012345678901234567890, isn't a valid IBAN" } });
    expect(nb().kyb!.refused).toBeUndefined();
  });

  it("a changed bank account holds, its bank's letter read beside it, until Sila's reviewer confirms the new account", () => {
    COMMANDS.giveKyb(st, chen, given, pdf("extract.pdf"), pdf("letter.pdf"));
    ran({ letter: { read: true, account: true, name: true } });
    expect(nb().kyb!.checks.bank.state).toBe("ok");
    expect(() => COMMANDS.changeDetails(st, chen, "bank", "Barclays, GB00 BARC 2000 0012 3456 78")).toThrow(expect.objectContaining({ code: "account_bank" }));
    COMMANDS.changeDetails(st, chen, "bank", "Bank of Hangzhou, HZCBCN2H, 6222 0210 0998 7654 321", pdf("letter-2.pdf"));
    let k = nb().kyb!;
    expect(k.checks.bank.state).toBe("suspended");
    expect(k.alerts[0]).toMatchObject({ kind: "bank", state: "open" });
    expect(kybStatus(nb())).toBe("hold");
    // the letter read, but not naming the new account: still held, saying why
    ran({ letter: { read: true, account: false, name: true } });
    k = nb().kyb!;
    expect(k.checks.bank).toMatchObject({ state: "suspended", source: { en: "The account given, 6222021009987654321, isn't on the bank's letter" } });
    ran({ letter: { read: true, account: true, name: true } });
    k = nb().kyb!;
    // the letter shows the new account in the company's name: still held, for the reviewer to confirm
    expect(k.checks.bank).toMatchObject({ state: "suspended", ref: "6222021009987654321", source: { en: expect.stringMatching(/^6222021009987654321 · HZCBCN2H: an account in China/) } });
    expect(k.alerts[0]).toMatchObject({ kind: "bank", state: "open" });
    COMMANDS.decideAlert(st, mariam, "ningbo", k.alerts[0].id, true, "The bank's letter shows the account in the company's name");
    expect(nb().kyb!.checks.bank.state).toBe("ok");
  });
});
