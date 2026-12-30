import { edged, msg, renderBi, fragment, type RefOf, dotted,  } from "./msg";
import { type Bi, isolate, lowerFirst } from "../i18n";
import { WIZARD_UI } from "./wizard-ui";
import type { CreditDraw } from "./policy";
import type { BlKind, Financing, Mode, Payment, Shipment, State } from "./types";
import { financeable, throughBanks } from "./types";
import { buyerCarries } from "./incoterms";
import { BULK_CARGO, termOf } from "./mode-words";
import { billForm } from "./catalog";
import { dueOf } from "./engine";
import { codesConfirmed, keptByImporter, sentBack } from "./rows";
import { catalogued } from "./catalogued";

// What the goods and duty card says (goods.tsx): the invoice it waits for, each line's code and duty, the duty-free claim,
// the customs system's figure against the estimate, and the codes confirmed, as functions of the file (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Before the invoice's lines are on the file: with the importer until it sends it on, or still to come from its sender. */
export function goodsWaitingWords(st: Pick<State, "orgs">, s: Shipment) {
  const it = s.checklist.find((i) => i.type === "INV");
  // in, but with the importer until it releases it (docs/adr/0014)
  if (keptByImporter(it) && !sentBack(it)) {
    return { title: renderBi(msg("goods.goodsWaitingWords.1", { imp: { org: s.importer, or: msg("part.importer") } }), { st }), sub: renderBi(msg("goods.goodsWaitingWords.2", { imp: { org: s.importer, or: msg("part.importer") } }), { st }) };
  }
  const by = it?.owner ?? s.exporter;
  return { title: catalogued("goodsWords.t1"),
    // (its due day once the dates set it: before then, none is said)
    sub: renderBi(msg("goods.waiting.sub", { who: { org: by, role: true }, due: { date: dueOf(it) } }), { st: st as never, s }) };
}

/** A part of the customs value the delivery terms already include. */
export const inPriceWords = (rule: string): Bi => fragment(msg("goods.goodsWaitingWords.3", { rule: { code: `${rule}` } }));
/** The invoice form's field for a D-term price's costs after import, shown apart on the invoice (value.ts afterImport). */
export const afterImportField: Bi = catalogued("goodsWords.t2");
/** A D-term price's costs after import, shown apart on the invoice and taken off the customs value (value.ts afterImport). */
export const afterImportWords = (a: { amount: number; currency: string }): { line: Bi; note: Bi } => ({
  line: renderBi(msg("goods.afterImportOff", { amount: { money: a.amount, currency: a.currency } })),
  note: catalogued("goods.afterImportNote") });
/** A line's code that isn't Kuwait's twelve digits, and a specific duty estimated at 5%. */
/** A line customs' own HS search splits into others: the broker picks the subdivision. */
export const unlistedCodeWords = (): Bi => renderBi(msg("goods.unlistedCode"));
export const shortCodeWords = (hs: string): Bi => renderBi(msg("goods.goodsWaitingWords.4", { length: { n: hs.length } }));
export const specificDutyWords = (note: string): Bi => renderBi(msg("goods.goodsWaitingWords.5", { note: { code: `${note}` } }));

/** The duty a duty-free claim leaves at stake: not met (with why), or none once the certificate of origin backs it. */
export const claimWords = (unbacked: number, problems?: Bi[]): Bi => problems
  ? renderBi(msg("goods.claimNotMet", { problems: { list: problems.map((x) => ({ text: x })), join: "semi" }, amount: { money: unbacked, fils: true } }))
  : edged(renderBi(msg("filing.duty.claim", { met: { key: "unshown" }, duty: { money: unbacked, fils: true }, coo: { docType: "COO" } })), "", ".");

/** The customs system's figure against Sila's estimate. `gap`: the share it differs by. */
export const dutyGapWords = (gap: number): Bi => { const pct = Math.round(Math.abs(gap) * 100); return fragment(msg("goods.dutyGapWords.1", { gap: { key: (gap > 0) ? "yes" : "no" }, pct: { n: pct } })); };

