import { HOME } from "./home";
import { type Bi, lowerFirst, upperFirst } from "../i18n";
import { modeTerms } from "./mode-words";
import { BILL_KINDS, COUNTRY, docOn, GCC, originGroup, PAYMENTS, postsFrom, transportRowType } from "./catalog";
import { customsConsentDefault, opensOn } from "./policy";
import { agentAtOpening, agentRoleOf, buildChecklist, fullBanAt, forwarderAsks, goodsOf, packingKept, partnersOf, ruleApplies, rulesAt, standInLines, supplierChoices, issuerOf, UNNAMED_AGENT } from "./engine";
import { BUYER_INSURANCE, buyerCarries, insuresAtChoice } from "./incoterms";
import { incotermChoices } from "./incoterm-words";
import { goodsName, tariffLines } from "./tariff";
import { openingWords, shipsFromChoices, SUPPLIERS_SHOWN, supplierPickWords, wizardWords } from "./goods-words";
import type { BlKind, ChecklistItem, Financing, Goods, Layer, Mode, Payment, Shipment, State } from "./types";
import { ENTERED_LIMITS, OUTSIDE_BANKS, throughBanks } from "./types";
import { clientOffSila } from "./view";
import { fromQuestion } from "./rows";
import { companyAt, foundOf, type CompanyFound } from "./parties";
import { needOf, UI } from "./ui-words";
import { parseAmount } from "../format";
import { WIZARD_CLIENT_ON_SILA_UI, WIZARD_CLIENT_UI, WIZARD_UI as IMPORTER_UI } from "./wizard-ui";

// The new-file form (components/sila/new-shipment.tsx), as data: from the importer's answers so far, what each step
// asks, whether it is answered, who takes the file, and the documents the file will need. The form lays the steps out
// with their fields and decides nothing; the walks and tests read the same.

const b = (en: string, ar: string): Bi => ({ en, ar });
/** The transport document as the form has it so far: by sea, the bill the importer chose (a sea waybill is not a bill of lading). */
/** The transport document by name: a sea waybill, a charter party bill in bulk, a multimodal bill by road, as the file
 * will ask it (catalog.ts docOn); else the mode's own. */
export const transportDoc = (m: Mode, bill?: string, kind: { bulk?: boolean; multimodal?: boolean } = {}): Bi => {
  // (each mode's document and its name from the catalogue, never a copy of its own: "CMR consignment note" beside "Road
  // consignment note (CMR)" on one screen, manual run 6, M79)
  const n = docOn({ mode: m, billKind: bill as BlKind | undefined, ...(kind.bulk ? { bulk: true as const } : {}), ...(kind.multimodal ? { multimodal: true as const } : {}) },
    transportRowType({ mode: m, ...(kind.multimodal ? { multimodal: true as const } : {}) }));
  // (a common noun inside the form's sentences: "the road consignment note (CMR) confirms them")
  return { en: lowerFirst(n.en), ar: n.ar };
};
export type Step = "supplier" | "goods" | "deal" | "transport" | "broker" | "payment";
export const STEP_NAME: Record<Step, Bi> = { payment: b("Payment", "الدفع"), supplier: b("Supplier", "المورد"), goods: b("Goods", "البضاعة"), deal: b("Deal", "الصفقة"), transport: b("Transport", "النقل"), broker: b("Broker", "المخلّص") };
/** The payments a shipment from several suppliers goes under: no credit or collection (one beneficiary, one drawer). */
export const SEVERAL: string[] = OUTSIDE_BANKS;
// (the one rule every form reads: review.ts; audit t1-05)
import { isEmail } from "./review";
import { fileFee, payerOf } from "./billing";
export { isEmail };
/** A supplier's e-mail, which may be left out: whoever opens the file then sends its documents (Shipment.supplierOff). */
const emailOrNone = (x: string) => !x.trim() || isEmail(x);

