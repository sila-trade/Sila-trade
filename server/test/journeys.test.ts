import fs from "node:fs";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, isSigned, type Entered, type NewShipment } from "@core/actions";
import { dueFrom, importerAsk, maturityFrom, maturityOf, nextActs, presentBy } from "@core/bank";
import { isActionable, isOpen } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { planFor, type Plan } from "@core/plan";
import { creditAgainstApplication } from "@core/credit";
import { originalsOwed } from "@core/originals";
import { canAnswerPresentation, canSendAdvice } from "@core/policy";
import { approveBlockers, prepareBlockers, refusals, submitBlockers } from "@core/procedure";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { seesDoc, viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Every way a file runs, walked from opening to the end of Sila's part, each step taken by the party Sila tells to take
// it. At every step each party's next step is recorded (what it is told, and the action it is given), with what it
// hears. What must hold whatever the configuration: a party told to do something is given a way to do it in Sila (not
// only a message); whoever acts was told to; the file never stops with nobody able to move it; nobody is left with
// something to do at the end. JOURNEY_OUT=<dir> writes each configuration's journey there, to read.

type Pay = "lc" | "dp" | "da" | "open" | "advance";
type Form = "paper" | "swb" | "air" | "land";
const PAYS: Record<Pay, Partial<NewShipment>> = { lc: { payment: "lc" }, dp: { payment: "cad", collection: "dp" }, da: { payment: "cad", collection: "da" }, open: { payment: "open" }, advance: { payment: "advance" } };
// each transport with its own goods, terms and origin: lamps by sea on a bill of lading (KUCAS conformity), rice by sea on
// a waybill bought FOB (the buyer's forwarder; food), routers by air (conformity and telecoms), biscuits by road from
// Saudi Arabia (GCC origin; food)
const FORMS: Record<Form, Partial<NewShipment> & { label: string }> = {
  paper: { label: "sea, bill of lading, CIF, lamps from China", mode: "sea", billKind: "paper", post: "shuwaikh", country: "CN", incoterm: "CIF Shuwaikh", exporter: "ningbo", codes: ["940542000000"] },
  swb: { label: "sea, sea waybill, FOB (buyer's forwarder named at opening), rice from China", mode: "sea", billKind: "swb", post: "shuwaikh", country: "CN", incoterm: "FOB Ningbo", exporter: "ningbo", forwarder: "wafra", codes: ["100630000000"] },
  air: { label: "air, air waybill, CIP, routers from China", mode: "air", post: "airport", country: "CN", incoterm: "CIP Kuwait", exporter: "ningbo", codes: ["851762100000"] },
  land: { label: "road, consignment note, DAP, biscuits from Saudi Arabia", mode: "land", post: "nuwaiseeb", country: "SA", incoterm: "DAP Nuwaiseeb", exporter: "najd", codes: ["190531000000"] },
};
const DAY = 86_400_000, AT = Date.parse("2026-10-01T09:00:00.000Z"), ETD = AT + 10 * DAY, ETA = AT + 30 * DAY;
const iso = (t: number) => new Date(t).toISOString();
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
const TRANSPORT = ["BL", "SWB", "EBL", "AWB", "CMR", "HAWB", "HBL"];
const OUT = process.env.JOURNEY_OUT;
// JOURNEY_STATES=<dir>: the whole state at every step, one file each, for walking each party's screens through it
const STATES = process.env.JOURNEY_STATES;
let config = "";

let st: State, now = AT, n = 1, id = "", log: string[] = [], problems: string[] = [];
const file = () => st.shipments.find((x) => x.id === id)!;
const person = (org: string) => Object.values(st.people).find((p) => p.org === org && !p.left)!.id;
const actor = (org: string) => ({ org, person: person(org) });
const nm = (org?: string) => (org ? st.orgs[org]?.short.en ?? org : "");
const sets = () => (st.bankSets ?? []).filter((x) => x.shipment === id && !x.replacedBy);

function planOf(org: string): Plan | undefined {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id), o = v.orgs[org];
  if (!s || !o) return undefined;
  const p = Object.values(v.people).find((x) => x.org === org);
  if (!p) return undefined;
  const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
  try { return planFor(s, me, now, words as never); } catch (e) { problems.push(`${org}'s plan throws: ${(e as Error).message}`); return undefined; }
}
const parties = () => { const s = file(); return [...new Set([s.importer, s.broker, s.exporter, s.forwarder, s.bank, s.agent].filter((x): x is string => !!x && !!st.orgs[x]))]; };
const act = (a?: Plan["primary"]) => (a ? `${a.label} [${a.kind}]` : "-");
const line = (p?: Plan) => (p ? `${p.tone}${p.offline ? " (outside Sila)" : ""} | ${p.title} | ${p.body} | ▶ ${act(p.primary)}${p.secondary ? ` · ${act(p.secondary)}` : ""}` : "(no step)");

