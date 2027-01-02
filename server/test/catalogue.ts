import fs from "node:fs";
import type { Mail, Notice, Shipment, State } from "@core/types";
import { DOC, docOn, LADING_DOCS } from "@core/catalog";
import { importerSeat } from "@core/engine";
import { CMR_FORM } from "@core/library";

// The message catalogue (docs/build/MESSAGES.md): every notice and e-mail Sila sends about a file, as its title reads
// with the file's particulars taken out (the file, the companies and people, references, dates, numbers), who it may go
// to by the part they play on the file, and the e-mails it may go as. Every walk checks every message against it: one
// it doesn't list, or to a part it doesn't name, is a finding; so is a title without its Arabic. MESSAGES_RECORD=<dir>
// writes what the walks sent instead, for scripts/messages/merge.mjs to fold in once reviewed.

const FILE = new URL("./spec/messages.json", import.meta.url).pathname;
export type Row = { en: string; ar: string; to: string[]; mail: string[] };
const CATALOGUE: { rows: Row[] } = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : { rows: [] };
/**
 * Every name a file gives its bill (catalog.ts docOn): the bill of lading, the eBL, the sea waybill, the multimodal bill,
 * a chartered vessel's charter party bill, long and short, in both languages, longest first. A message is one row whatever
 * its file calls the bill: the catalogue listed "Bill of lading amended" and missed the eBL file's "Electronic bill of
 * lading (eBL) amended" (the full walks of 15 December); one row per name would miss the next name.
 */
const BILL_NAMES = (() => {
  const files = [undefined, { mode: "sea", bulk: true, billKind: "paper" }, { mode: "land", multimodal: true }] as const;
  const all = files.flatMap((f) => LADING_DOCS.flatMap((t) => (["name", "short"] as const).map((form) => docOn(f as never, t, form))))
    .concat(LADING_DOCS.flatMap((t) => [DOC[t].name, DOC[t].short]));
  return [...new Set(all.flatMap((n) => [n.en, n.en[0].toLowerCase() + n.en.slice(1), n.ar]))].filter((n) => n.length > 2).sort((a, b) => b.length - a.length);
})();
const bills = (x: string) => BILL_NAMES.reduce((t, n) => t.split(n).join("{bill}"), x);
/**
 * A document passed on, one row whatever the document ("title.sendOn"): who hears of it is the party it was passed to, not
 * the kind of document, so one row per document named would miss the next one (the release run of 2 January met the
 * master's report on live animals and "3 documents" after two rows were added by hand).
 */
const passedOn = (x: string) => x.replace(/^(\{name\} passed on to you ).+?( \{name\} sent(?: · \{file\})?)$/, "$1{doc}$2");
/**
 * Every other name a file gives a document of a kind (catalog.ts docOn), read back as the kind's own name: the declaration
 * at the first point of entry is a transit declaration on a file in transit or trucked in from a free zone (SIM-S2-014),
 * and its messages are the same rows. Taken from docOn over files that name documents their own way, so a name docOn adds
 * is read back with no list to keep here (the full walks of 22 December met "Transit declaration submitted").
 */