/** The form's answers: kept in this browser until the file opens (lib/drafts.ts). */
export type WizardForm = {
  exporter: string; newName: string; newEmail: string; newCountry: string; origin: string; forwarder: string; fwdName: string; fwdEmail: string; fwdCountry: string; payment: Payment | "";
  /** by sea, the bill of lading the buyer and seller agreed on: chosen, never assumed */
  bill?: BlKind | "";
  /** a collection's terms: documents against payment (the usual), or against acceptance of a draft */
  collection?: "dp" | "da";
  /** a paper bill no bank holds title through: its originals surrendered at origin (a telex release), not couriered */
  telex?: boolean;
  /** by sea: bulk on a chartered vessel, under a charter party bill of lading, a sea waybill or an eBL */
  bulk?: boolean;
  /** under one multimodal bill from origin (by road: by sea to a GCC port, then by truck; by sea or air: every leg to the
   * Kuwaiti port or the airport), not the carrier's own bill, air waybill or road consignment note */
  multimodal?: boolean;
  /** the goods go on, or are stored or used for a time, not imported for home use: said to declare in MicroClear, and
   * nothing else changes (audit 228 KCF-06) */
  regime?: "other";
  /** where the goods ship from, asked when the supplier's country isn't where they are made: any country */
  leaves?: string;
  /** foreign goods shipping from a GCC country: from its local market (imported there, the duty paid) or a free zone */
  market?: "local" | "fz";
  /** paid through a credit or a collection against payment: financed by the importer's bank, or not ("") */
  financing?: Financing | "";
  codes: string[]; value: string; currency: string; mode: Mode | ""; post: string; incoterm: string;
  /** the optional documents (their rules' ids) to ask the supplier for too */
  asked?: string[];
  /** under terms leaving the insurance to the buyer, whether the importer insured the goods (Shipment.insured) */
  insured?: "yes" | "no";
  // the broker: one appointed ("<id>"), one invited and awaited ("wait:<id>"), one of its own to sign ("sign:<id>"), one to add by e-mail ("invite"), or later;
  // or the customs clearance left to another party, which names the broker ("arr:forwarder", "arr:line", "arr:supplier")
  broker: string; shareNew: boolean; ibEmail: string; share: boolean;
  /** the party the clearance is left to: one on Sila ("<id>") or a new one ("__new", its name, e-mail and country) */
  clrOrg?: string; clrName?: string; clrEmail?: string; clrCountry?: string;
  /** what comes in is sent on automatically, each document to the parties that use it */
  auto?: boolean;
  /** further suppliers whose goods share the shipment, each with its goods' lines in the tariff (the owner, 6 November) */
  others?: Other[];
};
/** A further supplier on the form: one the importer knows ("<id>") or a new one ("__new"), and its goods. */
export type Other = { exporter: string; newName: string; newEmail: string; newCountry: string; codes: string[]; origin?: string;
  /** where its goods leave from, asked when its country isn't the file's (audit 228 KCF-14): with the file's goods, or
   * from its own country, which usually means a transport document of their own; never required */
  from?: string };
export const emptyForm = (): WizardForm => ({
  exporter: "", newName: "", newEmail: "", newCountry: "", origin: "", forwarder: "", fwdName: "", fwdEmail: "", fwdCountry: "", payment: "", bill: "",
  codes: [], value: "", currency: "USD", mode: "", post: "", incoterm: "",
  broker: "", shareNew: customsConsentDefault(), ibEmail: "", share: customsConsentDefault(),
});


/** The form for `importer` with its answers `f` so far, and the supplier search typed (`supQuery`). `by`: the customs
 * broker opening the file for its client, which is the file's broker (no broker step), offered only what its client's
 * standing allows (policy.ts opensOn: a client off Sila pays outside the banks, under no eBL). */
/** The wizard's words for whoever opens the file: the importer's own, or, where its broker opens it for it, the buyer's
 * words said of the client; for a client on Sila, its appointment signed there (A to Z audit t5-08). */
export const wizardUiFor = (st: State, importer: string, by?: string): typeof IMPORTER_UI =>
  !by || by === importer ? IMPORTER_UI
    : { ...IMPORTER_UI, ...WIZARD_CLIENT_UI, ...(clientOffSila(st, importer) ? {} : WIZARD_CLIENT_ON_SILA_UI) } as typeof IMPORTER_UI;