/** The codes the broker confirmed, by whom and when. */
export function codesConfirmedWords(st: Pick<State, "people" | "orgs">, s: Shipment): Bi | undefined {
  const c = codesConfirmed(s);
  if (!c) return undefined;
  return renderBi(msg("goods.codesConfirmedWords.1", { by: { person: c.by, or: msg("part.broker") }, at: { date: c.at } }), { st });
}
/** The exchange rates the estimate uses: the Central Bank of Kuwait's of a day. */
export const ratesWords = (date: string): Bi => renderBi(msg("goods.codesConfirmedWords.2", { date: { date: date } }));

/** The file's checks, counted (checks.tsx): what failed, what to note, what passed, what waits for documents. */
export function checksCountWords({ fails, warns, passed, waiting }: { fails: number; warns: number; passed: number; waiting: number }): Bi {
  const head = fails ? fragment(msg("goods.checksCountWords.1", { fails: { n: fails } })) : warns ? fragment(msg("goods.checksCountWords.2", { warns: { n: warns } })) : waiting ? fragment(msg("goods.checksCountWords.3", { passed: { n: passed } })) : catalogued("goodsWords.t3");
  const parts = [head, fails > 0 && warns > 0 ? fragment(msg("goods.checksCountWords.2", { warns: { n: warns } })) : undefined, waiting > 0 ? fragment(msg("goods.checksCountWords.5", { waiting: { n: waiting } })) : undefined].filter((x): x is Bi => !!x);
  return dotted(parts);
}
/** The checks folded away: the others, with how many. */
export const moreChecksWords = (rest: number, issues: boolean): Bi => (issues ? renderBi(msg("goods.checksCountWords.6", { rest: { n: rest } })) : renderBi(msg("goods.checksCountWords.7", { rest: { n: rest } })));
/** Customs asks for a corrected copy of a document. */
export const askCorrectedWords = (doc: Bi): Bi => renderBi(msg("goods.checksCountWords.8", { doc: { text: doc, noun: true } }));

/** How many of an importer's suppliers show before it searches: the most recent (engine.ts supplierChoices). */
export const SUPPLIERS_SHOWN = 6;
/**
 * Picking the supplier (new-shipment.tsx, name-supplier.tsx): "A new supplier" first, then the most recent ones, and a
 * search once there are more than SUPPLIERS_SHOWN (the owner, 6 November).
 */
export function supplierPickWords(total: number, forClient = false) {
  return {
    search: forClient ? catalogued("goodsWords.t4") : catalogued("goodsWords.t5"),
    placeholder: catalogued("goodsWords.t6"),
    recent: total > SUPPLIERS_SHOWN ? renderBi(msg("goods.supplierPickWords.1", { sUPPLIERSSHOWN: { n: SUPPLIERS_SHOWN }, total: { n: total } })) : undefined,
    none: forClient ? catalogued("goodsWords.t7")
      : catalogued("goodsWords.t8") };
}

/**
 * The opening form's further suppliers (new-shipment.tsx): goods bought from more than one supplier and loaded together,
 * each supplier with its goods picked in Kuwait's tariff, as the first's (the owner, 6 November). Under a credit or a
 * collection the shipment has one supplier: one beneficiary, one drawer.
 */
/** Where a further supplier's goods leave from, asked where its own country isn't the one the file's goods leave from
 * (audit 228 KCF-14): with the file's goods, or from its own country. */
export const shipsFromChoices = (from: string, own: string) => [
  { country: from, words: renderBi(msg("goodsWords.shipsWithFirst", { country: { country: from } })) },
  { country: own, words: renderBi(msg("goodsWords.shipsFromOwn", { country: { country: own } })) },
];