const OTHER_NAMES = (() => {
  const files = [{ transit: true }, { mode: "land", origin: { freeZone: true } }, { mode: "sea", bulk: true, billKind: "paper" }, { mode: "land", multimodal: true }] as const;
  const pairs: [string, string][] = [];
  for (const t of (Object.keys(DOC) as (keyof typeof DOC)[]).filter((k) => !(LADING_DOCS as readonly string[]).includes(k)))
    // (the long name last: a file that gives both forms one name, a transit declaration, reads back as the long name its
    // messages use)
    for (const f of files) for (const form of ["short", "name"] as const) {
      const n = docOn(f as never, t, form), own = DOC[t][form];
      if (n.en !== own.en) pairs.push([n.en, own.en], [n.en[0].toLowerCase() + n.en.slice(1), own.en[0].toLowerCase() + own.en.slice(1)]);
      if (n.ar !== own.ar) pairs.push([n.ar, own.ar]);
    }
  // (a road consignment note on the CMR form, named so by its own tick: catalog.ts docNamed)
  for (const form of ["short", "name"] as const) {
    const n = CMR_FORM[form], own = DOC.CMR[form];
    pairs.push([n.en, own.en], [n.en[0].toLowerCase() + n.en.slice(1), own.en[0].toLowerCase() + own.en.slice(1)], [n.ar, own.ar]);
  }
  return [...new Map(pairs.filter(([n]) => n.length > 2)).entries()].sort((a, b) => b[0].length - a[0].length);
})();
const ownNames = (x: string) => OTHER_NAMES.reduce((t, [n, own]) => t.split(n).join(own), x);
// (rows recorded under each name are one row: who it goes to and as what, together)
const ROWS = new Map<string, Row>();
for (const r of CATALOGUE.rows) { const en = passedOn(bills(r.en)), was = ROWS.get(en); ROWS.set(en, was ? { ...was, to: [...new Set([...was.to, ...r.to])], mail: [...new Set([...was.mail, ...r.mail])] } : { ...r, en }); }
const RECORD = process.env.MESSAGES_RECORD;
const seen = new Map<string, Row>();

const MONTHS = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec";
/** Every company's and person's name, longest first: worked out again only when a company or a person is added or renamed. */
let names: { key: string; list: string[] } = { key: "", list: [] };
const namesIn = (st: Pick<State, "orgs" | "people">) => {
  // (by the names themselves: another walk's companies may number as many, with names as long)
  const key = `${Object.values(st.orgs).map((o) => `${o.name.en}\t${o.short.en}`).join("|")}:${Object.values(st.people).map((p) => p.name.en).join("|")}`;
  if (names.key !== key) names = { key, list: [...new Set([...Object.values(st.orgs).flatMap((o) => [o.name.en, o.short.en, o.name.ar, o.short.ar]), ...Object.values(st.people).flatMap((p) => [p.name.en, p.name.ar])])]
    .filter((n) => n && n.length > 2).sort((a, b) => b.length - a.length) };
  return names.list;
};
/** A title with the file's particulars taken out: what kind of message it is, in its own words. */
export function shape(st: Pick<State, "orgs" | "people">, text: string, s?: Pick<Shipment, "goods"> & { checklist?: Shipment["checklist"]; guarantee?: Shipment["guarantee"] }): string {
  let x = ownNames(text).replace(/\bSF-\d{2}-\d{3,5}\b/g, "{file}");
  // a document Sila doesn't know by its kind, by the name its asker gave it, in either language; and an agency's approval,
  // by the agency its row names (catalog.ts docOn: "the approval from the Ministry of Interior (MOI)"; manual run 4, M55)
  for (const i of (s?.checklist ?? []).filter((y) => (y.type === "OTHER" && y.addedBy === "asked") || y.type === "AGENCY"))
    for (const n of [i.label.en, i.label.en[0]?.toLowerCase() + i.label.en.slice(1), i.label.ar]) if (n && n.length > 2) x = x.split(n).join("{named}");
  // the file's goods, as the tariff names them, in either language
  for (const g of [s?.goods.en, s?.goods.ar, s?.goods.en && s.goods.en[0].toLowerCase() + s.goods.en.slice(1)]) if (g && g.length > 2) x = x.split(g).join("{goods}");
  // (a company named on the file that isn't on Sila, by the name given for it: the bank that issued the shipping guarantee,
  // audit t3-04)
  for (const n of [s?.guarantee?.bankName, ...namesIn(st)]) if (n && n.length > 2) x = x.split(n).join("{name}");
  x = x.replace(new RegExp(`\\b\\d{1,2} (${MONTHS})[a-z]* \\d{4}\\b`, "g"), "{date}").replace(/\d{1,2} [؀-ۿ]+ \d{4}/g, "{date}");
  x = x.replace(/\b(?=[A-Z0-9/.-]*\d)[A-Z0-9][A-Z0-9/.-]{2,}\b/g, "{ref}").replace(/\d[\d,.]*/g, "{n}");
  return passedOn(bills(x).replace(/\s+/g, " ").trim());
}

