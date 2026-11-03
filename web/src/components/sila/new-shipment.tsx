"use client";
import { agenciesOn } from "@/lib/sila/env";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, FilePlus2, Plane, Ship, Truck } from "lucide-react";
import { useT } from "../i18n-provider";
import { OrgLine, useTx } from "./bits";
import { GoodsPicker, useTariff } from "./tariff-codes";
import { btn, Card, CardHeader, cx, field, label, PageHeader } from "../ui";
import { type Bi, arDocs, lowerFirst, owns, upperFirst } from "@/lib/i18n";
import { billChoices, billHint, countriesBy, COUNTRY, DOC, docOn, dueWords, GCC, originGroup, PAYMENTS, POSTS, RULES } from "@/lib/sila/catalog";
import { creditsToDraw } from "@/lib/sila/policy";
import { barredOrigin, buildChecklist, goodsOf, landIn, packingKept, partnersOf, ruleApplies, rulesAt, standInLines } from "@/lib/sila/engine";
import { citeText } from "@/lib/sila/law";
import { INCOTERMS } from "@/lib/sila/incoterms";
import { currencies, goodsName, tariffLines } from "@/lib/sila/tariff";
import { useMe } from "@/lib/sila/me";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { appointBroker, appointBrokerByEmail, createShipment, inviteClient, inviteOrg } from "@/lib/sila/store";
import { InvitationLink } from "./share-link";
import { SignDrawer } from "../sign-drawer";
import type { BlKind, Financing, Goods, Layer, Mode, Org, Payment, Shipment, State } from "@/lib/sila/types";
import { autoRoute } from "@/lib/sila/view";
import { permitsFirst } from "@/lib/sila/process";
import { partyLabel } from "./release";
import { HOME } from "@/lib/sila/home";

const b = (en: string, ar: string): Bi => ({ en, ar });
const MODES: { k: Mode; icon: typeof Ship; name: Bi }[] = [
  { k: "sea", icon: Ship, name: b("Sea", "بحري") }, { k: "air", icon: Plane, name: b("Air", "جوي") }, { k: "land", icon: Truck, name: b("Road", "بري") },
];
/**
 * Every Incoterms 2020 rule, whatever the way the goods travel, each in a line, by who books and pays the main
 * transport: the importer under E and F terms, the supplier under C and D terms. A sea rule chosen for air or road
 * says so, and names the rule ICC gives for that transport; the contract still decides.
 */
const CARRIAGE_NOUN: Record<Mode, Bi> = { sea: b("sea freight", "الشحن البحري"), air: b("air freight", "الشحن الجوي"), land: b("trucking", "النقل البري") };
const BY: Record<Mode, Bi> = { sea: b("sea", "البحري"), air: b("air transport", "النقل الجوي"), land: b("road transport", "النقل البري") };
const home = landIn(HOME.country);
/** a sea rule on a file by air or road: said to be one, with the rule for any transport in its place */
const seaRule = (m: Mode, h: Bi, instead: string): Bi => m === "sea" ? h
  : b(`${h.en}. A sea rule: ${instead} fits ${BY[m].en}`, `${h.ar}. قاعدة للنقل البحري، وتناسب ${instead} ${BY[m].ar}`);
