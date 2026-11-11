import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { bankCalls, answersCall, dueFrom } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { isOpen, plainError } from "@core/engine";
import { pageNames, pageThings, partyFilePage, stepsLead } from "@core/file-page";
import { declarationSheetPage } from "@core/declaration-page";
import { isLicensed } from "@core/roles";
import { metaLine, pageSeen, stepSeen } from "@core/page";
import { planBi } from "@core/plan";
import { viewFor } from "@core/view";
import { saidTwiceOnPage } from "@core/workflow/text-props";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The collecting bank's page as data (file-page.ts): while its lead step is the collection's step in hand, the list
// leads the page with it and nothing above names that step again; finished, the lead says its part is done, never its
// last act a second time (RUN-PLAN D425, found by the walks' file-page check).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const eta = new Date(Date.parse(AT) + 20 * 86_400_000).toISOString(), etd = new Date(Date.parse(AT) + 2 * 86_400_000).toISOString();

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

/** The collecting bank's page, as the bank reads it now, in both languages. */
function bankPage(id: string, bank: string) {
  const v = viewFor(st, bank), p = Object.values(v.people).find((x) => x.org === bank)!, s = v.shipments.find((x) => x.id === id)!;
  const me = { ws: "trade", org: v.orgs[bank], person: p, actor: { org: bank, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planBi>[1];
  const lead = planBi(s, me, Date.parse(AT));
  const page = partyFilePage(v, s, bank, me.actor, lead);
  const names = pageNames(st, s);
  return { lead, led: stepsLead(v, s, bank, me.actor, lead.step), page, twice: (["en", "ar"] as const).map((l) => saidTwiceOnPage(pageSeen(page, l), names, pageThings(s))).filter(Boolean) };
}

describe("the collecting bank's page says its step once", () => {
  it("against acceptance: present, the draft to fall due, remit, and its part done", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["100630000000"], share: true, broker: "mirqab", payment: "cad", collection: "da", billKind: "swb" } as never) as string;
    const s0 = file(id);
    if (s0.awaitingBroker && s0.brokerAskedAt) COMMANDS.acceptShipment(st, { org: s0.awaitingBroker, person: Object.values(st.people).find((p) => p.org === s0.awaitingBroker && !p.left)!.id }, id);
    COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA")!.key, pdf("PROFORMA"), "link", undefined, { number: "PI-1", date: AT.slice(0, 10), currency: "USD", total: 30000 } as never);
    COMMANDS.nameBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" });
    const bank = file(id).bank!;
    st.orgs[bank].verified = "verified";
    const desk = { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id };
    COMMANDS.setCollectionTerms(st, supplier, id, { account: "IN12 3456", charges: "drawer", protest: false, onUnpaid: "hold", tenor: { days: 60, from: "sight" } } as never);
    COMMANDS.answerCollection(st, desk, id, true, "STB-COL-2");
    const calls = bankCalls(st, file(id));
    for (const i of file(id).checklist.filter((x) => (calls.some((t) => answersCall(t, x.type)) || x.type === "BOE") && isOpen(x) && x.owner === "ningbo"))
      COMMANDS.submitDocument(st, supplier, id, i.key, pdf(i.type), "link", { dates: { etd, eta } } as never, { number: `${i.type}-1`, currency: "USD", total: 30000, ...(i.type === "BL" ? { consignee: "gulf" } : {}), ...(i.type === "HEALTH" ? { verifyRef: "V-1" } : {}) } as never);
    for (const i of file(id).checklist.filter((x) => calls.some((t) => answersCall(t, x.type)) && x.state === "needs_correction")) { i.state = "checked"; delete i.reason; }
    file(id).checks = file(id).checks.filter((c) => c.state !== "fail");
    COMMANDS.presentAsTheyAre(st, supplier, id);
    const set = (st.bankSets ?? []).find((x) => x.shipment === id)!;
    COMMANDS.receiveOriginals(st, desk, id, set.id);

    // to present: the list leads with its present step, the lead's lines open it
    let p = bankPage(id, bank);
    expect(p.lead.step).toBe("present");
    expect(p.led).toBe(true);
    expect(p.page.find((b) => b.id === "the step leading the page")!.shown).toBe(false);
    expect(p.twice).toEqual([]);

    // accepted: the draft's maturity is the step in hand; nothing above repeats the acceptance
    const d = dueFrom(st, set);
    COMMANDS.sendAdvice(st, desk, id, set.id, undefined, { number: "STB-P-2", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 30000 } as never);
    COMMANDS.recordBankAct(st, desk, id, set.id, "accepted", "STB-A-2", "", [], { maturity: new Date(Date.parse(AT) + 60 * 86_400_000).toISOString() } as never);
    p = bankPage(id, bank);
    expect(p.lead.step).toBe("draft");
    expect(p.led).toBe(true);
    expect(p.twice).toEqual([]);

    // paid at maturity: the remittance is the step in hand
    setEnv({ now: () => Date.parse(AT) + 61 * 86_400_000 });
    COMMANDS.recordBankAct(st, desk, id, set.id, "paid", "STB-PD-2");
    p = bankPage(id, bank);
    expect(p.lead.step).toBe("remit");
    expect(p.led).toBe(true);
    expect(p.twice).toEqual([]);

    // remitted: the lead says the bank's part is done, the list says each act with its reference
    COMMANDS.recordBankAct(st, desk, id, set.id, "remitted", "STB-REM-2");
    p = bankPage(id, bank);
    expect(p.lead.title.en).toBe("Your part on this file is done");
    expect(p.twice).toEqual([]);
  });
});

