import { z } from "zod";
import type { CommandName } from "@core/actions";
import { SANCTION_LISTS, STOP_ANSWERS, RETURN_ANSWERS, GAMING_ANSWERS, MANIFEST_FIX, VEHICLE_EXCEPTION_ANSWERS, TITLE_BRANDS, AGENCY_PATHS, BANK_ACTS, COLLECTIONS, FINANCING_PRODUCTS, DD_KEYS, DISPOSALS, DOC_TYPES, DUTY_BASES, BL_MAX, ENTERED_LIMITS as L, ENTERED_MAX as M, TEXT_MAX as T, FINANCING, GOODS_KINDS, LAYERS, LINE_MAX, MILESTONES, MODES, ORIGIN_GROUPS, OUTCOMES, PAYMENT_KINDS, PERMS, POST_NOTICE_MOST, RULE_OWNERS, SHORTS, WORKSPACES, type Ws } from "@core/types";
import { DECLARED, FILED } from "./rows";
import { COMMAND_DESKS } from "@core/desks";
import type { Need } from "./slice";
import { OPERATOR } from "@core/gov";
import { researchIds, type ResearchRecord } from "@core/regulation/research";
import { paperNumber, paperNumberSql } from "@core/paper-number";
import { ONCE_KINDS } from "@core/engine";
import { ADDED_AGAIN } from "@core/policy";
import { NUMBERED } from "@core/catalog";

// Every command the API accepts: its arguments (checked before the rules see them), what it reads from the database,
// and who may send it. The rules themselves check policy.ts as they run; this is the outer wall (docs/adr/0003).

const id = z.string().min(1).max(120);
const text = (max: number = T.text) => z.string().max(max);
const bi = z.object({ en: text(), ar: text() });
/** A research record as the research prompt asks for it (regulation/research.ts ResearchRecord): every field but its id
 * optional, the texts bounded; fields past these are refused. */
const short = text(T.note).optional(), codes = z.array(z.string().max(20)).max(200).optional();
const researchRecord = z.object({
  id: text(T.label).pipe(z.string().min(1)), topic: short, issuer: short, instrument: short, number: short, date_issued: short, in_force_from: short, status: short, lifted_or_amended_by: short,
  scope: z.object({ countries: z.array(z.string().max(3)).max(250).optional(), regions: z.array(text(T.name)).max(500).optional(), regions_ar: z.array(text(T.name)).max(500).optional(),
    hs: codes, goods: text(T.reason).optional(), goods_ar: text(T.reason).optional(), except_hs: codes }).strict().optional(),
  exceptions: text(T.reason).optional(), exceptions_ar: text(T.reason).optional(), conditions: text(T.reason).optional(), conditions_ar: text(T.reason).optional(),
  hazard: short, hazard_ar: short, applied_by: short, text_ar: text(T.terms).optional(), summary_en: text(T.text).optional(), source_url: text(T.note).optional(),
  file: short, grade: short, checked_on: short, notes: text(T.text).optional(),
}).strict();
// a day or a moment as ISO 8601 writes it, and a real calendar day: never "1", "March 3" or "2026-02-31" (audit CR11-016)
const iso = z.string().max(40).regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?(Z|[+-]\d{2}:?\d{2})?)?$/, "a date")
  // (in the years the form takes, ENTERED_LIMITS: an invoice dated 1000-01-01 came in by the API, audit R3-5-005)
  .refine((v) => { const [y, m, d] = v.slice(0, 10).split("-").map(Number); return !Number.isNaN(Date.parse(v)) && y >= L.dayYearMin && y <= L.dayYearMax && m >= 1 && m <= 12 && new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d; }, "a date");
const docType = z.enum(DOC_TYPES);
const email = z.string().email().max(T.email);
/** a version of the GT&C accepted, and when (core gtc.ts) */
const accepted = z.object({ version: z.string().max(20), at: iso }).strict();
/** a broker's own licence as KGAC issues it, with the holder's Civil ID (actions.ts LicenceGiven; audit 228 KON-03) */
const LICENCE = z.object({ no: text(T.label), name: text(T.name), expires: iso, civilId: text(T.label) }).strict();
const money = z.number().finite().min(0).max(L.amountMax);
/** a currency on ISO 4217's list (the same list the reader checks against), not any three letters: audit PST-015 */
const CURRENCY_CODES = new Set(Intl.supportedValuesOf("currency"));
const currency = z.string().length(3).refine((c) => CURRENCY_CODES.has(c.toUpperCase()), "a currency code on ISO 4217's list");
/** an uploaded file, by the SHA-256 the upload returned */
const file = z.object({ name: text(255), size: z.number().int().min(0).max(50 * 1024 * 1024), sha256: z.string().regex(/^[0-9a-f]{64}$/).optional(), mime: text(100).optional() }).strict();
const line = z.object({
  desc: z.object({ en: text(LINE_MAX.desc), ar: text(LINE_MAX.desc) }), hs: z.string().regex(/^\d{4,12}$/), qty: money, unit: text(LINE_MAX.unit), unitPrice: money, value: money, netKg: money, grossKg: money, packages: z.number().int().min(0).max(L.packagesMax),
  origin: z.string().length(2), batch: text(LINE_MAX.batch).optional(), packSize: text(LINE_MAX.packSize).optional(), container: text(LINE_MAX.container).optional(), produced: iso.optional(), expires: iso.optional(), model: text(LINE_MAX.model).optional(), estimate: z.literal(true).optional(),
  // a vehicle's year of manufacture, as the invoice gives it (the invoice form asks it of a car's line: MOCI Resolution 59/2010)
  year: z.number().int().min(L.yearMin).max(L.yearMax).optional(),
  // the duty paid on it at a GCC first point of entry, as its declaration gives it (audit 228 KRL-04)
  duty: money.optional(),
  // the kind of its packages, a UN/ECE Recommendation 21 code
  kind: z.string().regex(/^[A-Z]{2}$/).optional(),
}).strict();
/** a document's line: a packing list may give no code and no origin for a line, only what the document states */
const docLine = line.extend({ hs: z.string().regex(/^(\d{4,12})?$/), origin: z.string().regex(/^([A-Z]{2})?$/) }).strict();

/** a UN/LOCODE: two letters for the country, three for the place */
const locode = z.string().regex(/^[A-Z]{2}[A-Z2-9]{3}$/);
const pdfPart = z.object({ sha256: z.string().regex(/^[0-9a-f]{64}$/), size: z.number().int().min(1), pages: z.number().int().min(1) }).strict();
// (and its numbered parts, where it was made in parts: audit SC-08)
const pdfMade = pdfPart.extend({ parts: z.array(pdfPart).min(2).max(40).optional() }).strict();
const count = z.number().int().min(0);
const counts = z.record(z.string().max(20), count);
const briefFigures = z.object({
  files: count, reviewed: count, noticeDays: z.number().int(), problems: counts, caught: count, signals: counts, stake: money, staked: count,
  origins: z.array(z.tuple([z.string().max(3), count])).max(300), products: z.array(z.tuple([z.string().regex(/^(\d{2}|~)$/), count, count])).max(10).optional(), invoices: count, signedByVerified: count, onHold: count, stages: counts,
}).strict();
/** what the sender states about a document, typed from it (docs/adr/0007); the real product takes none without its number */
const enteredFields = {
  date: iso.optional(), currency: currency.optional(), incoterm: text(M.incoterm).optional(), total: money.optional(),
  packages: z.number().int().min(0).max(L.packagesMax).optional(), grossKg: money.optional(), netKg: money.optional(), vessel: text(M.vessel).optional(), voyage: text(M.voyage).optional(),
  flight: text(M.flight).optional(), plate: text(M.plate).optional(), haulier: text(M.haulier).optional(), seals: text(M.seals).optional(), container: text(M.container).optional(), validUntil: iso.optional(), issuedIn: z.string().length(2).optional(),
  issuingBody: text(M.issuingBody).optional(), form: z.enum(["gcc", "arab", "general"]).optional(), lines: z.array(docLine).max(L.lines).optional(), consignee: id.optional(), consigneeName: text(M.consigneeName).optional(), notify: id.optional(), notifyName: text(M.notifyName).optional(),
  covers: z.object({ packages: z.number().int().min(0).max(L.packagesMax).optional(), netKg: money.optional(), grossKg: money.optional(), batches: z.array(text(LINE_MAX.batch)).max(L.batches).optional(), models: z.array(text(LINE_MAX.model)).max(L.models).optional(), qty: money.optional(),
    lines: z.array(z.number().int().min(1).max(500)).max(500).optional() }).strict().optional(),
  legalised: z.boolean().optional(), cmrForm: z.boolean().optional(), originCertified: z.boolean().optional(), dutyPaid: z.boolean().optional(), entitlement: text(M.entitlement).optional(), partial: z.boolean().optional(), holder: id.optional(), producer: id.optional(), producerName: text(M.producerName).optional(), agentName: text(M.agentName).optional(), verifyRef: text(M.verifyRef).optional(), produced: iso.optional(), body: text(M.body).optional(),
  inspectedAt: iso.optional(), ter: z.object({ number: text(L.terNumber), tested: iso, cb: z.boolean().optional() }).strict().optional(), gcc: text(M.gcc).optional(), basis: z.enum(["ce", "lab", "mra"]).optional(),
  pol: text(M.pol).optional(), pod: text(M.pod).optional(), polCode: locode.optional(), podCode: locode.optional(),
  // (an uploaded bill's own statements: shipped or received, its on-board notation, to order or straight, its freight)
  onBoard: iso.optional(), boarding: z.enum(["shipped", "received"]).optional(), clauses: z.enum(["A", "B", "C", "other"]).optional(), madeOut: z.enum(["to_order", "straight"]).optional(), issuedAs: z.enum(["house", "line"]).optional(), freight: z.enum(["prepaid", "collect"]).optional(),
  // (a delivery order by sea: what it was issued against, as its issuer states it)
  against: z.enum(["original", "telex", "ebl", "guarantee"]).optional(),
  // (a used vehicle's certificate of title or registration: audit 228 KRG-07)
  vin: z.string().trim().regex(/^[A-HJ-NPR-Z0-9]{11,17}$/).optional(), firstReg: iso.optional(), titleBrand: z.enum(TITLE_BRANDS).optional(), drive: z.enum(["left", "right"]).optional(),
  // (a delivery order: the transport document it releases the goods under)
  releases: text(M.number).optional(),
  // (a house air waybill: the master air waybill it travels under)
  masterNo: text(M.number).optional(),
  latestShipment: iso.optional(), creditBy: iso.optional(), freeUntil: iso.optional(), arrives: iso.optional(), calls: z.array(docType).max(L.calls).optional(), creditRef: text(M.creditRef).optional(), buyerName: text(M.buyerName).optional(), premium: money.optional(), premiumCurrency: currency.optional(), effective: iso.optional(), cover: z.number().min(L.coverMin).max(L.coverMax).optional(), availableWith: text(M.availableWith).optional(), rules: text(M.rules).optional(), presentationDays: z.number().int().min(L.presentationMin).max(L.presentationMax).optional(), tolerance: z.number().min(0).max(L.toleranceMax).optional(), toleranceLess: z.number().min(0).max(L.toleranceMax).optional(),
  availableBy: z.enum(["sight", "deferred", "acceptance", "negotiation", "mixed"]).optional(), usanceDays: z.number().int().min(L.usanceMin).max(L.usanceMax).optional(), usanceFrom: z.enum(["sight", "bl"]).optional(), partials: z.enum(["allowed", "not allowed"]).optional(), tranship: z.enum(["allowed", "not allowed"]).optional(), transhipAt: z.string().max(120).optional(), consigneeAsked: z.enum(["order_issuing_bank", "issuing_bank", "applicant", "order_shipper"]).optional(), invoiceStates: z.enum(["origin_packing", "origin", "packing", "neither"]).optional(), charterParty: iso.optional(),
  amendment: text(M.amendment).optional(), amendedOn: iso.optional(),
  // (a D-term invoice: what its price includes after import, shown apart: value.ts afterImport)
  afterImport: money.optional(),
  marks: text(M.marks).optional(),
  // (a transport document's shipper, goods and place of delivery as it prints them: audit 228 KDT-02, KDT-11)
  shipperName: text(M.shipperName).optional(), goodsAsPrinted: text(M.goodsAsPrinted).optional(), deliveryAt: text(M.deliveryAt).optional(),
  // (a credit's own words: its goods, additional conditions, confirmation, places of receipt and final destination, and
  // "about": audit 228 KTF-10, KTF-15)
  creditGoods: text(M.creditGoods).optional(), creditConditions: text(M.creditConditions).optional(), confirmation: z.enum(["confirm", "may_add", "without"]).optional(),
  receiptAt: text(M.receiptAt).optional(), finalAt: text(M.finalAt).optional(), about: z.literal("yes").optional(),
  payBank: text(M.payBank).optional(), payBic: z.string().trim().toUpperCase().regex(/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/).optional().or(z.literal("")), payAccount: text(M.payAccount).optional(),
};
const entered = z.object({ number: text(M.number).optional(), ...enteredFields }).strict();
const stated = z.object({ number: z.string().trim().min(1).max(M.number), ...enteredFields }).strict();
/** what a company's paper states: its number asked only of a paper that carries one, as the core asks it (catalog.ts
 * NUMBERED, actions.ts addPaper: its statement of legal address has none, Customs Instruction 28/2020) */