export function otherSuppliersWords(first: string) {
  return {
    title: catalogued("goodsWords.t9"),
    hint: renderBi(msg("goodsWords.n1", { d: { docType: "LC" } })),
    add: catalogued("goodsWords.t10"),
    which: catalogued("goodsWords.t11"),
    newOne: catalogued("goodsWords.t12"),
    remove: catalogued("goodsWords.t13"),
    // (the first supplier's goods, once another's are on the form too)
    firstGoods: renderBi(msg("goods.firstSupplier", { name: { code: first } })),
    goods: catalogued("goodsWords.t14"),
    // (its own country unless that is a GCC or Arab one: that origin is a duty-free claim, stated, never assumed)
    madeIn: catalogued("goodsWords.t15"),
    madeInOwn: catalogued("goodsWords.t16"),
    // (where its goods leave from, where its country isn't the file's: audit 228 KCF-14; the choices, shipsFromChoices)
    shipsFrom: catalogued("goodsWords.shipsFrom"),
    ownTransport: catalogued("goodsWords.ownTransport"),
    moreGoods: catalogued("goodsWords.t17"),
    // (the form's preview: each further supplier owes its own invoice, asked as the file opens, on its own link; D248)
    owner: (name: string) => renderBi(msg("goods.supplier.owner", { name: { code: name } })),
    asked: (name: string) => renderBi(msg("goods.supplier.asked", { name: { code: name }, inv: { docType: "INV" } })) };
}

/**
 * The opening form's "Send them on automatically" (new-shipment.tsx): to whom each document goes is listed after it, and
 * before a broker or forwarder is named there is nobody to list, so the sentence ends there.
 */
export const autoSendWords = (listed: number) => (listed
  ? catalogued("goodsWords.t18")
  : catalogued("goodsWords.t19"));

/**
 * The opening form's first line of "What happens when you open the file" (new-shipment.tsx): the order goes to the
 * supplier now, and what it is asked for once it accepts. In Arabic the supplier's name, its e-mail and the credit's
 * reference are set apart from the sentence's direction (a phone in Arabic showed "(sila.team.kw+sup-) … (w1@gmail.com"
 * scrambled around the name, 7 November).
 */
export function orderGoesWords(o: { name: string; email?: string; payment: string; credit?: string; docs: number; client?: boolean }): Bi {
  const who = { name: { text: b(o.name, isolate(o.name)) }, email: { text: b(o.email ?? "", o.email ? isolate(o.email) : "") }, named: { key: o.name ? "yes" : "no" }, mailed: { key: o.email ? "yes" : "no" } };
  const how = o.payment === "lc" && o.credit ? "credit" : o.payment === "lc" || o.payment === "advance" || o.payment === "cad" ? o.payment : "other";
  return renderBi(msg("order.goes", { ...who, buyer: { key: o.client ? "client" : "you" }, how: { key: how }, docs: { n: o.docs }, others: { n: o.docs - 1 }, credit: { text: b(o.credit ?? "", o.credit ? isolate(o.credit) : "") }, proforma: { docType: "PROFORMA" }, lc: { docType: "LC" } }));
}

/**
 * What the deal chosen in the new-file wizard means for the file (new-shipment.tsx), a line each: who books the main
 * transport (Incoterms 2020: the buyer under E and F rules), the payment's course and any bank's part, a bank's
 * financing, how the bill reaches the importer, and bulk or multimodal carriage. `supplier`: its name once chosen;
 * `client`: a broker opens it for its client.
 */