let seenPlans: Record<string, string> = {}, seenNotices = 0, seenMails = 0, step = 0;
/** what each party is told now (only what changed), and what it heard since the last step */
function snapshot(where: string) {
  const s = file();
  log.push(`\n[${++step}] ${where}  (declaration ${s.declaration.state}${now >= ETA ? ", arrived" : ""})`);
  if (STATES) fs.writeFileSync(`${STATES}/${config}-${String(step).padStart(2, "0")}.json`, JSON.stringify({ where, now, id, parties: parties(), st }));
  const notices = st.notices.slice(0, st.notices.length - seenNotices).reverse(), mails = st.mails.slice(0, st.mails.length - seenMails).reverse();
  seenNotices = st.notices.length; seenMails = st.mails.length;
  for (const x of notices) if (x.href.includes(id) || x.title.en.includes(id) || x.body.en.includes(id)) log.push(`  ✉ ${nm(x.org)}: ${x.title.en} — ${x.body.en}`);
  for (const m of mails) if (m.shipment === id && !st.orgs[m.to]?.member && m.token) log.push(`  ✉ ${nm(m.to)} (link e-mail, ${m.kind ?? ""}): ${m.subject.en}${m.body ? ` — ${m.body.en}` : ""}`);
  for (const org of parties()) {
    const p = planOf(org), l = line(p);
    if (seenPlans[org] !== l) { log.push(`  ${nm(org)}: ${l}`); seenPlans[org] = l; }
    // told to do something, with no way to do it in Sila but a message
    // (a step taken at a counter or in another system is marked so: Sila records what comes of it)
    if (p && (p.tone === "do" || p.tone === "fix") && !p.offline && (!p.primary || p.primary.kind === "message") && (!p.secondary || p.secondary.kind === "message"))
      problems.push(`${where}: ${nm(org)} is told "${p.title}" with nothing to do it with but a message`);
  }
}
/** the party about to act was told to (Sila's own acts aside) */
function told(org: string, what: string) {
  const p = planOf(org);
  if (p && p.tone !== "do" && p.tone !== "fix") problems.push(`${what}: ${nm(org)} acts, but its step said "${p.tone} | ${p.title}"`);
}
function doing(org: string, what: string, f: () => void) {
  told(org, what);
  f();
  snapshot(`${nm(org)}: ${what}`);
}

function entered(type: string): Entered {
  const s = file(), day = iso(now).slice(0, 10), base = { number: `${type}-${n}`, date: day } as Entered;
  const lines = s.lines.map((l) => ({ ...l, desc: l.desc ?? { en: "Goods", ar: "بضاعة" }, qty: 100, unit: "pcs", unitPrice: 10, value: 1000, netKg: 100, grossKg: 110, packages: 10, origin: s.origin.country }));
  if (type === "INV" || type === "PROFORMA") return { ...base, currency: "USD", incoterm: s.incoterm, lines, total: 1000 } as Entered;
  if (type === "PL") return { ...base, lines };
  if (TRANSPORT.includes(type)) return { ...base, consignee: s.payment === "lc" || s.payment === "cad" ? (s.billKind === "paper" ? s.exporter : s.bank ?? s.importer) : s.importer, packages: 10, grossKg: 110, pol: "Origin", pod: "Kuwait" };
  if (type === "LC") return { ...base, currency: "USD", total: 100_000, latestShipment: iso(ETD + 10 * DAY).slice(0, 10), validUntil: iso(ETA + 30 * DAY).slice(0, 10), availableWith: "Any bank" };
  return base;
}
function submit(key: string, by?: string) {
  const it = file().checklist.find((i) => i.key === key)!, o = by ?? it.owner;
  doing(o, `sends the ${it.label.en}`, () => COMMANDS.submitDocument(st, actor(o), id, key, { name: `${it.type}.pdf`, size: 1000, sha256: (n++).toString(16).padStart(64, "0") }, st.orgs[o].member ? "member" : "link",
    TRANSPORT.includes(it.type) ? { dates: { etd: iso(now), eta: iso(ETA) }, ...(file().mode !== "land" ? { agent: "gma" } : {}) } : undefined, entered(it.type)));
}

/** a document someone is told to send: sent, by the party told to */
function sendTold(): boolean {
  for (const org of parties()) {
    const p = planOf(org), a = [p?.primary, p?.secondary].find((x) => x?.kind === "submit") as { kind: "submit"; key: string } | undefined;
    if (!p || (p.tone !== "do" && p.tone !== "fix") || !a) continue;
    const it = file().checklist.find((i) => i.key === a.key);
    if (!it || !isOpen(it) || refusals(submitBlockers(st, file(), actor(org), it)).length) { problems.push(`step ${step}: ${nm(org)} is told to send the ${it?.label.en ?? a.key}, which Sila refuses from it`); continue; }
    submit(it.key, org); return true;
  }
  return false;
}