const paperStated = z.object({ number: z.string().trim().max(M.number).optional(), ...enteredFields }).strict();
/** a party named by e-mail, not on Sila yet */
// (a company is added named: audit HLD-003)
const newParty = z.object({ name: text(T.name).refine((x) => x.trim().length > 0, "name"), email, country: z.string().length(2) }).strict();
/** A party named by e-mail: the slice loads any company of that kind with the address, so it is found, not made twice. */
/** a party on another eBL platform, by a DCSA identifying code */
const otherParty = z.object({ name: text(70), platform: z.string().regex(/^[A-Za-z0-9]{1,4}$/), code: text(150), codeList: text(100), codeListName: text(100).optional() }).strict();
const partyEmail = (x: unknown, kind: "carrier" | "bank") => (x && typeof x === "object" && "email" in x ? [{ email: String((x as { email: string }).email), kind }] : undefined);

type Spec = {
  args: z.ZodType<unknown[]>;
  /** what the command loads; `link` is the file a request link is for, when a link sends it */
  need: (args: never[], actor: { org: string; person: string }, link?: string) => Need;
  /** a request link may send it, on its own file */
  link?: boolean;
  /** workspaces whose people may send it (all when absent) */
  ws?: Ws[];
  /** only the server sends it (accounts call it; the command endpoint doesn't know it) */
  system?: boolean;
};

const t = <T extends [z.ZodType, ...z.ZodType[]] | []>(...items: T) => z.tuple(items as never) as unknown as z.ZodTuple<T, null>;
/** The files the daily reminders look at: those still moving, and the D/A collections whose accepted draft falls due
 * after the declaration. */
/**
 * The most a command's body may hold: what the schema allows a file's lines to carry (ENTERED_LIMITS.lines lines, each
 * a description of LINE_MAX.desc characters in two languages at up to 4 bytes a character in UTF-8, with its other
 * fields), and a margin for the rest. One limit, from the schema's own: the route took 4 MB while the schema allowed
 * 5,000 lines of 500 characters, 7.2 MB, and answered Fastify's English 413 (audit t8-12).
 */
export const COMMAND_BODY_LIMIT = L.lines * (LINE_MAX.desc * 2 * 4 + 1024) + 2 * 1024 * 1024;

// (and the files declared and not released yet, whose free time runs to the release; and a credit paying at maturity,
// as a collection's draft: the rules' round reminds both, actions.ts remindDue, the server's left them out, audit
// R3-4-006, R3-4-007)
export const REMINDED = `not cancelled and (coalesce(decl_state, '') <> 'released' or (data->>'payment' in ('cad', 'lc') and data->>'bankSettled' is null))`;
const onFile = (a: never[]): Need => ({ files: [a[0] as string] });
const spec = <A extends z.ZodType>(args: A, need: Spec["need"] = onFile, more: Partial<Spec> = {}) => ({ args, need, ...more }) as Omit<Spec, "args"> & { args: A };
/** An importer's appointments, and its files waiting for a broker: what decides whether an unsigned one stays. */
/** The files a file's going changes (audit CR2-003, CR12-001): those whose checks name it, and the other files, whoever's,
 * carrying a paper issued for one consignment that it carries too, by number or by its PDF (the reuse checks' papers),
 * each checked again, written. */
const goneWith = (file: string) => [
  { where: "(data->'checks')::text like '%' || $1 || '%'", params: [file] as unknown[] },
  { where: `id in (select distinct o.shipment from docs d join docs o on o.type = any($2) and ((o.type = d.type and ${paperNumberSql("o.number")} = ${paperNumberSql("d.number")}) or (o.blob is not null and o.blob = d.blob)) where d.shipment = $1 and d.type = any($2) and o.shipment is not null and o.shipment <> $1)`, params: [file, ONCE_KINDS] as unknown[] },
];
const unsignedOf = (org: string) => ({ mandatesOf: [org], filesWhere: [{ where: "importer = $1 and awaiting_broker is not null and broker is null and not cancelled", params: [org] as unknown[] }] });
/** The files still running (not cancelled, the declaration not approved): what a change to the rules reaches. */
/** An act over the rules: it records the change; the running files take it a page at a time after it (ops/pages.ts, rulesReach). */
const running = () => ({});
/** A page of files, by their ids (ops/pages.ts). */
const PAGE_IDS = z.array(id).max(1000);
const page = (ids: string[]) => ({ filesWhere: [{ where: "id = any($1)", params: [ids] as unknown[] }] });

/** What a paper states beside its number (actions.ts PaperDetails): a registration's name and address, a bank's BIC and LEI, a carrier's code, the people an authority to sign names. */
const paperDetails = z.object({ name: text(T.name).optional(), nameAr: text(T.name).optional(), address: text(T.short).optional(), bic: text(T.bic).optional(), lei: text(T.code).optional(), code: text(T.carrierCode).optional(), provider: z.enum(["SMDG", "NMFTA", "IATA"]).optional(),
  signatories: z.array(text(T.title)).max(30).optional() }).strict().optional();

/** A requirement's trigger (regulation/trigger.ts), as a goods rule built from the requirements carries it: bounded, as every rule is weighed on every file. */
const trigger: z.ZodType<unknown> = z.lazy(() => z.union([
  z.object({ always: z.literal(true) }).strict(),
  z.object({ kgac: z.array(z.number().int().min(0).max(999)).min(1).max(50) }).strict(),
  z.object({ hs: z.array(z.string().regex(/^\d{2,12}$/)).min(1).max(500) }).strict(),
  // (a line whose own Arabic words say it is these goods, or gives a quantity in their range: regulation/trigger.ts Within)
  z.object({ within: z.union([
    z.object({ says: z.array(text(T.line)).min(1).max(100), not: z.array(text(T.line)).max(100) }).strict(),
    z.object({ range: z.tuple([z.number(), z.number()]), reads: text(T.note) }).strict(),
  ]), goods: bi }).strict(),
  z.object({ prohibited: z.literal(true) }).strict(),
  z.object({ decree: z.literal(true) }).strict(),
  z.object({ origin: z.enum(ORIGIN_GROUPS) }).strict(),
  z.object({ country: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1).max(250) }).strict(),
  z.object({ shippedFrom: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1).max(250) }).strict(),
  z.object({ party: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1).max(250) }).strict(),
  z.object({ from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict(),
  z.object({ mode: z.array(z.enum(MODES)).min(1).max(MODES.length) }).strict(),
  z.object({ firstImport: z.literal(true) }).strict(),
  z.object({ all: z.array(trigger).min(1).max(20) }).strict(),
  z.object({ any: z.array(trigger).min(1).max(20) }).strict(),
  z.object({ not: trigger }).strict(),
]));