export function wizardModel(st: State, importer: string, f: WizardForm, supQuery: string, atBroker?: CompanyFound, by?: string) {
  const forClient = !!by && by !== importer;
  // (the buyer's own words said of the client where its broker opens the file)
  const WIZARD_UI = wizardUiFor(st, importer, by);
  // (the last page where the opener pays for the file: its free files, the fee, a code; billing.ts. None where nothing
  // is charged, or payments are off for the company: the owner, 24 December 2026)
  const payer = payerOf(st, importer, by), paying = !!payer && payer === (by ?? importer) && fileFee(st, payer).kind !== "off";
  const keys: Step[] = [...(forClient ? ["supplier", "goods", "deal", "transport"] as Step[] : ["supplier", "goods", "deal", "transport", "broker"] as Step[]), ...(paying ? ["payment" as Step] : [])];
  // (the payments and the bills the file may be opened on)
  const pays = PAYMENTS.filter((p) => opensOn(st, importer, { payment: p.k }));
  // (every kind shown; an eBL where eBLs are off is shown faded and can't be chosen: the owner, 24 December)
  const bills = BILL_KINDS.filter((k) => opensOn(st, importer, { payment: (f.payment || undefined) as Payment | undefined, billKind: k.k }));
  const last = keys.length - 1;

  // what the company already has on Sila
  const exporters = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter" && !o.removed);
  // only the suppliers this company has shipped with (on its files, and kept on its account when a file goes): there is
  // no public directory, anyone new is named by its e-mail
  const usual = partnersOf(st, importer);
  // (the most recent first; a search once there are more than a handful: engine.ts supplierChoices)
  const keepSup = f.exporter && f.exporter !== "__new" ? f.exporter : undefined;
  const allSuppliers = supplierChoices(st, importer, "", keepSup), found = supplierChoices(st, importer, supQuery, keepSup);
  const suppliers = supQuery.trim() ? found : [...found.slice(0, SUPPLIERS_SHOWN), ...found.slice(SUPPLIERS_SHOWN).filter((o) => o.id === keepSup)];
  const pw = supplierPickWords(allSuppliers.length, forClient);
  const forwarders = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "forwarder" && !o.removed);
  const brokers = st.mandates.filter((m) => m.importer === importer && m.state === "active");
  // brokerages this importer has worked with that are on Sila now: one it invited that has since registered (its
  // appointment waits for the importer's signature), or one it appointed before; each is signed anew as the file opens
  const ownBrokers = [...new Map(st.mandates.filter((m) => m.importer === importer && (m.state === "pending" || (m.state === "ended" && !m.declined)) && st.orgs[m.broker]?.member && !st.orgs[m.broker].suspended && !brokers.some((x) => x.broker === m.broker))
    .sort((x, y) => (x.state === y.state ? 0 : x.state === "pending" ? 1 : -1)).map((m) => [m.broker, m])).values()];
  // brokerages the importer invited that haven't registered yet, or asked and that haven't answered: a file can wait
  // for one, and goes to it once it has registered, the importer signed and it accepted
  const invited = st.mandates.filter((m) => m.importer === importer && st.orgs[m.broker] && ((m.state === "pending" && !st.orgs[m.broker].member) || m.state === "requested"));
  // one appointed broker is the file's unless another is chosen; with more than one, the importer picks
  const pick = f.broker || (brokers.length === 1 ? brokers[0].broker : brokers.length ? "" : "later");
  const mandate = brokers.find((m) => m.broker === pick);
  const broker = mandate ? pick : "";
  const awaited = pick.startsWith("wait:") && invited.some((m) => `wait:${m.broker}` === pick) ? pick.slice(5) : "";
  // the brokerage whose appointment is signed as the file opens: one of the importer's own (the shortlist is its own;
  // another is added by its e-mail)
  // a brokerage added by its e-mail that is on Sila already (its own address, or someone's working there): its
  // appointment is signed as the file opens, as for one picked from the list, and it is asked at once
  const mail = pick === "invite" && isEmail(f.ibEmail) ? f.ibEmail.trim().toLowerCase() : "";
  // (the rule the act follows, companyAt; the server's look-up where the browser doesn't hold the brokerage: run C2, N28)
  const atMail = mail ? (atBroker?.id ? atBroker : foundOf(companyAt(st, mail, "broker"))) : undefined;
  const onSila = atMail && !atMail.suspended ? atMail.id : "";
  // (one the importer works with already, by its e-mail: authorized for this shipment as the file opens)
  const mailedYours = !!onSila && brokers.some((m) => m.broker === onSila);
  const signing = pick.startsWith("sign:") && ownBrokers.some((m) => `sign:${m.broker}` === pick) ? pick.slice(5) : mailedYours ? "" : onSila;
  // the brokerage the importer signs for as the file opens: one it appoints now; a broker it works with already is
  // authorized for this shipment as the file opens, recorded on the file (Shipment.brokerSigned; the owner, 1 January:
  // appointed per shipment)
  // a brokerage added by its e-mail is appointed by it, signed as the file opens: one on Sila is asked at once, one that
  // isn't is invited, and the appointment waits for its answer once it registers (it names itself as it does)
  const byEmail = pick === "invite" && !!mail && !mailedYours;
  const signs = byEmail ? "" : signing;
  // the broker it works with already, authorized for this shipment as the file opens
  const covering = !signs && !byEmail ? broker || (mailedYours ? onSila : "") : "";
  // (a broker's file for its client: under the authorization it recorded for a client off Sila, under the appointment a
  // client on Sila signed; one fact, clientOffSila, for both lines: audit ws2-34)
  const clientOff = forClient && clientOffSila(st, importer);
  const clearsAs = clientOff ? WIZARD_UI.youClearAsItsBroker : WIZARD_UI.youClearUnderItsAppointment;
  const coveredBy = forClient && !clientOff ? WIZARD_UI.coveredByYourClientsAppointmentOf : WIZARD_UI.coveredByYourAppointmentOf;
  // the goods are their lines in Kuwait's tariff: the tariff decides their kind and the approvals they need
  const kw = tariffLines(f.codes.map((hs) => ({ hs })));
  // goods Kuwait prohibits can't be imported, so no file opens for them
  const codesOk = !!kw && !kw.some((l) => l.prohibited.length);
  // further suppliers: each named once, besides the first, with its goods from the tariff
  const others = f.others ?? [];
  // (a GCC or Arab supplier's origin is a duty-free claim: stated, as for the first supplier)
  const otherHome = (o: Other) => (o.exporter === "__new" ? o.newCountry : st.orgs[o.exporter]?.country ?? "");
  const othersOk = others.every((o) => o.codes.length > 0 && (!!o.origin || originGroup(otherHome(o)) === "other") && tariffLines(o.codes.map((hs) => ({ hs })))?.every((l) => !l.prohibited.length) !== false
    && (o.exporter === "__new" ? !!o.newName.trim() && isEmail(o.newEmail) && !!o.newCountry : !!o.exporter && o.exporter !== f.exporter && others.filter((x) => x.exporter === o.exporter).length === 1));
  const category: Goods = kw ? goodsOf(kw) : "general";
  const goods: Bi = kw ? goodsName(kw) : { en: "", ar: "" };
  // where the goods are made: the supplier's country unless the importer says otherwise (a trader re-exporting). A GCC
  // or Arab supplier's country isn't assumed: that origin is a duty-free claim, so the importer states it
  const supplierCountry = f.exporter === "__new" ? f.newCountry : st.orgs[f.exporter]?.country ?? "";
  const claims = !!supplierCountry && originGroup(supplierCountry) !== "other";
  const country = f.origin || (claims ? "" : supplierCountry);
  const group = country ? originGroup(country) : undefined;
  // where they ship from: a supplier selling goods made elsewhere ships them from wherever it holds them, any country (the
  // transport document's port of loading then confirms it). Foreign goods leaving from a GCC country are in its local
  // market (imported there, the duty paid at the GCC's first point of entry) or in a free zone (never imported: imports
  // from outside, GCC customs union item 4); a seller registered in a free zone ships from it in its own country.
  const asksFrom = !!supplierCountry && !!country && supplierCountry !== country;
  const leaves = asksFrom ? (f.leaves ?? "") : supplierCountry || country;
  const zone = f.exporter && f.exporter !== "__new" && st.orgs[f.exporter]?.country === leaves ? st.orgs[f.exporter]?.freeZone : undefined;
  // each further supplier whose country isn't the one the goods leave from: asked where its goods ship from, never
  // required (audit 228 KCF-14)
  const shipsFrom = others.map((o) => { const own = otherHome(o), from = leaves || country; return own && from && own !== from ? shipsFromChoices(from, own) : undefined; });
  const asksMarket = asksFrom && !!leaves && leaves !== country && GCC.includes(leaves) && !GCC.includes(country) && !zone;
  // goods made in a GCC state and leaving from it: a national product, or made in or shipped from a free zone there, which
  // are foreign goods (GCC Common Customs Law Arts. 85, 88), charged in Kuwait, no GCC certificate asked (audit KCF-03)
  const asksZone = !asksFrom && !!country && GCC.includes(country) && country !== HOME.country && leaves === country && !zone;
  const market = asksMarket || asksZone ? f.market : undefined;
  const fromZone = asksFrom && !!leaves && leaves !== country && GCC.includes(leaves) && !GCC.includes(country) && (!!zone || market === "fz");
  const zoneHere = !asksFrom && !!country && GCC.includes(country) && leaves === country && (!!zone || (asksZone && market === "fz"));
  // goods the law bars outright open no file either: where they are made, where they are shipped from, who sells them
  // (the boycott law, the UN's goods bans: audit LW-01)
  const barred = fullBanAt([...f.codes.map((hs) => ({ hs })), ...others.flatMap((o) => o.codes.map((hs) => ({ hs, origin: o.origin || otherHome(o) })))],
    { ...(country ? { origin: country } : {}), ...(leaves || country ? { from: leaves || country } : {}), parties: [supplierCountry, ...others.map(otherHome)].filter(Boolean) });
  const mode = f.mode || undefined;
  // (the posts of the mode the goods can come in at from where they leave: a road from Iraq enters at Abdali only)
  const posts = postsFrom(mode, leaves || country || undefined);
  // a mode with one customs post arrives there; by sea the importer says which port
  const post = posts.some(([id]) => id === f.post) ? f.post : posts.length === 1 ? posts[0][0] : "";
  const terms = mode ? incotermChoices(mode, mode === "sea" && !!f.bulk, forClient) : [];
  const incoterm = terms.some((t) => t.k === f.incoterm) ? f.incoterm : "";
  // (terms leaving the insurance to the buyer: Sila asks whether it insured the goods; yes asks its insurance document,
  // whose premium customs adds to the value; no adds nothing: the owner's decision 19)
  const asksInsured = insuresAtChoice(incoterm);
  const askedNow = [...(f.asked ?? []).filter((r) => r !== BUYER_INSURANCE), ...(asksInsured && f.insured === "yes" ? [BUYER_INSURANCE] : [])];
  // where the request goes, for a supplier not on Sila: the address shows before the file opens
  const supplierEmail = f.exporter === "__new" ? f.newEmail.trim() : st.orgs[f.exporter]?.member ? "" : st.orgs[f.exporter]?.email ?? "";
  // (named without an e-mail: nothing is sent to it, whoever opens the file sends its documents, and payment through the
  // banks, or the clearance left to it, is out, as it acts on Sila there; actions.ts createShipment, Shipment.supplierOff)
  const supplierOff = !!f.exporter && !supplierEmail && (f.exporter === "__new" || !st.orgs[f.exporter]?.member);
  // the customs clearance left to another party, which names the broker: the importer's forwarder (whatever the terms),
  // the shipping line or its agent selling door delivery (by sea), or the supplier delivering under D terms
  const arranging = pick.startsWith("arr:") ? pick.slice(4) as "forwarder" | "line" | "supplier" : undefined;
  const carriers = Object.values(st.orgs).filter((o) => o.kind === "carrier" && !o.removed && (!o.modes || o.modes.includes("sea")));
  // the forwarder named for the transport, a new one included ("__fwd": the one being named above, invited as the file opens)
  const newFwd = buyerCarries(incoterm) && f.forwarder === "__new" && !!f.fwdName.trim();
  const clrPick = arranging === "forwarder" ? f.clrOrg || (newFwd ? "__fwd" : f.forwarder && f.forwarder !== "__new" ? f.forwarder : "") : arranging === "line" ? f.clrOrg ?? "" : "";
  const clrNew = clrPick === "__new" && !!f.clrName?.trim() && isEmail(f.clrEmail ?? "") && !!f.clrCountry;
  const arrangeOk = !arranging || (arranging === "supplier" ? /^D/.test(incoterm) && !supplierOff : arranging === "line" && mode !== "sea" ? false : !!clrPick && (clrPick !== "__new" || clrNew) && (clrPick !== "__fwd" || newFwd));
  const brokerOk = !!mandate || !!awaited || pick === "later" || !!signing || byEmail || (!!arranging && arrangeOk);
  // a telex release, for a paper bill no bank holds title through
  const telex = mode === "sea" && f.bill === "paper" && !!f.payment && !throughBanks(f) && !!f.telex;
  // (bulk on whatever bill the parties agreed: UCP 600 Art. 22)
  const bulk = mode === "sea" && !!f.bill && !!f.bulk;
  // one multimodal bill from origin, by any mode: by sea on paper, never in bulk (actions.ts createShipment)
  const multimodal = !!mode && !!f.multimodal && !bulk && (mode !== "sea" || f.bill === "paper");
  // the forwarder is named by whoever books the main transport: the importer under E and F terms; under C and D terms the
  // supplier books it and sends the transport document itself (or names its line from its own link)
  const fwdPick = buyerCarries(incoterm) ? f.forwarder : "";
  // a forwarder not on Sila yet is named by its e-mail: it gets its own request link, like the supplier
  const fwdOk = fwdPick !== "__new" || (!!f.fwdName.trim() && isEmail(f.fwdEmail) && !!f.fwdCountry);

  const draft: Shipment = {
    id: "draft", goods, category, mode: mode ?? "sea", payment: f.payment || undefined, ...(f.payment === "cad" ? { collection: f.collection ?? "dp" } : {}),
    ...(mode === "sea" && f.bill ? { billKind: f.bill } : {}), ...(telex ? { originals: { how: "telex" as const } } : {}),
    // (in bulk, a charter party bill and a weight certificate; one multimodal bill from origin: as the file will ask them)
    ...(bulk ? { bulk: true } : {}), ...(multimodal ? { multimodal: true } : {}), origin: { country, ...(leaves && leaves !== country ? { from: leaves, ...(fromZone ? { freeZone: true as const } : {}) } : {}), ...(zoneHere ? { freeZone: true as const } : {}) }, post,
    // a new supplier and a new forwarder each stand in under their own id, so the preview names each one's documents right
    importer: importer || "x", exporter: f.exporter === "__new" ? "__new_supplier" : f.exporter || "x", ...(supplierOff ? { supplierOff: (forClient ? by : importer) || "x" } : {}),
    forwarder: fwdPick === "__new" ? "__new_forwarder" : fwdPick || undefined, broker: (forClient ? by : broker) || undefined,
    ...(forClient && clientOffSila(st, importer) ? { clientOff: true as const } : {}),
    // (the file's agent as the opening names it, so the preview asks the delivery order of whom the file will)
    ...(agentAtOpening(mode ?? "sea", fwdPick === "__new" ? "__new_forwarder" : fwdPick || undefined, fwdPick === "__new" ? f.fwdCountry : st.orgs[fwdPick]?.country) ? { agent: fwdPick === "__new" ? "__new_forwarder" : fwdPick } : {}),
    currency: f.currency, incoterm, lines: kw ? standInLines("draft", goods, country, f.codes) : [], refs: {}, checklist: [], docs: [], checks: [], declaration: { state: "not_ready" },
    customs: { shared: false, questions: [], notes: [], views: [] }, events: [], createdAt: "", createdBy: by ?? importer, asked: askedNow,
  };
  const kindKnown = !!kw;
  // only what the answers so far decide: a layer shows once what it follows is given
  // the payment by the name the trade gives it (a collection by its terms, URC 522)
  const payBi = f.payment === "cad" ? wizardWords.collection(f.collection === "da") : f.payment ? PAYMENTS.find((p) => p.k === f.payment)!.name : undefined;
  const known: Record<Layer, boolean> = { baseline: true, origin: !!country, goods: kindKnown, mode: !!mode, terms: !!incoterm, payment: !!f.payment };
  // each further supplier owes its own invoice, numbered on from the first's, asked as the file opens (actions.ts
  // createShipment, addInvoice; D248): under a stand-in id each, so the preview names its supplier
  const firstList = buildChecklist(draft, rulesAt(st)).filter((i) => !i.layer || known[i.layer]);
  // (each its own commercial invoice, and packing list where the first supplier's is listed, by their plain names: they
  // are that supplier's own; manual run M8 F76)
  const inv1 = firstList.find((i) => i.type === "INV" && !fromQuestion(i)), pl1 = firstList.find((i) => i.type === "PL" && !fromQuestion(i));
  const theirs = (k: number) => [inv1, pl1].filter((i): i is ChecklistItem => !!i).map((i) => ({ ...i, key: `${i.key}-${k + 2}`, owner: `__other_${k}`, part: k + 2 }));
  const checklist = [...firstList, ...(inv1 ? others.flatMap((_, k) => theirs(k)) : [])];
  // documents no rule requires that would help these goods through: the importer ticks the ones to ask for too
  const optional = rulesAt(st).filter((r) => r.optional && known[r.layer] && ruleApplies(r, draft, kw ?? undefined));
  const asking = (id: string) => askedNow.includes(id);
  // what the carrier's agent issues, while the file names no agent: the role, as the file names it, never a company (one
  // the opening names, a forwarder in Kuwait, issues them under its own name: issuerOf, as the file asks; manual run 5,
  // 16 November: the preview said "Airline's cargo agent" where the file opened asking the forwarder)
  const unnamedAgent = (i: ChecklistItem): Bi | undefined => (issuerOf(draft, i) === UNNAMED_AGENT ? agentRoleOf(st, { ...draft, checklist }) : undefined);
  // who sends each document of the list being drawn, as the preview names it: the agent at arrival by its part, the
  // forwarder or a supplier named (or still to be named) on the form, the importer itself, or a company on Sila
  // (the credit the importer holds is its bank's to issue, as the file's row says it, sheet-words.ts LC: never "You";
  // audit t4-16)
  const senderOfDraft = (i: ChecklistItem): { agent: Bi } | { forwarder: true } | { you: true } | { bank: true } | { other: number } | { supplier: true } | { org: string } => {
    const by = issuerOf(draft, i), agent = unnamedAgent(i);
    // (the importer's own documents: "You" to the importer, and to the broker doing a client off Sila's part; a client on
    // Sila gives its own, named: A to Z audit t5-08, "Import permit (PAAF) · Before shipping · You" to its broker)
    return agent ? { agent } : f.forwarder && by === draft.forwarder ? { forwarder: true } : by === importer ? (i.type === "LC" ? { bank: true } : forClient && !clientOffSila(st, importer) ? { org: importer } : { you: true })
      : by.startsWith("__other_") ? { other: +by.slice(8) } : !st.orgs[by] ? { supplier: true } : { org: by };
  };
  const sections: { key: Layer; title: Bi; empty?: Bi }[] = [
    { key: "baseline", title: b("Basic documents", "المستندات الأساسية") },
    country
      ? { key: "origin", title: wizardWords.madeIn(COUNTRY[country] ?? { en: country, ar: country }) }
      : { key: "origin", title: b("Where the goods are made", "بلد المنشأ"), empty: b("Added when you say where the goods are made.", "تُضاف عند تحديد بلد المنشأ.") },
    // one heading for what every line needs (permits, certificates, product papers such as the SDS): a shipment's lines
    // can fall to several bodies (laptops and air conditioners)
    { key: "goods", title: b("For these goods", "لهذه البضاعة"),
      empty: kindKnown ? b("Nothing more for these goods.", "لا تحتاج هذه البضاعة إلى مستند آخر.") : b("Added when you pick the goods.", "تُضاف عند اختيار البضاعة.") },
    mode
      ? { key: "mode", title: ((w) => ({ en: upperFirst(w.en), ar: w.ar }))(modeTerms(mode).way) }
      : { key: "mode", title: b("Transport documents", "مستندات النقل"), empty: b("Added when you choose how the goods travel.", "تُضاف عند اختيار وسيلة النقل.") },
    { key: "terms", title: wizardWords.terms(incoterm) },
    { key: "payment", title: payBi ?? b("Payment", "الدفع") },
  ];
  // everything the supplier's request asks for, the transport document too when the seller ships it; the packing list
  // only where it is kept (food, a credit's call), not one asked later only if the invoice leaves out packages and
  // weights: the order the supplier reads names no such list (manual run of 1 December, road: "its 4 other documents"
  // over an order naming three)
  const fromSupplier = checklist.filter((i) => i.owner === draft.exporter && !(i.type === "PL" && !packingKept(st, { ...draft, checklist } as Shipment))).length;
  // what the forwarder is asked for when it books, as the file will ask it (engine.ts forwarderAsks), and whether its
  // freight invoice follows the loading
  const fwdAsk = openingWords.forwarderAsk(forwarderAsks({ ...draft, checklist }).map((i) => i.label), checklist.some((i) => i.type === "FREIGHT" && i.owner === draft.forwarder));

  // (a value typed is a positive amount, or none: "-500" or "abc" held the goods step, not the file's opening after its
  // fee was paid, readiness audit ws6-02, 21 December; and no more than the server takes: 99999999999999 passed the step
  // and the opening was refused as "isn't in the form Sila expects", audit FC-101)
  const typedValue = f.value.trim() ? parseAmount(f.value) : 0, valueOk = !f.value.trim() || (typedValue !== undefined && typedValue > 0 && typedValue <= ENTERED_LIMITS.amountMax);
  const ok: Record<Step, boolean> = {
    supplier: !!f.exporter && (f.exporter !== "__new" || (!!f.newName.trim() && emailOrNone(f.newEmail) && !!f.newCountry)) && !!country && !barred && (!asksFrom || !!leaves) && (!asksMarket || !!market) && (!asksZone || !!market),
    goods: codesOk && othersOk && valueOk,
    deal: !!mode && !!incoterm && !!f.payment && (!others.length || SEVERAL.includes(f.payment)) && !(supplierOff && throughBanks({ payment: f.payment })) && (mode !== "sea" || !!f.bill) && (!asksInsured || !!f.insured),
    transport: !!post && fwdOk,
    broker: brokerOk,
    payment: true,
  };
  const valid = keys.map((k) => ok[k]);
  // what each step still waits for, by its questions' own words: the step's Continue says it (components/ui.tsx Btn
  // wait; a button never waits without saying for what)
  const newSup = f.exporter === "__new", newFwd_ = fwdPick === "__new";
  const needs: Record<Step, Bi | null> = {
    supplier: needOf([[barred, WIZARD_UI.goodsBarred, "said"], [!f.exporter, WIZARD_UI.whoIsYourSupplier], [newSup && !f.newName.trim(), WIZARD_UI.supplierSCompanyName],
      [newSup && !emailOrNone(f.newEmail), UI.itsEmail], [newSup && !f.newCountry, WIZARD_UI.country], [!country, WIZARD_UI.goodsMadeIn],
      [asksFrom && !leaves, WIZARD_UI.whereDoTheGoodsShip], [asksMarket && !market, WIZARD_UI.localMarketOrFreeZone], [asksZone && !market, WIZARD_UI.nationalOrFreeZone]]),
    goods: needOf([[!codesOk || !othersOk, WIZARD_UI.whatAreYouImporting], [!valueOk, WIZARD_UI.approximateValueIfYouKnow]]),
    deal: needOf([[!mode, WIZARD_UI.howDoTheGoodsTravel], [!incoterm, WIZARD_UI.deliveryTerms],
      [!f.payment || (others.length > 0 && !SEVERAL.includes(f.payment)), wizardWords.howPay(newSup ? b(f.newName.trim(), f.newName.trim()) : st.orgs[f.exporter]?.short, forClient)],
      [supplierOff && f.payment === "lc", WIZARD_UI.creditNeedsSupplierEmail, "said"], [supplierOff && f.payment === "cad", WIZARD_UI.collectionNeedsSupplierEmail, "said"], [supplierOff && arranging === "supplier", WIZARD_UI.supplierArrangesNeedsEmail, "said"], [supplierOff && f.bill === "ebl", WIZARD_UI.eblNeedsSupplierEmail, "said"], [mode === "sea" && !f.bill, WIZARD_UI.whichTransportDocument], [asksInsured && !f.insured, WIZARD_UI.didYouInsureTheGoods]]),
    transport: needOf([[!post, WIZARD_UI.arrivingAt], [newFwd_ && !f.fwdName.trim(), WIZARD_UI.forwarderSCompanyName], [newFwd_ && (!isEmail(f.fwdEmail) || !f.fwdCountry), WIZARD_UI.yourForwarder]]),
    broker: brokerOk ? null : needOf([[true, WIZARD_UI.whoArrangesTheCustomsClearance]]),
    payment: null,
  };
  return { supplierOff, asksZone, zoneHere, clientOff, clearsAs, coveredBy, pays: supplierOff ? pays.filter((p) => !throughBanks({ payment: p.k })) : pays, bills: supplierOff ? bills.filter((k) => k.k !== "ebl") : bills, forClient, stepNeeds: needs, atMail, keys, last, exporters, usual, keepSup, allSuppliers, suppliers, pw, forwarders, brokers, ownBrokers, invited, pick, mandate, broker, awaited, mail, onSila, mailedYours, signing, byEmail, signs, covering, kw, codesOk, others, otherHome, shipsFrom, othersOk, category, goods, supplierCountry, claims, country, group, asksFrom, leaves, zone, asksMarket, market, fromZone, barred, mode, posts, post, terms, incoterm, arranging, carriers, newFwd, clrPick, clrNew, arrangeOk, brokerOk, telex, bulk, multimodal, fwdPick, fwdOk, supplierEmail, draft, kindKnown, payBi, known, firstList, inv1, checklist, optional, asking, unnamedAgent, senderOfDraft, sections, fromSupplier, fwdAsk, ok, valid, found, asksInsured };
}
export type WizardModel = ReturnType<typeof wizardModel>;