/** the next step anyone can take, in the order the file runs; false when nothing is left */
function move(): boolean {
  const s = file(), imp = s.importer;
  // a credit: the importer asks its bank for it, with the supplier's proforma
  const lc = s.checklist.find((i) => i.type === "LC");
  const proforma = s.checklist.find((i) => i.type === "PROFORMA");
  if (s.payment === "lc" && lc && isOpen(lc) && lc.owner === imp && proforma?.doc) { doing(imp, "asks its bank for the credit", () => COMMANDS.shareWithBank(st, actor(imp), id, "qibla", [proforma.doc!], [lc.key])); return true; }
  // a collection: the importer names its bank, which takes it on
  if (s.payment === "cad" && !s.bank) { doing(imp, "names its bank for the collection", () => COMMANDS.nameBank(st, actor(imp), id, "qibla")); return true; }
  if (s.payment === "cad" && s.bank && !s.collecting) { doing(s.bank, "takes on the collection", () => COMMANDS.answerCollection(st, actor(s.bank!), id, true)); return true; }
  // documents: whoever is told to send one
  if (sendTold()) return true;
  // the originals on paper: whoever is told to send them records the courier
  for (const org of parties()) {
    const p = planOf(org);
    // the importer signs its broker's appointment for this shipment, as its next step tells it
    if (p?.tone === "do" && p.primary?.kind === "sheet" && file().checklist.find((i) => i.key === (p.primary as { key: string }).key)?.type === "MANDATE") { doing(org, "signs its broker's appointment for this shipment", () => COMMANDS.appointBroker(st, actor(org), file().broker!, true, id)); return true; }
    if ((p?.tone === "do" || p?.tone === "fix") && p.primary?.kind === "link" && p.primary.href === "#credit-check") { doing(org, "checks the credit against its application and takes it", () => COMMANDS.confirmCredit(st, actor(org), id)); return true; }
    if (p?.tone === "do" && p.primary?.kind === "link" && p.primary.href.endsWith("#set-originals")) { const x = sets()[0]; doing(org, "sends the set's originals to the bank by courier", () => COMMANDS.sendSetOriginals(st, actor(org), id, x.id, "DHL", `DHL-S${step}`)); return true; }
    // paid in advance: the seller confirms the importer's payment reached its account
    if (p?.tone === "do" && p.primary?.kind === "link" && p.primary.href === "#payment") { doing(org, "confirms the payment reached it", () => COMMANDS.confirmPayment(st, actor(org), id, iso(now))); return true; }
    if (p?.tone === "do" && p.primary?.kind === "link" && p.primary.href === "#originals") { doing(org, "sends the originals by courier", () => COMMANDS.sendOriginals(st, actor(org), id, "DHL", `DHL-${step}`)); return true; }
    if (p?.tone === "do" && p.primary?.kind === "link" && p.primary.href === "#collection") { doing(org, "gives its collection instruction", () => COMMANDS.setCollectionTerms(st, actor(org), id, { account: "CN12 3456 7890", charges: "drawer", protest: false, onUnpaid: "hold", ...(file().collection === "da" ? { tenor: { days: 60, from: "sight" as const } } : {}) })); return true; }
  }
  // the banks: what the bank records next on the documents presented to it, the importer's answer first
  const set = sets()[0];
  // the originals reach the importer's bank: it records them under its reference before it examines or presents
  if (set && s.bank && set.to && set.originalsSent && !set.received && !set.acts?.length) { doing(set.to, "records the originals received", () => COMMANDS.receiveOriginals(st, actor(set.to!), id, set.id, `QB-IN-${step}`)); return true; }
  if (set && s.bank) {
    // the bank's advice to the importer, its own document: under a collection, sending it presents the documents (again,
    // on the seller's new terms); under a credit, it follows the documents taken up as complying
    if (canSendAdvice(st, s, actor(s.bank), set) && (!set.advice || nextActs(s, set, st.bankSets).includes("presented"))) {
      const d = dueFrom(st, set);
      doing(s.bank, "uploads its advice to the importer", () => COMMANDS.sendAdvice(st, actor(s.bank!), id, set.id, { name: "advice.pdf", size: 10 }, { number: `QB-ADV-${step}`, currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 })); return true;
    }
    const ask = importerAsk(s, set);
    // (an accepted draft: paid when it falls due, the importer told a week ahead)
    if (ask && canAnswerPresentation(st, s, actor(imp), set) && (ask !== "maturity" || now >= Date.parse(maturityOf(set)!) - 7 * DAY)) { doing(imp, { pay: "pays the collection", accept: "accepts the draft", settle: "settles the credit with its bank", maturity: "pays the accepted draft when it falls due" }[ask], () => COMMANDS.honourCollection(st, actor(imp), id, set.id)); return true; }
    const next = nextActs(s, set, st.bankSets);
    const matures = set.acts?.find((x) => x.kind === "accepted")?.maturity;
    const pick = next.find((k) => ["complying", "released", "accepted", "remitted"].includes(k)) ?? (next.includes("paid") && matures && now > Date.parse(matures) ? "paid" : undefined);
    if (pick) {
      const extra = pick === "accepted" ? { maturity: maturityFrom(st, s, iso(now)) ?? iso(Math.max(now, ETA) + 60 * DAY) } : {};
      doing(s.bank, `records "${pick}"`, () => COMMANDS.recordBankAct(st, actor(s.bank!), id, set.id, pick, `QB-${step}`, "", [], extra)); return true;
    }
  }
  // goods consigned to the bank: it releases them once it released the documents
  if (s.bankHold && !s.bankHold.released && set?.acts?.some((x) => x.kind === "released" || x.kind === "accepted")) { doing(s.bankHold.bank, "releases the goods", () => COMMANDS.releaseGoods(st, actor(s.bankHold!.bank), id, `QB-G-${step}`)); return true; }
  // the broker: prepares the declaration, has it approved, files it in MicroClear, each when its step says so
  if (s.broker) {
    const d = s.declaration, p = planOf(s.broker), go = !!p && (p.tone === "do" || p.tone === "fix");
    if (go && d.state === "not_ready" && /prepare/i.test(p!.title) && !refusals(prepareBlockers(st, s, actor(s.broker))).length) { doing(s.broker, "prepares the declaration", () => COMMANDS.prepareDeclaration(st, actor(s.broker!), id)); return true; }
    if (go && d.state === "draft" && /approve/i.test(p!.title) && !refusals(approveBlockers(st, s, actor(s.broker))).length) { doing(s.broker, "approves the declaration", () => COMMANDS.approveDeclaration(st, actor(s.broker!), id)); return true; }
    if (go && d.state === "approved") { doing(s.broker, "records the MicroClear filing", () => COMMANDS.recordFiled(st, actor(s.broker!), id, "TD-26-0001")); return true; }
  }
  // time: the goods are loaded, then arrive; a draft accepted falls due
  if (now < ETD + DAY) { now = ETD + DAY; snapshot("the goods are loaded"); return true; }
  if (now < ETA + DAY) { now = ETA + DAY; snapshot("the goods arrive"); return true; }
  // a document due that nobody is told to send
  for (const it of s.checklist) {
    if (!isOpen(it) || it.type === "MANDATE" || !st.orgs[it.owner] || !isActionable(it, s, now)) continue;
    if (refusals(submitBlockers(st, s, actor(it.owner), it)).length) continue;
    problems.push(`step ${step}: the ${it.label.en} is due from ${nm(it.owner)}, but nobody is told to send it`);
    submit(it.key, it.owner); return true;
  }
  // a draft accepted falls due
  const maturity = set?.acts?.find((x) => x.kind === "accepted")?.maturity;
  if (maturity && now < Date.parse(maturity) - 7 * DAY && nextActs(s, set, st.bankSets).includes("paid")) { now = Date.parse(maturity) - 7 * DAY; snapshot("a week before the draft falls due"); return true; }
  if (maturity && now <= Date.parse(maturity) && nextActs(s, set, st.bankSets).includes("paid")) { now = Date.parse(maturity) + DAY; snapshot("the draft falls due"); return true; }
  return false;
}

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); if (OUT) fs.mkdirSync(OUT, { recursive: true }); if (STATES) fs.mkdirSync(STATES, { recursive: true }); });
beforeEach(() => {
  resetEnv(); now = AT; n = 1; step = 0; log = []; problems = []; seenPlans = {}; setEnv({ fabricate: false, now: () => now });
  st = seed(iso(AT));
  st.orgs.qibla = { ...st.orgs.qibla, member: true };
  seenNotices = st.notices.length; seenMails = st.mails.length;
});