// (each command keeps its arguments' type: test/types/command-args.check.ts holds them to what the rules take)
export const TYPED = {
  // ---- links and sign-up from a link
  openedLink: spec(t(z.string().max(100)), (a) => ({ requestTokenPlain: a[0] as string }), { link: true }),
  // only from the e-mailed link that proves the company's mailbox (routes/auth.ts, invite/accept)
  claimAccount: spec(t(id, text(T.name), accepted.optional()), (a) => ({ orgs: [a[0] as string], verificationsOf: [a[0] as string], requestsTo: [a[0] as string] }), { system: true }),
  registerCompany: spec(t(z.object({
    kind: z.enum(["trading", "broker"]), name: text(T.name), nameAr: text(T.name).optional(), cr: text(T.label), city: text(T.ref), email, licence: text(T.label), customsCode: text(T.paperNo).optional(),
    person: z.object({ name: text(T.name), nameAr: text(T.name).optional(), role: text(T.title), email }).strict(),
    accepted: accepted.optional(),
  }).strict(), id.optional()), (a) => ({ ...(a[1] ? { orgs: [a[1] as string], mandatesOf: [a[1] as string], filesWhere: [{ where: "awaiting_broker = $1", params: [a[1] as string] }] } : {}),
    // (a client a broker recorded by the same registration: the record it takes up, with its appointment and files)
    orgsByCr: (a[0] as { cr: string }).cr }), { system: true }),

  // ---- the importer's side opens and keeps the file
  createShipment: spec(t(z.object({
    // the goods are their lines in Kuwait's tariff (codes): the rules name them and decide their kind
    mode: z.enum(MODES),
    country: z.string().length(2), from: z.string().length(2).optional(), place: bi.optional(), locode: locode.optional(), post: id, etd: iso.optional(), eta: iso.optional(), exporter: id.optional(), forwarder: id.optional(), broker: id.optional(),
    currency, incoterm: text(T.ref), termsCode: locode.optional(), invoice: text(T.ref).optional(), lines: z.array(line).max(L.lines).optional(), codes: z.array(z.string().regex(/^\d{12}$/)).min(1).max(200).optional(),
    value: money.optional(), share: z.boolean(), transportRef: text(T.ref).optional(), payment: z.enum(PAYMENT_KINDS).optional(), collection: z.enum(COLLECTIONS).optional(), billKind: z.enum(["ebl", "paper", "swb"]).optional(), telex: z.boolean().optional(), bulk: z.boolean().optional(), multimodal: z.boolean().optional(), freeZone: z.boolean().optional(), financing: z.enum(FINANCING).optional(), importer: id.optional(),
    awaitingBroker: id.optional(), autoRelease: z.boolean().optional(), asked: z.array(id).max(20).optional(), insured: z.boolean().optional(),
    // further suppliers in the same shipment, each with its goods' lines in Kuwait's tariff
    others: z.array(z.object({ exporter: id, codes: z.array(z.string().regex(/^\d{12}$/)).min(1).max(200), origin: z.string().regex(/^[A-Z]{2}$/).optional(), from: z.string().regex(/^[A-Z]{2}$/).optional() }).strict()).max(9).optional(),
    // the customs clearance left to the importer's forwarder, the shipping line (on Sila or by its e-mail) or the supplier
    clearance: z.object({ as: z.enum(["forwarder", "line", "supplier"]), org: z.union([id, newParty]).optional() }).strict().optional(),
    // a code that opens this one file without its fee (billing.ts codeOpens; checked here, never sent to a browser)
    code: z.string().trim().max(40).optional(),
  }).strict()), (a, actor) => {
    const d = a[0] as { importer?: string; exporter?: string; forwarder?: string; broker?: string; awaitingBroker?: string; clearance?: { as: string; org?: unknown }; others?: { exporter: string }[] };
    const importer = d.importer ?? actor.org;
    const by = d.clearance?.org;
    // (a further shipment under a credit on another file: that file, whose credit it takes)
    // (with the company opening it: the importer, or its broker opening the file for it, whose balance pays its fee)
    return { orgs: [importer, actor.org, d.exporter, d.forwarder, d.broker, d.awaitingBroker, typeof by === "string" ? by : undefined, ...(d.others ?? []).map((o) => o.exporter)].filter((x): x is string => !!x), mandatesOf: [importer], papersOf: [...new Set([importer, actor.org])],
      ...(by && typeof by === "object" ? d.clearance?.as === "line" ? { partyEmails: partyEmail(by, "carrier") } : { orgEmail: (by as { email: string }).email } : {}) };
  }),
  correctDetails: spec(t(id, z.object({ codes: z.array(z.string().regex(/^\d{12}$/)).min(1).max(200).optional(), fromCodes: z.array(z.string().regex(/^\d{12}$/)).max(200).optional(), payment: z.enum(PAYMENT_KINDS).optional(), collection: z.enum(COLLECTIONS).optional(), billKind: z.enum(["ebl", "paper", "swb"]).optional(), exporter: id.optional(), forwarder: id.nullable().optional(), broker: id.optional(), awaiting: id.optional(),
    agent: z.union([id, newParty]).optional(),
    terms: z.object({ rule: z.string().min(3).max(3), place: text(T.ref).optional(), code: locode.optional() }).strict().optional(),
    telex: z.boolean().optional(), origin: z.string().regex(/^[A-Z]{2}$/).optional() }).strict()),
    (a) => { const c = a[1] as { exporter?: string; forwarder?: string; broker?: string; agent?: unknown };
      return { files: [a[0] as string], orgs: [c.exporter, c.forwarder, c.broker, typeof c.agent === "string" ? c.agent : undefined].filter((x): x is string => !!x), partyEmails: partyEmail(c.agent, "carrier") }; }),
  // (the appointments the importer named on the file and never signed go with it, unless another of its files waits for
  // the broker: actions.ts dropUnsigned)
  cancelShipment: spec(t(id, text(T.note)), (a, actor) => ({ files: [a[0] as string], ...unsignedOf(actor.org), filesWhere: [...unsignedOf(actor.org).filesWhere, ...goneWith(a[0] as string)] })),
  // the credit's cancellation (UCP 600 Art. 10(a)): its bank sends it and records the outcome, its beneficiary answers
  sendCreditCancel: spec(t(id, text(T.ref)), onFile, { link: true }),
  answerCreditCancel: spec(t(id, z.boolean(), text(T.reason).optional()), onFile, { link: true }),
  // (a credit's cancellation can close its file: the files that go with it, as a cancelled file's)
  recordCreditCancel: spec(t(id, z.boolean(), text(T.ref)), (a) => ({ files: [a[0] as string], filesWhere: goneWith(a[0] as string) }), { link: true }),
  recordExemption: spec(t(id, id, text(T.ref), iso.optional()), onFile),
  // the file with everything on it, any file whose checks name it (checked again once it is gone), and its trail
  deleteShipment: spec(t(id), (a, actor) => ({ filesWhere: [{ where: "id = $1", params: [a[0]] }, ...goneWith(a[0] as string), ...unsignedOf(actor.org).filesWhere], mandatesOf: [actor.org], trailOf: a[0] as string })),
  // a sandbox's files, every one, with their trails (policy: canClearFiles)
  clearFiles: spec(t(text(T.note)), () => ({ filesWhere: [{ where: "true", params: [] }], trailOfFiles: true })),
  setShared: spec(t(id, z.boolean()), onFile),
  setDistribution: spec(t(id, z.boolean()), onFile),
  releaseDocuments: spec(t(id, z.array(id).min(1).max(30), z.array(id).min(1).max(300), z.array(z.object({ doc: id, to: z.array(id).min(1).max(30) }).strict()).max(300).optional()), onFile),
  // the importer's exchange space with its bank, by link: what it shares and what it asks the bank to upload
  shareWithBank: spec(t(id, z.union([id, newParty]), z.array(id).max(300), z.array(id).max(100)),
    (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1]] : [], partyEmails: partyEmail(a[1], "bank") })),
  closeBankSpace: spec(t(id, id), (a) => ({ files: [a[0] as string], orgs: [a[1] as string] })),
  requestItems: spec(t(id, id, z.array(id).max(100)), (a) => ({ files: [a[0] as string], orgs: [a[1] as string] })),
  // (and the dates the form showed when it opened, for a change made meanwhile to be said: audit t2-11)
  // (and the dates its sender read, always: R3-4-005, as returnItem's version)
  updateDates: spec(t(id, iso.optional(), iso.optional(), z.object({ etd: iso.optional(), eta: iso.optional() }).strict(), text(T.reason).optional()), onFile, { link: true }),
  addInvoice: spec(t(id, z.union([id, newParty]).optional(), z.array(z.string().regex(/^\d{12}$/)).min(1).max(200).optional(), z.string().regex(/^[A-Z]{2}$/).optional()), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1] as string] : [], ...(typeof a[1] === "object" ? { orgEmail: (a[1] as { email: string }).email } : {}) }), { link: true }),
  chooseSender: spec(t(id, id, id), (a) => ({ files: [a[0] as string], orgs: [a[2] as string] })),
  dropInvoice: spec(t(id, z.number().int().min(2).max(50)), onFile, { link: true }),
  answerQuestion: spec(t(id, id, bi), onFile),
  passOn: spec(t(id, z.array(id).min(1).max(30)), onFile),
  askOptional: spec(t(id, id), onFile),
  declineInsurance: spec(t(id), onFile),
  takePaperNumber: spec(t(z.enum(["CR", "IL", "CBL"]), text(T.paperNo)), () => ({})),
  replyQuestion: spec(t(id, id, bi, id.optional()), onFile),
  confirmCodes: spec(t(id), onFile),

  // ---- documents into the file
  submitDocument: spec(t(id, id, file.optional(), z.enum(["member", "link"]).optional(), z.object({
    dates: z.object({ etd: iso, eta: iso.optional() }).strict().optional(), agent: z.union([id, newParty]).optional(),
    containers: text(T.note).optional(),
    originals: z.object({ issued: z.number().int().min(1).max(9).optional() }).strict().optional(),
  }).strict().optional(), stated), (a, _actor) => {
    const ag = (a[4] as { agent?: unknown } | undefined)?.agent;
    return { files: [a[0] as string], orgs: typeof ag === "string" ? [ag] : [], partyEmails: partyEmail(ag, "carrier") };
  }, { link: true }),
  addDocument: spec(t(id, docType, file.optional(), stated, id.optional(), z.enum(["member", "link"]).optional()), onFile, { link: true }),
  makeBankSet: spec(t(id, z.array(id).max(60), z.object({ bank: text(T.name), ref: text(T.ref) }).strict().optional()), onFile, { link: true }),
  // the bank a credit or a collection goes through: named by the importer, presented to by the seller, and its own record
  nameBank: spec(t(id, z.union([id, newParty])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1]] : [], partyEmails: partyEmail(a[1], "bank") })),
  // the credit asked of another bank before one is issued: the first bank's request withdrawn
  askAnotherBank: spec(t(id, z.union([id, newParty])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1]] : [], partyEmails: partyEmail(a[1], "bank") })),
  nameSupplier: spec(t(id, z.union([id, newParty])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1]] : [], ...(typeof a[1] === "object" ? { orgEmail: (a[1] as { email: string }).email } : {}) })),
  presentBankSet: spec(t(id, id, text(T.name)), onFile, { link: true }),
  presentAsTheyAre: spec(t(id, z.boolean().optional(), z.boolean().optional()), onFile, { link: true }),
  // the supplier's answer to the order, and the collecting bank's to the collection (on their links or in their accounts)
  answerOrder: spec(t(id, z.boolean(), text(T.note).optional()), onFile, { link: true }),
  // the supplier's answer to a change to the order it accepted, and the importer's side withdrawing one it hasn't answered
  answerOrderChange: spec(t(id, z.boolean(), text(T.note).optional()), onFile, { link: true }),
  withdrawOrderChange: spec(t(id), onFile),
  declineRequest: spec(t(id, text(T.note)), onFile, { link: true }),
  answerCollection: spec(t(id, z.boolean(), text(T.ref).optional(), text(T.reason).optional()), onFile, { link: true }),
  recordBankAct: spec(t(id, id, z.enum(BANK_ACTS), text(T.ref), text(T.reason).optional(), z.array(id).max(40).optional(),
    z.object({ disposal: z.enum(DISPOSALS).optional(), maturity: iso.optional() }).strict().optional()), onFile, { link: true }),
  // the importer's bank's advice, its own document uploaded as it is (under a collection, the presentation to the importer)
  sendAdvice: spec(t(id, id, file.optional(), stated, z.enum(["member", "link"]).optional()), onFile, { link: true }),
  answerAmendment: spec(t(id, id, z.boolean()), onFile, { link: true }),
  answerWaiver: spec(t(id, id, z.boolean()), onFile),
  // the applicant checked the credit its bank issued against its application, and takes it
  // paid in advance: the seller confirms the importer's payment reached its account, from its account or its link
  confirmPayment: spec(t(id), onFile, { link: true }),
  markPaid: spec(t(id, id.optional()), onFile, { link: true }),
  confirmPriceChange: spec(t(id), onFile),
  recordRelease: spec(t(id, z.object({ on: iso.optional(), ref: z.string().trim().max(40).optional() }).strict().optional()), onFile),
  openAsked: spec(t(id, z.string().min(1).max(60)), onFile, { link: true }),
  receiveBills: spec(t(id), onFile),
  // the importer's record of what it did at its bank (paid, accepted, settled there): the day and its own reference
  honourCollection: spec(t(id, id, iso.optional(), text(T.ref).optional()), onFile),
  // and of its bank's release of the documents, where the bank isn't on Sila: the bank's reference and the day
  recordBankRelease: spec(t(id, text(T.ref), iso.optional()), onFile),
  askFinancing: spec(t(id, z.enum(FINANCING).nullable()), onFile),
  answerFinancing: spec(t(id, z.boolean(), text(T.ref), iso.optional(), text(T.short).optional(), z.enum(FINANCING_PRODUCTS).optional(), iso.optional()), onFile, { link: true }),
  // the goods in before the original bills: the importer's record of its bank's shipping guarantee to the carrier (the
  // bank's reference and the day), of an original bill handed to the agent after for the guarantee (by the importer or
  // the agent), of the guarantee returned to the bank (the importer) and of its cancellation (the bank, from its link)
  recordGuarantee: spec(t(id, text(T.ref), iso.optional(), text(T.title).optional()), onFile),
  returnGuarantee: spec(t(id), onFile, { link: true }),
  returnGuaranteeToBank: spec(t(id), onFile),
  cancelGuarantee: spec(t(id), onFile, { link: true }),
  // PAI's industrial exemption for the shipment, under the importer's certificate: its reference and the day
  dropDutyExempt: spec(t(id, text(T.reason)), onFile),
  recordDutyExempt: spec(t(id, z.enum(DUTY_BASES), text(T.ref), iso.optional(), z.array(z.string().regex(/^\d{12}$/)).max(200).optional(), z.number().positive().max(L.amountMax).optional()), onFile),
  sendOriginals: spec(t(id, text(T.ref).optional(), text(T.ref).optional()), onFile, { link: true }),
  returnOriginals: spec(t(id, text(T.ref), text(T.ref).optional()), onFile),
  sendSetOriginals: spec(t(id, id, text(T.ref), text(T.ref).optional()), onFile, { link: true }),
  recordDelivered: spec(t(id, id, iso), onFile, { link: true }),
  // (a collection's documents found missing or other than listed, advised at once: URC 522 Art. 12(a))
  receiveOriginals: spec(t(id, id, text(T.ref), z.array(z.object({ doc: id, how: z.enum(SHORTS), note: text(T.name).optional() }).strict()).max(60).optional()), onFile, { link: true }),
  setCollectionTerms: spec(t(id, z.object({ account: text(T.ref), remitting: text(T.title).optional(), charges: z.enum(["drawee", "drawer"]), chargesNoWaiver: z.boolean().optional(), protest: z.boolean(), onUnpaid: z.enum(["hold", "return", "protest"]),
    tenor: z.object({ days: z.number().int().min(1).max(360), from: z.enum(["sight", "bl"]) }).strict().optional(),
    interest: z.object({ rate: z.number().positive().max(50), from: z.enum(["presentation", "bl", "maturity"]), basis: z.union([z.literal(360), z.literal(365)]), noWaiver: z.boolean() }).strict().optional(),
    caseOfNeed: z.object({ name: text(T.title), powers: z.enum(["advise", "act"]) }).strict().optional(), other: text(T.note).optional() }).strict()), onFile, { link: true }),
  instructCollection: spec(t(id, id, z.enum(["hold", "return", "protest", "amend", "deliver"]), text(T.reason).optional(),
    z.object({ amount: z.number().positive().max(L.amountMax).optional(), waiveCharges: z.boolean().optional(), to: text(T.name).optional(), against: z.number().positive().max(L.amountMax).optional(), drawee: z.boolean().optional() }).strict().optional()), onFile, { link: true }),
  refuseCollection: spec(t(id, id, text(T.reason)), onFile),
  declineCredit: spec(t(id, text(T.ref), text(T.reason)), onFile, { link: true }),
  declineAmendment: spec(t(id, id, text(T.ref), text(T.reason)), onFile, { link: true }),
  releaseGoods: spec(t(id, text(T.ref), text(T.name).optional()), onFile, { link: true }),
  instructBankOnGoods: spec(t(id, z.enum(["release", "keep"]), text(T.name).optional()), onFile, { link: true }),
  recordPackagePdf: spec(t(id, z.string().regex(/^SCR-[A-Z0-9-]{1,40}$/), pdfMade), onFile, { system: true }),
  recordSetPdf: spec(t(id, id, pdfMade), onFile, { system: true }),
  opsAlert: spec(t(z.string().regex(/^[a-z][a-z0-9:-]{0,79}$/), z.boolean(), bi), () => ({}), { system: true }),
  recordBrief: spec(t(z.string().regex(/^[a-z]{2,20}$/), z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), briefFigures, pdfMade), (a) => ({ briefsOf: a[0] as string }), { system: true }),

  // ---- bills of lading and eBLs
  askLine: spec(t(id, z.union([id, newParty])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1] as string] : [], partyEmails: partyEmail(a[1], "carrier") }), { link: true }),
  askForOrder: spec(t(id, z.union([id, newParty])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1] as string] : [], partyEmails: partyEmail(a[1], "carrier") })),
  // the supplier names its forwarder under C and D terms (a forwarder known by its e-mail is the same company)
  nameForwarder: spec(t(id, z.union([id, newParty])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1] as string] : [], ...(typeof a[1] === "object" ? { orgEmail: (a[1] as { email: string }).email } : {}) }), { link: true }),
  // the supplier hands its document request to its forwarder at origin, and takes it back
  // a document beyond the law's, asked of a party on the file, and withdrawn
  askDocument: spec(t(id, z.enum(DOC_TYPES), z.union([id, newParty]), text(T.ref).optional()), (a) => ({ files: [a[0] as string], orgs: typeof a[2] === "string" ? [a[2] as string] : [], ...(typeof a[2] === "object" ? { orgEmail: (a[2] as { email: string }).email } : {}) }), { link: true }),
  withdrawAsk: spec(t(id, text(T.paperNo)), onFile, { link: true }),
  // shared with other companies on the file, by its sender or its asker (policy.ts shareTargets)
  shareAsk: spec(t(id, text(T.paperNo), z.array(id).min(1).max(20)), (a) => ({ files: [a[0] as string], orgs: a[2] as unknown as string[] }), { link: true }),
  sendDoc: spec(t(id, id, z.array(id).min(1).max(20)), (a) => ({ files: [a[0] as string], orgs: a[2] as unknown as string[] }), { link: true }),
  // how the goods travel, after opening; the bill released by telex at release; the clearance left to another party
  setCarriage: spec(t(id, z.object({ mode: z.enum(MODES).optional(), post: id.optional(), bulk: z.boolean().optional(), multimodal: z.boolean().optional() }).strict()), onFile, { link: true }),
  releaseByTelex: spec(t(id, text(T.ref).optional()), onFile, { link: true }),
  arrangeClearance: spec(t(id, z.object({ as: z.enum(["forwarder", "line", "supplier"]), org: z.union([id, newParty]).optional() }).strict()), (a) => {
    const by = (a[1] as { as: string; org?: unknown }).org;
    return { files: [a[0] as string], orgs: typeof by === "string" ? [by] : [], ...(by && typeof by === "object" ? (a[1] as { as: string }).as === "line" ? { partyEmails: partyEmail(by, "carrier") } : { orgEmail: (by as { email: string }).email } : {}) };
  }),
  handOver: spec(t(id, z.union([id, newParty]), z.array(id).max(60).optional()), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1] as string] : [], ...(typeof a[1] === "object" ? { orgEmail: (a[1] as { email: string }).email } : {}) }), { link: true }),
  takeBack: spec(t(id), onFile, { link: true }),
  // the party the importer left the customs clearance to names the brokerage (one on Sila, or by its e-mail)
  nameBroker: spec(t(id, z.union([id, z.object({ email, name: text(T.name).optional() }).strict()])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1] as string] : [],
    ...(typeof a[1] === "object" ? { partyEmails: [{ email: (a[1] as { email: string }).email, kind: "broker" as const }] } : {}) }), { link: true }),
  startBl: spec(t(id, z.enum(["form", "pdf"])), onFile, { link: true }),
  saveBl: spec(t(id, z.object({
    number: text(BL_MAX.number).optional(), vessel: text(BL_MAX.vessel).optional(), voyage: text(BL_MAX.voyage).optional(), pol: text(BL_MAX.pol).optional(), polCode: locode.optional(), pod: text(BL_MAX.pol).optional(), onBoard: z.union([z.literal(""), iso]).optional(), eta: z.union([z.literal(""), iso]).optional(),
    containers: z.array(z.object({ no: text(BL_MAX.container), seal: text(BL_MAX.seal) }).strict()).max(200).optional(), shared: z.boolean().optional(),
    goods: z.array(z.object({ desc: text(BL_MAX.desc), packages: z.number().int().min(0).max(L.packagesMax), kind: text(BL_MAX.kind), grossKg: money, cbm: money, hs: text(BL_MAX.hs), container: text(BL_MAX.container).optional() }).strict()).max(200).optional(),
    marks: text(BL_MAX.marks).optional(), freight: z.enum(["prepaid", "collect"]).optional(), originals: z.number().int().min(1).max(9).optional(), consignee: id.optional(), toOrder: z.boolean().optional(), notify: id.optional(),
    booking: text(BL_MAX.booking).optional(), terms: z.string().max(BL_MAX.terms).optional(), receipt: z.enum(["CY", "SD", "CFS"]).optional(), delivery: z.enum(["CY", "SD", "CFS"]).optional(),
  }).strict()), onFile, { link: true }),
  sendBlForCheck: spec(t(id), onFile, { link: true }),
  answerBl: spec(t(id, z.boolean(), text(T.reason).optional()), onFile, { link: true }),
  issueBl: spec(t(id, z.enum(["ebl", "swb", "paper"]), z.boolean().optional(), z.union([id, newParty]).optional(), iso.optional()), (a) => ({ files: [a[0] as string], orgs: typeof a[3] === "string" ? [a[3] as string] : [], partyEmails: partyEmail(a[3], "carrier") }), { link: true }),
  // the next holder (a bank, the buyer) is loaded with the file: its verification and eBL terms are checked
  transferEbl: spec(t(id, id, id, text(T.ref).optional(), text(T.reason).optional(), z.boolean().optional(), iso.optional()), (a) => ({ files: [a[0] as string], orgs: [a[2] as string] }), { link: true }),
  nameSellerBank: spec(t(id, z.union([id, newParty])), (a) => ({ files: [a[0] as string], orgs: typeof a[1] === "string" ? [a[1]] : [], partyEmails: partyEmail(a[1], "bank") }), { link: true }),
  surrenderEbl: spec(t(id, id), onFile),
  eblToPaper: spec(t(id, id), onFile),
  // the line or its agent answers on its own account or its link (an eBL passes only between companies on Sila)
  answerSurrender: spec(t(id, id, z.boolean(), text(T.note).optional()), onFile, { link: true }),
  // the holder records the carrier's acceptance of a surrender asked in the carrier's own system, under its reference
  recordSurrenderAccepted: spec(t(id, id, z.string().trim().min(1).max(80)), onFile),
  // corrections, each by whoever recorded the record, with its reason (the owner, 24 December 2026)
  correctFiling: spec(t(id, z.string().trim().min(3).max(40), text(T.note)), onFile),
  recordLapse: spec(t(id, text(T.note).optional()), onFile),
  withdrawApproval: spec(t(id, text(T.note)), onFile),
  answerStop: spec(t(id, z.enum(STOP_ANSWERS)), onFile),
  answerReturn: spec(t(id, z.enum(RETURN_ANSWERS)), onFile),
  answerGaming: spec(t(id, z.enum(GAMING_ANSWERS)), onFile),
  markManifestFix: spec(t(id, z.enum(MANIFEST_FIX), text(T.paperNo)), onFile),
  markInvoiceOriginal: spec(t(id, z.boolean()), onFile),
  answerVehicleException: spec(t(id, z.enum(VEHICLE_EXCEPTION_ANSWERS)), onFile),
  addCertificate: spec(t(id, z.number().int().min(2).max(20).optional(), z.enum(ADDED_AGAIN).optional()), onFile),
  answerBankRelease: spec(t(id, z.boolean()), onFile),
  correctRelease: spec(t(id, z.object({ ref: z.string().trim().max(40).optional(), on: iso.optional(), off: z.boolean().optional() }).strict(), text(T.note)), onFile),
  correctCourier: spec(t(id, z.string().trim().max(80), z.string().trim().max(80), text(T.note)), onFile, { link: true }),
  withdrawAdvance: spec(t(id, text(T.note)), onFile, { link: true }),
  restoreCancelled: spec(t(id, text(T.note)), onFile),
  changeDischarge: spec(t(id, id, text(T.note)), onFile),
  askAmendment: spec(t(id, text(T.reason)), onFile),
  endBlAmendment: spec(t(id, text(T.note).optional()), onFile, { link: true }),

  // ---- the broker's declaration
  // (the version its sender read, always: without it a corrected invoice nobody read was sent back, audit R3-4-005)
  returnItem: spec(t(id, id, bi, id), onFile),
  askCreditAmendment: spec(t(id, id, bi), onFile),
  setCreditTerms: spec(t(id, z.object({ latestShipment: iso.optional(), expiry: iso.optional(), expiryPlace: text(T.ref).optional(), presentationDays: z.number().int().min(1).max(180).optional(),
    partials: z.enum(["allowed", "not allowed"]).optional(), tranship: z.enum(["allowed", "not allowed"]).optional(), availableBy: z.enum(["sight", "deferred", "acceptance", "negotiation"]).optional(), usanceDays: z.number().int().min(1).max(360).optional() }).strict()), onFile),
  // under a credit, the broker asks the importer for a correction to a document presented to the bank; the importer
  // answers: asks the seller (sent back, or added to the seller's correction of what the bank refused), or in its words
  askImporter: spec(t(id, id, bi), onFile),
  answerBrokerAsk: spec(t(id, id, z.union([z.object({ seller: z.literal(true) }).strict(), z.object({ text: text(T.reason) }).strict()])), onFile),
  prepareDeclaration: spec(t(id), onFile),
  approveDeclaration: spec(t(id), onFile),
  // and any live file the number is already recorded on (DAT-05: the customs system gives each declaration its own)
  recordFiled: spec(t(id, z.string().trim().min(3).max(40), file.nullish(), z.object({ on: iso.optional() }).strict().optional()), (a) => ({ files: [a[0] as string],
    filesWhere: [{ where: `id <> $1 and not cancelled and ${paperNumberSql("data->'declaration'->>'tempNo'")} = $2`, params: [a[0], paperNumber(a[1] as string)] }] })),
  // what follows the declaration, recorded by the importer or its broker (ending.ts)
  recordStep: spec(t(id, z.string().trim().min(3).max(60), z.object({ ref: z.string().trim().max(40).optional(), on: iso.optional(), kind: z.enum(["released", "refused", "temporary"]).optional(), note: text(T.note).optional() }).strict()), onFile),
  recordAfterFiling: spec(t(id, z.enum(["examination", "release"]), z.object({ result: z.enum(["matches", "differs"]).optional(), note: text(T.note).optional(), ref: z.string().trim().max(40).optional(), on: iso.optional() }).strict()), onFile),

  // ---- customs
  viewPack: spec(t(id), onFile),
  markReviewed: spec(t(id), onFile),
  undoReview: spec(t(id), onFile),
  askQuestion: spec(t(id, bi, docType.optional()), onFile),
  askDocuments: spec(t(id, z.array(z.object({ type: docType, text: bi }).strict()).min(1).max(30), iso.optional()), onFile),
  setDigest: spec(t(z.boolean(), z.enum(["arrivals", "daily"]).optional()), () => ({})),
  // the post's own way of working: its notice (the documents a file needs are the law's, the same at every post)
  // (the post's open files keep to its notice: OD-74)
  setPostConfig: spec(t(id, z.object({ notice: z.number().int().min(0).max(POST_NOTICE_MOST) }).strict()), (a) => ({ filesWhere: [{ where: `post = $1 and not cancelled and decl_state not in ${DECLARED}`, params: [a[0] as string] }] })),

  // ---- agencies
  // the desk's own way of working: how many days before arrival it gets a file at the latest (0: the default)
  viewAgencyFile: spec(t(id), onFile),
  markAgencyChecked: spec(t(id), onFile),
  planAgency: spec(t(id, z.enum(AGENCY_PATHS), z.object({ on: iso, place: bi, ref: text(T.ref).optional(), units: z.array(text(T.code)).max(100).optional(), inspector: id.optional(), cold: z.boolean().optional(), until: iso.optional() }).strict().optional()), onFile),
  recordSample: spec(t(id, z.object({ line: z.number().int().min(0).max(999), batch: text(T.ref).optional(), qty: text(T.ref), seal: text(T.ref), drawnBy: id, on: iso, lab: text(T.name) }).strict()), onFile),
  recordResults: spec(t(id, z.number().int().min(1).max(999).nullable(), text(T.ref), iso, z.array(z.object({ test: text(400), pass: z.boolean() }).strict()).min(1).max(100)), onFile),
  recordOutcome: spec(t(id, z.enum(OUTCOMES), text(T.ref), text(T.reason).optional()), onFile),

  // ---- companies, teams and appointments
  // the files that were waiting for this brokerage to register go to it with the appointment
  appointBroker: spec(t(id, z.boolean(), id.optional()), (a, actor) => ({ orgs: [a[0] as string], mandatesOf: [actor.org], papersOf: [actor.org], files: a[2] ? [a[2] as string] : [],
    filesWhere: [{ where: "importer = $1 and awaiting_broker = $2", params: [actor.org, a[0] as string] }] })),
  // by the brokerage's e-mail: one on Sila (its own address, or someone's working there) is appointed, one that isn't is
  // invited with its appointment signed; the files waiting for that brokerage go to it with the appointment
  appointBrokerByEmail: spec(t(email, z.boolean(), id.optional()), (a, actor) => ({ ...(a[2] ? { files: [a[2] as string] } : {}), mandatesOf: [actor.org], papersOf: [actor.org],
    partyEmails: [{ email: a[0] as string, kind: "broker" as const }],
    filesWhere: [{ where: "importer = $1 and awaiting_broker in (select id from orgs where kind = 'broker' and lower(email) = lower($2) union select org from people where lower(email) = lower($2) and not \"left\")", params: [actor.org, a[0] as string] }] })),
  setMandateSharing: spec(t(id, z.boolean()), (a) => ({ mandates: [a[0] as string] })),
  // (with the client's files the brokerage has or is asked for that aren't declared: they come back to the client, D260)
  // (an approved declaration not filed yet comes off with the appointment, so the files it is on are loaded too: the
  // brokerage kept filing for a client that had ended it, audit KWF-02)
  endMandate: spec(t(id), (a) => ({ mandates: [a[0] as string], filesWhere: [{ where: `not cancelled and decl_state not in ${FILED} and importer = (select importer from mandates where id = $1) and (broker = (select broker from mandates where id = $1) or awaiting_broker = (select broker from mandates where id = $1))`, params: [a[0]] }] })),
  // a broker's authorization for one shipment ended: the broker comes off that file only (the owner, 1 January)
  endFileAppointment: spec(t(id), onFile),
  renewPaper: spec(t(docType, file.optional(), entered.optional(), paperDetails), (_a, actor) => ({ papersOf: [actor.org], verificationsOf: [actor.org], filesWhere: [{ where: "importer = $1 and decl_state = 'not_ready'", params: [actor.org] }] })),
  addPaper: spec(t(docType, file, paperStated, paperDetails).refine(([type, , said]) => !NUMBERED(type) || !!said.number, { message: "number", path: [2, "number"] }), (_a, actor) => ({ papersOf: [actor.org], verificationsOf: [actor.org], filesWhere: [{ where: "importer = $1 and decl_state = 'not_ready'", params: [actor.org] }] })),
  // (a supplier may be named without its e-mail: the core refuses it for any other company, actions.ts inviteOrg)
  inviteOrg: spec(t(text(T.name), z.string().length(2), z.union([email, z.literal("")]), z.enum(["exporter", "forwarder"]).optional()), (a) => (a[2] ? { orgEmail: a[2] as string } : {})),
  inviteClient: spec(t(text(T.name), email), () => ({})),
  // a client that authorized the brokerage outside Sila: the companies of its commercial registration decide whether it
  // is recorded already
  recordClient: spec(t(z.object({ name: text(T.name), nameAr: text(T.name).optional(), cr: text(T.paperNo), licence: text(T.paperNo), customsCode: text(T.paperNo), email: email.optional(), address: text(T.name).optional(),
    authorization: z.object({ no: text(T.label), on: z.string().max(40), file: file.optional() }).strict() }).strict(), z.object({ file: file.optional(), validUntil: z.string().max(40) }).strict()),
    (a, actor) => ({ orgsByCr: (a[0] as { cr: string }).cr, mandatesOf: [actor.org] })),
  // the brokerage by its e-mail (one already on Sila is appointed, not invited), and the importer's appointments
  inviteBroker: spec(t(text(T.name), email, id.optional()), (a, actor) => ({ ...(a[2] ? { files: [a[2] as string] } : {}), mandatesOf: [actor.org], partyEmails: [{ email: a[1] as string, kind: "broker" as const }] })),
  acceptAppointment: spec(t(id), (a, actor) => ({ orgs: [a[0] as string], mandatesOf: [a[0] as string], papersOf: [actor.org], filesWhere: [{ where: "importer = $1 and awaiting_broker = $2", params: [a[0], actor.org] }] })),
  declineAppointment: spec(t(id, text(T.note).optional()), (a, actor) => ({ orgs: [a[0] as string], mandatesOf: [a[0] as string], filesWhere: [{ where: "importer = $1 and awaiting_broker = $2", params: [a[0], actor.org] }] })),
  // a shipment a client asked its broker to take on, answered by the broker
  acceptShipment: spec(t(id), (a, actor) => ({ files: [a[0] as string], papersOf: [actor.org] })),
  declineShipment: spec(t(id, text(T.note).optional()), onFile),
  setContact: spec(t(email), () => ({})),
  setArabicName: spec(t(text(T.name), z.enum(["company", "person"])), () => ({})),
  setCustomsCode: spec(t(text(T.paperNo)), () => ({})),
  // (a payment the server read from the gateway as paid: routes/pay.ts; loaded with its line, if it was added already)
  toppedUp: spec(t(id, z.object({ ref: z.string().regex(/^[A-Za-z0-9_]{6,80}$/), amount: z.number().int().positive().max(5_000_000), method: z.enum(["knet", "card"]), receipt: text(T.ref).optional(), by: id.optional() }).strict()),
    (a) => ({ orgs: [a[0] as string], charges: [`PAY-${(a[1] as { ref: string }).ref}`] }), { system: true }),
  // (a refund or a chargeback recorded by Sila's staff with the gateway's reference: scripts/payment-reversal.ts)
  paymentReversed: spec(t(id, z.object({ kind: z.enum(["refund", "chargeback"]), payment: z.string().regex(/^[A-Za-z0-9_]{6,80}$/), ref: z.string().regex(/^[A-Za-z0-9_]{6,80}$/), amount: z.number().int().positive().max(5_000_000), by: id.optional() }).strict()),
    (a) => { const p = a[1] as { payment: string; ref: string }; return { orgs: [a[0] as string], charges: [`PAY-${p.payment}`, `REV-${p.ref}`], chargesOf: [p.payment] }; }, { system: true }),
  setAeo: spec(t(text(T.paperNo).nullable(), z.string().regex(/^[A-Z]{2}$/).optional()), () => ({})),
  // the importer's industrial exemption certificate from PAI, with the tariff codes or headings it lists; or none
  setIndustry: spec(t(z.object({ ref: text(T.ref), on: iso, codes: z.array(z.string().regex(/^\d{4,12}$/)).min(1).max(300) }).strict().nullable()), () => ({})),
  setOwnEmail: spec(t(email), () => ({}), { system: true }),
  // the files still being prepared that list the company papers as shipment documents, from before they were the account's
  papersToAccounts: spec(t(), () => ({ filesWhere: [{ where: `decl_state not in ${DECLARED} and not cancelled and data->'checklist' @> '[{"fromPapers": true}]'`, params: [] }] }), { system: true }),
  // (work over every file goes a page of ids at a time, ops/pages.ts: never every file in one command; audit t8-02)
  recheckFiles: spec(t(PAGE_IDS), (a) => page(a[0] as string[]), { system: true }),
  // the files with no declaration and nothing done on them for IDLE_MONTHS, closed (actions.ts closeIdleFiles; audit 228 KBS-10)
  closeIdleFiles: spec(t(PAGE_IDS), (a) => page(a[0] as string[]), { system: true }),
  // the brokers named by the party the clearance was left to that didn't register in time (actions.ts lapseNamedBrokers)
  lapseNamedBrokers: spec(t(PAGE_IDS), (a) => page(a[0] as string[]), { system: true }),
  // a new version of Kuwait's tariff active: the files not yet declared take it (actions.ts retariffFiles)
  retariffFiles: spec(t(PAGE_IDS), (a) => page(a[0] as string[]), { system: true }),
  // what an act over the rules or the bans did, reaching the files a page at a time (actions.ts measureReaches, liftReaches, rulesReach)
  measureReaches: spec(t(PAGE_IDS, z.array(id).min(1).max(2000)), (a) => page(a[0] as string[]), { system: true }),
  liftReaches: spec(t(PAGE_IDS, z.array(id).min(1).max(2000), z.array(id).max(2000), text(T.ref), id), (a) => page(a[0] as string[]), { system: true }),
  withdrawReaches: spec(t(PAGE_IDS, z.array(z.object({ hs: z.string().regex(/^\d{2,12}$/), country: z.string().length(2).optional(), exporter: id.optional() }).strict()).min(1).max(2000), id, text(T.ref), text(T.note)),
    (a) => page(a[0] as string[]), { system: true }),
  rulesReach: spec(t(PAGE_IDS, z.object({ rules: z.array(z.unknown()).max(5000), posts: z.unknown() }).passthrough()), (a) => page(a[0] as string[]), { system: true }),
  changeEmail: spec(t(id, email), (a) => ({ orgs: [a[0] as string], mandatesOf: [a[0] as string], filesWhere: [{ where: "$1 = any(parties) and not cancelled", params: [a[0]] }] })),
  addMember: spec(t(z.object({ name: text(T.name), nameAr: text(T.name).optional(), email, title: text(T.title).optional(), admin: z.boolean().optional(), licence: LICENCE.optional(), perms: z.array(z.enum(PERMS)).max(PERMS.length).optional() }).strict()), () => ({})),
  addOrg: spec(t(z.union([
    z.object({ kind: z.literal("carrier"), name: z.object({ en: text(T.name), ar: text(T.name) }).strict(), email, country: z.string().length(2), city: text(T.title).optional(), modes: z.array(z.enum(MODES)).max(3).optional() }).strict(),
    z.object({ kind: z.literal("bank"), name: z.object({ en: text(T.name), ar: text(T.name) }).strict(), email, country: z.string().length(2), city: text(T.title).optional() }).strict(),
    z.object({ kind: z.literal("agency"), body: text(T.paperNo), email }).strict(),
  ])), (a) => { const d = a[0] as { kind: string; email: string }; return d.kind === "carrier" || d.kind === "bank" ? { partyEmails: [{ email: d.email, kind: d.kind }] } : {}; }),
  addPersonAt: spec(t(id, z.object({ name: text(T.name), nameAr: text(T.name).optional(), email, title: text(T.title).optional(), post: id.optional(), admin: z.boolean().optional() }).strict()), (a) => ({ orgs: [a[0] as string], eblOf: [a[0] as string] })),
  // a brokerage's admin assigns a client to people on its team (actions.ts assignClient)
  assignClient: spec(t(id, z.array(id).max(100)), (a) => ({ mandates: [a[0] as string] })),
  // the brokerage corrects the customs code it recorded for a client off Sila (actions.ts correctClientCode)
  correctClientCode: spec(t(id, text(T.paperNo)), (a) => ({ mandates: [a[0] as string] })),
  setAccess: spec(t(id, z.object({ admin: z.boolean().optional(), licence: LICENCE.nullable().optional(), journal: z.boolean().optional() }).strict()), () => ({})),
  // a seat at Sila: what it may do, set by someone holding "admins"; its ownership, handed by its owner (actions.ts)
  setPerms: spec(t(id, z.array(z.enum(PERMS)).max(PERMS.length)), () => ({})),
  handOwnership: spec(t(id), () => ({})),
  // the first admin named owner at a start with none (main.ts)
  fillOwner: spec(t(id), () => ({}), { system: true }),
  removeMember: spec(t(id), () => ({})),
  inviteAgain: spec(t(id), () => ({})),
  // deleting one's own account: each seat it holds, its company's people loaded to keep an admin (routes/auth.ts)
  // (an account's own deletion, its seats each ended through the rules once the person has signed in again: the account
  // page's route alone, routes/auth.ts /api/auth/delete/confirm, as Sila's staff's is /api/admin/people/delete; sent as a
  // command it ended the seats and the sign-in with no second sign-in, FB-105)
  closeAccount: spec(t(), () => ({}), { system: true }),
  // Sila deleting someone's account at their request: each seat, with that seat's company and its people (routes/admin.ts)
  deleteAccountOf: spec(t(id, text(T.note)), (a) => ({ colleaguesOf: [a[0] as string] }), { system: true }),
  // a company's admin closing its account: its files still in progress (any stops it) and its appointments
  // (the files still in hand, and those approved and still to file: each appointment's other company is told them, OD-18)
  closeCompany: spec(t(z.enum(["refund", "forgo"]).optional()), (_a, actor) => ({ mandatesOf: [actor.org], filesWhere: [{ where: `($1 = any(parties) or awaiting_broker = $1) and not cancelled and (decl_state not in ${DECLARED} or decl_state = 'approved')`, params: [actor.org] }] })),
  removePersonAt: spec(t(id, id), (a) => ({ orgs: [a[0] as string] })),
  renamePersonAt: spec(t(id, id, bi), (a) => ({ orgs: [a[0] as string] })),
  joined: spec(t(accepted.optional()), () => ({})),
  // the version of the GT&C in force, as the person's screen showed it (core gtc.ts; audit 228 KBS-12)
  acceptTerms: spec(t(z.string().max(20)), () => ({})),
  // people asking to join customs from a colleague's link (customs and its people are always loaded): anyone there makes
  // and switches off their own link, a head decides each ask; the ask itself only the server sends, once the address is
  // confirmed
  openJoinLink: spec(t(z.object({ days: z.number().int().min(1).max(30).optional(), domain: text(T.domain).optional() }).strict()), () => ({})),
  closeJoinLink: spec(t(id), () => ({})),
  askToJoin: spec(t(id, z.object({ name: z.string().trim().min(2).max(200), email, title: text(T.title).optional(), lang: z.enum(["en", "ar"]).optional() }).strict()), () => ({}), { system: true }),
  decideJoin: spec(t(id, z.boolean()), () => ({})),
  // in its workspace only, never from a link: whoever holds a link must not add where a buyer's payments go
  addAccount: spec(t(text(T.iban), text(T.name), file), (_a, actor) => ({ orgs: [actor.org], filesWhere: [{ where: "$1 = any(parties)", params: [actor.org] }] })),
  // of the accounts Sila verified, from a link too
  pickAccount: spec(t(id, text(T.iban)), onFile, { link: true }),

  // ---- messages and notices
  // with the sender's messages to that company still unread: one e-mail until the conversation is read
  // (and the person written to; a link's answer goes to whoever wrote to it last about the file: the file's messages)
  sendMessage: spec(t(id, bi, id.optional(), docType.optional(), id.optional()), (a, actor) => a[2]
    ? { files: [a[2] as string], orgs: [a[0] as string], messagesTo: { to: a[0] as string, from: actor.org }, messagesAbout: { shipment: a[2] as string, org: actor.org } }
    : { orgs: [a[0] as string], mandatesOf: [actor.org], filesWhere: [{ where: "parties @> $1::text[]", params: [[actor.org, a[0] as string]] }], messagesTo: { to: a[0] as string, from: actor.org } }, { link: true }),
  readMessages: spec(t(id, id.optional(), id.optional()), (a, actor) => ({ messagesTo: { to: actor.org, from: a[0] as string }, ...(a[1] && a[1] !== "general" ? { files: [a[1] as string], orgs: [a[0] as string] } : {}) }), { link: true }),
  markRead: spec(t(z.enum(WORKSPACES), z.array(id).max(100).optional()), (a, actor) => ({ noticesFor: { org: actor.org, ws: a[0] as string } })),

  // ---- Sila
  decideVerification: spec(t(id, z.boolean(), text(T.reason).optional(), z.enum(["maker", "trader"]).optional(), text(T.reason).optional()), (a) => ({ verifications: [a[0] as string], verificationFiles: true })),
  checkByHand: spec(t(id, text(T.ref)), (a) => ({ verifications: [a[0] as string], verificationFiles: true })),
  decideAlert: spec(t(id, id, z.boolean(), text(T.reason)), (a) => ({ orgs: [a[0] as string], filesWhere: [{ where: "$1 = any(parties)", params: [a[0]] }] })),
  // ---- sanctions screening: what the daily screening found on a company or its signatory
  screened: spec(t(id, z.object({
    person: id.optional(), signatory: z.boolean().optional(), name: text(T.short),
    matches: z.array(z.object({ list: z.enum(SANCTION_LISTS), ref: text(T.label), listed: text(T.short),
      words: z.array(z.object({ ours: text(T.ref), listed: text(T.ref), how: z.enum(["same", "spelling"]) }).strict()).min(1).max(20),
      unmatched: z.object({ ours: z.array(text(T.ref)).max(20), listed: z.array(text(T.ref)).max(20) }).strict(), countries: z.array(text(T.ref)).max(20).optional(), programs: z.array(text(T.ref)).max(20).optional() }).strict()).max(50),
  }).strict()), (a) => {
    const r = a[1] as { person?: string };
    return { orgs: [a[0] as string], verificationsOf: [a[0] as string], papersOf: [a[0] as string], twinsOf: [a[0] as string], people: r.person ? [r.person] : [], filesWhere: [{ where: "$1 = any(parties)", params: [a[0]] }] };
  }, { system: true }),
  // (with its files not cancelled: the importer and the broker on each are told)
  // Sila's admin: payments off, or on again, for one company (the owner, 24 December 2026)
  setPayments: spec(t(id, z.boolean()), (a) => ({ orgs: [a[0] as string] })),
  askBalanceRefund: spec(t(), (_a, actor) => ({ orgs: [actor.org] })),
  suspendOrg: spec(t(id, text(T.note).nullable()), (a) => ({ orgs: [a[0] as string], filesWhere: [{ where: "parties @> $1::text[] and not cancelled", params: [[a[0] as string]] }] })),
  // the company, its appointments, and every open file it is on (its own are cancelled, the others' parties told)
  removeOrg: spec(t(id, text(T.note)), (a) => ({ orgs: [a[0] as string], mandatesOf: [a[0] as string], filesWhere: [{ where: "($1 = any(parties) or awaiting_broker = $1) and not cancelled", params: [a[0]] }] })),
  expireUnconfirmed: spec(t(id), (a) => ({ orgs: [a[0] as string], mandatesOf: [a[0] as string], filesWhere: [{ where: "($1 = any(parties) or awaiting_broker = $1) and not cancelled", params: [a[0]] }] }), { system: true }),
  // ---- due diligence on every party (docs/adr/0021): what the automatic checks found, and the reviewer's call on it
  diligenced: spec(t(id, z.object({
    checks: z.array(z.object({
      key: z.enum(DD_KEYS), state: z.enum(["clear", "found", "none", "failed"]), at: iso,
      source: bi, note: bi,
      items: z.array(z.object({ label: text(T.short), detail: text(T.note).optional(), url: z.string().url().max(500).optional(), paper: docType.optional(), number: text(100).optional(),
        finding: z.enum(["made", "copied", "same", "old"]).optional() }).strict()).max(30).optional(),
      lei: text(T.code).optional(), entity: text(T.paperNo).optional(), registration: text(T.paperNo).optional(), registeredAs: text(T.ref).optional(),
      countries: z.array(z.string().regex(/^[A-Z]{2}$/)).max(20).optional(), freeMail: z.boolean().optional(), ageDays: z.number().int().min(0).max(100_000).optional(),
      reserved: z.boolean().optional(), exists: z.boolean().optional(), throwaway: text(T.title).optional(), read: z.array(id).max(30).optional(),
    }).strict()).max(6),
    extract: z.object({ read: z.boolean(), number: z.boolean().optional(), name: z.boolean().optional(), signatory: z.boolean().optional() }).strict().optional(),
    letter: z.object({ read: z.boolean(), account: z.boolean().optional(), name: z.boolean().optional() }).strict().optional(),
    vat: z.object({ number: text(T.code), valid: z.boolean(), name: text(T.short).optional(), fits: z.boolean().optional() }).strict().optional(),
  }).strict()), (a) => ({ orgs: [a[0] as string], verificationsOf: [a[0] as string], papersOf: [a[0] as string], twinsOf: [a[0] as string], filesWhere: [{ where: "$1 = any(parties)", params: [a[0]] }] }), { system: true }),
  reviewFinding: spec(t(id, z.enum(DD_KEYS), z.boolean(), text(T.reason)), (a) => ({ orgs: [a[0] as string] })),
  // a foreign supplier gives what verifies it (its registry extract, its signatory, its account), on its link or in its workspace
  giveKyb: spec(t(z.object({ registryNo: text(T.ref).optional(), authority: text(T.name).optional(), issued: iso.optional(), signatory: text(T.name).optional(), title: text(T.title).optional(),
    iban: text(T.label).optional(), bank: text(T.name).optional() }).strict(), file.optional(), file.optional(), file.optional()),
    // from a link it changes only the link's file; Sila carries the outcome to the company's other files (kybCarried)
    (_a, actor, link) => (link ? { orgs: [actor.org], files: [link] } : { orgs: [actor.org], filesWhere: [{ where: "$1 = any(parties)", params: [actor.org] }] }), { link: true }),
  kybCarried: spec(t(id), (a) => ({ orgs: [a[0] as string], filesWhere: [{ where: "$1 = any(parties)", params: [a[0]] }] }), { system: true }),
  // ---- eBLs between platforms (DCSA PINT): the holder sends one away; the server records the answer and what arrives
  // the eBL's own file only, with the eBL: another file id finds nothing
  sendEblAway: spec(t(id, id, otherParty), (a) => ({ docs: [a[1] as string] })),
  attachEbl: spec(t(id, id), (a) => ({ docs: [a[0] as string], files: [a[1] as string] })),
  surrenderElsewhere: spec(t(id, id), (a) => ({ docs: [a[1] as string] })),
  askSurrender: spec(t(id, id, z.enum(["delivery", "paper"])), (a) => ({ files: [a[0] as string], docs: [a[1] as string] })),
  surrenderAnswered: spec(t(id, z.boolean(), text(255).optional()), (a) => ({ docs: [a[0] as string] }), { system: true }),
  eblAnswered: spec(t(id, z.boolean(), text(10), z.string().regex(/^[0-9a-f]{64}$/).optional()), (a) => ({ docs: [a[0] as string] }), { system: true }),
  receiveEbl: spec(t(z.object({
    number: text(T.code), holder: id, platform: text(T.carrierCode), td: z.string().regex(/^[0-9a-f]{64}$/), toOrder: z.boolean(), issuedAt: iso,
    carrier: z.object({ name: text(70), code: text(T.carrierCode).optional(), provider: z.enum(["SMDG", "NMFTA", "IATA"]).optional() }).strict(),
    carrierParty: otherParty.optional(),
    shipper: text(70), consignee: id.optional(), vessel: text(50).optional(), voyage: text(50).optional(),
    containers: z.array(text(T.bic)).max(500), packages: z.number().int().min(0), grossKg: z.number().min(0), file: file.optional(), pol: text(100).optional(), polCode: locode.optional(),
    // (the day shipped on board and the planned arrival, where the transport document gives them: dcsa/pint.ts tdFields)
    onBoard: iso.optional(), eta: iso.optional(),
    history: z.array(z.object({ action: text(50), by: text(70), to: text(70).optional(), on: text(T.carrierCode), at: iso }).strict()).max(200),
  }).strict()), (a) => {
    const r = a[0] as { holder: string; consignee?: string; td: string; carrier: { code?: string } };
    return { orgs: [r.holder, ...(r.consignee ? [r.consignee] : [])], filesWhere: [{ where: "$1 = any(parties) and not cancelled", params: [r.holder] }], docsWhere: [{ where: "data->'ebl'->'dcsa'->>'td' = $1", params: [r.td] }], carrierCode: r.carrier.code };
  }, { system: true }),
  eblIssuedByCarrier: spec(t(id, z.object({
    number: text(T.code), holder: id, td: z.string().regex(/^[0-9a-f]{64}$/), toOrder: z.boolean(), issuedAt: iso,
    shipper: text(70), consignee: id.optional(), vessel: text(50).optional(), voyage: text(50).optional(),
    containers: z.array(text(T.bic)).max(500), packages: z.number().int().min(0), grossKg: z.number().min(0), file: file.optional(), pol: text(100).optional(), polCode: locode.optional(),
    onBoard: iso.optional(), eta: iso.optional(),
  }).strict()), (a) => {
    const r = a[1] as { holder: string; consignee?: string; td: string };
    return { orgs: [a[0] as string, r.holder, ...(r.consignee ? [r.consignee] : [])], filesWhere: [{ where: "$1 = any(parties) and not cancelled", params: [r.holder] }], docsWhere: [{ where: "data->'ebl'->'dcsa'->>'td' = $1", params: [r.td] }] };
  }, { system: true }),
  editOrg: spec(t(id, z.object({
    // one address (or none, to keep the one on record): never a list, never anything mail could read as more
    name: text(T.name), email: z.union([z.literal(""), email]), cr: text(T.label).optional(), importLicence: text(T.label).optional(), brokerLicence: text(T.label).optional(), customsCode: text(T.paperNo).optional(),
    street: text(70).optional(), postCode: text(10).optional(), carrierCode: z.string().regex(/^[A-Za-z0-9]{0,4}$/).optional(), carrierProvider: z.enum(["SMDG", "NMFTA", "IATA"]).optional(), terms: z.string().max(50_000).optional(),
    modes: z.array(z.enum(MODES)).max(3).optional(),
  }).strict()), (a) => ({ orgs: [a[0] as string] })),
  addRule: spec(t(z.object({
    // the enums are the core's own lists, so a rule Sila's catalog holds is always one the command takes
    layer: z.enum(LAYERS), type: docType, label: bi.optional(), owner: z.enum(RULE_OWNERS), due: z.enum(MILESTONES),
    // each condition a short list: every rule is weighed on every file, so none may be made heavy
    when: z.object({ modes: z.array(z.enum(MODES)).min(1).max(MODES.length).optional(), origin: z.enum(ORIGIN_GROUPS).optional(), goods: z.array(z.enum(GOODS_KINDS)).min(1).max(GOODS_KINDS.length).optional(), agencies: z.array(z.number().int().min(0).max(999)).max(50).optional(), hs: z.array(z.string().regex(/^\d{2,12}$/)).max(500).optional(), conformity: z.boolean().optional(), incoterms: z.array(text(10)).max(11).optional(), payments: z.array(z.enum(PAYMENT_KINDS)).min(1).max(PAYMENT_KINDS.length).optional(), collections: z.array(z.enum(COLLECTIONS)).min(1).max(COLLECTIONS.length).optional(),
      posts: z.array(id).min(1).max(20).optional(), trigger: trigger.refine((x) => JSON.stringify(x).length <= 20_000, "trigger too large").optional(),
      bulk: z.boolean().optional(), multimodal: z.boolean().optional(), presentedHere: z.literal(true).optional(), from: z.enum(["gcc", "outside"]).optional(), stopCleared: z.literal(true).optional(), invoiceUncertified: z.literal(true).optional(), noGccInvoice: z.literal(true).optional(), returned: z.boolean().optional() }).strict(),
    source: bi, note: bi, optional: bi.optional(),
    // a goods rule built from the requirements: the requirements it asks for, and the body that issues its permit
    law: z.array(z.string().regex(/^[a-z0-9-]{2,60}$/)).min(1).max(20).optional(), issuer: z.string().regex(/^[a-z-]{2,30}$/).optional(),
    // the certificate's own form where one document type has several (the GCC's or the Arab certificate of origin): what
    // makes the item its own (engine.ts askedDoc, audit 4 RL-02)
    form: z.enum(["gcc", "arab"]).optional(),
  }).strict()), () => running()),
  toggleRule: spec(t(id, z.boolean().optional()), () => running()),
  // ---- Sila's document rules as this release carries them, published by the server on start
  publishRules: spec(t(), () => running(), { system: true }),
  // ---- Sila's calendar (audit 228 KTF-03): a day from its announcement, a day taken off, the release's days on start
  setHoliday: spec(t(z.object({
    day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), name: z.object({ en: text(T.title).refine((x) => !!x.trim(), "name"), ar: text(T.title).refine((x) => !!x.trim(), "name") }),
    by: z.object({ en: text(T.line).refine((x) => !!x.trim(), "by"), ar: text(T.line).refine((x) => !!x.trim(), "by") }), at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), url: z.union([z.literal(""), z.string().url().max(T.short)]).optional(),
    banks: z.boolean().optional(), tentative: z.boolean().optional(), was: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }).strict()), () => ({})),
  removeHoliday: spec(t(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)), () => ({})),
  publishHolidays: spec(t(), () => ({}), { system: true }),
  // Sila's daily round (main.ts): the day's reminders on open files, and the day's e-mail to the people working in Sila
  // (with the D/A collections whose accepted draft falls due after the declaration)
  // (in pages of the files' ids, as the round takes them, ops/round.ts: the first page also asks companies for their papers)
  remindDue: spec(t(z.array(id).max(1000).optional(), z.boolean().optional()), (a) => (a[0]
    ? { filesWhere: [{ where: "id = any($1)", params: [a[0]] }], kybOrgs: a[1] !== false, papersDue: a[1] !== false }
    : { filesWhere: [{ where: REMINDED, params: [] }], kybOrgs: true, papersDue: true }), { system: true }),
  sendDigests: spec(t(), () => ({ digests: true }), { system: true }),
  // ---- the regulation watcher (ADR 0016): what it found at a source, and what Sila's reviewer made of it
  regulationChanged: spec(t(z.object({
    source: id, publisher: bi, title: bi, url: z.string().url().max(500), rules: z.array(id).max(200),
    added: z.array(text(T.reason)).max(200), removed: z.array(text(T.reason)).max(200), more: z.number().int().min(0).optional(), file: z.literal(true).optional(),
  }).strict()), () => ({ orgs: [OPERATOR] }), { system: true }),
  decideRegChange: spec(t(id, z.enum(["no_change", "rules_changed"]), z.string().trim().min(1).max(2000), z.array(id).max(200).optional()), (a) => ({ regChanges: [a[0] as string] })),
  // research records loaded by Sila's reviewer (regulation/research.ts): each decision waits as a change, under an id
  // its own decision gives, so the ones already there are loaded to be left out
  loadResearch: spec(t(z.object({ records: z.array(researchRecord).min(1).max(2000) }).strict()),
    (a) => ({ regChanges: researchIds((a[0] as { records: ResearchRecord[] }).records) })),
  // a body's ban from its circular, recorded by Sila's reviewer: every file whose goods aren't released reads it, declared
  // or not (a ban after the approval holds the filing and the release: audit HRD-03), a page at a time after the act
  // (ops/pages.ts measureReaches)
  publishBan: spec(t(z.object({
    body: id, ref: text(T.ref), issued: iso, from: iso.optional(), url: z.string().url().max(500).optional(), change: id.optional(), product: bi, hazard: bi,
    hs: z.array(z.string().regex(/^(\d{2}|\d{4}|\d{6}|\d{8}|\d{10}|\d{12})$/)).min(1).max(100), countries: z.array(z.string().length(2)).max(250),
    action: z.enum(["ban", "test"]).optional(),
    issuer: id.optional(), instrument: text(T.title).optional(), regions: z.array(bi).max(500).optional(), except: bi.optional(),
    exceptOn: z.array(z.string().regex(/^(\d{2}|\d{4}|\d{6}|\d{8}|\d{10}|\d{12})$/)).max(100).optional(), conditions: bi.optional(),
  }).strict()), (a) => ({ ...((a[0] as { change?: string }).change ? { regChanges: [(a[0] as { change: string }).change] } : {}) })),
  // the body's circular lifting its measure, recorded by Sila's reviewer: every file it can be on, its goods not released,
  // a page at a time after the act (ops/pages.ts liftReaches)
  // Sila's reviewer withdraws a circular's measures entered on Sila in error; the files they were on hear it a page at a
  // time after the act (ops/pages.ts withdrawReaches)
  withdrawMeasure: spec(t(z.object({ body: id, ref: text(T.ref), why: text(T.note), changes: z.array(id).max(50).optional() }).strict()),
    (a) => ({ ...((a[0] as { changes?: string[] }).changes?.length ? { regChanges: (a[0] as { changes: string[] }).changes } : {}) })),
  liftBan: spec(t(z.object({ body: id, lifts: z.array(text(T.ref)).min(1).max(20), ref: text(T.ref), issued: iso, from: iso.optional(), url: z.string().url().max(500).optional(), change: id.optional(),
    // the part of the circulars it ends, where it ends only part (audit CR9-001): their goods, countries and regions
    hs: z.array(z.string().regex(/^(\d{2}|\d{4}|\d{6}|\d{8}|\d{10}|\d{12})$/)).max(100).optional(), countries: z.array(z.string().length(2)).max(250).optional(),
    regions: z.array(bi).max(100).optional() }).strict()),
    (a) => ({ ...((a[0] as { change?: string }).change ? { regChanges: [(a[0] as { change: string }).change] } : {}) })),
} satisfies Partial<Record<CommandName, unknown>>;
// (the desks each command is for, from the rules core's one table: web/src/lib/sila/desks.ts)
for (const [name, s] of Object.entries(TYPED) as [string, Spec][]) if (COMMAND_DESKS[name]) s.ws = COMMAND_DESKS[name];
export const REGISTRY: Partial<Record<CommandName, Spec>> = TYPED;

/** Commands that change nothing anyone else needs to hear about at once. */
export const QUIET: CommandName[] = ["viewPack", "viewAgencyFile", "readMessages", "markRead", "openedLink", "setDigest", "joined", "openAsked"];

/** Consequential acts the command endpoint takes only with a signature made for them (the list lives with the rules). */
export { isSigned, SIGNED } from "@core/actions";