const HINTS: Record<(typeof INCOTERMS)[number], (m: Mode) => Bi> = {
  EXW: () => b("You collect the goods at the supplier's premises", "تستلمون البضاعة من مقر المورد"),
  FCA: (m) => m === "sea" ? b("The supplier hands the goods to your forwarder in its country", "يسلّم المورد البضاعة لوكيل شحنكم في بلده")
    : m === "air" ? b("The supplier hands the goods to your forwarder or airline", "يسلّم المورد البضاعة لوكيل شحنكم أو شركة الطيران")
      : b("The supplier hands the goods to your trucking company", "يسلّم المورد البضاعة لشركة النقل التي تختارونها"),
  FAS: (m) => seaRule(m, m === "sea" ? b("The supplier places the goods alongside the ship you book", "يضع المورد البضاعة بجانب السفينة التي تحجزونها")
    : b("The supplier places the goods alongside the transport you book", "يضع المورد البضاعة بجانب النقل الذي تحجزونه"), "FCA"),
  FOB: (m) => seaRule(m, m === "sea" ? b("The supplier loads the goods on the ship you book", "يحمّل المورد البضاعة على السفينة التي تحجزونها")
    : b("The supplier loads the goods on the transport you book", "يحمّل المورد البضاعة على النقل الذي تحجزونه"), "FCA"),
  CFR: (m) => seaRule(m, b(`The supplier pays the ${CARRIAGE_NOUN[m].en} to ${home.en}; you insure the goods`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} حتى ${home.ar}، وتؤمّنون أنتم البضاعة`), "CPT"),
  CIF: (m) => seaRule(m, b(`The supplier pays the ${CARRIAGE_NOUN[m].en} and the insurance to ${home.en}`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} والتأمين حتى ${home.ar}`), "CIP"),
  // by sea, the C rules for any transport pass the risk when the goods reach the first carrier, not on board
  CPT: (m) => m === "sea" ? b(`The supplier pays the sea freight to ${home.en}, handing the goods to the carrier at its terminal; you insure the goods`, `يدفع المورد الشحن البحري حتى ${home.ar} ويسلّم البضاعة للناقل في محطته، وتؤمّنون أنتم البضاعة`)
    : b(`The supplier pays the ${CARRIAGE_NOUN[m].en} to ${home.en}; you insure the goods`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} حتى ${home.ar}، وتؤمّنون أنتم البضاعة`),
  CIP: (m) => m === "sea" ? b(`The supplier pays the sea freight and the insurance to ${home.en}, handing the goods to the carrier at its terminal`, `يدفع المورد الشحن البحري والتأمين حتى ${home.ar} ويسلّم البضاعة للناقل في محطته`)
    : b(`The supplier pays the ${CARRIAGE_NOUN[m].en} and the insurance to ${home.en}`, `يدفع المورد ${CARRIAGE_NOUN[m].ar} والتأمين حتى ${home.ar}`),
  DAP: () => b(`The supplier delivers to ${home.en}; you clear customs`, `يسلّم المورد البضاعة في ${home.ar}، وتخلّصونها أنتم جمركياً`),
  DPU: () => b(`The supplier delivers and unloads the goods in ${home.en}; you clear customs`, `يسلّم المورد البضاعة في ${home.ar} ويفرّغها، وتخلّصونها أنتم جمركياً`),
  DDP: () => b(`The supplier delivers to ${home.en}, cleared and with the duty paid`, `يسلّم المورد البضاعة في ${home.ar} مخلّصة ومدفوعة الرسوم`),
};
/** The rules a file may be opened on, in the table's order: all of them, by any transport. */
const termsFor = (m: Mode) => INCOTERMS.map((k) => ({ k: k as string, hint: HINTS[k](m) }));
/** A term's hint as a broker reads it, opening the file for a client: the client books, insures and has the forwarder. */
const clientVoice = (h: Bi): Bi => ({
  en: h.en.replace("You collect", "The client collects").replace("your forwarder", "the client's forwarder").replace("the ship you book", "the ship the client books").replace("the transport you book", "the transport the client books")
    .replace("you insure", "the client insures").replace("you clear customs", "you clear customs for the client").replace("your trucking company", "the client's trucking company"),
  ar: h.ar.replace("تستلمون البضاعة", "يستلم العميل البضاعة").replace("لوكيل شحنكم", "لوكيل شحن العميل").replace("التي تحجزونها", "التي يحجزها العميل").replace("الذي تحجزونه", "الذي يحجزه العميل")
    .replace("وتؤمّنون أنتم البضاعة", "ويؤمّن العميل البضاعة").replace("وتخلّصونها أنتم جمركياً", "وتخلّصونها أنتم جمركياً للعميل").replace("التي تختارونها", "التي يختارها العميل"),
});
/** E and F terms: the importer books the main transport. */
const youBook = (term: string) => /^[EF]/.test(term);
const TRANSPORT_DOC: Record<Mode, Bi> = { sea: b("bill of lading", "سند الشحن"), air: b("air waybill", "وثيقة الشحن الجوي"), land: b("CMR consignment note", "سند النقل البري (CMR)") };
/** The transport document as the form has it so far: by sea, the bill the importer chose (a sea waybill is not a bill of lading). */
const transportDoc = (m: Mode, bill?: string): Bi => (m === "sea" && bill === "swb" ? b("sea waybill", "مستند الشحن البحري غير القابل للتداول") : TRANSPORT_DOC[m]);
type Step = "client" | "supplier" | "goods" | "deal" | "transport" | "broker";
const STEP_NAME: Record<Step, Bi> = { client: b("Client", "العميل"), supplier: b("Supplier", "المورد"), goods: b("Goods", "البضاعة"), deal: b("Deal", "الصفقة"), transport: b("Transport", "النقل"), broker: b("Broker", "المخلّص") };
const isEmail = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());

/** The form's answers: kept in this browser until the file opens (lib/drafts.ts). */
type Form = {
  exporter: string; newName: string; newEmail: string; newCountry: string; origin: string; forwarder: string; fwdName: string; fwdEmail: string; fwdCountry: string; payment: Payment | "";
  /** by sea, the bill of lading the buyer and seller agreed on: chosen, never assumed */
  bill?: BlKind | "";
  /** a collection's terms: documents against payment (the usual), or against acceptance of a draft */
  collection?: "dp" | "da";
  /** a paper bill no bank holds title through: its originals surrendered at origin (a telex release), not couriered */
  telex?: boolean;
  /** under a letter of credit: a further shipment under one already on another file (its file), or a new one ("") */
  credit?: string;
  /** by sea on a paper bill: bulk on a chartered vessel, under a charter party bill of lading */
  bulk?: boolean;
  /** by road: under one multimodal bill from origin (by sea to a GCC port, then by truck), not the road consignment note */
  multimodal?: boolean;
  /** where the goods ship from, asked when the supplier's country isn't where they are made: any country */
  leaves?: string;
  /** foreign goods shipping from a GCC country: from its local market (imported there, the duty paid) or a free zone */
  market?: "local" | "fz";
  /** paid through a credit or a collection against payment: financed by the importer's bank, or not ("") */
  financing?: Financing | "";
  codes: string[]; value: string; currency: string; mode: Mode | ""; post: string; incoterm: string;
  /** the optional documents (their rules' ids) to ask the supplier for too */
  asked?: string[];
  // the broker: one appointed ("<id>"), one invited and awaited ("wait:<id>"), one of its own to sign ("sign:<id>"), one to add by e-mail ("invite"), or later;
  // or the customs clearance left to another party, which names the broker ("arr:forwarder", "arr:line", "arr:supplier")
  broker: string; shareNew: boolean; ibEmail: string; share: boolean; client: string;
  /** the party the clearance is left to: one on Sila ("<id>") or a new one ("__new", its name, e-mail and country) */
  clrOrg?: string; clrName?: string; clrEmail?: string; clrCountry?: string;
  /** what comes in is sent on automatically, each document to the parties that use it */
  auto?: boolean;
};
const empty = (client: string): Form => ({
  exporter: "", newName: "", newEmail: "", newCountry: "", origin: "", forwarder: "", fwdName: "", fwdEmail: "", fwdCountry: "", payment: "", bill: "",
  codes: [], value: "", currency: "USD", mode: "", post: "", incoterm: "",
  broker: "", shareNew: true, ibEmail: "", share: true, client,
});

/** A fresh form for each company (Sila's admin moves between parties), carrying on with that company's draft. */
export function NewShipment() {
  const me = useMe();
  if (!me) return null;
  return <Wizard key={me.org.id} />;
}

/**
 * Open a shipment in short steps, asking only what an importer knows on the day it orders: who is sending it, what the
 * goods are (their lines in Kuwait's tariff, from which the approvals follow), the deal as the proforma states it (how
 * the goods travel, the delivery terms, how the supplier is paid), where they arrive, and who clears them. Dates and
 * the place of loading aren't asked: nobody knows them before the goods are booked, and the booking and the transport
 * document give them. Nothing is assumed:
 * the documents it will need follow each answer as it is given. A broker opens one the same way for a client who
 * appointed it: the client first, and no broker step.
 */
function Wizard() {
  const me = useMe();
  const params = useSearchParams();
  const { L } = useT();
  const tx = useTx();
  const router = useRouter();
  const [saved] = useState(() => (me ? loadDraft<Form>(me.org.id) : null));
  const [resumed, setResumed] = useState(!!saved);
  const [step, setStep] = useState(saved?.step ?? 0);
  // a broker inviting a new client from the first step: it opens the file once the client has appointed it
  const [newClient, setNewClient] = useState<{ name: string; email: string } | null>(null);
  const [invitedClient, setInvitedClient] = useState<{ org: string; name: string } | null>(null);
  const [needs, setNeeds] = useState(false);
  const [sign, setSign] = useState(false);
  const [f, setF] = useState<Form>(() => ({ ...empty(params.get("client") ?? ""), ...(saved?.f ?? {}) }));
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));
  useTariff();
  const org = me?.org.id;
  // kept as it is answered, so leaving the form and coming back carries on
  useEffect(() => { if (org && (f.exporter || f.codes.length || f.client)) saveDraft(org, { f, step }); }, [org, f, step]);

  const st = me?.st;
  if (!me || !st) return null;
  const forBroker = me.ws === "broker";
  if (!forBroker && me.org.profile !== "importer") return <Card className="p-8 text-center text-muted">{tx("Shipments are opened by the importer or its broker.", "يفتح المستورد أو مخلّصه ملفات الشحنات.")}</Card>;

  // a broker's clients: the importers who appointed it
  const clients = forBroker ? st.mandates.filter((m) => m.broker === me.org.id && m.state === "active") : [];
  const importer = forBroker ? (clients.some((m) => m.importer === f.client) ? f.client : "") : me.org.id;
  const clientName = importer ? L(st.orgs[importer].short) : tx("your client", "عميلكم");
  // a broker opens the file for its client without the supplier: that is the client's to name, and its request goes from it
  const keys: Step[] = forBroker ? ["client", "goods", "deal", "transport"] : ["supplier", "goods", "deal", "transport", "broker"];
  const at = keys[step];
  const last = keys.length - 1;

  // what the company already has on Sila
  const exporters = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter" && !o.removed);
  // only the suppliers this company has shipped with (on its files, and kept on its account when a file goes): there is
  // no public directory, anyone new is named by its e-mail
  const usual = forBroker ? new Set(st.shipments.filter((s) => s.importer === importer).map((s) => s.exporter)) : partnersOf(st, importer);
  const suppliers = exporters.filter((o) => usual.has(o.id) || o.id === f.exporter);
  const forwarders = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "forwarder" && !o.removed);
  const brokers = forBroker ? clients.filter((m) => m.importer === importer) : st.mandates.filter((m) => m.importer === me.org.id && m.state === "active");
  // brokerages this importer has worked with that are on Sila now: one it invited that has since registered (its
  // appointment waits for the importer's signature), or one it appointed before; each is signed anew as the file opens
  const ownBrokers = forBroker ? [] : [...new Map(st.mandates.filter((m) => m.importer === me.org.id && (m.state === "pending" || (m.state === "ended" && !m.declined)) && st.orgs[m.broker]?.member && !st.orgs[m.broker].suspended && !brokers.some((x) => x.broker === m.broker))
    .sort((x, y) => (x.state === y.state ? 0 : x.state === "pending" ? 1 : -1)).map((m) => [m.broker, m])).values()];
  // brokerages the importer invited that haven't registered yet, or asked and that haven't answered: a file can wait
  // for one, and goes to it once it has registered, the importer signed and it accepted
  const invited = forBroker ? [] : st.mandates.filter((m) => m.importer === me.org.id && st.orgs[m.broker] && ((m.state === "pending" && !st.orgs[m.broker].member) || m.state === "requested"));
  // one appointed broker is the file's unless another is chosen; with more than one, the importer picks
  const pick = forBroker ? me.org.id : f.broker || (brokers.length === 1 ? brokers[0].broker : brokers.length ? "" : "later");
  const mandate = brokers.find((m) => m.broker === pick);
  const broker = mandate ? pick : "";
  const awaited = pick.startsWith("wait:") && invited.some((m) => `wait:${m.broker}` === pick) ? pick.slice(5) : "";
  // the brokerage whose appointment is signed as the file opens: one of the importer's own (the shortlist is its own;
  // another is added by its e-mail)
  // a brokerage added by its e-mail that is on Sila already (its own address, or someone's working there): its
  // appointment is signed as the file opens, as for one picked from the list, and it is asked at once
  const mail = pick === "invite" && isEmail(f.ibEmail) ? f.ibEmail.trim().toLowerCase() : "";
  const onSila = mail ? Object.values(st.orgs).find((o) => o.kind === "broker" && o.member && !o.removed && !o.suspended
    && (o.email?.trim().toLowerCase() === mail || Object.values(st.people).some((x) => x.org === o.id && !x.left && x.email?.trim().toLowerCase() === mail)))?.id ?? "" : "";
  const signing = pick.startsWith("sign:") && ownBrokers.some((m) => `sign:${m.broker}` === pick) ? pick.slice(5) : onSila;
  // the brokerage the importer signs for as the file opens: each shipment's appointment is its own (GCC Common Customs
  // Law Arts. 110–111), for the broker it appointed already as for one it appoints now
  // a brokerage added by its e-mail is appointed by it, signed as the file opens: one on Sila is asked at once, one that
  // isn't is invited, and the appointment waits for its answer once it registers (it names itself as it does)
  const byEmail = !forBroker && pick === "invite" && !!mail;
  const signs = forBroker || byEmail ? "" : signing || broker;
  // the goods are their lines in Kuwait's tariff: the tariff decides their kind and the approvals they need
  const kw = tariffLines(f.codes.map((hs) => ({ hs })));
  // goods Kuwait prohibits can't be imported, so no file opens for them
  const codesOk = !!kw && !kw.some((l) => l.prohibited.length);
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
  const asksMarket = asksFrom && !!leaves && leaves !== country && GCC.includes(leaves) && !GCC.includes(country) && !zone;
  const market = asksMarket ? f.market : undefined;
  const fromZone = asksFrom && !!leaves && leaves !== country && GCC.includes(leaves) && !GCC.includes(country) && (!!zone || market === "fz");
  // goods of an origin the law bars outright open no file either (the boycott law)
  const barred = barredOrigin(country);
  const mode = f.mode || undefined;
  const posts = Object.entries(POSTS).filter(([, p]) => p.mode === mode);
  // a mode with one customs post arrives there; by sea the importer says which port
  const post = POSTS[f.post]?.mode === mode ? f.post : posts.length === 1 ? posts[0][0] : "";
  const terms = mode ? termsFor(mode) : [];
  const incoterm = terms.some((t) => t.k === f.incoterm) ? f.incoterm : "";
  // the customs clearance left to another party, which names the broker: the importer's forwarder (whatever the terms),
  // the shipping line or its agent selling door delivery (by sea), or the supplier delivering under D terms
  const arranging = !forBroker && pick.startsWith("arr:") ? pick.slice(4) as "forwarder" | "line" | "supplier" : undefined;
  const carriers = Object.values(st.orgs).filter((o) => o.kind === "carrier" && !o.removed && (!o.modes || o.modes.includes("sea")));
  const clrPick = arranging === "forwarder" ? f.clrOrg || (f.forwarder && f.forwarder !== "__new" ? f.forwarder : "") : arranging === "line" ? f.clrOrg ?? "" : "";
  const clrNew = clrPick === "__new" && !!f.clrName?.trim() && isEmail(f.clrEmail ?? "") && !!f.clrCountry;
  const arrangeOk = !arranging || (arranging === "supplier" ? /^D/.test(incoterm) : arranging === "line" && mode !== "sea" ? false : !!clrPick && (clrPick !== "__new" || clrNew));
  const brokerOk = forBroker || !!mandate || !!awaited || pick === "later" || !!signing || byEmail || (!!arranging && arrangeOk);
  // a telex release, for a paper bill no bank holds title through
  const telex = mode === "sea" && f.bill === "paper" && !!f.payment && f.payment !== "lc" && f.payment !== "cad" && !!f.telex;
  const bulk = mode === "sea" && f.bill === "paper" && !!f.bulk;
  // the importer's credits to this supplier a further shipment may be drawn under, and the one picked
  const credits = !forBroker && f.exporter && f.exporter !== "__new" ? creditsToDraw(st, me.org.id, f.exporter) : [];
  const drawing = f.payment === "lc" ? credits.find((k) => k.file === f.credit) : undefined;
  // the forwarder is named by whoever books the main transport: the importer under E and F terms; under C and D terms the
  // supplier books it and sends the transport document itself (or names its line from its own link)
  const fwdPick = youBook(incoterm) ? f.forwarder : "";
  // a forwarder not on Sila yet is named by its e-mail: it gets its own request link, like the supplier
  const fwdOk = fwdPick !== "__new" || (!!f.fwdName.trim() && isEmail(f.fwdEmail) && !!f.fwdCountry);
  const supplierName = f.exporter === "__new" ? f.newName.trim() : L(st.orgs[f.exporter]?.short ?? { en: "", ar: "" });
  // where the request goes, for a supplier not on Sila: the address shows before the file opens
  const supplierEmail = f.exporter === "__new" ? f.newEmail.trim() : st.orgs[f.exporter]?.member ? "" : st.orgs[f.exporter]?.email ?? "";
  const supplier = supplierName || tx("the supplier", "المورد");

  const draft: Shipment = {
    id: "draft", goods, category, mode: mode ?? "sea", payment: f.payment || undefined, ...(f.payment === "cad" ? { collection: f.collection ?? "dp" } : {}),
    ...(mode === "sea" && f.bill ? { billKind: f.bill } : {}), ...(telex ? { originals: { how: "telex" as const } } : {}), origin: { country, ...(leaves && leaves !== country ? { from: leaves, ...(fromZone ? { freeZone: true as const } : {}) } : {}) }, post,
    // a new supplier and a new forwarder each stand in under their own id, so the preview names each one's documents right
    importer: importer || "x", exporter: f.exporter === "__new" ? "__new_supplier" : f.exporter || "x",
    forwarder: fwdPick === "__new" ? "__new_forwarder" : fwdPick || undefined, broker: broker || undefined,
    currency: f.currency, incoterm, lines: kw ? standInLines("draft", goods, country, f.codes) : [], refs: {}, checklist: [], docs: [], checks: [], declaration: { state: "not_ready" },
    customs: { shared: false, questions: [], notes: [], views: [] }, events: [], createdAt: "", createdBy: me.org.id, asked: f.asked ?? [],
  };
  const kindKnown = !!kw;
  // only what the answers so far decide: a layer shows once what it follows is given
  // the payment by the name the trade gives it (a collection by its terms, URC 522)
  const payName = f.payment === "cad" ? tx(`Documentary collection, documents against ${f.collection === "da" ? "acceptance" : "payment"}`, `التحصيل المستندي، المستندات مقابل ${f.collection === "da" ? "القبول" : "الدفع"}`)
    : f.payment ? L(PAYMENTS.find((p) => p.k === f.payment)!.name) : undefined;
  const known: Record<Layer, boolean> = { baseline: true, origin: !!country, goods: kindKnown, mode: !!mode, terms: !!incoterm, payment: !!f.payment };
  const checklist = buildChecklist(draft, rulesAt(st)).filter((i) => !i.layer || known[i.layer]);
  // documents no rule requires that would help these goods through: the importer ticks the ones to ask for too
  const optional = rulesAt(st).filter((r) => r.optional && known[r.layer] && ruleApplies(r, draft, kw ?? undefined));
  const asking = (id: string) => (f.asked ?? []).includes(id);
  // the shipping agent isn't known when the file opens: its documents name the role, not a company
  const agentRules = new Set(rulesAt(st).filter((r) => r.owner === "agent").map((r) => r.id));
  const sections: { key: Layer; title: string; empty?: string }[] = [
    { key: "baseline", title: tx("Basic documents", "المستندات الأساسية") },
    country
      ? { key: "origin", title: tx(`Made in ${L(COUNTRY[country] ?? { en: country, ar: country })}`, `صُنع في ${L(COUNTRY[country] ?? { en: country, ar: country })}`) }
      : { key: "origin", title: tx("Where the goods are made", "بلد المنشأ"), empty: tx("Added when you say where the goods are made.", "تُضاف عند تحديد بلد المنشأ.") },
    // one heading for what every line needs (permits, certificates, product papers such as the SDS): a shipment's lines
    // can fall to several bodies (laptops and air conditioners)
    { key: "goods", title: tx("For these goods", "لهذه البضاعة"),
      empty: kindKnown ? tx("Nothing more for these goods.", "لا تحتاج هذه البضاعة إلى مستند آخر.") : tx("Added when you pick the goods.", "تُضاف عند اختيار البضاعة.") },
    mode
      ? { key: "mode", title: mode === "sea" ? tx("By sea", "بحراً") : mode === "air" ? tx("By air", "جواً") : tx("By road", "براً") }
      : { key: "mode", title: tx("Transport documents", "مستندات النقل"), empty: tx("Added when you choose how the goods travel.", "تُضاف عند اختيار وسيلة النقل.") },
    { key: "terms", title: tx(`${incoterm} terms`, `شرط التسليم ${incoterm}`) },
    { key: "payment", title: payName ?? tx("Payment", "الدفع") },
  ];
  // everything the supplier's request asks for, the transport document too when the seller ships it
  const fromSupplier = checklist.filter((i) => i.owner === draft.exporter).length;
  const fwdName = fwdPick === "__new" ? f.fwdName.trim() : fwdPick ? L(st.orgs[fwdPick]?.short ?? { en: "", ar: "" }) : "";
  // what the forwarder is asked for: the transport document, and its freight invoice where the price leaves the freight out
  const fwdAsk = (m: Mode) => checklist.some((i) => i.type === "FREIGHT")
    ? tx(`the ${L(transportDoc(m, f.bill))} and its freight invoice`, `${L(transportDoc(m, f.bill))} وفاتورة الشحن`) : tx(`the ${L(transportDoc(m, f.bill))}`, L(transportDoc(m, f.bill)));

  const ok: Record<Step, boolean> = {
    client: !!importer,
    supplier: !!f.exporter && (f.exporter !== "__new" || (!!f.newName.trim() && isEmail(f.newEmail) && !!f.newCountry)) && !!country && !barred && (!asksFrom || !!leaves) && (!asksMarket || !!market),
    goods: codesOk && (!forBroker || (!!country && !barred)),
    deal: !!mode && !!incoterm && !!f.payment && (mode !== "sea" || !!f.bill),
    transport: !!post && fwdOk,
    broker: brokerOk,
  };
  const valid = keys.map((k) => ok[k]);

  // `appointing`: the brokerage whose appointment for this shipment was just signed, given the file as it opens (or the
  // file waits for its answer)
  const open = async (appointing?: { broker?: string; email?: string; share: boolean }) => {
    // the named place, asked once: under C and D terms where the goods arrive (the next step's place); under E and F
    // terms the supplier's invoice gives it (where the supplier hands the goods over)
    const arrival = /^[CD]/.test(incoterm) ? POSTS[post] : undefined;
    const named = arrival?.name.en ?? "";
    const exporter = forBroker ? undefined : f.exporter === "__new" ? await inviteOrg(me.actor, f.newName.trim(), f.newCountry, f.newEmail.trim()) : f.exporter;
    const forwarder = fwdPick === "__new" ? await inviteOrg(me.actor, f.fwdName.trim(), f.fwdCountry, f.fwdEmail.trim(), "forwarder") : fwdPick || undefined;
    // the broker invited: Sila e-mails it, and the file waits for it: it goes to it once it has registered and the
    // importer signed its appointment
    const waiting = appointing ? undefined : awaited || undefined;
    const to = appointing ? undefined : broker || undefined;
    // the goods' lines stand in for the invoice's until the supplier sends it; their name and kind come from the tariff
    const id = await createShipment(me.actor, {
      mode: mode!, country, from: leaves || undefined, ...(fromZone ? { freeZone: true } : {}), post, exporter, forwarder, broker: to, ...(!to && waiting ? { awaitingBroker: waiting } : {}),
      currency: f.currency, incoterm: `${incoterm} ${named}`.trim(), ...(arrival?.locode ? { termsCode: arrival.locode } : {}), codes: f.codes, value: Number(f.value) || undefined,
      // with a broker still to accept, the file is shared once they do
      // (a broker invited now: its appointment, signed once it registers, carries the consent)
      share: !arranging && (!!to || !!waiting) && f.share && (pick === "invite" || !!mandate?.shareWithCustoms), payment: (f.payment || undefined) as Payment | undefined,
      ...(f.payment === "cad" ? { collection: f.collection ?? "dp" } : {}),
      ...(mode === "sea" && f.bill ? { billKind: f.bill } : {}),
      ...(telex ? { telex: true } : {}),
      ...(drawing ? { credit: drawing.file } : {}),
      ...(f.financing && !forBroker && (f.payment === "lc" || (f.payment === "cad" && f.collection !== "da")) ? { financing: f.financing } : {}),
      ...(bulk ? { bulk: true } : {}),
      ...(mode === "land" && f.multimodal ? { multimodal: true } : {}),
      importer: forBroker ? importer : undefined,
      ...(!forBroker && f.auto ? { autoRelease: true } : {}),
      ...(optional.some((r) => asking(r.id)) ? { asked: optional.filter((r) => asking(r.id)).map((r) => r.id) } : {}),
      // the clearance left to another party: a forwarder or line on Sila by its id, a new one by its e-mail
      ...(arranging ? { clearance: { as: arranging, ...(arranging === "supplier" ? {} : { org: clrPick === "__new" ? { name: f.clrName!.trim(), email: f.clrEmail!.trim(), country: f.clrCountry! } : clrPick }) } } : {}),
    });
    if (!id) return;
    if (appointing?.email) await appointBrokerByEmail(me.actor, appointing.email, appointing.share, id);
    else if (appointing?.broker) await appointBroker(me.actor, appointing.broker, appointing.share, id);
    clearDraft(me.org.id);
    router.push(forBroker ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);
  };
  // the broker's appointment for this shipment is signed: the signature first, then the file opens and goes to them
  const submit = () => (signs || byEmail ? setSign(true) : open());

  const choice = (on: boolean) => cx("rounded-xl border px-4 py-3 text-start text-[13.5px] transition", on ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(6_18_42/0.35)] ring-2 ring-sea-400/20" : "border-line bg-surface-solid/60 hover:border-line-strong");
  const termButton = (t: { k: string; hint: Bi }) => (
    <button key={t.k} onClick={() => set({ incoterm: t.k })} className={choice(incoterm === t.k)}>
      <span className="ltr block font-medium text-fg">{t.k}</span><span className="mt-0.5 block text-[12px] text-muted">{L(forBroker ? clientVoice(t.hint) : t.hint)}</span>
    </button>
  );
  const sub = tx("Only what you know today. Dates, the port of loading, the invoice number, weights and packages come later, from the booking and the supplier's own documents.",
    "بما تعرفونه اليوم فقط. المواعيد وميناء الشحن ورقم الفاتورة والأوزان والطرود تأتي لاحقاً من الحجز ومن مستندات المورد نفسها.");
  // where documents would go if they were sent on automatically: each party, with what it uses (the parties the file
  // will name stand in under their own ids, so a new supplier or forwarder, or a broker still to accept, shows by name)
  const willShare = f.share && (mandate ? !!mandate.shareWithCustoms : signing || byEmail ? f.shareNew : false);
  const stand = (id: string, en: string, ar: string, kind: Org["kind"]) => ({ [id]: { ...(st.orgs[id] ?? {}), id, kind, short: { en, ar }, name: { en, ar } } as Org });
  const pst = { ...st, orgs: { ...st.orgs,
    ...stand("__broker", broker ? L(st.orgs[broker].short) : tx("Your broker", "مخلّصكم"), broker ? L(st.orgs[broker].short) : "مخلّصكم", "broker"),
    ...(f.exporter === "__new" ? stand("__new_supplier", f.newName.trim() || tx("Your supplier", "مورّدكم"), f.newName.trim() || "مورّدكم", "trading") : {}),
    ...(fwdPick === "__new" ? stand("__new_forwarder", f.fwdName.trim() || tx("Your forwarder", "وكيل شحنكم"), f.fwdName.trim() || "وكيل الشحن", "trading") : {}),
  } } as State;
  const pv: Shipment = { ...draft, broker: pick && pick !== "later" ? "__broker" : undefined, checklist, customs: { ...draft.customs, shared: willShare } };
  // customs and the agencies are decided once, by letting customs see the file: they get what they use either way
  const sendsTo = autoRoute(pst, pv, [pv.broker, pv.exporter, pv.forwarder].filter((o): o is string => !!o));
  const brokerName = signing ? L(st.orgs[signing]?.short ?? { en: "", ar: "" }) : byEmail ? mail : broker || awaited ? L(st.orgs[broker || awaited]?.short ?? { en: "", ar: "" }) : "";

  // each way of paying on this deal: when the supplier is paid and how the original documents reach the importer. Under
  // EXW the importer's own forwarder issues the transport document, so a bank can't take it from the supplier.
  const payHint = (k: Payment): string => {
    const exw = incoterm === "EXW" && (k === "cad" || k === "lc");
    const h = forBroker ? (k === "advance" ? tx("The client pays the supplier before the goods ship.", "يدفع العميل للمورد قبل شحن البضاعة.")
      : k === "open" ? tx("The client pays on agreed terms after the goods ship, such as 30 or 60 days.", "يدفع العميل بشروط متفق عليها بعد الشحن، كأن تكون 30 أو 60 يوماً.")
      : k === "cad" ? tx("The supplier's bank sends the original documents to the client's bank; the client pays, or accepts a draft, there and gets them.", "يرسل بنك المورد المستندات الأصلية إلى بنك العميل، فيدفع العميل أو يقبل كمبيالة لديه ويستلمها.")
      : k === "ncv" ? tx("Samples, or goods replaced free of charge: the client pays nothing. The supplier's proforma invoice states their value for customs.", "عيّنات، أو بضاعة تُستبدل مجاناً: لا يدفع العميل شيئاً، وتذكر فاتورة المورد المبدئية قيمتها للجمارك.")
      : tx("The client's bank pays the supplier when its documents meet the credit's terms.", "يدفع بنك العميل للمورد عندما تطابق مستنداته شروط الاعتماد."))
      // the heading names the supplier: the options say "the supplier"
      : k === "advance" ? tx("You pay the supplier before the goods ship; they then send you the original documents.", "تدفعون إلى المورد قبل شحن البضاعة، ثم يرسل إليكم المستندات الأصلية.")
      : k === "open" ? tx("You pay the supplier an agreed time after the goods ship, such as 30 or 60 days; they send you the original documents.", "تدفعون إلى المورد بعد الشحن بمدة متفق عليها، كأن تكون 30 أو 60 يوماً، ويرسل إليكم المستندات الأصلية.")
      : k === "cad" ? tx("The supplier's bank sends the original documents to your bank; you pay, or accept a draft, there and it hands them to you.", "يرسل بنك المورد المستندات الأصلية إلى بنككم، فتدفعون أو تقبلون كمبيالة لديه ويسلّمها إليكم.")
      : k === "ncv" ? tx("Samples, or goods replaced free of charge: you pay nothing. The supplier's proforma invoice states their value for customs.", "عيّنات، أو بضاعة تُستبدل مجاناً: لا تدفعون شيئاً، وتذكر فاتورة المورد المبدئية قيمتها للجمارك.")
      : tx("Your bank opens a letter of credit; it pays the supplier once the documents match it, then hands them to you.", "يفتح بنككم اعتماداً مستندياً، فيدفع إلى المورد عندما تطابقه المستندات ثم يسلّمها إليكم.");
    return exw ? `${h} ${forBroker ? tx("Unusual with EXW: the transport document is issued to the client's forwarder, not to the supplier.", "غير معتاد مع EXW: يصدر مستند النقل لوكيل شحن العميل لا للمورد.") : tx("Unusual with EXW: the transport document is issued to your forwarder, not to the supplier.", "غير معتاد مع EXW: يصدر مستند النقل لوكيل شحنكم لا للمورد.")}` : h;
  };

  // what this deal means for the file: who books the transport, whether a bank is in it, how the originals travel
  const means: string[] = [];
  if (incoterm) means.push(youBook(incoterm)
    ? forBroker ? tx("The client books and pays the main transport. Name its forwarder on the next step if it has one.", "يحجز العميل النقل الرئيسي ويدفعه. اذكروا وكيل شحنه في الخطوة التالية إن وُجد.")
    : tx("You book and pay the main transport. Name your forwarder on the next step if you have one.", "تحجزون أنتم النقل الرئيسي وتدفعونه. اذكروا وكيل شحنكم في الخطوة التالية إن وُجد.")
    : incoterm === "DDP" ? forBroker
      ? tx(`${upperFirst(supplier)} books and pays the transport to Kuwait, the duty and the clearance; you still file the declaration, in the client's name.`, `يحجز المورد النقل حتى الكويت ويدفعه، ويدفع الرسوم والتخليص؛ وتقدّمون أنتم البيان باسم العميل.`)
      : tx(`${upperFirst(supplier)} books and pays the transport to Kuwait, the duty and the clearance; your broker still files the declaration, in your name.`, `يحجز المورد النقل حتى الكويت ويدفعه، ويدفع الرسوم والتخليص؛ ويقدّم مخلّصكم البيان باسمكم.`)
    : tx(`${upperFirst(supplier)} books and pays the transport to Kuwait${incoterm === "CIF" || incoterm === "CIP" ? " and insures the goods" : ""}.`, `يحجز المورد النقل حتى الكويت ويدفعه${incoterm === "CIF" || incoterm === "CIP" ? " ويؤمّن البضاعة" : ""}.`));
  if (f.payment === "lc" && drawing) means.push(tx(`A further shipment under letter of credit ${drawing.ref}: no proforma invoice. ${upperFirst(supplier)} is asked at once for the documents it ships and presents under the credit, and what your other files drew on it comes off what it has left.`,
    `شحنة أخرى بموجب الاعتماد ${drawing.ref}: لا فاتورة مبدئية. ويُطلب من ${supplier} فوراً ما يشحن به ويقدّمه بموجب الاعتماد، ويُخصم مما تبقّى منه ما سُحب عليه في ملفاتكم الأخرى.`));
  else if (f.payment === "lc") means.push(forBroker ? tx("The supplier accepts the order and sends its proforma invoice; the client's bank issues the credit with it. The banks examine the supplier's documents against the credit before paying.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ويصدر بنك العميل الاعتماد بموجبها. وتفحص البنوك مستندات المورد مقابل الاعتماد قبل الدفع.") : tx("The supplier accepts the order and sends its proforma invoice; your bank issues the credit with it. The banks examine the supplier's documents against the credit before paying.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ويصدر بنككم الاعتماد بموجبها. وتفحص البنوك مستندات المورد مقابل الاعتماد قبل الدفع."));
  // the deal first under every payment: the supplier's proforma states it, and its shipping documents follow
  else if (f.payment === "cad" && f.collection === "da") means.push(forBroker ? tx("The supplier accepts the order and sends its proforma invoice; its documents then go through the banks with its collection instruction: the client's bank presents them to the client, and hands them over when it accepts the draft.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنك العميل إليه ويسلّمها عند قبوله الكمبيالة.") : tx("The supplier accepts the order and sends its proforma invoice; its documents then go through the banks with its collection instruction: your bank presents them to you, and hands them over when you accept the draft.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنككم إليكم ويسلّمها عند قبولكم الكمبيالة."));
  else if (f.payment === "cad") means.push(forBroker ? tx("The supplier accepts the order and sends its proforma invoice; its documents then go through the banks with its collection instruction: the client's bank presents them to the client, and hands them over when it pays.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنك العميل إليه ويسلّمها عند الدفع.") : tx("The supplier accepts the order and sends its proforma invoice; its documents then go through the banks with its collection instruction: your bank presents them to you, and hands them over when you pay.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم تُرسل مستنداته عبر البنوك مع تعليمات التحصيل: يقدّمها بنككم إليكم ويسلّمها عند الدفع."));
  else if (f.payment === "advance") means.push(forBroker ? tx("The supplier accepts the order and sends its proforma invoice: the client pays against it, and the supplier ships once the money is in. No bank handles the documents: the supplier sends them to the client.", "يقبل المورد الطلب ويرسل فاتورته المبدئية: يدفع العميل بموجبها، ويشحن المورد بعد وصول المبلغ. ولا يتولى أي بنك المستندات: يرسلها المورد إلى العميل.") : tx("The supplier accepts the order and sends its proforma invoice: you pay against it, and the supplier ships once the money is in. No bank handles the documents: the supplier sends them to you.", "يقبل المورد الطلب ويرسل فاتورته المبدئية: تدفعون بموجبها، ويشحن المورد بعد وصول المبلغ. ولا يتولى أي بنك المستندات: يرسلها المورد إليكم."));
  // (nothing sold: no deal comes first; the supplier sends its proforma invoice for customs with its shipping documents)
  else if (f.payment === "ncv") means.push(tx("Nothing is paid: the supplier sends its proforma invoice, stating the goods' value for customs, with its shipping documents. Customs charges duty on that value.", "لا يُدفع شيء: يرسل المورد فاتورته المبدئية التي تذكر قيمة البضاعة للجمارك مع مستندات الشحن، وتُحتسب الرسوم الجمركية على تلك القيمة."));
  else if (f.payment) means.push(forBroker ? tx("The supplier accepts the order and sends its proforma invoice, then its shipping documents. No bank handles the documents: the supplier sends them to the client.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم مستندات الشحن. ولا يتولى أي بنك المستندات: يرسلها المورد إلى العميل.") : tx("The supplier accepts the order and sends its proforma invoice, then its shipping documents. No bank handles the documents: the supplier sends them to you.", "يقبل المورد الطلب ويرسل فاتورته المبدئية، ثم مستندات الشحن. ولا يتولى أي بنك المستندات: يرسلها المورد إليكم."));
  // by sea, how the bill reaches the importer follows the form agreed
  const banks = f.payment === "lc" || f.payment === "cad";
  if (f.payment && mode === "sea" && f.bill) means.push(f.bill === "ebl"
    ? banks ? tx("The eBL passes through the banks in Sila, with nothing to courier.", "يمر سند الشحن الإلكتروني عبر البنوك في صلة دون بريد.")
      : forBroker ? tx("The eBL passes to the client in Sila, with nothing to courier.", "ينتقل سند الشحن الإلكتروني إلى العميل في صلة دون بريد.") : tx("The eBL passes to you in Sila, with nothing to courier.", "ينتقل سند الشحن الإلكتروني إليكم في صلة دون بريد.")
    : f.bill === "paper"
      ? banks ? tx("The paper originals travel through the banks.", "تمر الأصول الورقية عبر البنوك.")
        : telex ? forBroker ? tx("The supplier surrenders the originals at origin (telex release): the shipping agent releases the goods to the client without one.", "يسلّم المورد الأصول في بلد الشحن (إفراج برقي): يسلّم الوكيل الملاحي البضاعة إلى العميل دون أصل.") : tx("The supplier surrenders the originals at origin (telex release): the shipping agent releases the goods to you without one.", "يسلّم المورد الأصول في بلد الشحن (إفراج برقي): يسلّم الوكيل الملاحي البضاعة إليكم دون أصل.")
        : forBroker ? tx("The paper originals come to the client by courier.", "تصل الأصول الورقية إلى العميل بالبريد السريع.") : tx("The paper originals come to you by courier.", "تصلكم الأصول الورقية بالبريد السريع.")
      : forBroker ? tx("No originals: the goods are released to the client as named consignee.", "لا أصول: تُسلَّم البضاعة إلى العميل بصفته المرسل إليه المسمّى.") : tx("No originals: the goods are released to you as named consignee.", "لا أصول: تُسلَّم إليكم البضاعة بصفتكم المرسل إليه المسمّى."));

  if (mode === "land" && f.multimodal) means.push(tx("One multimodal bill of lading from origin covers the sea leg to the GCC port and the road leg to the border. Its originals come by courier or through the banks, not with the truck.",
    "يغطي سند شحن متعدد الوسائط واحد من بلد المنشأ الرحلة البحرية إلى الميناء الخليجي والرحلة البرية حتى المنفذ، وتصل أصوله بالبريد السريع أو عبر البنوك لا مع الشاحنة."));
  if (bulk) means.push(tx(`In bulk on a chartered vessel: the transport document is a charter party bill of lading, and ${supplier} sends a weight certificate in place of a packing list.`,
    `سائبة على سفينة مستأجرة: مستند النقل سند شحن بموجب مشارطة إيجار، ويرسل ${supplier} شهادة وزن بدل قائمة التعبئة.`));

  // where the goods were made: from the supplier's country, or (a broker opening the file, with no supplier) stated
  const originField = (
    <div className="mt-4 grid gap-1.5 sm:max-w-sm">
      <label className={cx(label, "mb-0")} htmlFor="origin">{tx("Goods made in", "بلد منشأ البضاعة")}</label>
      <select id="origin" value={country} onChange={(e) => set({ origin: e.target.value === supplierCountry && !claims ? "" : e.target.value })} className={field}>
        {!country && <option value="" disabled>{tx("Choose", "اختاروا")}</option>}
        {countriesBy(L, [HOME.country]).map(([k, n]) => <option key={k} value={k}>{L(n)}</option>)}
      </select>
      {!country && (claims || forBroker) && <p className="text-[12px] text-muted">{tx("Where the goods were made, as the supplier's invoice will state: a GCC or Arab origin is duty-free, on its certificate of origin.", "حيث صُنعت البضاعة كما ستذكر فاتورة المورد: المنشأ الخليجي أو العربي معفى من الرسوم بشهادة منشئه.")}</p>}
      {barred && <p role="alert" className="text-[12px] text-bad">{L(barred.what)} ({L(citeText(barred.cite))}).</p>}
      {group && !barred && (() => {
        // the origin's certificate, as its rule states it: the GCC's or the Arab one for duty-free entry; for other goods
        // none, the supplier's invoice stating the origin with its certification (Customs Instruction 43/2024)
        const r = group === "other" ? undefined : RULES.find((x) => x.layer === "origin" && x.type === "COO" && x.when.origin === group);
        return r ? <p className="text-[12px] text-muted">{L(r.label ?? DOC.COO.name)}: {lowerFirst(L(r.note))}.</p>
          : group === "other" ? <p className="text-[12px] text-muted">{tx("No certificate of origin: the supplier's invoice states the goods' origin and certifies it (Customs Instruction 43/2024). Where it doesn't, one is asked.", "لا شهادة منشأ: تذكر فاتورة المورد منشأ البضاعة وتصدّقه (التعليمات الجمركية 43/2024)، وإلا طُلبت شهادة.")}</p> : null;
      })()}
      {asksFrom && !barred && <div className="mt-3 grid gap-1.5">
        <label className={cx(label, "mb-0")} htmlFor="leaves">{tx("Where do the goods ship from?", "من أين تُشحن البضاعة؟")}</label>
        <select id="leaves" value={leaves} onChange={(e) => set({ leaves: e.target.value, market: undefined })} className={field}>
          {!leaves && <option value="" disabled>{tx("Choose", "اختاروا")}</option>}
          {countriesBy(L, [HOME.country]).map(([k, n]) => <option key={k} value={k}>{L(n)}</option>)}
        </select>
        {zone && <p className="text-[12px] text-muted">{tx(`From the ${zone.en}.`, `من ${zone.ar}.`)}</p>}
        {/* foreign goods in a GCC country: in its local market, or in a free zone there */}
        {asksMarket && <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
          {([["local", tx("Local market", "السوق المحلية"), tx(`Imported into ${L(COUNTRY[leaves])}, the duty paid there.`, `مستوردة إلى ${L(COUNTRY[leaves])} وسُدّدت رسومها هناك.`)],
            ["fz", tx("Free zone", "منطقة حرة"), tx(`Held in a free zone in ${L(COUNTRY[leaves])}, not imported there.`, `محفوظة في منطقة حرة في ${L(COUNTRY[leaves])} دون استيرادها.`)]] as const).map(([k, n, h]) => (
            <button key={k} onClick={() => set({ market: k })} className={choice(market === k)}>
              <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
            </button>
          ))}
        </div>}
        {/* goods from a free zone never entered the GCC: imports from outside, charged in Kuwait (the GCC customs union, item 4) */}
        {fromZone && <p className="text-[12px] text-muted">{tx("Goods from a free zone are treated as imported from outside the GCC: Kuwait charges the duty.", "تُعامل البضاعة الخارجة من منطقة حرة معاملة المستوردة من خارج دول المجلس: تُحصّل الكويت الرسوم.")}</p>}
        {/* goods made outside the GCC that leave from a GCC country entered the customs union there (GCC single point of entry) */}
        {market === "local" && <p className="text-[12px] text-muted">{tx(`The goods entered the GCC in ${L(COUNTRY[leaves])}: its customs declaration is asked. Where it shows the duty paid there, Kuwait doesn't charge it again.`, `دخلت البضاعة دول المجلس في ${L(COUNTRY[leaves])}: يُطلب بيانها الجمركي هناك. وإذا أثبت سداد الرسوم، لا تُحصّل مرة أخرى في الكويت.`)}</p>}
      </div>}
    </div>
  );
  return (
    <>
      <PageHeader title={forBroker ? tx("New file for a client", "ملف جديد لعميل") : tx("New shipment", "شحنة جديدة")} sub={sub} />
      {resumed && (
        <p className="-mt-2 mb-4 text-[13px] text-muted">{(() => {
          // what is already chosen, so the draft picked up is the one meant
          const chosen = [supplierName, f.codes.length ? L(goods) : "", mode ? (mode === "sea" ? tx("by sea", "بحراً") : mode === "air" ? tx("by air", "جواً") : tx("by road", "براً")) : "", incoterm, payName ?? ""].filter(Boolean);
          return chosen.length ? tx(`Carrying on with the shipment you started: ${chosen.join(", ")}.`, `متابعة الشحنة التي بدأتموها: ${chosen.join("، ")}.`) : tx("Carrying on with the shipment you started.", "متابعة الشحنة التي بدأتموها.");
        })()}{" "}
          <button onClick={() => { clearDraft(me.org.id); setF(empty(params.get("client") ?? "")); setStep(0); setResumed(false); }} className="font-medium text-accent-text hover:underline">{tx("Start over", "ابدأوا من جديد")}</button></p>
      )}

      <ol className={cx("mb-5 grid gap-1.5 sm:gap-2", keys.length === 4 ? "grid-cols-4" : "grid-cols-5")} aria-label={tx("Steps", "الخطوات")}>
        {keys.map((k, i) => (
          <li key={i}>
            <button disabled={i === step || !(i < step || valid.slice(0, i).every(Boolean))} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)} className="block w-full text-start disabled:cursor-default">
              <span className={cx("block h-1 rounded-full", i < step ? "bg-sea-500" : i === step ? "bg-sea-300" : "bg-line-strong")} />
              <span className={cx("mt-1.5 flex items-center gap-1 text-[12.5px]", i === step ? "font-semibold text-fg" : i < step ? "text-muted" : "text-faint")}>{i < step && <Check className="size-3.5 shrink-0 text-sea-500 max-sm:hidden" />}<span className="truncate">{L(STEP_NAME[k])}</span></span>
            </button>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Card className="p-5 sm:p-6">
          {at === "client" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("Which client is it for?", "لأي عميل؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("Clients who appointed you. Their company papers fill in the file by themselves; they sign your appointment for each shipment on its file.", "العملاء الذين فوّضوكم. تُضاف أوراق شركتهم إلى الملف تلقائياً، ويوقّعون تفويضكم لكل شحنة على ملفها.")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {clients.map((m) => <button key={m.importer} onClick={() => { set({ client: m.importer }); setNewClient(null); }} className={choice(importer === m.importer && !newClient)}><OrgLine org={st.orgs[m.importer]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{m.shareWithCustoms ? tx("Sends files to customs before arrival", "يرسل الملفات إلى الجمارك قبل الوصول") : tx("Doesn't send files to customs", "لا يرسل الملفات إلى الجمارك")}</span></button>)}
                  <button onClick={() => { set({ client: "" }); setNewClient(newClient ?? { name: "", email: "" }); }} className={choice(!!newClient)}>
                    <span className="font-medium text-fg">{tx("A new client", "عميل جديد")}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">{tx("Invite them to register and appoint you", "ادعوهم إلى التسجيل وتفويضكم")}</span>
                  </button>
                </div>
                {newClient && (invitedClient ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-[13.5px] text-muted">{tx(`Sila e-mailed ${invitedClient.name} the invitation. Once they register and appoint you, open the file for them here. To reach them faster, send them the link yourself:`, `أرسلت صلة الدعوة إلى ${invitedClient.name} بالبريد. بعد أن يسجّلوا ويفوّضوكم، افتحوا الملف لهم من هنا. لتصلهم أسرع، أرسلوا لهم الرابط بأنفسكم:`)}</p>
                    <InvitationLink st={st} from={me.org.id} org={invitedClient.org} />
                  </div>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                    <div><label className={label} htmlFor="nc-name">{tx("Company name", "اسم الشركة")}</label><input id="nc-name" autoComplete="off" value={newClient.name} onChange={(e) => setNewClient({ ...newClient, name: e.target.value })} className={field} /></div>
                    <div><label className={label} htmlFor="nc-email">{tx("Their e-mail", "بريدهم")}</label><input id="nc-email" type="email" autoComplete="off" value={newClient.email} onChange={(e) => setNewClient({ ...newClient, email: e.target.value })} className={cx(field, "ltr")} /></div>
                    <button disabled={!newClient.name.trim() || !isEmail(newClient.email)} onClick={async () => { const org = await inviteClient(me.actor, newClient.name, newClient.email); if (org) setInvitedClient({ org, name: newClient.name.trim() }); }} className={btn.primary}>{tx("Send the invitation", "أرسلوا الدعوة")}</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {at === "supplier" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{forBroker && clientName ? tx(`Who is ${owns(clientName)} supplier?`, `من مورّد ${clientName}؟`) : tx("Who is your supplier?", "من مورّدكم؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{forBroker ? tx("The company selling them the goods. They get one request for exactly the documents this shipment needs.", "الشركة التي تبيعهم البضاعة. يصلها طلب واحد بالمستندات التي تحتاجها هذه الشحنة تحديداً.") : tx("The company selling you the goods. They get one request for exactly the documents this shipment needs.", "الشركة التي تبيعكم البضاعة. يصلها طلب واحد بالمستندات التي تحتاجها هذه الشحنة بالضبط.")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {suppliers.map((o) => (
                    <button key={o.id} onClick={() => set({ exporter: o.id, origin: "", leaves: "", market: undefined })} className={choice(f.exporter === o.id)}>
                      <OrgLine org={o} className="font-medium text-fg" />
                      <span className="mt-0.5 block text-[12px] text-muted">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}{usual.has(o.id) ? (forBroker ? tx(" · shipped with them before", " · سبق الشحن معهم") : tx(" · you've shipped with them", " · شحنتم معهم من قبل")) : ""}{o.member ? "" : tx(" · not on Sila yet", " · غير مسجّل في صلة بعد")}</span>
                      {!o.member && o.email && <span className="ltr mt-0.5 block truncate text-[12px] text-faint">{o.email}</span>}
                    </button>
                  ))}
                  <button onClick={() => set({ exporter: "__new", origin: "", leaves: "", market: undefined })} className={choice(f.exporter === "__new")}>
                    <span className="font-medium text-fg">{tx("A new supplier", "مورد جديد")}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">{tx("They get a secure link; no account needed", "يصلهم رابط آمن دون حاجة إلى حساب")}</span>
                  </button>
                </div>
                {f.exporter === "__new" && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div><label className={label} htmlFor="new-name">{tx("Supplier's company name", "اسم شركة المورد")}</label><input id="new-name" autoComplete="off" value={f.newName} onChange={(e) => set({ newName: e.target.value })} className={field} /></div>
                    <div><label className={label} htmlFor="new-email">{tx("Their e-mail", "بريدهم")}</label><input id="new-email" autoComplete="off" value={f.newEmail} onChange={(e) => set({ newEmail: e.target.value })} className={field} placeholder="export@supplier.com" /></div>
                    <div><label className={label} htmlFor="new-country">{tx("Country", "الدولة")}</label><select id="new-country" value={f.newCountry} onChange={(e) => set({ newCountry: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L, [HOME.country]).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                  </div>
                )}
                {f.exporter && originField}
              </div>
            </div>
          )}

          {at === "goods" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{forBroker ? tx("What are they importing?", "ماذا يستورد العميل؟") : tx("What are you importing?", "ماذا تستوردون؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("Pick the goods in Kuwait's customs tariff: search, or browse it by category. The approvals and documents they need follow from the lines.", "اختاروا البضاعة في التعرفة الجمركية الكويتية بالبحث أو بالتصفح حسب الفئة، وتتبع البنودَ الموافقاتُ والمستندات التي تحتاجها.")}</p>
                <div className="mt-3"><GoodsPicker codes={f.codes} onChange={(codes) => set({ codes })} label={f.codes.length ? tx("Add more goods", "أضيفوا بضاعة أخرى") : tx("Find the goods", "ابحثوا عن البضاعة")} /></div>
                {forBroker && originField}
              </div>
              <div className="max-w-sm"><label className={label} htmlFor="value">{tx("Approximate value, if you know it", "القيمة التقريبية، إن كنتم تعرفونها")}</label><div className="flex gap-2"><select value={f.currency} onChange={(e) => set({ currency: e.target.value })} className={cx(field, "w-24")} aria-label={tx("Currency", "العملة")}>{currencies().map((c) => <option key={c}>{c}</option>)}</select><input id="value" value={f.value} onChange={(e) => set({ value: e.target.value })} inputMode="numeric" className={field} /></div></div>
            </div>
          )}

          {at === "deal" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("How do the goods travel?", "كيف تُنقل البضاعة؟")}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MODES.map(({ k, icon: Icon, name }) => (
                    <button key={k} onClick={() => set({ mode: k })} className={cx(choice(f.mode === k), "inline-flex items-center gap-2 py-2.5")}><Icon className="size-4" />{L(name)}</button>
                  ))}
                </div>
              </div>
              {mode && <>
                <div>
                  <h2 className="text-[17px] font-semibold">{tx("Delivery terms", "شروط التسليم")}</h2>
                  <p className="mt-1 text-[13px] text-muted">{forBroker ? tx("As on the supplier's proforma or the client's contract (Incoterms 2020). They decide who books and pays the transport.", "كما في فاتورة المورد المبدئية أو عقد العميل (إنكوترمز 2020)، وتحدد من يحجز النقل ويدفعه.") : tx("As on the supplier's proforma or your contract (Incoterms 2020). They decide who books and pays the transport.", "كما في فاتورة المورد المبدئية أو عقدكم (إنكوترمز 2020)، وتحدد من يحجز النقل ويدفعه.")}</p>
                  <h3 className="mt-4 text-[13px] font-semibold text-muted">{forBroker ? tx(`${clientName} books the transport`, "يحجز العميل النقل") : tx("You book the transport", "تحجزون أنتم النقل")}</h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">{terms.filter((t) => youBook(t.k)).map(termButton)}</div>
                  <h3 className="mt-4 text-[13px] font-semibold text-muted">{tx("The supplier books the transport", "يحجز المورد النقل")}</h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">{terms.filter((t) => !youBook(t.k)).map(termButton)}</div>
                </div>
                {incoterm && <div>
                  <h2 className="text-[17px] font-semibold">{forBroker ? tx(`How does ${clientName} pay its supplier?`, "كيف يدفع العميل لمورّده؟") : tx(`How do you pay ${supplier}?`, `كيف تدفعون إلى ${supplier}؟`)}</h2>
                  <p className="mt-1 text-[13px] text-muted">{forBroker ? tx("It decides when the supplier is paid and how the original documents reach the client.", "يحدد متى يُدفع للمورد وكيف تصل المستندات الأصلية إلى العميل.") : tx("It decides when the supplier is paid and how the original documents reach you.", "يحدد متى يُدفع للمورد وكيف تصلكم المستندات الأصلية.")}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {PAYMENTS.map((p) => (
                      <button key={p.k} onClick={() => set({ payment: p.k })} className={choice(f.payment === p.k)}>
                        <span className="block font-medium text-fg">{L(p.name)}</span><span className="mt-0.5 block text-[12px] text-muted">{payHint(p.k)}</span>
                      </button>
                    ))}
                  </div>
                  {/* under a credit: a new one, or a further shipment under one already issued that allows partial shipments (UCP 600 Art. 31 a) */}
                  {f.payment === "lc" && credits.length > 0 && <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => set({ credit: "" })} className={cx(choice(!drawing), "flex-1 basis-56")}>
                      <span className="block font-medium text-fg">{tx("A new letter of credit", "اعتماد مستندي جديد")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("Your bank issues it against the supplier's proforma invoice.", "يصدره بنككم مقابل فاتورة المورد المبدئية.")}</span>
                    </button>
                    {credits.map((k) => (
                      <button key={k.file} onClick={() => set({ credit: k.file })} className={cx(choice(drawing?.file === k.file), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{tx(`Under letter of credit ${k.ref}`, `بموجب الاعتماد ${k.ref}`)}</span><span className="mt-0.5 block text-[12px] text-muted">{tx(`Already issued, first drawn on ${k.file}: it allows partial shipments.`, `صادر بالفعل، وسُحب أولاً على ${k.file}: ويجيز الشحن الجزئي.`)}</span>
                      </button>
                    ))}
                  </div>}
                  {/* a collection is against payment or against acceptance of a draft (URC 522) */}
                  {f.payment === "cad" && <div className="mt-3 flex flex-wrap gap-2">
                    {([["dp", tx("Against payment (D/P)", "مقابل الدفع (D/P)"), forBroker ? tx("The client pays, then the bank hands over the documents.", "يدفع العميل ثم يسلّمه البنك المستندات.") : tx("You pay, then your bank hands over the documents.", "تدفعون ثم يسلّمكم بنككم المستندات.")],
                      ["da", tx("Against acceptance (D/A)", "مقابل القبول (D/A)"), forBroker ? tx("The client accepts a draft payable later, and gets the documents then.", "يقبل العميل كمبيالة تُدفع لاحقاً ويستلم المستندات عندها.") : tx("You accept a draft payable later, and get the documents then.", "تقبلون كمبيالة تُدفع لاحقاً وتستلمون المستندات عندها.")]] as const).map(([k, n, h]) => (
                      <button key={k} onClick={() => set({ collection: k })} className={cx(choice((f.collection ?? "dp") === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                  {/* paid through the banks against payment: the importer's bank may finance it (the bank decides) */}
                  {!forBroker && (f.payment === "lc" || (f.payment === "cad" && (f.collection ?? "dp") === "dp")) && <div className="mt-4">
                    <h3 className="text-[14px] font-semibold">{tx("Does your bank finance it?", "هل يموّلها بنككم؟")}</h3>
                    {/* (chosen once, with the file: the owner, 3 November) */}
                    <p className="mt-0.5 text-[12.5px] text-muted">{tx("Chosen now, with the file: it stays as chosen.", "يُختار الآن مع الملف، ويبقى كما اخترتموه.")}</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      {([["", tx("Not financed", "دون تمويل"), tx("You pay the bank for the documents.", "تدفعون للبنك قيمة المستندات.")],
                        ["trust_receipt", tx("Import loan against a trust receipt", "قرض استيراد مقابل إيصال أمانة"), tx("The bank pays, releases the documents against your trust receipt, and you repay later.", "يدفع البنك، ويفرج عن المستندات مقابل إيصال الأمانة، وتسدّدون لاحقاً.")],
                        ["murabaha", tx("Murabaha", "مرابحة"), tx("The bank buys the goods and sells them to you, payable later.", "يشتري البنك البضاعة ويبيعها لكم بثمن مؤجل.")]] as const).map(([k, n, h]) => (
                        <button key={k} onClick={() => set({ financing: k })} className={choice((f.financing ?? "") === k)}>
                          <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                        </button>
                      ))}
                    </div>
                  </div>}
                </div>}
                {/* by road, the truck's own consignment note, or one multimodal bill from origin (by sea to a GCC port, then by truck: UCP 600 Art. 19) */}
                {mode === "land" && incoterm && f.payment && <div>
                  <h2 className="text-[17px] font-semibold">{tx("Which transport document?", "أي مستند نقل؟")}</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {([[false, tx("Road consignment note (CMR)", "سند النقل البري (CMR)"), tx("The truck's own document, from wherever it is loaded.", "مستند الشاحنة نفسها، من حيث تُحمَّل.")],
                      [true, tx("Multimodal bill of lading", "سند الشحن متعدد الوسائط"), tx("One bill from origin: by sea to a GCC port, then on by truck. Usually a FIATA FBL.", "سند شحن واحد من بلد المنشأ: بحراً إلى ميناء خليجي ثم بالشاحنة. وغالباً سند شحن فياتا FBL.")]] as const).map(([k, n, h]) => (
                      <button key={String(k)} onClick={() => set({ multimodal: k })} className={choice(!!f.multimodal === k)}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>
                </div>}
                {/* by sea, the bill the buyer and seller agreed on: whoever books the transport asks the carrier for it */}
                {mode === "sea" && incoterm && f.payment && <div>
                  <h2 className="text-[17px] font-semibold">{tx("Which transport document?", "أي مستند نقل؟")}</h2>
                  <p className="mt-1 text-[13px] text-muted">{youBook(incoterm)
                    ? forBroker ? tx("As agreed with the supplier. The client asks the carrier or its forwarder for it when booking.", "كما اتُّفق مع المورد، ويطلبه العميل من الناقل أو وكيل شحنه عند الحجز.") : tx("As agreed with the supplier. You ask the carrier or your forwarder for it when booking.", "كما اتُّفق مع المورد، وتطلبونها من الناقل أو وكيل شحنكم عند الحجز.")
                    : tx(`As agreed with ${supplier}, who asks its carrier for it.`, `كما اتُّفق مع ${supplier}، ويطلبه المورد من ناقله.`)}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {billChoices().map((k) => (
                      <button key={k.k} onClick={() => set({ bill: k.k })} className={choice(f.bill === k.k)}>
                        <span className="block font-medium text-fg">{L(k.name)}</span><span className="mt-0.5 block text-[12px] text-muted">{L(billHint(k.k, f.payment || undefined))}</span>
                      </button>
                    ))}
                  </div>
                  {/* a paper bill: the goods in containers under the line's bill, or in bulk on a chartered vessel under a charter party bill (UCP 600 Art. 22) */}
                  {f.bill === "paper" && <div className="mt-3 flex flex-wrap gap-2">
                    {([[false, tx("In containers", "في حاويات"), tx("The shipping line's bill of lading.", "سند شحن الخط الملاحي.")],
                      [true, tx("In bulk, on a chartered vessel", "سائبة على سفينة مستأجرة"), tx("Grain, cement, steel: a charter party bill of lading, and no containers.", "حبوب أو إسمنت أو حديد: سند شحن بموجب مشارطة إيجار، ولا حاويات.")]] as const).map(([k, n, h]) => (
                      <button key={String(k)} onClick={() => set({ bulk: k })} className={cx(choice(!!f.bulk === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                  {/* a paper bill no bank holds title through: its originals couriered, or surrendered at origin as agreed */}
                  {f.bill === "paper" && !banks && <div className="mt-3 flex flex-wrap gap-2">
                    {([[false, tx("Originals by courier", "الأصول بالبريد السريع"), forBroker ? tx("The supplier sends the client the originals.", "يرسل المورد الأصول إلى العميل.") : tx("The supplier sends you the originals.", "يرسل المورد إليكم الأصول.")],
                      [true, tx("Telex release", "إفراج برقي"), tx("The supplier surrenders the originals at origin; none travel.", "يسلّم المورد الأصول في بلد الشحن، ولا يُرسل أي أصل.")]] as const).map(([k, n, h]) => (
                      <button key={String(k)} onClick={() => set({ telex: k })} className={cx(choice(!!f.telex === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                </div>}
                {means.length > 0 && (
                  <div className="rounded-xl bg-ice-100/70 px-4 py-4">
                    <h3 className="text-[14px] font-semibold">{tx("What this means for the file", "أثر ذلك على الملف")}</h3>
                    <ul className="mt-2 space-y-1.5 text-[13.5px] text-fg">{means.map((m) => <li key={m} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{m}</li>)}</ul>
                  </div>
                )}
              </>}
            </div>
          )}

          {at === "transport" && mode && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("Where the goods arrive", "أين تصل البضاعة")}</h2>
                <div className="mt-3 max-w-sm"><label className={label} htmlFor="post">{tx("Arriving at", "مكان الوصول")}</label><select id="post" value={post} onChange={(e) => set({ post: e.target.value })} className={field}>{!post && <option value="" disabled>{tx("Choose", "اختاروا")}</option>}{posts.map(([k, p]) => <option key={k} value={k}>{L(p.name)}</option>)}</select></div>
                <p className="mt-2 text-[12px] text-faint">{youBook(incoterm) && forBroker
                  ? tx(`Dates and where the goods leave from come with the booking: ${owns(clientName)} forwarder adds them to the file, and the ${L(transportDoc(mode, f.bill))} confirms them.`, `تأتي المواعيد ومكان المغادرة مع الحجز: يضيفها وكيل شحن ${clientName} إلى الملف، ويؤكدها ${L(transportDoc(mode, f.bill))}.`)
                  : youBook(incoterm)
                  ? tx(`Dates and where the goods leave from come with the booking: your forwarder adds them to the file, and the ${L(transportDoc(mode, f.bill))} confirms them.`, `تأتي المواعيد ومكان المغادرة مع الحجز: يضيفها وكيل شحنكم إلى الملف، ويؤكدها ${L(transportDoc(mode, f.bill))}.`)
                  : tx(`Dates and where the goods leave from come with the booking: ${supplier} or its forwarder adds them to the file, and the ${L(transportDoc(mode, f.bill))} confirms them.`, `تأتي المواعيد ومكان المغادرة مع الحجز: يضيفها ${supplier} أو وكيل شحنه إلى الملف، ويؤكدها ${L(transportDoc(mode, f.bill))}.`)}</p>
              </div>
              {youBook(incoterm) && <div className="max-w-sm">
                <label className={label} htmlFor="forwarder">{forBroker ? tx(`${owns(clientName)} forwarder, if it has booked one`, `وكيل شحن ${clientName}، إن كان قد حجز معه`) : tx("Your forwarder, if you've booked one", "وكيل شحنكم، إن كنتم قد حجزتم معه")}</label>
                <select id="forwarder" value={f.forwarder} onChange={(e) => set({ forwarder: e.target.value })} className={field}><option value="">{tx("None, or not yet", "لا يوجد، أو ليس بعد")}</option>{forwarders.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}<option value="__new">{tx("A new forwarder", "وكيل شحن جديد")}</option></select>
                <p className="mt-1 text-[12px] text-faint">{tx(`They get their own request for ${fwdAsk(mode)}.`, `يصلهم طلب خاص بـ${fwdAsk(mode)}.`)}</p>
                {f.forwarder === "__new" && <div className="mt-2 grid gap-2">
                  <div><label className={label} htmlFor="fwd-name">{tx("Forwarder's company name", "اسم شركة وكيل الشحن")}</label><input id="fwd-name" autoComplete="off" value={f.fwdName} onChange={(e) => set({ fwdName: e.target.value })} className={field} /></div>
                  <div><label className={label} htmlFor="fwd-email">{tx("Their e-mail", "بريدهم")}</label><input id="fwd-email" autoComplete="off" type="email" value={f.fwdEmail} onChange={(e) => set({ fwdEmail: e.target.value })} className={cx(field, "ltr")} placeholder="ops@forwarder.com" /></div>
                  <div><label className={label} htmlFor="fwd-country">{tx("Country", "الدولة")}</label><select id="fwd-country" value={f.fwdCountry} onChange={(e) => set({ fwdCountry: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                </div>}
              </div>}
            </div>
          )}

          {at === "broker" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("Who arranges the customs clearance?", "من يرتّب التخليص الجمركي؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("A licensed customs broker prepares the declaration from the file and files it in the customs system. You appoint yours, or leave it to whoever arranges the clearance for you: they name the broker, and you sign its appointment.", "يُعدّ مخلّص جمركي مرخّص البيان من الملف ويقدّمه في النظام الجمركي. فوّضوا مخلّصكم، أو اتركوا ذلك لمن يرتّب لكم التخليص: يسمّي المخلّص، وتوقّعون تفويضه.")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {brokers.map((m) => <button key={m.broker} onClick={() => set({ broker: m.broker })} className={choice(pick === m.broker)}><OrgLine org={st.orgs[m.broker]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{tx("Your broker: you sign their appointment as you open the file; it goes to them once they accept", "مخلّصكم: توقّعون تفويضه عند فتح الملف، ويصله عند قبوله")}</span></button>)}
                  {ownBrokers.map((m) => <button key={m.broker} onClick={() => set({ broker: `sign:${m.broker}` })} className={choice(pick === `sign:${m.broker}`)}><OrgLine org={st.orgs[m.broker]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{m.state === "pending" && m.invitedBy === m.broker ? tx("They invited you: you sign their appointment as you open the file; it goes to them once they accept", "دعاكم: توقّعون تفويضه عند فتح الملف، ويصله عند قبوله") : m.state === "pending" ? tx("Registered: you sign their appointment as you open the file; it goes to them once they accept", "سجّل في صلة: توقّعون تفويضه عند فتح الملف، ويصله عند قبوله") : tx("Your broker before: you sign a new appointment as you open the file; it goes to them once they accept", "مخلّصكم سابقاً: توقّعون تفويضاً جديداً عند فتح الملف، ويصله عند قبوله")}</span></button>)}
                  {invited.map((m) => <button key={m.broker} onClick={() => set({ broker: `wait:${m.broker}` })} className={choice(pick === `wait:${m.broker}`)}><span className="block font-medium text-fg">{L(st.orgs[m.broker].short)}</span><span className="mt-0.5 block text-[12px] text-muted">{m.state === "requested" ? tx("Asked: the file goes to them once they accept", "طُلب: يصله الملف عند قبوله") : tx("Invited, not on Sila yet: the file waits for them", "مدعو ولم يسجّل في صلة بعد: ينتظره الملف")}</span></button>)}
                  <button onClick={() => set({ broker: "invite" })} className={choice(pick === "invite")}><span className="block font-medium text-fg">{brokers.length || ownBrokers.length || invited.length ? tx("Add another broker", "أضيفوا مخلّصاً آخر") : tx("Add my broker", "أضيفوا مخلّصكم")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("By their e-mail: you sign their appointment as you open the file, and Sila finds them on Sila or invites them", "ببريدهم: توقّعون تفويضهم عند فتح الملف، وتجدهم صلة فيها أو تدعوهم")}</span></button>
                  <button onClick={() => set({ broker: "later" })} className={choice(pick === "later")}><span className="block font-medium text-fg">{tx("Choose later", "اختاروا لاحقاً")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("From the file, before the goods arrive", "من الملف، قبل وصول البضاعة")}</span></button>
                </div>
                <h3 className="mt-5 text-[13px] font-semibold text-muted">{tx("Or another party arranges it", "أو يرتّبه طرف آخر")}</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <button onClick={() => set({ broker: "arr:forwarder", clrOrg: "" })} className={choice(arranging === "forwarder")}><span className="block font-medium text-fg">{tx("Your forwarder", "وكيل شحنكم")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("It collects the delivery order and has the goods cleared and delivered: it names the broker", "يستلم إذن التسليم ويتولى تخليص البضاعة وتوصيلها: يسمّي المخلّص")}</span></button>
                  {mode === "sea" && <button onClick={() => set({ broker: "arr:line", clrOrg: "" })} className={choice(arranging === "line")}><span className="block font-medium text-fg">{tx("The shipping line or its agent", "الخط الملاحي أو وكيله")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("Door delivery: the line has the goods cleared and delivered, and names the broker", "التوصيل إلى المستودع: يتولى الخط تخليص البضاعة وتوصيلها ويسمّي المخلّص")}</span></button>}
                  {/^D/.test(incoterm) && <button onClick={() => set({ broker: "arr:supplier" })} className={choice(arranging === "supplier")}><span className="block font-medium text-fg">{tx("The supplier", "المورد")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx(`Delivering under ${incoterm}, it has the goods cleared here through its forwarder, and names the broker`, `يسلّم بموجب ${incoterm}، فيتولى تخليص البضاعة هنا عبر وكيل شحنه، ويسمّي المخلّص`)}</span></button>}
                </div>
                {(arranging === "forwarder" || arranging === "line") && (
                  <div className="mt-3 max-w-sm space-y-2">
                    <label className={label} htmlFor="clr-org">{arranging === "forwarder" ? tx("Your forwarder", "وكيل شحنكم") : tx("The shipping line or its agent", "الخط الملاحي أو وكيله")}</label>
                    <select id="clr-org" value={clrPick} onChange={(e) => set({ clrOrg: e.target.value })} className={field}>
                      <option value="" disabled>{tx("Choose", "اختاروا")}</option>
                      {(arranging === "forwarder" ? forwarders : carriers).map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
                      <option value="__new">{arranging === "forwarder" ? tx("A new forwarder", "وكيل شحن جديد") : tx("Another line or agent", "خط أو وكيل آخر")}</option>
                    </select>
                    {clrPick === "__new" && <>
                      <div><label className={label} htmlFor="clr-name">{tx("Company name", "اسم الشركة")}</label><input id="clr-name" autoComplete="off" value={f.clrName ?? ""} onChange={(e) => set({ clrName: e.target.value })} className={field} /></div>
                      <div><label className={label} htmlFor="clr-email">{tx("Their e-mail", "بريدهم")}</label><input id="clr-email" autoComplete="off" type="email" value={f.clrEmail ?? ""} onChange={(e) => set({ clrEmail: e.target.value })} className={cx(field, "ltr")} /></div>
                      <div><label className={label} htmlFor="clr-country">{tx("Country", "الدولة")}</label><select id="clr-country" value={f.clrCountry ?? ""} onChange={(e) => set({ clrCountry: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                    </>}
                    <p className="text-[12px] text-faint">{tx("They get their own link to name the broker; no account needed.", "يصلهم رابط خاص لتسمية المخلّص دون حاجة إلى حساب.")}</p>
                  </div>
                )}
                {/* the same consent as with a broker already appointed: signed into the new appointment, for this file and the next */}
                {(!!signing || byEmail) && (
                  <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                    <input type="checkbox" checked={f.shareNew} onChange={(e) => set({ shareNew: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                    <span><span className="font-medium text-fg">{tx("Let customs see the file before the goods arrive", "اسمحوا للجمارك برؤية الملف قبل وصول البضاعة")}</span>
                      <span className="block text-[12.5px] text-muted">{agenciesOn() ? tx("Customs officers and the agencies that approve these goods see it, with the documents each uses, before arrival, once the broker accepts. You see every time customs opens it.", "يطّلع عليه موظفو الجمارك والجهات التي تعتمد هذه البضاعة، مع المستندات التي تستخدمها كل جهة، قبل الوصول، بعد قبول المخلّص. وتطّلعون على كل مرة تفتحه فيها الجمارك.")
                        : tx("Customs officers see it, with the documents they use, before arrival, once the broker accepts. You see every time customs opens it.", "يطّلع عليه موظفو الجمارك، مع المستندات التي يستخدمونها، قبل الوصول، بعد قبول المخلّص. وتطّلعون على كل مرة تفتحه فيها الجمارك.")}</span></span>
                  </label>
                )}
                {pick === "invite" && (
                  <div className="mt-3 max-w-sm">
                    <div><label className={label} htmlFor="ib-email">{tx("Their e-mail", "بريدهم")}</label><input id="ib-email" autoComplete="off" type="email" value={f.ibEmail} onChange={(e) => set({ ibEmail: e.target.value })} className={cx(field, "ltr")} /></div>
                  </div>
                )}
              </div>
              {mandate && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                  <input type="checkbox" checked={f.share && mandate.shareWithCustoms} disabled={!mandate.shareWithCustoms} onChange={(e) => set({ share: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                  <span><span className="font-medium text-fg">{tx("Let customs see the file before the goods arrive", "اسمحوا للجمارك برؤية الملف قبل وصول البضاعة")}</span>
                    <span className="block text-[12.5px] text-muted">{mandate.shareWithCustoms ? (agenciesOn() ? tx("Customs officers and the agencies that approve these goods see it, with the documents each uses, before arrival. You see every time customs opens it.", "يطّلع عليه موظفو الجمارك والجهات التي تعتمد هذه البضاعة، مع المستندات التي تستخدمها كل جهة، قبل الوصول، وتطّلعون على كل مرة تفتحه فيها الجمارك.")
                      : tx("Customs officers see it, with the documents they use, before arrival. You see every time customs opens it.", "يطّلع عليه موظفو الجمارك، مع المستندات التي يستخدمونها، قبل الوصول، وتطّلعون على كل مرة تفتحه فيها الجمارك.")) : tx("Turn on sharing in your broker appointment first.", "فعّلوا المشاركة في تفويض المخلّص أولاً.")}</span></span>
                </label>
              )}
            </div>
          )}

          {step === last && <div className="mt-6">
              <div className="rounded-xl bg-ice-100/70 px-4 py-4">
                <h3 className="text-[14px] font-semibold">{tx("What happens when you open it", "ما الذي يحدث عند فتح الملف")}</h3>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-fg">
                  {/* the order first; under a credit the supplier's proforma follows, and what it ships and presents follows the credit */}
                  {forBroker ? <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx(`${clientName} names its supplier, which then gets one request for ${fromSupplier} document${fromSupplier === 1 ? "" : "s"} from them.`, `يسمّي العميل مورّده، فيصل المورّدَ طلبٌ واحد فيه ${arDocs(fromSupplier)}.`)}</li>
                  : f.payment === "lc" ? <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx(`${forBroker ? "The" : "Your"} supplier${supplierName ? `, ${supplierName},` : ""} is sent the order now; once it accepts, it is asked for its proforma invoice, and for its ${fromSupplier - 1} other documents once the letter of credit is in.`, `يُرسل الطلب إلى ${forBroker ? "المورد" : "مورّدكم"}${supplierName ? ` ${supplierName}` : ""} الآن، وبعد قبوله تُطلب منه فاتورته المبدئية، ومستنداته الأخرى (${arDocs(fromSupplier - 1)}) بعد ورود الاعتماد المستندي.`)}</li>
                  : f.payment === "advance" ? <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx(`Your supplier${supplierName ? `, ${supplierName},` : ""} is sent the order now; once it accepts, it is asked for its proforma invoice, and for its shipping documents once your payment reaches it.`, `يُرسل الطلب إلى مورّدكم${supplierName ? ` ${supplierName}` : ""} الآن، وبعد قبوله تُطلب منه فاتورته المبدئية، ومستندات الشحن بعد وصول دفعتكم إليه.`)}</li>
                  : <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx(`Your supplier${supplierName ? `, ${supplierName}${supplierEmail ? ` (${supplierEmail})` : ""},` : ""} is sent the order now; once it accepts, it is asked for its proforma invoice, and for its ${fromSupplier - 1} other document${fromSupplier - 1 === 1 ? "" : "s"}${f.payment === "cad" ? " and its collection instruction" : ""} once that is in.`, `يُرسل الطلب إلى مورّدكم${supplierName ? ` ${supplierName}${supplierEmail ? ` (${supplierEmail})` : ""}` : ""} الآن، وبعد قبوله تُطلب منه فاتورته المبدئية، ومستنداته الأخرى (${arDocs(fromSupplier - 1)})${f.payment === "cad" ? " وتعليمات التحصيل" : ""} بعد ورودها.`)}</li>}
                  {/* the importer's forwarder books once the deal stands: after the proforma, the credit, or the payment in advance */}
                  {fwdName && mode && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{f.payment === "lc" ? tx(`The forwarder, ${fwdName}, is asked for ${fwdAsk(mode)} once the letter of credit is in.`, `يُطلب من وكيل الشحن ${fwdName} ${fwdAsk(mode)} بعد ورود الاعتماد المستندي.`)
                    : f.payment === "advance" ? tx(`The forwarder, ${fwdName}, is asked for ${fwdAsk(mode)} once your payment reaches the supplier.`, `يُطلب من وكيل الشحن ${fwdName} ${fwdAsk(mode)} بعد وصول دفعتكم إلى المورد.`)
                    : tx(`The forwarder, ${fwdName}, is asked for ${fwdAsk(mode)} once the supplier's proforma invoice is in.`, `يُطلب من وكيل الشحن ${fwdName} ${fwdAsk(mode)} بعد ورود فاتورة المورد المبدئية.`)}</li>}
                  {/* an eBL: who it passes through registers from its link (policy: mustRegister); everyone else works from links */}
                  {mode === "sea" && f.bill === "ebl" && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{f.payment === "lc" || f.payment === "cad"
                    ? tx("The bill of lading is electronic: the supplier, whoever issues the bill, both banks and the shipping agent register on Sila from their links before they take part.", "سند الشحن إلكتروني: يسجّل المورد ومُصدِر سند الشحن والبنكان والوكيل الملاحي في صلة من روابطهم قبل أن يشاركوا.")
                    : tx("The bill of lading is electronic: the supplier, whoever issues the bill and the shipping agent register on Sila from their links before they take part.", "سند الشحن إلكتروني: يسجّل المورد ومُصدِر سند الشحن والوكيل الملاحي في صلة من روابطهم قبل أن يشاركوا.")}</li>}
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{forBroker ? tx(`${owns(clientName)} company papers come from their account; nothing to send for them. ${clientName} signs your appointment for this shipment on the file.`, "أوراق شركة العميل من حسابه، ولا حاجة لإرسالها. ويوقّع العميل تفويضكم لهذه الشحنة على الملف.") : tx(`Your company papers come from your account${mandate || signing ? ", and the broker's appointment fills itself" : ""}; nothing to send for them.`, `أوراق شركتكم من حسابكم${mandate || signing ? "، وتفويض المخلّص يكتمل تلقائياً" : ""}، ولا حاجة لإرسالها.`)}</li>
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{forBroker
                    ? tx(`${clientName} sees the file and every step; you prepare the declaration from the checked documents.`, "يرى العميل الملف وكل خطوة، وتُعدّون أنتم البيان من المستندات المفحوصة.")
                    : signing ? tx(`You sign ${owns(brokerName)} appointment; once they accept, they get your company papers and this file.`, `توقّعون تفويض ${brokerName}، وعند قبوله تصله أوراق شركتكم وهذا الملف.`)
                    : byEmail ? tx(`You sign the appointment of the brokerage at ${brokerName}. Sila e-mails them an invitation; once they register, it waits for their answer, and this file goes to them when they accept.`, `توقّعون تفويض مكتب التخليص صاحب البريد ${brokerName}. ترسل صلة إليه دعوة، وعند تسجيله ينتظر التفويض ردّه، ويصله هذا الملف عند قبوله.`)
                    : arranging ? (() => {
                        const who = arranging === "supplier" ? supplier : clrPick === "__new" && f.clrName?.trim() ? f.clrName.trim() : clrPick && clrPick !== "__new" ? L(st.orgs[clrPick]?.short ?? { en: "", ar: "" })
                          : arranging === "line" ? tx("the shipping line or its agent", "الخط الملاحي أو وكيله") : tx("your forwarder", "وكيل شحنكم");
                        return tx(`${upperFirst(who)} is asked to name the customs broker; you sign its appointment once it does, and the broker gets the file when it accepts.`, `يُطلب من ${who} تسمية المخلّص الجمركي، وتوقّعون تفويضه عندها، ويصل الملف إلى المخلّص عند قبوله.`);
                      })()
                    : pick === "invite" ? tx("Give the brokerage's e-mail.", "اذكروا البريد الإلكتروني لمكتب التخليص.")
                    : awaited ? tx(`The file waits for ${brokerName}.`, `ينتظر الملف ${brokerName}.`)
                    : broker ? tx(`You sign ${owns(brokerName)} appointment for this shipment; once they accept, they get the file and prepare the declaration from the checked documents.`, `توقّعون تفويض ${brokerName} لهذه الشحنة، وعند قبوله يصله الملف ويُعدّ البيان من المستندات المفحوصة.`)
                    : !pick ? tx("Choose which of your brokers clears it.", "اختاروا أيّ مخلّصيكم يخلّصها.")
                    : tx("No broker yet: choose one from the file before the goods arrive.", "لا مخلّص بعد: اختاروا مخلّصكم من الملف قبل وصول البضاعة.")}</li>
                  {/* paid by a credit: the bank's part comes from the file, through its own link */}
                  {f.payment === "lc" && (() => {
                    // the permits the goods need before they ship are applied for with the proforma, before the credit
                    const permits = permitsFirst({ payment: f.payment, checklist }).map((i) => i.label);
                    const en = permits.map((x) => lowerFirst(x.en)).join(" and "), ar = permits.map((x) => x.ar).join(" و");
                    return <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{forBroker
                      ? permits.length ? tx(`With the supplier's proforma invoice, ${clientName} applies for the ${en}, then asks its bank for the letter of credit from the file; the bank uploads it through its own link.`, `بفاتورة المورد المبدئية يطلب ${clientName} ${ar}، ثم يطلب من بنكه الاعتماد المستندي من الملف، فيرفعه البنك عبر رابطه الخاص.`)
                        : tx(`With the supplier's proforma invoice, ${clientName} asks its bank for the letter of credit from the file; the bank uploads it through its own link.`, `بفاتورة المورد المبدئية يطلب ${clientName} من بنكه الاعتماد المستندي من الملف، فيرفعه البنك عبر رابطه الخاص.`)
                      : permits.length ? tx(`With the supplier's proforma invoice, apply for the ${en}, then ask your bank for the letter of credit from the file: it uploads it through its own link.`, `بفاتورة المورد المبدئية اطلبوا ${ar}، ثم اطلبوا من بنككم الاعتماد المستندي من الملف، فيرفعه عبر رابطه الخاص.`)
                        : tx("With the supplier's proforma invoice, ask your bank for the letter of credit from the file: it uploads it through its own link.", "بفاتورة المورد المبدئية اطلبوا من بنككم الاعتماد المستندي من الملف، فيرفعه عبر رابطه الخاص.")}</li>;
                  })()}
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx("Deadlines that count from departure start once the booking sets its dates.", "تبدأ المهل التي تُحسب من موعد الشحن عندما يحدد الحجز مواعيده.")}</li>
                </ul>
              </div>
              {/* how what comes in goes on: by the importer's hand, or by itself to the parties that use it */}
              {!forBroker && (
                <fieldset className="mt-4 rounded-xl border border-line bg-white p-4">
                  <legend className="px-1 text-[14px] font-semibold">{tx("When documents come in", "عند وصول المستندات")}</legend>
                  <div className="space-y-3 text-[13.5px]">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="sending" checked={!f.auto} onChange={() => set({ auto: false })} className="mt-1 size-4 accent-[#0e2a4f]" />
                      <span><span className="font-medium text-fg">{tx("You send them on", "ترسلونها بأنفسكم")}</span>
                        <span className="block text-[12.5px] text-muted">{tx("Each comes to you first; you check it and send it on from the file.", "يصل كل مستند إليكم أولاً، فتراجعونه وترسلونه من الملف.")}</span></span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="sending" checked={!!f.auto} onChange={() => set({ auto: true })} className="mt-1 size-4 accent-[#0e2a4f]" />
                      <span className="min-w-0"><span className="font-medium text-fg">{tx("Send them on automatically", "أرسلوها تلقائياً")}</span>
                        <span className="block text-[12.5px] text-muted">{tx("Each goes to the parties that use it as soon as it comes in:", "يذهب كل مستند فور وصوله إلى الأطراف التي تستخدمه:")}</span>
                        <ul className="mt-1 space-y-0.5 text-[12.5px] text-muted">
                          {sendsTo.map((x) => <li key={x.org}><span className="text-fg">{L(partyLabel(pst, pv, x.org))}</span>: {x.types.map((t) => L(docOn(draft, t))).join(tx(", ", "، "))}</li>)}
                        </ul>
                      </span>
                    </label>
                  </div>
                </fieldset>
              )}
          </div>}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
            {step > 0 ? <button onClick={() => setStep(step - 1)} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back", "رجوع")}</button> : <span />}
            {step < last
              ? <button disabled={!valid[step]} onClick={() => setStep(step + 1)} className={btn.primary}>{tx("Continue", "متابعة")}<ArrowRight className="size-4 rtl:-scale-x-100" /></button>
              : <button disabled={!valid.every(Boolean)} onClick={submit} className={btn.primary}><FilePlus2 className="size-4" />{forBroker ? tx("Open the file", "افتحوا الملف") : tx("Open the file and ask your supplier", "افتحوا الملف واطلبوا من مورّدكم")}</button>}
          </div>
        </Card>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader title={tx("What this shipment will need", "ما ستحتاجه هذه الشحنة")} count={checklist.length}
              action={<button onClick={() => setNeeds(!needs)} aria-expanded={needs} className={cx(btn.ghost, "-my-1 px-2 py-1 text-[12.5px] xl:hidden")}>{needs ? tx("Hide", "إخفاء") : tx("Show", "عرض")}<ChevronDown className={cx("size-4 transition", needs && "rotate-180")} /></button>} />
            <div className={cx(!needs && "max-xl:hidden")}>
            {/* grouped by why each document is needed, so each answer shows what it changes */}
            {sections.map((sec) => {
              const items = checklist.filter((i) => i.layer === sec.key && !optional.some((r) => r.id === i.rule));
              const extras = optional.filter((r) => r.layer === sec.key);
              if (!items.length && !extras.length && !sec.empty) return null;
              return (
                <div key={sec.key}>
                  <div className="border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{sec.title}</div>
                  {items.length ? (
                    <ul className="divide-y divide-line">
                      {items.map((i) => (
                        <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12.5px]">
                          <span className="min-w-0"><span className="block truncate font-medium">{L(i.label)}</span><span className="block truncate text-[12px] text-muted">{dueWords(i) && <>{L(dueWords(i)!)} · </>}{agentRules.has(i.rule ?? "") ? (mode === "air" ? tx("The airline's cargo agent", "وكيل الشحن الجوي لشركة الطيران") : mode === "sea" && fwdName ? fwdName : tx("The carrier's shipping agent", "الوكيل الملاحي للناقل")) : f.forwarder && i.owner === draft.forwarder ? (fwdName || (forBroker ? tx(`${owns(clientName)} forwarder`, `وكيل شحن ${clientName}`) : tx("Your forwarder", "وكيل شحنكم"))) : i.owner === me.org.id ? tx("You", "أنتم") : (i.owner === importer || st.rules.find((r) => r.id === i.rule)?.owner === "importer") && forBroker ? (importer ? clientName : tx("Your client", "عميلكم")) : !st.orgs[i.owner] ? (supplierName || (forBroker ? tx("The supplier", "المورد") : tx("Your supplier", "المورد"))) : <OrgLine org={st.orgs[i.owner]} />}</span>
                            {/* (the commercial invoice decides it, Customs Instruction 43/2024: not for food, whose batches and expiry it gives) */}
                            {i.type === "PL" && !packingKept(pst, pv) && <span className="block text-[12px] text-muted">{tx("Asked only if the commercial invoice doesn't give each line's packages and weights, and the shipping marks", "تُطلب فقط إذا لم تذكر الفاتورة التجارية طرود كل بند ووزنه، وعلامات الشحن")}</span>}</span>
                          {i.type === "MANDATE" && (signs || byEmail) && <span className="shrink-0 text-[12px] text-muted">{tx("Signed as the file opens", "يوقَّع عند فتح الملف")}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : sec.empty ? <p className="border-b border-line px-5 py-2.5 text-[12px] text-muted">{sec.empty}</p> : null}
                  {extras.map((r) => (
                    <label key={r.id} className="flex cursor-pointer items-start gap-3 border-b border-line px-5 py-2.5 text-[12.5px]">
                      <input type="checkbox" checked={asking(r.id)} onChange={(e) => set({ asked: e.target.checked ? [...(f.asked ?? []), r.id] : (f.asked ?? []).filter((x) => x !== r.id) })} className="mt-0.5 size-4 accent-[#0e2a4f]" />
                      <span className="min-w-0"><span className="block font-medium">{L(r.label ?? docOn(draft, r.type))}</span>
                        <span className="block text-[12px] text-muted">{tx("Good to add, not required.", "يُستحسن إضافته، وليس مطلوباً.")} {L(r.optional!)}</span></span>
                    </label>
                  ))}
                </div>
              );
            })}
            </div>
          </Card>
        </div>
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} act={byEmail ? { name: "appointBrokerByEmail", subject: mail } : { name: "appointBroker", subject: signs }} title={tx("Customs broker appointment for this shipment", "تفويض المخلّص الجمركي لهذه الشحنة")}
        fields={[{ label: tx("Customs broker", "المخلّص الجمركي"), value: signing || signs ? L(st.orgs[signing || signs]?.name ?? { en: "", ar: "" }) : mail },
          { label: tx("Licence", "الرخصة"), value: st.orgs[signing || signs]?.ids.brokerLicence ?? (byEmail ? tx("Checked by Sila as they register", "تتحقق منها صلة عند تسجيلهم") : "") },
          { label: tx("Shipment", "الشحنة"), value: `${L(draft.goods)}${supplierName ? ` · ${supplierName}` : ""}` }, { label: tx("Send to customs before arrival", "إرسال إلى الجمارك قبل الوصول"), value: (signing || byEmail ? f.shareNew : willShare) ? tx("Yes", "نعم") : tx("No", "لا") }]}
        confirmLabel={tx("Sign appointment", "توقيع التفويض")} onSigned={() => open(byEmail ? { email: mail, share: f.shareNew } : { broker: signs, share: (signing ? f.shareNew : willShare) })} />
    </>
  );
}