describe("what a page's checks read", () => {
  it("who does a step names parties: never compared with the page's sentences (the full walk, 11 November)", () => {
    const b = (en: string) => ({ en, ar: en });
    const seen = pageSeen([
      { id: "lead", shown: true, title: b("Add the delivery order from the airline's cargo agent"), line: b("It releases the goods to you.") },
      { id: "guide", shown: true, steps: [{ key: "arrival", name: b("Arrival"), done: b("Arrived"), state: "current", by: b("By the airline's cargo agent"), text: [], always: true }] },
    ], "en");
    expect(seen.find((x) => x.where === "guide: arrival: by")).toMatchObject({ named: true, lines: [] });
    expect(saidTwiceOnPage(seen, [])).toBeUndefined();
  });
});

describe("a finished step's line", () => {
  it("what it ended as, its reference, its day, then what goes with it, one way everywhere (page.ts metaLine)", () => {
    const day = (iso: string) => iso.slice(0, 10);
    expect(metaLine({ status: { en: "Returned unpaid", ar: "أُعيدت دون سداد" }, ref: "QB-R-1", at: "2026-11-11T09:00:00.000Z", extra: { en: "matures 10 Jan 2027", ar: "تستحق 10 يناير 2027" } }, "en", day))
      .toBe("Returned unpaid · QB-R-1 · 2026-11-11 · matures 10 Jan 2027");
    expect(metaLine({ at: "2026-11-11T09:00:00.000Z" }, "ar", day)).toBe("2026-11-11");
  });
});

describe("the broker's declaration sheet as data", () => {
  it("each step says its own part, the approval its signer and day on one line, and nothing twice in either language", () => {
    const s = st.shipments.find((x) => !!x.broker && x.declaration.state === "approved" && !!x.declaration.approvedBy)!;
    const who = Object.values(st.people).find((p) => p.org === s.broker && isLicensed(p))!;
    const page = declarationSheetPage(st, s, { org: s.broker!, person: who.id });
    const steps = page.find((x) => x.id === "the declaration's steps")!.steps!;
    expect(steps.map((x) => [x.key, x.state])).toEqual([["sign", "done"], ["file", "current"], ["release", "later"]]);
    const signer = st.people[s.declaration.approvedBy!].name;
    expect(metaLine(steps[0].meta!, "en", (iso) => iso.slice(0, 10))).toBe(`${signer.en} · ${s.declaration.approvedAt!.slice(0, 10)}`);
    // (the step in hand: key the values, the attestation first; the release's hint said once, while it is ahead)
    expect(steps[1].text!.map((x) => x.en)).toEqual([expect.stringMatching(/^In the customs system, key the values below and attach the filing package\./), expect.stringMatching(/^Before you create the declaration, send the invoice/)]);
    expect(stepSeen(steps[2]).line).toEqual([steps[2].hint]);
    const names = pageNames(st, s);
    for (const lang of ["en", "ar"] as const) expect(saidTwiceOnPage(pageSeen(page, lang), names, pageThings(s))).toBeUndefined();
  });
});

describe("a failing check on the declaration sheet", () => {
  it("is said once, in what is still open: never again under the signing step or in the filing package (D433)", () => {
    const s = st.shipments.find((x) => !!x.broker && x.declaration.state === "not_ready" && Object.values(st.people).some((p) => p.org === x.broker && isLicensed(p)))!;
    const who = Object.values(st.people).find((p) => p.org === s.broker && isLicensed(p))!;
    s.checklist = s.checklist.map((i) => ({ ...i, state: "checked", reason: undefined, held: undefined }));
    const bar = { en: "Goods of Israeli origin may not be imported into Kuwait (Boycott Law 21/1964)", ar: "لا يجوز استيراد بضائع منشؤها إسرائيل إلى الكويت (قانون المقاطعة 21/1964)" };
    s.checks = [...s.checks.filter((c) => c.key !== "origin"), { key: "origin", label: { en: "Origin", ar: "المنشأ" }, state: "fail", detail: bar, docs: [] }];
    expect(plainError(s.checks[s.checks.length - 1])).toBe(true);
    const page = declarationSheetPage(st, s, { org: s.broker!, person: who.id });
    for (const lang of ["en", "ar"] as const) {
      const said = pageSeen(page, lang).flatMap((x) => [x.heading ?? "", ...x.lines]).filter((x) => x.includes(bar[lang]));
      expect(said).toHaveLength(1);
      expect(saidTwiceOnPage(pageSeen(page, lang), pageNames(st, s), pageThings(s))).toBeUndefined();
    }
    expect(page.find((x) => x.id === "still open")!.rows!.map((r) => r.heading.en)).toContain(bar.en);
  });
});

describe("what the page measure counts as one word", () => {
  it("a document's name is a word of its own: two documents still to come are two sentences, one said twice is a repeat", () => {
    const things = ["The delivery order", "the delivery order", "The commercial invoice", "the commercial invoice"];
    const page = (a: string, b: string) => [{ where: "one", heading: undefined, lines: [a] }, { where: "two", heading: undefined, lines: [b] }];
    expect(saidTwiceOnPage(page("The delivery order isn't in yet.", "The commercial invoice isn't in yet (Ningbo Everbright Lighting)"), ["Ningbo Everbright Lighting"], things)).toBeUndefined();
    expect(saidTwiceOnPage(page("The delivery order isn't in yet.", "The delivery order isn't in yet (Gulf Maritime Agencies)"), ["Gulf Maritime Agencies"], things)).toBeDefined();
  });
});