export function dealMeansWords(d: { incoterm: string; payment?: Payment | ""; collection?: "dp" | "da"; drawing?: { ref: string }; financing?: Financing;
  mode?: Mode | ""; bill?: BlKind | ""; telex?: boolean; multimodal?: boolean; bulk?: boolean; client?: boolean }, supplier?: Bi): Bi[] {
  // (said to whoever opens the file: the importer, or a broker opening it for its client, as the order line is)
  const buyer = { key: d.client ? "client" : "you" };
  const sup = supplier?.en.trim() ? supplier : catalogued("part.supplier");
  // (the supplier by its name where the form has it, in both languages)
  const named = { named: { key: supplier?.en.trim() ? "yes" : "no" }, supplier: { text: sup } };
  const out: Bi[] = [];
  if (d.incoterm) out.push(buyerCarries(d.incoterm)
    ? renderBi(msg("goodsWords.t20", { buyer }))
    : renderBi(msg("goods.deal.sellerBooks", { ...named, buyer, terms: { key: d.incoterm === "DDP" ? "ddp" : d.incoterm === "CIF" || d.incoterm === "CIP" ? "insured" : "other" } })));
  if (d.payment === "lc" && d.drawing) out.push(renderBi(msg("goods.deal.furtherDrawing", { ...named, lc: { docType: "LC", short: true }, ref: { code: d.drawing.ref }, pro: { docType: "PROFORMA" } })));
  else if (d.payment === "lc") out.push(renderBi(msg("goods.deal.lc", { pro: { docType: "PROFORMA", of: "it" }, buyer })));
  // the deal first under every payment: the supplier's proforma states it, and its shipping documents follow
  else if (d.payment === "cad" && d.collection === "da") out.push(renderBi(msg("goods.deal.collection", { pro: { docType: "PROFORMA", of: "it" }, against: { key: "acceptance" }, buyer })));
  else if (d.payment === "cad") out.push(renderBi(msg("goods.deal.collection", { pro: { docType: "PROFORMA", of: "it" }, against: { key: "payment" }, buyer })));
  else if (d.payment === "advance") out.push(renderBi(msg("goods.deal.advance", { pro: { docType: "PROFORMA", of: "it" }, buyer })));
  // (nothing sold: no deal comes first; the supplier sends its proforma invoice for customs with its shipping documents)
  else if (d.payment === "ncv") out.push(renderBi(msg("goods.deal.ncv", { pro: { docType: "PROFORMA", of: "it" } })));
  else if (d.payment) out.push(renderBi(msg("goods.deal.open", { pro: { docType: "PROFORMA", of: "it" }, buyer })));
  // financed by the bank, as chosen with the file: what it means in practice, the bank deciding it
  const financed = d.financing && financeable(d) ? d.financing : undefined;
  if (financed === "murabaha") out.push(renderBi(msg("goodsWords.t21", { buyer })));
  else if (financed === "trust_receipt") out.push(renderBi(msg("goodsWords.t22", { buyer })));
  // by sea, how the bill reaches the importer follows the form agreed
  const banks = throughBanks(d);
  if (d.payment && d.mode === "sea" && d.bill) out.push(d.bill === "ebl"
    ? banks ? catalogued("goodsWords.t23")
      : renderBi(msg("goodsWords.t24", { buyer }))
    : d.bill === "paper"
      ? banks ? catalogued("goodsWords.t25")
        : d.telex ? renderBi(msg("goods.deal.telex", { telex: { docType: "TELEX", a: true }, buyer }))
        : renderBi(msg("goodsWords.t26", { buyer }))
      : renderBi(msg("goodsWords.t27", { buyer })));
  // (into a Kuwaiti port or the airport, the forwarder's agent there takes the goods from the last carrier and releases
  // them to the holder of this bill: engine.ts underHouseBill)
  if (d.multimodal && d.mode !== "land") out.push(renderBi(msg("goods.deal.multimodal", { bl: { docType: "BL", a: true }, land: { key: "no" } })));
  if (d.mode === "land" && d.multimodal) out.push(renderBi(msg("goods.deal.multimodal", { bl: { docType: "BL", a: true }, land: { key: "yes" } })));
  // (in bulk, the bill the parties agreed: a charter party bill on paper, or the sea waybill or eBL, with no containers on it)
  if (d.bulk) out.push(d.bill === "swb" || d.bill === "ebl"
    ? renderBi(msg("goods.deal.bulkOn", { bulk: { text: BULK_CARGO }, doc: { docType: billForm({ mode: "sea", billKind: d.bill }, "BL") }, supplier: { text: sup }, weight: { docType: "WEIGHT" }, pl: { docType: "PL" } }))
    : renderBi(msg("goods.deal.bulk", { bulk: { text: BULK_CARGO }, supplier: { text: sup }, cp: { docType: "CHARTER" }, bl: { docType: "BL" }, weight: { docType: "WEIGHT" }, pl: { docType: "PL" } })));
  return out;
}