/** Every part a company plays on the file, as the catalogue names them: a forwarder acting as the agent at arrival is
 * both (a notice to it as either is its own). */
const partsOn = (st: Pick<State, "orgs">, s: Shipment, org: string): string[] => {
  const first = partOn(st, s, org);
  const also: [boolean, string][] = [[org === s.forwarder, "forwarder"], [org === s.agent, "agent"], [org === s.line || org === s.bl?.issuer, "line"],
    [org === s.bank || org === s.bankHold?.bank, "importer's bank"], [org === s.clearance?.by, "clearance"]];
  return [first, ...also.filter(([on, p]) => on && p !== first).map(([, p]) => p)];
};

/** The part a company plays on the file, as the catalogue names it. */
export function partOn(st: Pick<State, "orgs">, s: Shipment, org: string): string {
  const o = st.orgs[org];
  if (!o) return "none";
  if (o.kind === "operator") return "sila";
  if (o.kind === "customs") return "customs";
  if (o.kind === "agency") return "agency";
  if (org === s.importer) return "importer";
  if (org === s.broker || org === s.awaitingBroker) return "broker";
  if (org === s.exporter || s.suppliers?.includes(org)) return "supplier";
  if (org === s.forwarder) return "forwarder";
  if (org === s.agent) return "agent";
  if (org === s.line || org === s.bl?.issuer) return "line";
  if (org === s.bank || org === s.bankHold?.bank) return "importer's bank";
  if (org === s.sellerBank) return "supplier's bank";
  if (org === s.clearance?.by) return "clearance";
  // a company on the file only by a document asked of it (an inspection company, an insurer: named by its e-mail)
  if (s.checklist.some((i) => i.addedBy === "asked" && i.owner === org)) return "asked";
  // a company sending another party's documents for it
  const h = s.handedTo?.find((x) => x.to === org);
  if (h) return `${partOn(st, s, h.from)}'s agent`;
  return o.kind;
}

/** What is wrong with a step's notices and e-mails about the file, against the catalogue. */
export function catalogueProblems(st: State, s: Shipment, notices: Notice[], mails: Mail[]): string[] {
  const out: string[] = [];
  const about = (n: Notice) => n.href.includes(`id=${s.id}`) || n.title.en.includes(s.id);
  const check = (title: { en: string; ar: string }, org: string, mail?: string) => {
    const en = shape(st, title.en, s), ar = shape(st, title.ar, s), part = partOn(st, s, org);
    if (!/[؀-ۿ]/.test(title.ar)) out.push(`"${title.en}" has no Arabic`);
    if (RECORD) {
      const r = seen.get(en) ?? { en, ar, to: [], mail: [] };
      if (!r.to.includes(part)) r.to.push(part);
      if (mail && !r.mail.includes(mail)) r.mail.push(mail);
      seen.set(en, r);
      return;
    }
    const r = ROWS.get(en);
    if (!r) out.push(`a message the catalogue doesn't list: "${en}" (to the ${part})`);
    // (the broker doing the importer's part for a client off Sila is told what the importer would be: engine.ts importerSeat)
    else if (!partsOn(st, s, org).some((p) => r.to.includes(p)) && !(part === "broker" && importerSeat(s, org) && r.to.includes("importer"))) out.push(`"${en}" goes to the ${part}, which the catalogue doesn't name for it (${r.to.join(", ")})`);
    else if (mail && !r.mail.includes(mail)) out.push(`"${en}" goes as the "${mail}" e-mail, which the catalogue doesn't name for it`);
  };
  for (const n of notices.filter(about)) check(n.title, n.org);
  for (const m of mails.filter((x) => x.shipment === s.id)) check(m.subject, m.to, m.kind ?? "plain");
  return out;
}

/** In record mode, what this worker's walks sent, for the merge. */
export function flushRecorded() {
  if (!RECORD || !seen.size) return;
  fs.mkdirSync(RECORD, { recursive: true });
  fs.writeFileSync(`${RECORD}/${process.pid}-${Date.now()}.json`, JSON.stringify([...seen.values()]));
}