describe("every configuration, walked by whoever Sila tells to act", () => {
  for (const pay of Object.keys(PAYS) as Pay[]) for (const form of Object.keys(FORMS) as Form[]) it(`${pay}, ${form}`, () => {
    config = `${pay}-${form}`;
    const { label, ...d } = FORMS[form];
    id = COMMANDS.createShipment(st, actor("gulf"), { share: true, broker: "mirqab", currency: "USD", autoRelease: true, etd: iso(AT + 10 * DAY), eta: iso(ETA), ...PAYS[pay], ...d } as NewShipment) as string;
    log.push(`# ${pay.toUpperCase()} · ${label}`, `checklist: ${file().checklist.map((i) => `${i.type}(${nm(i.owner)})`).join(", ")}`);
    snapshot("Gulf Horizon opens the file");
    let guard = 0;
    while (guard++ < 80) {
      let went = false;
      try { went = move(); } catch (e) { problems.push(`refused at step ${step}: ${(e as { code?: string }).code ?? ""} ${(e as Error).message}`); break; }
      if (!went) break;
    }
    const s = file();
    const finished = s.declaration.state === "filed" && (!s.bank || !!s.bankSettled || s.payment === "open" || s.payment === "advance");
    if (!finished) problems.push(`stuck: declaration ${s.declaration.state}, bank ${s.bank ? (s.bankSettled ? "settled" : "not settled") : "none"}; open: ${s.checklist.filter(isOpen).map((i) => `${i.type}(${nm(i.owner)})`).join(", ")}`);
    for (const org of parties()) { const p = planOf(org); if (p && (p.tone === "do" || p.tone === "fix")) problems.push(`at the end ${nm(org)} is still told "${p.title}"`); }
    log.push("", "## Checks", ...(problems.length ? [...new Set(problems)].map((x) => `- ${x}`) : ["- none"]));
    if (OUT) fs.writeFileSync(`${OUT}/${pay}-${form}.md`, log.join("\n"));
    if (!OUT) expect([...new Set(problems)]).toEqual([]);
  });
});

// ---- the paths that go wrong: a credit's refusal, waiver and return; a collection unpaid, instructed and returned; a
// draft dishonoured at maturity; a bank re-named after declining. Each party's step is checked as the file goes.
function upTo(done: () => boolean) {
  let guard = 0;
  while (!done() && guard++ < 80) if (!move()) break;
  if (!done()) throw new Error(`never reached: ${done.toString()}`);
}
const titleOf = (org: string) => planOf(org)?.title ?? "";
const bodyOf = (org: string) => planOf(org)?.body ?? "";
function openFile(pay: Pay, form: Form) {
  const { label: _l, ...d } = FORMS[form];
  id = COMMANDS.createShipment(st, actor("gulf"), { share: true, broker: "mirqab", currency: "USD", autoRelease: true, etd: iso(AT + 10 * DAY), eta: iso(ETA), ...PAYS[pay], ...d } as NewShipment) as string;
  // the broker's appointment for this shipment, signed as the file opens
  COMMANDS.appointBroker(st, actor("gulf"), "mirqab", true, id);
}
const presented = () => { const x = sets()[0]; return !!x?.to && !!x.received && !x.acts?.length; };