/** The new-file wizard's "what happens when you open it" and its transport step (new-shipment.tsx), as the core says it. */
export const openingWords = {
  /**
   * What the importer's forwarder is asked for when it books, as the file asks it (engine.ts forwarderAsks), by the
   * documents' names; and, where it owes one, its freight invoice once the goods are loaded (actions.ts askFreight).
   * Nothing to say where it owes nothing.
   */
  forwarderAsk: (docs: Bi[], freight: boolean): { first?: RefOf["list"]; freight: boolean } | undefined =>
    docs.length || freight ? { first: docs.length ? { list: docs.map((d) => ({ msg: msg("plan.owed.docs", { docs: { list: [{ text: d, noun: true }] } }) })) } : undefined, freight } : undefined,
  ownRequest: (ask: { first?: RefOf["list"]; freight: boolean }): Bi => renderBi(msg("goods.dealMeansWords.2", { has: { key: ask.first ? "yes" : "no" }, first: ask.first ?? { list: [] }, freight: { key: ask.freight ? "yes" : "no" }, doc: { docType: "FREIGHT" } })),
  /** the importer's forwarder books once the deal stands: after the credit, the payment in advance, or the proforma */
  forwarderAsked: (name: Bi, ask: { first?: RefOf["list"]; freight: boolean }, payment?: string): Bi => {
    if (!ask.first) return renderBi(msg("goods.dealMeansWords.4", { doc: { docType: "FREIGHT" }, same: { text: name } }));
    const v = { same: { text: name }, what: ask.first, freight: { key: ask.freight ? "yes" : "no" }, fr: { docType: "FREIGHT" as const } };
    return payment === "lc" ? renderBi(msg("goods.dealMeansWords.5", { ...v, doc: { docType: "LC" } }))
      : payment === "advance" ? renderBi(msg("goods.dealMeansWords.6", v))
      : renderBi(msg("goods.forwarder.afterProforma", { ...v, pro: { docType: "PROFORMA" } }));
  },
  /** the sailing dates come with the booking, from whoever books: the importer's forwarder, the importer itself with
   * none (manual run 7, M101: "your forwarder adds them" with "None, or not yet" chosen), or the supplier's side */
  bookingDates: (doc: Bi, youBook: boolean, supplier?: Bi, forwarder = true, carried?: { mode?: Mode; bulk?: boolean }): Bi => {
    return renderBi(msg("wizard.bookingDates", { who: { key: !youBook ? "supplier" : forwarder ? "forwarder" : "you" }, named: { key: supplier?.en.trim() ? "yes" : "no" }, sup: { text: supplier ?? { en: "", ar: "" } }, doc: { text: doc }, booking: termOf(carried, "booking") }));
  },
  /** what the importer needn't send: its company papers, from its account, and the broker's appointment, signed before
   * or signed now as the file opens (never "already signed" before it is: run K, 10 November) */
  papers: (appointment?: "signed" | "signing"): Bi => renderBi(msg("goods.papers", { appointment: { key: appointment ?? "none" } })),
  signing: (broker: string): Bi => renderBi(msg("goods.signing", { broker: { text: { en: broker, ar: broker }, owns: true } })),
  byEmail: (email: string): Bi => renderBi(msg("goods.dealMeansWords.8", { email: { code: `${email}` } })),
  /** the clearance left to another party: it names the broker (`who`: its name; the party's role where it has none yet) */
  /** the button that asks whoever arranges the clearance: named, never "them" (run H, D384) */
  askArrange: (as: "supplier" | "line" | "forwarder"): Bi => (as === "forwarder" ? catalogued("goodsWords.t28")
    : as === "line" ? catalogued("goodsWords.t29") : catalogued("goodsWords.t30")),
  arranging: (as: "supplier" | "line" | "forwarder", who?: string): Bi => {
    // (the line by its part, as the opening form names it: its words are the carriage's, wizard-ui.ts)
    const named = who?.trim() ? b(who.trim(), who.trim()) : as === "line" ? b(lowerFirst(WIZARD_UI.theShippingLineOrIts.en), WIZARD_UI.theShippingLineOrIts.ar) : undefined;
    return renderBi(msg("goods.dealMeansWords.9", { named: { key: named ? "yes" : "no" }, who: { text: named ?? { en: "", ar: "" } }, as: { key: as } }));
  },
  awaited: (broker: Bi): Bi => renderBi(msg("goods.dealMeansWords.10", { broker: { text: broker } })),
  /** a further shipment under a credit already issued: the importer's copy of it goes on the file, with its bank */
  creditCopy: (ref: string, file: string): Bi => renderBi(msg("goods.dealMeansWords.11", { doc: { docType: "LC", short: true }, ref: { code: `${ref}` }, file: { code: `${file}` } })),
  /** the credit asked for with the proforma; the permits the goods need before they ship applied for first */
  creditAsked: (permits: Bi[]): Bi => renderBi(msg("goods.creditAsked", { pro: { docType: "PROFORMA" }, permits: { list: permits.map((x) => ({ text: x, noun: true })) }, has: { key: permits.length ? "yes" : "no" }, lc: { docType: "LC" } })),
  appointed: (broker: Bi): Bi => renderBi(msg("goods.dealMeansWords.12", { broker: { text: broker } })) };