describe("the paths that go wrong", () => {
  it("credit refused without naming a document: the applicant doesn't waive, the seller corrects and presents again", () => {
    openFile("lc", "paper");
    upTo(presented);
    const set = sets()[0];
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "discrepant", "QB-R1", "Invoice description differs from the credit", [], { disposal: "holding" });
    expect(titleOf("gulf")).toMatch(/found discrepancies/);
    expect(planOf("gulf")?.primary?.label).toBe("Answer the refusal");
    expect(planOf("ningbo")?.tone).toBe("fix");
    expect(bodyOf("ningbo")).toMatch(/Send corrected versions of the documents/);
    expect(planOf("qibla")?.tone).toBe("wait");
    COMMANDS.answerWaiver(st, actor("gulf"), id, set.id, false);
    expect(titleOf("qibla")).toMatch(/doesn't waive/);
    expect(titleOf("ningbo")).toMatch(/doesn't waive/);
    expect(st.mails.some((m) => m.to === "ningbo" && m.kind === "decision")).toBe(true);
    // the corrected invoice goes in as a new version, and the documents are presented again
    const inv = file().checklist.find((i) => i.type === "INV")!;
    expect(refusals(submitBlockers(st, file(), actor("ningbo"), inv))).toEqual([]);
    submit(inv.key, "ningbo");
    expect(sets()[0].id).not.toBe(set.id);
    // presented again, as scans: the corrected originals reach the bank before it examines them again
    expect(sets()[0].to).toBe("qibla");
    expect(planOf("ningbo")).toMatchObject({ tone: "do", title: "Send the originals to Qibla Bank" });
    upTo(presented);
  });

  it("credit refused with notice of return: the waybill's issuer is asked, the bank returns them, nobody is told to settle", () => {
    openFile("lc", "swb");
    upTo(presented);
    const set = sets()[0], swb = file().checklist.find((i) => i.type === "BL")!;
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "discrepant", "QB-R2", "Waybill does not name the bank as consignee", [swb.doc!], { disposal: "returning" });
    expect(st.mails.some((m) => m.to === swb.owner && m.kind === "correction")).toBe(true);
    expect(titleOf("qibla")).toMatch(/^Return the documents to/);
    expect(planOf("gulf")?.tone).toBe("wait");
    expect(planOf("gulf")?.primary?.label).not.toBe("Answer the refusal");
    expect(() => COMMANDS.answerWaiver(st, actor("gulf"), id, set.id, true)).toThrow(expect.objectContaining({ code: "not_held" }));
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "returned", "QB-R3");
    expect(titleOf("gulf")).toMatch(/returned the documents/);
    expect(titleOf("gulf")).not.toMatch(/^Settle/);
    expect(titleOf("ningbo")).toMatch(/returned the documents|refused the documents/);
  });

  it("a collection unpaid: the seller instructs the bank to return the documents, and the file says the collection ended", () => {
    openFile("dp", "paper");
    upTo(() => sets()[0]?.acts?.at(-1)?.kind === "presented");
    const set = sets()[0];
    COMMANDS.refuseCollection(st, actor("gulf"), id, set.id, "The goods arrived short");
    expect(titleOf("qibla")).toMatch(/Record the documents unpaid/);
    // (the bank's reference is optional: nothing in the steps or the e-mails shows an empty one)
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "unpaid", "");
    for (const org of ["gulf", "ningbo", "qibla"]) expect(`${titleOf(org)} ${bodyOf(org)}`).not.toMatch(/\(\)|Reference \.|Reference ,|reference ·/);
    expect(st.mails.filter((m) => m.shipment === id).map((m) => `${m.subject.en} ${m.body?.en ?? ""}`).join("\n")).not.toMatch(/\(\)|Reference \.|Reference ,/);
    expect(st.mails.some((m) => m.to === "ningbo" && m.kind === "decision" && /arrived short/.test(m.body?.en ?? ""))).toBe(true);
    expect(titleOf("ningbo")).toMatch(/didn't pay/);
    expect(bodyOf("ningbo")).toMatch(/Your collection instruction tells the bank to hold the documents while the importer may still pay/);
    expect(titleOf("qibla")).toMatch(/^Holding the documents/);
    COMMANDS.instructCollection(st, actor("ningbo"), id, set.id, "return", "Return them to us");
    expect(titleOf("qibla")).toMatch(/^Return the documents to/);
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "returned", "QB-U2");
    expect(planOf("gulf")).toMatchObject({ tone: "fix", offline: true });
    expect(titleOf("gulf")).toMatch(/returned the documents .* unpaid/);
    expect(planOf("ningbo")).toMatchObject({ tone: "fix", offline: true });
    expect(planOf("qibla")?.tone).toBe("done");
  });

  it("the issued credit against the application: where it differs, the importer asks its bank to amend it, and checks the new version", () => {
    openFile("lc", "swb");
    upTo(() => { const lc = file().checklist.find((i) => i.type === "LC"); return !!lc && lc.owner === "qibla" && isOpen(lc); });
    const lc = file().checklist.find((i) => i.type === "LC")!;
    // the bank issues it short of the pro-forma, and with a latest shipment date before the planned sailing
    COMMANDS.submitDocument(st, actor("qibla"), id, lc.key, { name: "LC.pdf", size: 1000, sha256: "f".repeat(64) }, "member", undefined,
      { number: "LC-77", date: iso(now).slice(0, 10), currency: "USD", total: 600, latestShipment: iso(ETD - 3 * DAY).slice(0, 10), validUntil: iso(ETA + 30 * DAY).slice(0, 10), availableWith: "Any bank" } as Entered);
    expect(planOf("gulf")).toMatchObject({ tone: "fix", title: "Check the credit against your application" });
    expect(bodyOf("gulf")).toMatch(/differs from your application on amount, latest shipment date/);
    const rows = creditAgainstApplication(st, file());
    expect(rows.find((r) => r.k.en === "Amount")).toMatchObject({ ok: false });
    expect(rows.find((r) => r.k.en === "Latest shipment date")).toMatchObject({ ok: false });
    expect(rows.find((r) => r.k.en === "Expiry")).toMatchObject({ ok: true });
    // it asks the bank to amend it: the check waits for the amended credit
    COMMANDS.returnItem(st, actor("gulf"), id, lc.key, { en: "Amount: USD 1,000. Latest shipment after the sailing.", ar: "المبلغ 1,000 دولار." });
    expect(titleOf("gulf")).not.toBe("Check the credit against your application");
    expect(() => COMMANDS.confirmCredit(st, actor("gulf"), id)).toThrow(expect.objectContaining({ code: "not_now" }));
    expect(titleOf("qibla")).toMatch(/asks for an amendment to the credit/);
  });

  it("goods consigned to a bank: it agrees by taking on the collection, and a bank that declines leaves the seller to change the consignee", () => {
    openFile("dp", "swb");
    COMMANDS.nameBank(st, actor("gulf"), id, "qibla");
    const swb = file().checklist.find((i) => i.type === "BL")!;
    now = ETD + DAY;
    submit(swb.key);
    expect(file().bankHold?.bank).toBe("qibla");
    // the seller and the importer hear it plainly: the bank agrees by taking on the collection
    expect(st.mails.some((m) => m.to === "ningbo" && /Goods consigned to Qibla Bank/.test(m.subject.en) && /agrees by taking on the collection/.test(m.body?.en ?? ""))).toBe(true);
    expect(bodyOf("qibla")).toMatch(/The goods are consigned to you: .* Taking on the collection is your agreement to that \(URC 522 Art\. 10\)/);
    // it declines: the goods stay consigned to a bank that hasn't agreed, and the seller has the carrier change it
    COMMANDS.answerCollection(st, actor("qibla"), id, false, "", "Not our customer");
    expect(st.mails.some((m) => m.to === "ningbo" && m.kind === "correction" && /hasn't agreed to them and need not take delivery/.test(m.body?.en ?? ""))).toBe(true);
    expect(planOf("ningbo")).toMatchObject({ tone: "fix", offline: true, title: "Have the carrier name another consignee" });
  });

  it("the bank's advice is its own document: it presents the documents; the importer pays through the bank, marks it paid, and the bank confirms and releases", () => {
    openFile("dp", "paper");
    upTo(() => sets()[0]?.acts?.at(-1)?.kind === "presented");
    const set = sets()[0], adv = set.advice!;
    // the advice is the bank's upload, kept on the file as its document, with what it states
    const doc = st.docs[adv.doc!];
    expect(doc).toMatchObject({ type: "BANKADV", issuer: "qibla", number: adv.ref });
    expect(set.acts!.at(-1)!.ref).toBe(adv.ref);
    expect(isSigned("sendAdvice")).toBe(true);
    expect(isSigned("honourCollection")).toBe(false);
    // the importer sees it; the broker doesn't
    expect(seesDoc(st, file(), "gulf", doc.id)).toBe(true);
    if (file().broker) expect(seesDoc(st, file(), file().broker!, doc.id)).toBe(false);
    // the importer's step: what the advice asks, paid through the bank, then marked here
    expect(titleOf("gulf")).toMatch(/^Pay Qibla Bank USD [\d,]+ for the documents$/);
    expect(bodyOf("gulf")).toContain(`with its request for payment ${adv.ref}.`);
    expect(bodyOf("gulf")).toContain("through Qibla Bank, at the branch or in its online banking, as its request says. Then mark it paid here");
    expect(bodyOf("gulf")).not.toMatch(/debit|transfer|IBAN|account/i);
    expect(st.mails.some((m) => m.to === "gulf" && m.kind === "presented" && /asks you to pay USD/.test(m.subject.en) && new RegExp(`^Request for payment ${adv.ref}: `).test(m.body?.en ?? "") && /Then mark it paid in Sila/.test(m.body?.en ?? ""))).toBe(true);
    // not a day ahead, nor before the bank asked
    expect(() => COMMANDS.honourCollection(st, actor("gulf"), id, set.id, iso(now + 2 * DAY), "")).toThrow(expect.objectContaining({ code: "bad_day" }));
    expect(() => COMMANDS.honourCollection(st, actor("gulf"), id, set.id, iso(now - 40 * DAY), "")).toThrow(expect.objectContaining({ code: "bad_day" }));
    COMMANDS.honourCollection(st, actor("gulf"), id, set.id, iso(now));
    expect(sets()[0].drawee).toMatchObject({ pay: true });
    expect(st.mails.some((m) => m.to === "qibla" && m.kind === "bank_act" && /marked your request .* as paid/.test(m.subject.en) && /Once the funds are with you/.test(m.body?.en ?? ""))).toBe(true);
    expect(titleOf("qibla")).toMatch(/^Confirm Gulf Horizon Trading's payment and release the documents$/);
    expect(planOf("gulf")).toMatchObject({ tone: "wait", title: "Qibla Bank confirms your payment" });
    expect(bodyOf("gulf")).toMatch(/^You marked it paid on .*\. Once the bank has the funds/);
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "released", "QB-R");
    expect(titleOf("qibla")).toMatch(/^Remit the proceeds/);
  });

  it("a collection is presented by sending the advice: recording it apart is refused, and the advice states what it asks", () => {
    openFile("dp", "air");
    upTo(() => sets()[0]?.to !== undefined && !!sets()[0]?.received && (sets()[0]?.acts?.length ?? 0) === 0 && file().collecting?.answer === "accepted");
    const set = sets()[0];
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Present the documents to Gulf Horizon Trading" });
    expect(planOf("qibla")?.primary).toMatchObject({ kind: "link", label: "Send your request" });
    expect((planOf("qibla")?.primary as { href: string }).href).toMatch(/#advice$/);
    expect(() => COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "presented", "QB-P")).toThrow(expect.objectContaining({ code: "advice_first" }));
    // its number and what it asks, as the bank confirmed them; the importer can't send it
    expect(() => COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "a.pdf", size: 10 }, { number: "QB-ADV", currency: "USD" })).toThrow(expect.objectContaining({ code: "bad_advice" }));
    expect(() => COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "a.pdf", size: 10 }, { number: "QB-ADV", currency: "USD", total: 1000, validUntil: iso(now - 3 * DAY) })).toThrow(expect.objectContaining({ code: "bad_day" }));
    expect(() => COMMANDS.sendAdvice(st, actor("gulf"), id, set.id, { name: "a.pdf", size: 10 }, { number: "QB-ADV", currency: "USD", total: 1000 })).toThrow(expect.objectContaining({ code: "not_now" }));
    COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "a.pdf", size: 10 }, { number: "QB-ADV", currency: "USD", total: 1000, validUntil: iso(now + 3 * DAY) });
    expect(sets()[0].acts?.at(-1)).toMatchObject({ kind: "presented", ref: "QB-ADV" });
    expect(titleOf("gulf")).toBe("Pay Qibla Bank USD 1,000 for the documents");
    expect(bodyOf("gulf")).toMatch(/Pay USD 1,000 by .* through Qibla Bank, at the branch or in its online banking, as its request says\./);
    // a new advice in its place while the importer hasn't answered; none once it has
    COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "b.pdf", size: 10 }, { number: "QB-ADV-2", currency: "USD", total: 1010 });
    expect(sets()[0].advice).toMatchObject({ ref: "QB-ADV-2", amount: 1010 });
    expect(st.docs[sets()[0].advice!.doc!]).toMatchObject({ version: 2 });
    expect(sets()[0].acts?.filter((x) => x.kind === "presented")).toHaveLength(1);
    expect(st.mails.some((m) => m.to === "gulf" && /^A new request in place of the last\./.test(m.body?.en ?? ""))).toBe(true);
    COMMANDS.honourCollection(st, actor("gulf"), id, set.id);
    expect(() => COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "c.pdf", size: 10 }, { number: "QB-ADV-3", currency: "USD", total: 1 })).toThrow(expect.objectContaining({ code: "not_now" }));
  });

  it("under a credit, the bank sends its advice once it takes the documents up: the importer settles on it", () => {
    openFile("lc", "paper");
    upTo(() => sets()[0]?.acts?.at(-1)?.kind === "complying" && !sets()[0]?.advice);
    const set = sets()[0];
    expect(planOf("gulf")).toMatchObject({ tone: "wait", title: "Waiting for Qibla Bank's request for payment" });
    expect(() => COMMANDS.honourCollection(st, actor("gulf"), id, set.id)).toThrow(expect.objectContaining({ code: "no_advice" }));
    expect(titleOf("qibla")).toBe("Send Gulf Horizon Trading your request for payment");
    COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "a.pdf", size: 10 }, { number: "QB-BILL", currency: "USD", total: 1000 });
    expect(titleOf("gulf")).toBe("Settle USD 1,000 with Qibla Bank");
    expect(bodyOf("gulf")).toMatch(/Then mark it settled here\.$/);
  });

  it("paid through the banks, the original certificates go with the documents to the importer's bank, never straight to the importer", () => {
    openFile("dp", "swb");
    const told: string[] = [];
    upTo(() => { const t = titleOf("ningbo"); if (t) told.push(t); return presented(); });
    expect(told).not.toContain("Send the originals to Gulf Horizon Trading");
    expect(told).toContain("Send the originals to Qibla Bank");
    expect(originalsOwed(st, file())).toMatchObject({ how: "bank", to: "qibla" });
  });

  it("on open account, the originals go by courier once the goods are shipped, with the transport document", () => {
    openFile("open", "swb");
    upTo(() => !!file().checklist.find((i) => i.type === "PHYTO")?.doc);
    expect(titleOf("ningbo")).not.toMatch(/^Send the originals/);
    expect(originalsOwed(st, file())).toBeUndefined();
    upTo(() => !!file().checklist.find((i) => i.type === "BL")?.doc);
    expect(titleOf("ningbo")).toBe("Send the originals to Gulf Horizon Trading");
  });

  it("a credit's originals that reach the bank after the last day for presenting are on the file for the bank to decide", () => {
    openFile("lc", "paper");
    upTo(() => !!sets()[0]?.originalsSent);
    const set = sets()[0];
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Record the originals received" });
    now = Date.parse(presentBy(st, file())!) + 2 * DAY;
    COMMANDS.receiveOriginals(st, actor("qibla"), id, set.id, "QB-IN-L");
    expect(file().wentAhead?.some((w) => w.step === "bank:received" && w.open.some((x) => x.code === "received_late"))).toBe(true);
    expect(nextActs(file(), sets()[0], st.bankSets)).toEqual(["complying", "discrepant"]);
    expect(() => COMMANDS.receiveOriginals(st, actor("qibla"), id, set.id)).toThrow(expect.objectContaining({ code: "not_now" }));
  });

  it("documents presented before advices were kept: the importer waits for the bank's advice, which the bank uploads", () => {
    openFile("dp", "air");
    upTo(() => sets()[0]?.acts?.at(-1)?.kind === "presented");
    const set = sets()[0];
    delete set.advice;
    expect(planOf("gulf")).toMatchObject({ tone: "wait", title: "Waiting for Qibla Bank's request for payment" });
    expect(() => COMMANDS.honourCollection(st, actor("gulf"), id, set.id)).toThrow(expect.objectContaining({ code: "no_advice" }));
    expect(titleOf("qibla")).toBe("Send Gulf Horizon Trading your request for payment");
    COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "a.pdf", size: 10 }, { number: "QB-ADV-L", currency: "USD", total: 1000 });
    expect(sets()[0].acts?.filter((x) => x.kind === "presented")).toHaveLength(1);
    expect(titleOf("gulf")).toBe("Pay Qibla Bank USD 1,000 for the documents");
    expect(st.mails.some((m) => m.to === "gulf" && m.kind === "presented" && /asks you to pay USD 1,000/.test(m.subject.en))).toBe(true);
  });

  it("unpaid, presented again on new terms: the seller lowers the amount, and the importer is asked the new one", () => {
    openFile("dp", "swb");
    upTo(() => sets()[0]?.acts?.at(-1)?.kind === "presented");
    const set = sets()[0];
    COMMANDS.refuseCollection(st, actor("gulf"), id, set.id, "The price is above what we agreed");
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "unpaid", "QB-U");
    // no instruction yet: the bank holds them, and may not return them before 60 days (Art. 26(c)(iii))
    expect(nextActs(file(), sets()[0], st.bankSets, iso(now))).not.toContain("returned");
    expect(nextActs(file(), sets()[0], st.bankSets, iso(now + 61 * DAY))).toContain("returned");
    expect(bodyOf("ningbo")).toMatch(/present them again on new terms, release them to another party you name, or have them returned/);
    expect(() => COMMANDS.instructCollection(st, actor("ningbo"), id, set.id, "amend", "", {})).toThrow(expect.objectContaining({ code: "no_terms" }));
    expect(() => COMMANDS.instructCollection(st, actor("ningbo"), id, set.id, "amend", "", { amount: 9_999_999 })).toThrow(expect.objectContaining({ code: "bad_amount" }));
    COMMANDS.instructCollection(st, actor("ningbo"), id, set.id, "amend", "Agreed with the buyer", { amount: 900 });
    expect(titleOf("qibla")).toMatch(/^Present the documents again on Ningbo .*new terms$/);
    expect(bodyOf("qibla")).toMatch(/present the documents again for USD 900/);
    COMMANDS.sendAdvice(st, actor("qibla"), id, set.id, { name: "a2.pdf", size: 10 }, { number: "QB-P2", currency: "USD", total: 900 });
    expect(sets()[0].acts?.at(-1)).toMatchObject({ kind: "presented", ref: "QB-P2" });
    expect(sets()[0].drawee).toBeUndefined();
    expect(titleOf("gulf")).toBe("Pay Qibla Bank USD 900 for the documents");
    expect(bodyOf("gulf")).toMatch(/^Presented again on Ningbo .*new terms/);
    expect(st.mails.some((m) => m.to === "gulf" && /asks you to pay USD 900/.test(m.subject.en))).toBe(true);
    COMMANDS.honourCollection(st, actor("gulf"), id, set.id);
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "released", "QB-R");
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "remitted", "QB-M");
    expect(file().bankSettled).toBeTruthy();
  });

  it("unpaid, released to another party the seller names: against payment, the proceeds follow; the importer hears the collection ended", () => {
    openFile("dp", "paper");
    upTo(() => sets()[0]?.acts?.at(-1)?.kind === "presented");
    const set = sets()[0];
    COMMANDS.refuseCollection(st, actor("gulf"), id, set.id, "We cancelled the order");
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "unpaid", "QB-U");
    expect(() => COMMANDS.instructCollection(st, actor("ningbo"), id, set.id, "deliver", "", {})).toThrow(expect.objectContaining({ code: "no_party" }));
    COMMANDS.instructCollection(st, actor("ningbo"), id, set.id, "deliver", "", { to: "Al Rawdah Foods, Kuwait", against: 800 });
    expect(titleOf("qibla")).toBe("Release the documents to Al Rawdah Foods, Kuwait");
    expect(nextActs(file(), sets()[0], st.bankSets)).toContain("delivered");
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "delivered", "QB-D");
    expect(planOf("gulf")).toMatchObject({ tone: "fix", offline: true, title: "Qibla Bank released the documents to another party" });
    expect(st.mails.some((m) => m.to === "gulf" && /released the documents to another party/.test(m.subject.en))).toBe(true);
    expect(titleOf("ningbo")).toBe("Released to Al Rawdah Foods, Kuwait");
    expect(titleOf("qibla")).toMatch(/^Remit the proceeds/);
    expect(bodyOf("qibla")).toMatch(/^Al Rawdah Foods, Kuwait paid/);
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "remitted", "QB-M");
    expect(file().bankSettled).toBeTruthy();
  });

  it("a draft dishonoured at maturity: the bank holds it for the seller's instruction, then protests and returns it", () => {
    openFile("da", "swb");
    upTo(() => sets()[0]?.acts?.some((x) => x.kind === "accepted") ?? false);
    const set = sets()[0], matures = Date.parse(set.acts!.find((x) => x.kind === "accepted")!.maturity!);
    now = matures + DAY;
    COMMANDS.refuseCollection(st, actor("gulf"), id, set.id, "Cash flow");
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "dishonoured", "QB-D1");
    expect(file().bankSettled).toBeUndefined();
    expect(titleOf("qibla")).toMatch(/Holding the accepted draft/);
    expect(titleOf("ningbo")).toMatch(/didn't pay the draft at maturity/);
    COMMANDS.instructCollection(st, actor("ningbo"), id, set.id, "protest");
    expect(titleOf("qibla")).toMatch(/^Have the draft protested and return it/);
    COMMANDS.recordBankAct(st, actor("qibla"), id, set.id, "returned", "QB-D2");
    expect(file().bankSettled).toBeTruthy();
    expect(planOf("qibla")?.tone).toBe("done");
  });

  it("a bank that declined a collection, named again, is asked again", () => {
    openFile("dp", "air");
    COMMANDS.nameBank(st, actor("gulf"), id, "qibla");
    COMMANDS.answerCollection(st, actor("qibla"), id, false, "QB-X", "No relationship with the remitting bank");
    COMMANDS.nameBank(st, actor("gulf"), id, "qibla");
    expect(titleOf("qibla")).toMatch(/^Take on the collection/);
  });
});