/** The new-file wizard's questions and choices that name the deal (new-shipment.tsx). */
export const wizardWords = {
  collection: (da: boolean): Bi => renderBi(msg("goods.wizardWords.1", { da: { key: da ? "yes" : "no" } })),
  madeIn: (country: Bi): Bi => renderBi(msg("goods.dealMeansWords.13", { country: { text: country } })),
  terms: (rule: string): Bi => fragment(msg("goods.dealMeansWords.14", { rule: { code: `${rule}` } })),
  fromZone: (zone: Bi): Bi => renderBi(msg("goods.dealMeansWords.15", { zone: { text: zone } })),
  /** goods leaving another GCC state: from its local market (duty paid there) or a free zone there */
  localMarket: (country: Bi): Bi => renderBi(msg("goods.dealMeansWords.16", { country: { text: country } })),
  freeZone: (country: Bi): Bi => renderBi(msg("goods.dealMeansWords.17", { country: { text: country } })),
  enteredGcc: (country: Bi): Bi => renderBi(msg("goods.gcc.entered", { country: { text: country }, decl: { docType: "DECL" } })),
  /** what the draft picked up already has, so the one meant is recognised: a list of names that hold commas of their
   * own ("Co., Ltd."; "Table, kitchen or other household articles"), so semicolons between them, the goods and the
   * payment in the sentence's own case (the run of 10 November) */
  carryingOn: (x: { supplier?: Bi; goods?: Bi; way?: Bi; terms?: string; payment?: Bi }): Bi => {
    const chosen = [x.supplier, x.goods && b(lowerFirst(x.goods.en), x.goods.ar), x.way, x.terms ? b(x.terms, x.terms) : undefined, x.payment && b(lowerFirst(x.payment.en), x.payment.ar)].filter((y): y is Bi => !!y?.en.trim());
    return chosen.length ? renderBi(msg("goods.carryingOn", { chosen: { list: chosen.map((y) => ({ text: y })), join: "semi" } })) : catalogued("goodsWords.t31");
  },
  howPay: (supplier?: Bi, client = false): Bi => renderBi(msg("goods.dealMeansWords.19", { named: { key: supplier?.en.trim() ? "yes" : "no" }, sup: { text: supplier ?? { en: "", ar: "" } }, buyer: { key: client ? "client" : "you" } })),
  underCredit: (ref: string): Bi => renderBi(msg("goods.dealMeansWords.20", { doc: { docType: "LC", short: true }, ref: { code: `${ref}` } })),
  creditDrawn: (k: CreditDraw): Bi => renderBi(msg("goods.dealMeansWords.21", { file: { code: `${k.file}` }, state: { key: k.state },
    most: { money: k.most, currency: k.currency }, drawn: { money: k.drawn, currency: k.currency }, day: { date: k.latestShipment } })),
  /** In containers, the line's own bill: the one agreed (a sea waybill or an eBL), else its bill of lading. */
  lineBill: (bill?: BlKind | ""): Bi => renderBi(msg("goods.lineBill", { carrier: termOf("sea", "carrier"), doc: { docType: billForm({ mode: "sea", billKind: bill || undefined }, "BL") } })),
  asAgreed: (supplier?: Bi): Bi => renderBi(msg("goods.dealMeansWords.22", { named: { key: supplier?.en.trim() ? "yes" : "no" }, sup: { text: supplier ?? { en: "", ar: "" } } })) };
