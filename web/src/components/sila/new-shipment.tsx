"use client";
import { agenciesOn, eblOn } from "@/lib/sila/env";
import { BULK_CARGO, forwarderArrangesWords, modeTerms } from "@/lib/sila/mode-words";
import { knownLaterWords } from "@/lib/sila/entry-words";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, CreditCard, FilePlus2, Plane, Ship, Truck } from "lucide-react";
import { useT } from "../i18n-provider";
import { OrgLine, useSay, useTx } from "./bits";
import { autoSendWords, dealMeansWords, openingWords, wizardWords, orderGoesWords, otherSuppliersWords, SUPPLIERS_SHOWN } from "@/lib/sila/goods-words";
import { GoodsPicker, useTariff } from "./tariff-codes";
import { btn, Card, CardHeader, choice, cx, field, label, PageHeader, Select, tap, Btn, PageEmpty, onePress } from "../ui";
import { type Bi, lowerFirst, listBi } from "@/lib/i18n";
import { billHint, countriesBy, COUNTRY, DOC, docOn, dueWords, originGroup, RULES } from "@/lib/sila/catalog";
import { customsSide, packingKept } from "@/lib/sila/engine";
import { citeText } from "@/lib/sila/law";
import { BUYER_INSURANCE, buyerCarries } from "@/lib/sila/incoterms";
import { currencies } from "@/lib/sila/tariff";
import { useMe } from "@/lib/sila/me";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { billing, fileFee, payerOf } from "@/lib/sila/billing";
import { amountWords, balanceWords, clientPaysWords, fileFeeWords, payWords } from "@/lib/sila/billing-words";
import { pay, PaymentBack, usePaymentReturn } from "./billing";
import { A_BILLING_UI, PAYMENT_STEP_UI } from "@/lib/sila/billing-ui";
import { appointBroker, appointBrokerByEmail, createShipment, inviteOrg } from "@/lib/sila/store";
import { SignDrawer } from "../sign-drawer";
import { emptyForm, type Other, SEVERAL, STEP_NAME, transportDoc, type WizardForm as Form, wizardModel, wizardUiFor } from "@/lib/sila/wizard-page";
import type { Mode, Org, Payment, Shipment, State } from "@/lib/sila/types";
import { financeable, throughBanks, TEXT_MAX } from "@/lib/sila/types";
import { autoRoute, clientOffSila } from "@/lib/sila/view";
import { opensFor } from "@/lib/sila/policy";
import { permitsFirst } from "@/lib/sila/process";
import { partyLabel } from "./release";
import { HOME } from "@/lib/sila/home";
import { packingAskedWords } from "@/lib/sila/doc-words";
import { customsSwitchWords, supplierClearsWords } from "@/lib/sila/file-words";
import { WIZARD_UI as IMPORTER_UI } from "@/lib/sila/wizard-ui";
import { UI, APPOINTMENT } from "@/lib/sila/ui-words";
import { NewCompanyFields } from "./new-company";
import { useCompanyAt } from "./company-at";
import { parseAmount } from "@/lib/format";

const MODES: { k: Mode; icon: typeof Ship; name: Bi }[] = [
  { k: "sea", icon: Ship, name: modeTerms("sea").name }, { k: "air", icon: Plane, name: modeTerms("air").name }, { k: "land", icon: Truck, name: modeTerms("land").name },
];

/** A fresh form for each company (Sila's admin moves between parties), carrying on with that company's draft. */
export function NewShipment() {
  const me = useMe();
  // (a customs broker opens it for the client it clears for: /broker/new/?for=<client>)
  const client = useSearchParams().get("for") ?? "";
  if (!me) return null;
  return <Wizard key={`${me.org.id}:${client}`} client={client} />;
}

/**
 * Open a shipment in short steps, asking only what an importer knows on the day it orders: who is sending it, what the
 * goods are (their lines in Kuwait's tariff, from which the approvals follow), the deal as the proforma states it (how
 * the goods travel, the delivery terms, how the supplier is paid), where they arrive, and who clears them. Dates and
 * the place of loading aren't asked: nobody knows them before the goods are booked, and the booking and the transport
 * document give them. Nothing is assumed:
 * the documents it will need follow each answer as it is given. Only the importer opens a shipment: its broker is named
 * on the last step (a broker invites its clients, and opens none for them: the owner, 3 November).
 */
function Wizard({ client }: { client: string }) {
  const me = useMe();
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const router = useRouter();
  // (a broker's draft is kept per client)
  const draftKey = me ? (client ? `${me.org.id}:${client}` : me.org.id) : "";
  const [saved] = useState(() => (me ? loadDraft<Form>(draftKey) : null));
  const opening = useRef(false);
  const [busy, setBusy] = useState(false);
  const [resumed, setResumed] = useState(!!saved);
  const [step, setStep] = useState(saved?.step ?? 0);
  const [needs, setNeeds] = useState(false);
  const [sign, setSign] = useState(false);
  const [supQuery, setSupQuery] = useState("");
  const paidBack = usePaymentReturn();
  const [f, setF] = useState<Form>(() => ({ ...emptyForm(), ...(saved?.f ?? {}) }));
  // (a code from Sila opens this one file without its fee: the server checks it; billing.ts codeOpens)
  const [code, setCode] = useState("");
  // (how the file is paid on its Payment page: KNET or a card at the gateway, the balance, or a code; unset until chosen)
  const [payBy, setPayBy] = useState<"knet" | "card" | "balance" | "code" | "">(() => (paidBack === "paid" ? "balance" : ""));
  const [paying, setPaying] = useState(false);
  const [payFailed, setPayFailed] = useState(false);
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));
  useTariff();
  const org = me?.org.id;
  // kept as it is answered, so leaving the form and coming back carries on
  useEffect(() => { if (org && (f.exporter || f.codes.length)) saveDraft(draftKey, { f, step }); }, [org, draftKey, f, step]);

  // (the brokerage and the supplier on Sila at the addresses typed, asked of the server: run C2, N21 and N28)
  const brokerAt = useCompanyAt(me?.st, f.ibEmail, "broker");
  const st = me?.st;
  if (!me || !st) return null;
  // the importer opens its own shipment; its customs broker opens one for a client it clears for (policy.ts opensFor)
  const forClient = !!client && me.org.kind === "broker" && opensFor(st, me.actor, client);
  if (me.org.profile !== "importer" && !forClient) return <PageEmpty title={say(IMPORTER_UI.shipmentsAreOpenedByThe)} />;

  const importer = forClient ? client : me.org.id;
  // (the buyer's own words said of the client where its broker opens the file: wizard-ui.ts WIZARD_CLIENT_UI)
  const WIZARD_UI = wizardUiFor(st, importer, forClient ? me.org.id : undefined);
  // the form's answers as data (wizard-page.ts): what each step asks, whether it is answered, the documents the file needs
  const { asksZone, zoneHere, clientOff, clearsAs, coveredBy, pays, bills, stepNeeds, atMail, keys, last, exporters, usual, allSuppliers, suppliers, pw, forwarders, brokers, ownBrokers, invited, pick, mandate, broker, awaited, mail, onSila, mailedYours, signing, byEmail, signs, covering, others, otherHome, goods, supplierCountry, claims, country, group, asksFrom, leaves, zone, asksMarket, market, fromZone, barred, mode, posts, post, terms, incoterm, arranging, carriers, newFwd, clrPick, telex, bulk, multimodal, credits, drawing, fwdPick, supplierEmail, draft, payBi, checklist, optional, asking, senderOfDraft, sections, fromSupplier, fwdAsk, valid, found, asksInsured } = wizardModel(st, importer, f, supQuery, brokerAt, me.org.id);
  // (where Sila charges per file: billing.ts)
  // (where Sila charges per file: billing.ts; a broker opening for its client on Sila sees only that the client pays,
  // its view carries no client's account: readiness audit ws4-02, ws4-07)
  const payer = payerOf(st, importer, me.org.id), clientPays = !!payer && payer !== me.org.id;
  // (what the file costs without a code, shown on the Payment page; with the code only once the code is the way chosen)
  const due = clientPays ? { kind: "off" as const } : fileFee(st, payer);
  const usedCode = payBy === "code" ? code.trim() : "";
  const fee = clientPays ? { kind: "off" as const } : fileFee(st, payer, usedCode);
  // (the summary of what opening does, and the sending choice: the page before Payment where there is one)
  const review = keys[last] === "payment" ? last - 1 : last;
  const at = keys[step];
  // (the parties by name, in the reader's language)
  const setOther = (k: number, x: Partial<Other>) => set({ others: others.map((o, j) => (j === k ? { ...o, ...x } : o)) });
  const ow = otherSuppliersWords(L(st.orgs[f.exporter]?.short ?? { en: f.newName.trim(), ar: f.newName.trim() }));
  const supplierName = f.exporter === "__new" ? f.newName.trim() : L(st.orgs[f.exporter]?.short ?? { en: "", ar: "" });
  const otherName = (k: number) => { const o = others[k]; return !o ? "" : o.exporter === "__new" ? o.newName.trim() : L(st.orgs[o.exporter]?.short ?? { en: "", ar: "" }); };
  const fwdName = fwdPick === "__new" ? f.fwdName.trim() : fwdPick ? L(st.orgs[fwdPick]?.short ?? { en: "", ar: "" }) : "";
  const fwdNamed: Bi = fwdPick === "__new" ? { en: f.fwdName.trim(), ar: f.fwdName.trim() } : st.orgs[fwdPick]?.short ?? { en: "", ar: "" };

  // `appointing`: the brokerage whose appointment was just signed, given the file as it opens (or the
  // file waits for its answer)
  // (once: a second press while the file is opening does nothing, and the draft goes as the file is asked for, so a page
  // closed before Sila answers doesn't offer the same shipment to open again; the test platform, 10 November)
  const open = async (appointing?: { broker?: string; email?: string; share: boolean }) => {
    if (opening.current) return;
    opening.current = true; setBusy(true);
    try { await opened(appointing); } finally { opening.current = false; setBusy(false); }
  };
  const opened = async (appointing?: { broker?: string; email?: string; share: boolean }) => {
    // the broker appointed as signed (the broker and the consent, an appointment that covers every shipment given to it),
    // before the file opens: the file then opens with its broker, or waiting for it, as under an appointment already
    // made (audit 228 KSEC-02: a signature is for the data signed, and the file has no id until it opens)
    const appointed = appointing?.email ? await appointBrokerByEmail(me.actor, appointing.email, appointing.share)
      : appointing?.broker ? await appointBroker(me.actor, appointing.broker, appointing.share).then((state) => state && { broker: appointing.broker!, state }) : undefined;
    if (appointing && !appointed) return;
    const exporter = f.exporter === "__new" ? await inviteOrg(me.actor, f.newName.trim(), f.newCountry, f.newEmail.trim()) : f.exporter;
    const forwarder = fwdPick === "__new" ? await inviteOrg(me.actor, f.fwdName.trim(), f.fwdCountry, f.fwdEmail.trim(), "forwarder") : fwdPick || undefined;
    // further suppliers: a new one invited by its e-mail, as the first
    const more: { exporter: string; codes: string[]; origin?: string; from?: string }[] = [];
    for (const o of others) more.push({ exporter: o.exporter === "__new" ? await inviteOrg(me.actor, o.newName.trim(), o.newCountry, o.newEmail.trim()) : o.exporter, codes: o.codes, ...(o.origin ? { origin: o.origin } : {}), ...(o.from ? { from: o.from } : {}) });
    // the broker invited: Sila e-mails it, and the file waits for it: it goes to it once it has registered and the
    // importer signed its appointment
    const waiting = appointed ? (appointed.state === "requested" ? appointed.broker : undefined) : awaited || undefined;
    const to = appointed ? (appointed.state === "active" ? appointed.broker : undefined) : broker || (mailedYours ? onSila : "") || undefined;
    // the goods' lines stand in for the invoice's until the supplier sends it; their name and kind come from the tariff
    clearDraft(draftKey);
    const id = await createShipment(me.actor, {
      // (opened by the broker for its client: the client is the importer, the broker the file's, as the opening sets it)
      ...(forClient ? { importer } : {}),
      mode: mode!, country, from: leaves || undefined, ...(fromZone || zoneHere ? { freeZone: true } : {}), post, exporter, forwarder, broker: to, ...(!to && waiting ? { awaitingBroker: waiting } : {}),
      // (the rule alone: the place follows from it as the file opens, catalog.ts openingPlace)
      currency: f.currency, incoterm, codes: f.codes, value: parseAmount(f.value) || undefined, ...(usedCode ? { code: usedCode } : {}),
      // with a broker still to accept, the file is shared once they do
      // (a broker invited now: its appointment, signed once it registers, carries the consent)
      // (the clearance left to another party: the importer's own answer, for the broker it names)
      // (a client off Sila: its broker holds its seat, and its choice stands, as the importer's does for its own file)
      share: forClient ? f.share && (clientOffSila(st, importer) || !!st.mandates.find((m) => m.importer === importer && m.broker === me.org.id && m.state === "active")?.shareWithCustoms) : appointing ? appointing.share : arranging ? f.share : (!!to || !!waiting) && f.share && (pick === "invite" || !!mandate?.shareWithCustoms), payment: (f.payment || undefined) as Payment | undefined,
      ...(f.payment === "cad" ? { collection: f.collection ?? "dp" } : {}),
      ...(mode === "sea" && f.bill ? { billKind: f.bill } : {}),
      ...(telex ? { telex: true } : {}),
      ...(drawing ? { credit: drawing.file } : {}),
      ...(f.financing && financeable(f) ? { financing: f.financing } : {}),
      ...(bulk ? { bulk: true } : {}),
      ...(multimodal ? { multimodal: true } : {}),
      ...(f.auto && (!forClient || clientOffSila(st, importer)) ? { autoRelease: true } : {}),
      ...(more.length ? { others: more } : {}),
      ...(optional.some((r) => asking(r.id)) ? { asked: optional.filter((r) => asking(r.id)).map((r) => r.id) } : {}),
      ...(asksInsured && f.insured ? { insured: f.insured === "yes" } : {}),
      // the clearance left to another party: a forwarder or line on Sila by its id, a new one by its e-mail
      ...(arranging ? { clearance: { as: arranging, ...(arranging === "supplier" ? {} : { org: clrPick === "__fwd" ? forwarder! : clrPick === "__new" ? { name: f.clrName!.trim(), email: f.clrEmail!.trim(), country: f.clrCountry! } : clrPick }) } } : {}),
    });
    // (not opened: the draft is kept, to try again)
    if (!id) { saveDraft(draftKey, { f, step }); return; }
    clearDraft(draftKey);
    router.push(forClient ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);
  };
  // a broker appointed now: the signature first, then the file opens and goes to them
  const submit = () => (signs || byEmail ? setSign(true) : open());

  // (min-w-0: a long company name is cut short inside its choice, never widens a phone's page, 7 November)
  const choiceCard = (on: boolean) => cx("min-w-0", choice(on));
  const termButton = (t: { k: string; hint: Bi }) => (
    <button key={t.k} onClick={() => set({ incoterm: t.k })} aria-pressed={incoterm === t.k} className={choiceCard(incoterm === t.k)}>
      <span className="ltr block font-medium text-fg">{t.k}</span><span className="mt-0.5 block text-[12px] text-muted">{L(t.hint)}</span>
    </button>
  );
  const sub = tx(knownLaterWords({ mode, bulk }).en, knownLaterWords({ mode, bulk }).ar);
  // where documents would go if they were sent on automatically: each party, with what it uses (the parties the file
  // will name stand in under their own ids, so a new supplier or forwarder, or a broker still to accept, shows by name)
  const willShare = f.share && (forClient && clientOffSila(st, importer) ? true : mandate ? !!mandate.shareWithCustoms : mailedYours ? !!brokers.find((m) => m.broker === onSila)?.shareWithCustoms : signing || byEmail ? f.shareNew : false);
  const stand = (id: string, en: string, ar: string, kind: Org["kind"]) => ({ [id]: { ...(st.orgs[id] ?? {}), id, kind, short: { en, ar }, name: { en, ar } } as Org });
  const pst = { ...st, orgs: { ...st.orgs,
    ...stand("__broker", broker ? st.orgs[broker].short.en : WIZARD_UI.yourBroker.en, broker ? st.orgs[broker].short.ar : WIZARD_UI.yourBroker.ar, "broker"),
    ...(f.exporter === "__new" ? stand("__new_supplier", f.newName.trim() || WIZARD_UI.yourSupplier.en, f.newName.trim() || WIZARD_UI.yourSupplier.ar, "trading") : {}),
    ...(fwdPick === "__new" ? stand("__new_forwarder", f.fwdName.trim() || WIZARD_UI.yourForwarder.en, f.fwdName.trim() || WIZARD_UI.yourForwarder.ar, "trading") : {}),
  } } as State;
  // (the clearance left to another party shares by its own box, f.share, as the file opens with it)
  // (with how documents go on, as the file opens with it: sent automatically, customs sees the file from the invoice; run C4)
  const pv: Shipment = { ...draft, broker: forClient ? me.org.id : pick && pick !== "later" ? "__broker" : undefined, checklist, customs: { ...customsSide(draft), shared: arranging ? f.share : willShare }, ...(f.auto ? { autoRelease: { by: me.actor.person, at: "" } } : {}) };
  // customs and the agencies are decided once, by letting customs see the file: they get what they use either way
  const sendsTo = autoRoute(pst, pv, [pv.broker, pv.exporter, pv.forwarder].filter((o): o is string => !!o));
  const brokerName = signing ? L(st.orgs[signing]?.short ?? atMail?.short ?? { en: "", ar: "" }) : byEmail ? mail : broker || awaited ? L(st.orgs[broker || awaited]?.short ?? { en: "", ar: "" }) : "";
  const brokerNamed: Bi = st.orgs[broker || awaited]?.short ?? { en: "", ar: "" };

  // each way of paying on this deal: when the supplier is paid and how the original documents reach the importer. Under
  // EXW the importer's own forwarder issues the transport document, so a bank can't take it from the supplier.
  const payHint = (k: Payment): string => {
    const exw = incoterm === "EXW" && (k === "cad" || k === "lc");
    // the heading names the supplier: the options say "the supplier"
    const h = k === "advance" ? say(WIZARD_UI.youPayTheSupplierBefore)
      : k === "open" ? say(WIZARD_UI.youPayTheSupplierAn)
      : k === "cad" ? say(WIZARD_UI.theSupplierSBankSends)
      : k === "ncv" ? say(WIZARD_UI.samplesOrGoodsReplacedFree)
      : say(WIZARD_UI.yourBankOpensALetter);
    return exw ? `${h} ${say(WIZARD_UI.unusualWithExwTheTransport)}` : h;
  };

  // what this deal means for the file: who books the transport, whether a bank is in it, how the originals travel (goods-words.ts)
  const supplierBi = f.exporter === "__new" ? { en: f.newName.trim(), ar: f.newName.trim() } : st.orgs[f.exporter]?.short;
  const means = dealMeansWords({ incoterm, payment: f.payment as Payment | "", collection: f.collection, drawing, financing: f.financing || undefined, mode, bill: f.bill, telex, multimodal, bulk, client: forClient }, supplierBi);
  // a bank holds title to the goods through the documents: under a credit or a collection
  const banks = throughBanks(f);

  // where the goods were made: from the supplier's country, or (a broker opening the file, with no supplier) stated
  const originField = (
    <div className="mt-4 grid gap-1.5 sm:max-w-sm">
      <label className={cx(label, "mb-0")} htmlFor="origin">{say(WIZARD_UI.goodsMadeIn)}</label>
      <Select id="origin" value={country} onChange={(e) => set({ origin: e.target.value === supplierCountry && !claims ? "" : e.target.value })} className={field}>
        {!country && <option value="" disabled>{say(UI.choose)}</option>}
        {countriesBy(L, [HOME.country]).map(([k, n]) => <option key={k} value={k}>{L(n)}</option>)}
      </Select>
      {!country && claims && <p className="text-[12px] text-muted">{say(WIZARD_UI.whereTheGoodsWereMade)}</p>}
      {barred && <p role="alert" className="text-[12px] text-bad">{L(barred.what)} ({L(citeText(barred.cite))}).</p>}
      {group && !barred && (() => {
        // the origin's certificate, as its rule states it: the GCC's or the Arab one for duty-free entry; for other goods
        // none, the supplier's invoice stating the origin with its certification (Customs Instruction 43/2024)
        const r = group === "other" ? undefined : RULES.find((x) => x.layer === "origin" && x.type === "COO" && x.when.origin === group);
        return r ? <p className="text-[12px] text-muted">{L(r.label ?? DOC.COO.name)}: {lowerFirst(L(r.note))}.</p>
          : group === "other" ? <p className="text-[12px] text-muted">{say(WIZARD_UI.noCertificateOfOriginThe)}</p> : null;
      })()}
      {/* goods made in a GCC state and leaving from it: a national product, or a free zone's (foreign goods: audit KCF-03) */}
      {asksZone && !barred && <div className="mt-3 grid gap-1.5">
        <span className={cx(label, "mb-0")}>{say(WIZARD_UI.nationalOrFreeZone)}</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {([["local", say(WIZARD_UI.nationalProduct), say(WIZARD_UI.nationalHint)],
            ["fz", say(WIZARD_UI.freeZone), say(WIZARD_UI.zoneHint)]] as const).map(([k, n, h]) => (
            <button key={k} onClick={() => set({ market: k })} aria-pressed={market === k} className={choiceCard(market === k)}>
              <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
            </button>
          ))}
        </div>
      </div>}
      {asksFrom && !barred && <div className="mt-3 grid gap-1.5">
        <label className={cx(label, "mb-0")} htmlFor="leaves">{say(WIZARD_UI.whereDoTheGoodsShip)}</label>
        <Select id="leaves" value={leaves} onChange={(e) => set({ leaves: e.target.value, market: undefined })} className={field}>
          {!leaves && <option value="" disabled>{say(UI.choose)}</option>}
          {countriesBy(L, [HOME.country]).map(([k, n]) => <option key={k} value={k}>{L(n)}</option>)}
        </Select>
        {zone && <p className="text-[12px] text-muted">{say(wizardWords.fromZone(zone))}</p>}
        {/* foreign goods in a GCC country: in its local market, or in a free zone there */}
        {asksMarket && <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
          {([["local", say(WIZARD_UI.localMarket), L(wizardWords.localMarket(COUNTRY[leaves]))],
            ["fz", say(WIZARD_UI.freeZone), L(wizardWords.freeZone(COUNTRY[leaves]))]] as const).map(([k, n, h]) => (
            <button key={k} onClick={() => set({ market: k })} aria-pressed={market === k} className={choiceCard(market === k)}>
              <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
            </button>
          ))}
        </div>}
        {/* goods from a free zone never entered the GCC: imports from outside, charged in Kuwait (the GCC customs union, item 4) */}
        {fromZone && <p className="text-[12px] text-muted">{say(WIZARD_UI.goodsFromAFreeZone)}</p>}
        {/* goods made outside the GCC that leave from a GCC country entered the customs union there (GCC single point of entry) */}
        {market === "local" && <p className="text-[12px] text-muted">{say(wizardWords.enteredGcc(COUNTRY[leaves]))}</p>}
      </div>}
    </div>
  );
  return (
    <>
      <PageHeader title={say(WIZARD_UI.newShipment)} sub={sub} />
      {forClient && <p className="-mt-3 mb-5 text-[13.5px] text-muted">{say(WIZARD_UI.forClient)} <OrgLine org={st.orgs[importer]} className="inline font-medium text-fg" />{clientOff && <span className="block text-[12.5px]">{say(WIZARD_UI.clientOffSilaPays)}</span>}</p>}
      {resumed && (
        <p className="-mt-2 mb-4 text-[13px] text-muted">{(() => {
          // what is already chosen, so the draft picked up is the one meant
          return say(wizardWords.carryingOn({ supplier: supplierBi, goods: f.codes.length ? goods : undefined, way: mode ? modeTerms(mode).way : undefined, terms: incoterm || undefined, payment: payBi }));
        })()}{" "}
          <button onClick={() => { clearDraft(me.org.id); setF(emptyForm()); setStep(0); setResumed(false); }} className={cx(tap, "font-medium text-accent-text hover:underline")}>{say(WIZARD_UI.startOver)}</button></p>
      )}

      <ol className={cx("mb-5 grid gap-1.5 sm:gap-2", keys.length === 4 ? "grid-cols-4" : keys.length === 5 ? "grid-cols-5" : "grid-cols-6")} aria-label={say(WIZARD_UI.steps)}>
        {keys.map((k, i) => (
          <li key={i}>
            <button disabled={i === step || !(i < step || valid.slice(0, i).every(Boolean))} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)} className="block w-full text-start disabled:cursor-default pointer-coarse:min-h-11">
              <span className={cx("block h-1 rounded-full", i < step ? "bg-sea-500" : i === step ? "bg-sea-300" : "bg-line-strong")} />
              <span className={cx("mt-1.5 flex items-center gap-1 text-[12.5px]", i === step ? "font-semibold text-fg" : i < step ? "text-muted" : "text-faint")}>{i < step && <Check className="size-3.5 shrink-0 text-sea-500 max-sm:hidden" />}<span className="truncate">{L(STEP_NAME[k])}</span></span>
            </button>
          </li>
        ))}
      </ol>

      <div className={cx("grid grid-cols-[minmax(0,1fr)] gap-6", at === "payment" ? "max-w-2xl" : "xl:grid-cols-[minmax(0,1fr)_400px]")}>
        <Card className="p-5 sm:p-6">
          {at === "supplier" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.whoIsYourSupplier)}</h2>
                <p className="mt-1 text-[13px] text-muted">{say(WIZARD_UI.theCompanySellingYouThe)}</p>
                {allSuppliers.length > SUPPLIERS_SHOWN && <div className="mt-3">
                  <label className="sr-only" htmlFor="sup-search">{say(pw.search)}</label>
                  <input maxLength={TEXT_MAX.search} id="sup-search" type="search" autoComplete="off" value={supQuery} onChange={(e) => setSupQuery(e.target.value)} className={field} placeholder={say(pw.placeholder)} />
                  {(supQuery.trim() ? (found.length ? undefined : pw.none) : pw.recent) && <p className="mt-1 text-[12px] text-muted">{say((supQuery.trim() ? pw.none : pw.recent)!)}</p>}
                </div>}
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button onClick={() => set({ exporter: "__new", origin: "", leaves: "", market: undefined })} aria-pressed={f.exporter === "__new"} className={choiceCard(f.exporter === "__new")}>
                    <span className="font-medium text-fg">{say(WIZARD_UI.aNewSupplier)}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">{say(WIZARD_UI.itGetsASecureLink)}</span>
                  </button>
                  {suppliers.map((o) => (
                    <button key={o.id} onClick={() => set({ exporter: o.id, origin: "", leaves: "", market: undefined })} aria-pressed={f.exporter === o.id} className={choiceCard(f.exporter === o.id)}>
                      <OrgLine org={o} className="font-medium text-fg" />
                      <span className="mt-0.5 block text-[12px] text-muted">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}{usual.has(o.id) ? say(WIZARD_UI.onYourEarlierShipments) : ""}{o.member ? "" : say(WIZARD_UI.notOnSilaYet)}</span>
                      {!o.member && o.email && <span className="ltr mt-0.5 block truncate text-[12px] text-faint">{o.email}</span>}
                    </button>
                  ))}
                </div>
                {f.exporter === "__new" && (
                  <NewCompanyFields id="new" role="exporter" className="mt-3" value={{ name: f.newName, email: f.newEmail, country: f.newCountry }} onChange={(v) => set({ newName: v.name, newEmail: v.email, newCountry: v.country })}
                    nameLabel={say(WIZARD_UI.supplierSCompanyName)} except={[HOME.country]} />
                )}
                {f.exporter && originField}
              </div>
            </div>
          )}

          {at === "goods" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.whatAreYouImporting)}</h2>
                <p className="mt-1 text-[13px] text-muted">{say(WIZARD_UI.pickTheGoodsInKuwait)}</p>
                {others.length > 0 && <h3 className="mt-4 text-[13px] font-semibold text-fg">{say(ow.firstGoods)}</h3>}
                <div className="mt-3"><GoodsPicker codes={f.codes} origin={country || undefined} onChange={(codes) => set({ codes })} label={f.codes.length ? say(WIZARD_UI.addMoreGoods) : say(WIZARD_UI.findTheGoods)} /></div>
              </div>
              {/* goods from further suppliers, loaded together: each supplier with its goods from the tariff (the owner, 6 November) */}
              <div>
                <h3 className="text-[14px] font-semibold text-fg">{say(ow.title)}</h3>
                <p className="mb-3 mt-1 text-[12.5px] text-muted">{say(ow.hint)}</p>
                {others.map((o, k) => (
                  <div key={k} className="mb-3 rounded-xl border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Select aria-label={say(ow.which)} value={o.exporter} onChange={(e) => setOther(k, { exporter: e.target.value })} className={cx(field, "min-w-0 flex-1")}>
                        <option value="" disabled>{say(ow.which)}</option>
                        {exporters.filter((x) => x.id !== f.exporter).map((x) => <option key={x.id} value={x.id}>{L(x.short)}</option>)}
                        <option value="__new">{say(ow.newOne)}</option>
                      </Select>
                      <button onClick={() => set({ others: others.filter((_, j) => j !== k) })} className={cx(btn.ghost, "px-3 py-1.5")}>{say(ow.remove)}</button>
                    </div>
                    {o.exporter === "__new" && (
                      <NewCompanyFields id={`other-${k}`} role="exporter" className="mt-2" value={{ name: o.newName, email: o.newEmail, country: o.newCountry }} onChange={(v) => setOther(k, { newName: v.name, newEmail: v.email, newCountry: v.country })}
                        nameLabel={say(WIZARD_UI.companyName)} except={[HOME.country]} />
                    )}
                    <div className="mt-2 max-w-sm">
                      <Select aria-label={say(ow.madeIn)} value={o.origin ?? ""} onChange={(e) => setOther(k, { origin: e.target.value || undefined })} className={field}>
                        <option value="" disabled={!!otherHome(o) && originGroup(otherHome(o)) !== "other"}>{originGroup(otherHome(o)) === "other" ? say(ow.madeInOwn) : say(ow.madeIn)}</option>
                        {countriesBy(L, [HOME.country]).map(([c, n]) => <option key={c} value={c}>{L(n)}</option>)}
                      </Select>
                    </div>
                    {/* where its goods leave from, where its country isn't the file's: asked, never required (audit 228 KCF-14) */}
                    {!!otherHome(o) && !!(leaves || country) && otherHome(o) !== (leaves || country) && <div className="mt-3">
                      <h4 className="text-[13px] font-semibold text-fg">{say(ow.shipsFrom)}</h4>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {([[leaves || country, ow.withFirst], [otherHome(o), ow.fromOwn]] as const).map(([c, words]) => (
                          <button key={c} onClick={() => setOther(k, { from: o.from === c ? undefined : c })} aria-pressed={o.from === c} className={choiceCard(o.from === c)}>
                            <span className="block font-medium text-fg">{say(words(c))}</span>
                          </button>
                        ))}
                      </div>
                      {o.from === otherHome(o) && <p className="mt-2 text-[12.5px] text-warn">{say(ow.ownTransport)}</p>}
                    </div>}
                    <div className="mt-3"><GoodsPicker id={`goods-search-${k + 2}`} codes={o.codes} origin={o.origin || undefined} onChange={(codes) => setOther(k, { codes })} label={say(o.codes.length ? ow.moreGoods : ow.goods)} /></div>
                  </div>
                ))}
                <button onClick={() => set({ others: [...others, { exporter: "", newName: "", newEmail: "", newCountry: "", codes: [] }] })} className={cx(btn.secondary, "px-3 py-1.5")}>{say(ow.add)}</button>
              </div>
              <div className="max-w-sm"><label className={label} htmlFor="value">{say(others.length ? WIZARD_UI.approximateValueAllIfYouKnow : WIZARD_UI.approximateValueIfYouKnow)}</label><div className="flex gap-2"><Select value={f.currency} onChange={(e) => set({ currency: e.target.value })} className={cx(field, "w-24")} aria-label={say(WIZARD_UI.currency)}>{currencies().map((c) => <option key={c}>{c}</option>)}</Select><input maxLength={TEXT_MAX.amount} id="value" value={f.value} onChange={(e) => set({ value: e.target.value })} inputMode="numeric" className={field} /></div></div>
            </div>
          )}

          {at === "deal" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.howDoTheGoodsTravel)}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MODES.map(({ k, icon: Icon, name }) => (
                    <button key={k} onClick={() => set({ mode: k })} aria-pressed={f.mode === k} className={cx(choiceCard(f.mode === k), "inline-flex items-center gap-2 py-2.5")}><Icon className="size-4" />{L(name)}</button>
                  ))}
                </div>
              </div>
              {mode && <>
                <div>
                  <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.deliveryTerms)}</h2>
                  <p className="mt-1 text-[13px] text-muted">{say(WIZARD_UI.asOnTheSupplierS)}</p>
                  <h3 className="mt-4 text-[13px] font-semibold text-muted">{say(WIZARD_UI.youBookTheTransport)}</h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">{terms.filter((t) => buyerCarries(t.k)).map(termButton)}</div>
                  <h3 className="mt-4 text-[13px] font-semibold text-muted">{say(WIZARD_UI.theSupplierBooksTheTransport)}</h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">{terms.filter((t) => !buyerCarries(t.k)).map(termButton)}</div>
                </div>
                {incoterm && <div>
                  <h2 className="text-[17px] font-semibold">{say(wizardWords.howPay(supplierBi, forClient))}</h2>
                  <p className="mt-1 text-[13px] text-muted">{say(WIZARD_UI.itDecidesWhenTheSupplier)}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {pays.filter((p) => !others.length || SEVERAL.includes(p.k)).map((p) => (
                      <button key={p.k} onClick={() => set({ payment: p.k })} aria-pressed={f.payment === p.k} className={choiceCard(f.payment === p.k)}>
                        <span className="block font-medium text-fg">{L(p.name)}</span><span className="mt-0.5 block text-[12px] text-muted">{payHint(p.k)}</span>
                      </button>
                    ))}
                  </div>
                  {/* under a credit: a new one, or a further shipment under one already issued that allows partial shipments (UCP 600 Art. 31 a) */}
                  {f.payment === "lc" && credits.length > 0 && <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => set({ credit: "" })} aria-pressed={!drawing} className={cx(choiceCard(!drawing), "flex-1 basis-56")}>
                      <span className="block font-medium text-fg">{say(WIZARD_UI.aNewLetterOfCredit)}</span><span className="mt-0.5 block text-[12px] text-muted">{say(WIZARD_UI.yourBankIssuesItAgainst)}</span>
                    </button>
                    {credits.map((k) => (
                      <button key={k.file} onClick={() => set({ credit: k.file })} aria-pressed={drawing?.file === k.file} className={cx(choiceCard(drawing?.file === k.file), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{say(wizardWords.underCredit(k.ref))}</span><span className="mt-0.5 block text-[12px] text-muted">{say(wizardWords.creditDrawn(k))}</span>
                      </button>
                    ))}
                  </div>}
                  {/* a collection is against payment or against acceptance of a draft (URC 522) */}
                  {f.payment === "cad" && <div className="mt-3 flex flex-wrap gap-2">
                    {([["dp", say(WIZARD_UI.againstPaymentDP), say(WIZARD_UI.youPayThenYourBank)],
                      ["da", say(WIZARD_UI.againstAcceptanceDA), say(WIZARD_UI.youAcceptADraftPayable)]] as const).map(([k, n, h]) => (
                      <button key={k} onClick={() => set({ collection: k })} aria-pressed={(f.collection ?? "dp") === k} className={cx(choiceCard((f.collection ?? "dp") === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                  {/* terms leaving the insurance to the buyer: whether it insured the goods, as customs adds only a premium paid
                      (the owner's decision 19) */}
                  {asksInsured && <div className="mt-4">
                    <h3 className="text-[14px] font-semibold">{say(WIZARD_UI.didYouInsureTheGoods)}</h3>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {([["yes", say(WIZARD_UI.insuredYes), say(WIZARD_UI.insuredYesHint)], ["no", say(WIZARD_UI.insuredNo), say(WIZARD_UI.insuredNoHint)]] as const).map(([k, n, h]) => (
                        <button key={k} onClick={() => set({ insured: k })} aria-pressed={f.insured === k} className={choiceCard(f.insured === k)}>
                          <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                        </button>
                      ))}
                    </div>
                  </div>}
                  {/* paid through the banks against payment: the importer's bank may finance it (the bank decides) */}
                  {financeable(f) && <div className="mt-4">
                    <h3 className="text-[14px] font-semibold">{say(WIZARD_UI.doesYourBankFinanceIt)}</h3>
                    {/* (asked with the file; changed or withdrawn on it until the bank decides, actions.ts askFinancing: manual run C20) */}
                    <p className="mt-0.5 text-[12.5px] text-muted">{say(WIZARD_UI.chosenNowWithTheFile)}</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      {([["", say(WIZARD_UI.notFinanced), say(WIZARD_UI.youPayTheBankFor)],
                        ["trust_receipt", say(WIZARD_UI.importLoanAgainstATrust), say(WIZARD_UI.theBankPaysReleasesThe)],
                        ["murabaha", say(WIZARD_UI.murabaha), say(WIZARD_UI.theBankBuysTheGoods)]] as const).map(([k, n, h]) => (
                        <button key={k} onClick={() => set({ financing: k })} aria-pressed={(f.financing ?? "") === k} className={choiceCard((f.financing ?? "") === k)}>
                          <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                        </button>
                      ))}
                    </div>
                  </div>}
                </div>}
                {/* by road, the truck's own consignment note, or one multimodal bill from origin (by sea to a GCC port, then by
                    truck); by air, the airline's air waybill, or one multimodal bill for every leg to the airport (UCP 600 Art. 19) */}
                {(mode === "land" || mode === "air") && incoterm && f.payment && <div>
                  <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.whichTransportDocument)}</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {(mode === "land" ? [[false, say(DOC.CMR.name), say(WIZARD_UI.theTruckSOwnDocument)], [true, say(WIZARD_UI.multimodalBillOfLading), say(WIZARD_UI.oneBillFromOriginBy)]] as const
                      : [[false, say(DOC.AWB.name), say(WIZARD_UI.theAirlineSAirWaybill)], [true, say(WIZARD_UI.multimodalBillOfLading), say(WIZARD_UI.oneBillFromOriginToTheAirport)]] as const).map(([k, n, h]) => (
                      <button key={String(k)} onClick={() => set({ multimodal: k })} aria-pressed={!!f.multimodal === k} className={choiceCard(!!f.multimodal === k)}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>
                </div>}
                {/* by sea, the bill the buyer and seller agreed on: whoever books the transport asks the carrier for it */}
                {mode === "sea" && incoterm && f.payment && <div>
                  <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.whichTransportDocument)}</h2>
                  <p className="mt-1 text-[13px] text-muted">{buyerCarries(incoterm)
                    ? say(WIZARD_UI.asAgreedWithTheSupplier)
                    : say(wizardWords.asAgreed(supplierBi))}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {bills.map((k) => (
                      <Btn key={k.k} onClick={() => set({ bill: k.k })} aria-pressed={f.bill === k.k} wait={k.k === "ebl" && !eblOn() && WIZARD_UI.eblNotYet} className={cx(choiceCard(f.bill === k.k), k.k === "ebl" && !eblOn() && "cursor-not-allowed opacity-50")}>
                        <span className="block font-medium text-fg">{L(k.name)}</span><span className="mt-0.5 block text-[12px] text-muted">{L(billHint(k.k, f.payment || undefined))}</span>
                      </Btn>
                    ))}
                  </div>
                  {/* the goods in containers under the line's bill, or in bulk on a chartered vessel (UCP 600 Art. 22: on whatever
                      bill was agreed); on paper, or under one multimodal bill from origin for every leg to the port (Art. 19) */}
                  {f.bill && <h3 className="mt-4 text-[13px] font-semibold text-muted">{say(WIZARD_UI.howTheGoodsAreCarried)}</h3>}
                  {f.bill && <div className="mt-2 flex flex-wrap gap-2">
                    {([["line", say(WIZARD_UI.inContainers), say(wizardWords.lineBill(f.bill))],
                      ["bulk", say(BULK_CARGO), say(WIZARD_UI.grainCementSteelACharter)],
                      ...(f.bill === "paper" ? [["multimodal", say(WIZARD_UI.multimodalBillOfLading), say(WIZARD_UI.oneBillFromOriginToThePort)]] as const : [])] as const).map(([k, n, h]) => (
                      <button key={k} onClick={() => set({ bulk: k === "bulk", multimodal: k === "multimodal" })} aria-pressed={(bulk ? "bulk" : multimodal ? "multimodal" : "line") === k}
                        className={cx(choiceCard((bulk ? "bulk" : multimodal ? "multimodal" : "line") === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                  {/* a paper bill no bank holds title through: its originals couriered, or surrendered at origin as agreed */}
                  {f.bill === "paper" && !banks && <h3 className="mt-4 text-[13px] font-semibold text-muted">{say(WIZARD_UI.howTheOriginalsReachYou)}</h3>}
                  {f.bill === "paper" && !banks && <div className="mt-2 flex flex-wrap gap-2">
                    {([[false, say(WIZARD_UI.originalsByCourier), say(WIZARD_UI.theSupplierSendsYouThe)],
                      [true, say(DOC.TELEX.name), say(WIZARD_UI.theSupplierSurrendersTheOriginals)]] as const).map(([k, n, h]) => (
                      <button key={String(k)} onClick={() => set({ telex: k })} aria-pressed={!!f.telex === k} className={cx(choiceCard(!!f.telex === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                </div>}
                {means.length > 0 && (
                  <div className="rounded-xl bg-ice-100/70 px-4 py-4">
                    <h3 className="text-[14px] font-semibold">{say(WIZARD_UI.whatThisMeansForThe)}</h3>
                    <ul className="mt-2 space-y-1.5 text-[13.5px] text-fg">{means.map((m) => <li key={m.en} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(m)}</li>)}</ul>
                  </div>
                )}
              </>}
            </div>
          )}

          {at === "transport" && mode && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.whereTheGoodsArrive)}</h2>
                <div className="mt-3 max-w-sm"><label className={label} htmlFor="post">{say(WIZARD_UI.arrivingAt)}</label><Select id="post" value={post} onChange={(e) => set({ post: e.target.value })} className={field}>{!post && <option value="" disabled>{say(UI.choose)}</option>}{posts.map(([k, p]) => <option key={k} value={k}>{L(p.name)}</option>)}</Select></div>
                <p className="mt-2 text-[12px] text-faint">{say(openingWords.bookingDates(transportDoc(mode, f.bill, { bulk, multimodal }), buyerCarries(incoterm), supplierBi, !!f.forwarder, { mode, bulk }))}</p>
              </div>
              {/* import for home use, the one regime Sila files; another is declared in MicroClear, never refused here (audit 228 KCF-06) */}
              <div>
                <h3 className="text-[14px] font-semibold">{say(WIZARD_UI.doTheGoodsStay)}</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <button onClick={() => set({ regime: undefined })} aria-pressed={f.regime !== "other"} className={choiceCard(f.regime !== "other")}><span className="block font-medium text-fg">{say(WIZARD_UI.staysHomeUse)}</span></button>
                  <button onClick={() => set({ regime: "other" })} aria-pressed={f.regime === "other"} className={choiceCard(f.regime === "other")}><span className="block font-medium text-fg">{say(WIZARD_UI.staysOther)}</span></button>
                </div>
                {f.regime === "other" && <p className="mt-2 text-[12.5px] text-warn">{say(WIZARD_UI.staysOtherWarn)}</p>}
              </div>
              {buyerCarries(incoterm) && <div className="max-w-sm">
                <label className={label} htmlFor="forwarder">{say(WIZARD_UI.yourForwarderIfYouVe)}</label>
                <Select id="forwarder" value={f.forwarder} onChange={(e) => set({ forwarder: e.target.value })} className={field}><option value="">{say(WIZARD_UI.noneOrNotYet)}</option>{forwarders.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}<option value="__new">{say(WIZARD_UI.aNewForwarder)}</option></Select>
                {fwdAsk && <p className="mt-1 text-[12px] text-faint">{say(openingWords.ownRequest(fwdAsk))}</p>}
                {/* (the shared fields: its e-mail looked up on Sila, a forwarder there named by its own name; run C5, N47) */}
                {f.forwarder === "__new" && <NewCompanyFields id="fwd" role="forwarder" className="mt-2" nameLabel={say(WIZARD_UI.forwarderSCompanyName)} value={{ name: f.fwdName, email: f.fwdEmail, country: f.fwdCountry }} onChange={(v) => set({ fwdName: v.name, fwdEmail: v.email, fwdCountry: v.country })} />}
              </div>}
            </div>
          )}

          {at === "broker" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{say(WIZARD_UI.whoArrangesTheCustomsClearance)}</h2>
                <p className="mt-1 text-[13px] text-muted">{say(WIZARD_UI.aLicensedCustomsBrokerPrepares)}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {brokers.map((m) => <button key={m.broker} onClick={() => set({ broker: m.broker })} aria-pressed={pick === m.broker} className={choiceCard(pick === m.broker)}><OrgLine org={st.orgs[m.broker]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{say(APPOINTMENT.coveredNote)}</span></button>)}
                  {ownBrokers.map((m) => <button key={m.broker} onClick={() => set({ broker: `sign:${m.broker}` })} aria-pressed={pick === `sign:${m.broker}`} className={choiceCard(pick === `sign:${m.broker}`)}><OrgLine org={st.orgs[m.broker]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{m.state === "pending" && m.invitedBy === m.broker ? say(WIZARD_UI.itInvitedYouYouSign) : m.state === "pending" ? say(WIZARD_UI.registeredYouSignItsAppointment) : say(WIZARD_UI.yourBrokerBeforeYouSign)}</span></button>)}
                  {invited.map((m) => <button key={m.broker} onClick={() => set({ broker: `wait:${m.broker}` })} aria-pressed={pick === `wait:${m.broker}`} className={choiceCard(pick === `wait:${m.broker}`)}><span className="block font-medium text-fg">{L(st.orgs[m.broker].short)}</span><span className="mt-0.5 block text-[12px] text-muted">{m.state === "requested" ? say(WIZARD_UI.askedTheFileGoesTo) : say(WIZARD_UI.invitedNotOnSilaYet)}</span></button>)}
                  <button onClick={() => set({ broker: "invite" })} aria-pressed={pick === "invite"} className={choiceCard(pick === "invite")}><span className="block font-medium text-fg">{brokers.length || ownBrokers.length || invited.length ? say(WIZARD_UI.addAnotherBroker) : say(WIZARD_UI.addMyBroker)}</span><span className="mt-0.5 block text-[12px] text-muted">{say(WIZARD_UI.byItsEMailYou)}</span></button>
                  <button onClick={() => set({ broker: "later" })} aria-pressed={pick === "later"} className={choiceCard(pick === "later")}><span className="block font-medium text-fg">{say(WIZARD_UI.chooseLater)}</span><span className="mt-0.5 block text-[12px] text-muted">{say(WIZARD_UI.fromTheFileBeforeThe)}</span></button>
                </div>
                <h3 className="mt-5 text-[13px] font-semibold text-muted">{say(WIZARD_UI.orAnotherPartyArrangesIt)}</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <button onClick={() => set({ broker: "arr:forwarder", clrOrg: "" })} aria-pressed={arranging === "forwarder"} className={choiceCard(arranging === "forwarder")}><span className="block font-medium text-fg">{say(WIZARD_UI.yourForwarder)}</span><span className="mt-0.5 block text-[12px] text-muted">{say(forwarderArrangesWords({ mode, bulk }))}</span></button>
                  {mode === "sea" && !bulk && <button onClick={() => set({ broker: "arr:line", clrOrg: "" })} aria-pressed={arranging === "line"} className={choiceCard(arranging === "line")}><span className="block font-medium text-fg">{say(WIZARD_UI.theShippingLineOrIts)}</span><span className="mt-0.5 block text-[12px] text-muted">{say(WIZARD_UI.doorDeliveryTheLineHas)}</span></button>}
                  {/^D/.test(incoterm) && <button onClick={() => set({ broker: "arr:supplier" })} aria-pressed={arranging === "supplier"} className={choiceCard(arranging === "supplier")}><span className="block font-medium text-fg">{say(WIZARD_UI.theSupplier)}</span><span className="mt-0.5 block text-[12px] text-muted">{L(supplierClearsWords(incoterm))}</span></button>}
                </div>
                {(arranging === "forwarder" || arranging === "line") && (
                  <div className="mt-3 max-w-sm space-y-2">
                    <label className={label} htmlFor="clr-org">{arranging === "forwarder" ? say(WIZARD_UI.yourForwarder) : say(WIZARD_UI.theShippingLineOrIts)}</label>
                    <Select id="clr-org" value={clrPick} onChange={(e) => set({ clrOrg: e.target.value })} className={field}>
                      <option value="" disabled>{say(UI.choose)}</option>
                      {arranging === "forwarder" && newFwd && <option value="__fwd">{f.fwdName.trim()}</option>}
                      {(arranging === "forwarder" ? forwarders : carriers).map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
                      <option value="__new">{arranging === "forwarder" ? say(WIZARD_UI.aNewForwarder) : say(WIZARD_UI.anotherLineOrAgent)}</option>
                    </Select>
                    {clrPick === "__new" && <>
                      <div><label className={label} htmlFor="clr-name">{say(WIZARD_UI.companyName)}</label><input maxLength={TEXT_MAX.name} id="clr-name" autoComplete="off" value={f.clrName ?? ""} onChange={(e) => set({ clrName: e.target.value })} className={field} /></div>
                      <div><label className={label} htmlFor="clr-email">{say(UI.itsEmail)}</label><input maxLength={TEXT_MAX.email} id="clr-email" autoComplete="off" type="email" value={f.clrEmail ?? ""} onChange={(e) => set({ clrEmail: e.target.value })} className={cx(field, "ltr")} /></div>
                      <div><label className={label} htmlFor="clr-country">{say(WIZARD_UI.country)}</label><Select id="clr-country" value={f.clrCountry ?? ""} onChange={(e) => set({ clrCountry: e.target.value })} className={field}><option value="" disabled>{say(UI.choose)}</option>{countriesBy(L).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</Select></div>
                    </>}
                    <p className="text-[12px] text-faint">{say(WIZARD_UI.itGetsItsOwnLink)}</p>
                  </div>
                )}
                {/* the clearance left to another party: this file's answer, for the broker it names */}
                {arranging && (
                  <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                    <input type="checkbox" checked={f.share} onChange={(e) => set({ share: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                    <span><span className="font-medium text-fg">{say(WIZARD_UI.letCustomsSeeTheFile)}</span>
                      <span className="block text-[12.5px] text-muted">{agenciesOn() ? say(WIZARD_UI.customsOfficersAndTheAgencies)
                        : say(WIZARD_UI.customsOfficersSeeItWith)}</span></span>
                  </label>
                )}
                {/* the same consent as with a broker already appointed: signed into the new appointment, for this file and the next */}
                {(!!signing || byEmail) && (
                  <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                    <input type="checkbox" checked={f.shareNew} onChange={(e) => set({ shareNew: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                    <span><span className="font-medium text-fg">{say(WIZARD_UI.letCustomsSeeTheFile)}</span>
                      <span className="block text-[12.5px] text-muted">{agenciesOn() ? say(WIZARD_UI.customsOfficersAndTheAgencies)
                        : say(WIZARD_UI.customsOfficersSeeItWith)}</span></span>
                  </label>
                )}
                {pick === "invite" && (
                  <div className="mt-3 max-w-sm">
                    <div><label className={label} htmlFor="ib-email">{say(UI.brokerEmail)}</label><input maxLength={TEXT_MAX.email} id="ib-email" autoComplete="off" type="email" value={f.ibEmail} onChange={(e) => set({ ibEmail: e.target.value })} className={cx(field, "ltr")} /></div>
                  </div>
                )}
              </div>
              {mandate && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                  <input type="checkbox" checked={f.share && mandate.shareWithCustoms} disabled={!mandate.shareWithCustoms} onChange={(e) => set({ share: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                  <span><span className="font-medium text-fg">{say(WIZARD_UI.letCustomsSeeTheFile)}</span>
                    <span className="block text-[12.5px] text-muted">{mandate.shareWithCustoms ? (agenciesOn() ? say(WIZARD_UI.customsOfficersAndTheAgencies2)
                      : say(WIZARD_UI.customsOfficersSeeItWith2)) : say(WIZARD_UI.turnOnSharingInYour)}</span></span>
                </label>
              )}
            </div>
          )}

          {/* the Payment page, on its own: the fee, and how it is paid (billing.ts fileFee; the gateway, pay/gateway.ts) */}
          {at === "payment" && due.kind !== "off" && <div className="space-y-5">
            <h2 className="text-[17px] font-semibold">{say(PAYMENT_STEP_UI.title)}</h2>
            {/* (back from KNET or a card with the payment in: only the file left to open) */}
            {paidBack === "paid" && due.kind === "fee" ? <p role="status" className="rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13px] text-sea-600">{say(PAYMENT_STEP_UI.paid)}</p> : <PaymentBack state={paidBack} />}
            <div className="flex items-baseline justify-between gap-3 rounded-xl border border-line bg-white px-4 py-4">
              <span className="text-[14px] text-fg">{say(PAYMENT_STEP_UI.item)}</span>
              <span className="ltr text-[20px] font-semibold tabular-nums">{due.kind === "free" ? say(PAYMENT_STEP_UI.free) : say(amountWords(due.fee))}</span>
            </div>
            {due.kind === "free" ? <p className="text-[13px] text-muted">{say(fileFeeWords(due)!)}</p> : paidBack === "paid" && due.kind === "fee" ? null : (
              <fieldset className="rounded-xl border border-line bg-white p-4">
                <legend className="px-1 text-[14px] font-semibold">{say(PAYMENT_STEP_UI.payWith)}</legend>
                <div className="space-y-3 text-[13.5px]">
                  {([...(due.kind === "fee" ? [["balance", PAYMENT_STEP_UI.balance, balanceWords(due.balance)] as const] : []),
                    ["knet", PAYMENT_STEP_UI.knet, null] as const, ["card", PAYMENT_STEP_UI.card, null] as const,
                    ["code", PAYMENT_STEP_UI.code, PAYMENT_STEP_UI.codeHint] as const]).map(([k, name, hint]) => (
                    <label key={k} className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="pay-by" checked={payBy === k} onChange={() => { setPayBy(k); setPayFailed(false); }} className="mt-1 size-4 accent-[#0e2a4f]" />
                      <span><span className="font-medium text-fg">{say(name)}</span>
                        {hint && <span className="block text-[12.5px] text-muted">{say(hint)}</span>}</span>
                    </label>
                  ))}
                  {payBy === "code" && <div className="max-w-xs ps-7">
                    <label htmlFor="pay-code" className="block text-[12.5px] font-medium text-fg">{say(PAYMENT_STEP_UI.codeField)}</label>
                    <input id="pay-code" value={code} maxLength={TEXT_MAX.paperNo} onChange={(e) => setCode(e.target.value)} autoComplete="off" spellCheck={false} className={cx(field, "ltr mt-1 font-mono")} />
                  </div>}
                </div>
              </fieldset>
            )}
            {payFailed && <p role="alert" className="text-[12.5px] text-warn">{say(A_BILLING_UI.couldNotStart)}</p>}
          </div>}
          {step === review && <div className="mt-6">
              <div className="rounded-xl bg-ice-100/70 px-4 py-4">
                <h3 className="text-[14px] font-semibold">{say(WIZARD_UI.whatHappensWhenYouOpen)}</h3>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-fg">
                  {/* the order first; under a credit the supplier's proforma follows, and what it ships and presents follows the credit */}
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{L(orderGoesWords({ name: supplierName, email: supplierEmail, payment: f.payment, credit: drawing?.ref, docs: fromSupplier, client: forClient }))}</li>
                  {/* each further supplier: its own invoice, asked as the file opens, on its own link (D248) */}
                  {others.map((_, k) => <li key={`other-${k}`} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(ow.asked(otherName(k)))}</li>)}
                  {/* the importer's forwarder books once the deal stands: after the proforma, the credit, or the payment in advance */}
                  {fwdName && mode && fwdAsk && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.forwarderAsked(fwdNamed, fwdAsk, f.payment))}</li>}
                  {/* an eBL: who it passes through registers from its link (policy: mustRegister); everyone else works from links */}
                  {mode === "sea" && f.bill === "ebl" && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{f.payment === "lc"
                    ? say(WIZARD_UI.theBillOfLadingIsLc) : throughBanks(f)
                    ? say(WIZARD_UI.theBillOfLadingIs)
                    : say(WIZARD_UI.theBillOfLadingIs2)}</li>}
                  {!forClient && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.papers(signing ? "signing" : mandate ? "signed" : undefined))}</li>}
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{forClient ? say(clearsAs) : signing ? say(openingWords.signing(brokerName))
                    : byEmail ? say(openingWords.byEmail(brokerName))
                    : arranging ? say(openingWords.arranging(arranging === "supplier" ? "supplier" : arranging === "line" ? "line" : "forwarder",
                        arranging === "supplier" ? supplierName : clrPick === "__fwd" ? f.fwdName.trim() : clrPick === "__new" && f.clrName?.trim() ? f.clrName.trim() : clrPick && !clrPick.startsWith("__") ? L(st.orgs[clrPick]?.short ?? { en: "", ar: "" }) : undefined))
                    : pick === "invite" ? say(WIZARD_UI.giveTheBrokerageSE)
                    : awaited ? say(openingWords.awaited(brokerNamed))
                    : broker ? say(openingWords.appointed(brokerNamed))
                    : !pick ? say(WIZARD_UI.chooseWhichOfYourBrokers)
                    : say(WIZARD_UI.noBrokerYetChooseOne)}</li>
                  {/* whether customs sees the file before the goods arrive, as the file's own switch will say it (run C2, N23: with
                      the broker chosen later the box went, and the summary said nothing) */}
                  {/* (once the post is chosen: a broker opening its client's file has the post on this last step) */}
                  {post && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{L(customsSwitchWords(pst, pv, forClient ? me.org.id : importer, false).state)}</li>}
                  {/* paid by a credit: the bank's part comes from the file, through its own link */}
                  {/* a further shipment under a credit already issued: the importer's copy of it goes on the file, with its bank */}
                  {f.payment === "lc" && drawing && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.creditCopy(drawing.ref, drawing.file))}</li>}
                  {f.payment === "lc" && !drawing && (() => {
                    // the permits the goods need before they ship are applied for with the proforma, before the credit
                    const permits = permitsFirst({ payment: f.payment, checklist }).map((i) => i.label);
                    return <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.creditAsked(permits))}</li>;
                  })()}
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(WIZARD_UI.deadlinesThatCountFromDeparture)}</li>
                </ul>
              </div>
              {/* a client off Sila: its broker chooses, for this file, whether customs sees it before arrival (the owner, 21
                  December; readiness audit ws4-21: the file was shared with nothing asked) */}
              {forClient && clientOffSila(st, importer) && (
                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                  <input type="checkbox" checked={f.share} onChange={(e) => set({ share: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                  <span><span className="font-medium text-fg">{say(WIZARD_UI.letCustomsSeeTheFile)}</span>
                    <span className="block text-[12.5px] text-muted">{say(WIZARD_UI.customsYourChoice)}</span></span>
                </label>
              )}
              {/* how what comes in goes on: by the importer's hand, or by itself to the parties that use it (a client on Sila
                  chooses it itself, not its broker opening the file) */}
              {(!forClient || clientOffSila(st, importer)) && (
                <fieldset className="mt-4 rounded-xl border border-line bg-white p-4">
                  <legend className="px-1 text-[14px] font-semibold">{say(WIZARD_UI.whenDocumentsComeIn)}</legend>
                  <div className="space-y-3 text-[13.5px]">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="sending" checked={!f.auto} onChange={() => set({ auto: false })} className="mt-1 size-4 accent-[#0e2a4f]" />
                      <span><span className="font-medium text-fg">{say(WIZARD_UI.youSendThemOn)}</span>
                        <span className="block text-[12.5px] text-muted">{say(WIZARD_UI.eachComesToYouFirst)}</span></span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="sending" checked={!!f.auto} onChange={() => set({ auto: true })} className="mt-1 size-4 accent-[#0e2a4f]" />
                      <span className="min-w-0"><span className="font-medium text-fg">{say(WIZARD_UI.sendThemOnAutomatically)}</span>
                        <span className="block text-[12.5px] text-muted">{say(autoSendWords(sendsTo.length))}</span>
                        <ul className="mt-1 space-y-0.5 text-[12.5px] text-muted">
                          {sendsTo.map((x) => <li key={x.org}><span className="text-fg">{L(partyLabel(pst, pv, x.org))}</span>: {L(listBi(x.types.map((t) => docOn(pv, t)), { things: true, and: false }))}</li>)}
                        </ul>
                      </span>
                    </label>
                  </div>
                </fieldset>
              )}
          </div>}

          {/* what setting up the file takes, where Sila charges (billing.ts): short of the fee, a payment first */}
          {step === last && clientPays && billing() && <p className="mt-6 text-[13px] text-muted">{say(clientPaysWords(st, payer!))}</p>}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
            {step > 0 ? <button onClick={() => setStep(step - 1)} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{say(WIZARD_UI.back)}</button> : <span />}
            {step < last
              ? <Btn wait={stepNeeds[keys[step]]} onClick={() => setStep(step + 1)} className={btn.primary}>{say(WIZARD_UI.continue)}<ArrowRight className="size-4 rtl:-scale-x-100" /></Btn>
              // (KNET or a card: the gateway's page, and back to this page with the payment in the balance; billing.tsx pay)
              : at === "payment" && (payBy === "knet" || payBy === "card") && (fee.kind === "fee" || fee.kind === "short")
                ? <Btn busy={paying} onClick={async () => { setPaying(true); setPayFailed(false); if (await pay(fee.fee, payBy, me.ws === "broker" ? "/broker/new/" : "/trade/new/")) { setPayFailed(true); setPaying(false); } }} className={btn.primary}><CreditCard className="size-4" />{say(payWords(fee.fee))}</Btn>
              : at === "payment" && fee.kind !== "free" && fee.kind !== "off" && (!payBy || (payBy === "code" && !code.trim()) || fee.kind === "short")
                ? <Btn wait={payBy === "code" ? PAYMENT_STEP_UI.enterCode : PAYMENT_STEP_UI.payWith} className={btn.primary}><FilePlus2 className="size-4" />{say(WIZARD_UI.openTheFileAndAsk)}</Btn>
              : <Btn busy={busy} wait={keys.map((k) => stepNeeds[k]).find(Boolean)} onClick={submit} className={btn.primary}><FilePlus2 className="size-4" />{busy ? say(WIZARD_UI.openingTheFile) : say(WIZARD_UI.openTheFileAndAsk)}</Btn>}
          </div>
        </Card>

        <div className={cx("xl:sticky xl:top-24 xl:self-start", at === "payment" && "hidden")}>
          <Card>
            <CardHeader title={say(WIZARD_UI.whatThisShipmentWillNeed)} count={checklist.length}
              action={<button onClick={onePress(() => setNeeds(!needs))} aria-expanded={needs} className={cx(btn.ghost, "-my-1 px-2 py-1 text-[12.5px] xl:hidden")}>{needs ? say(WIZARD_UI.hide) : say(WIZARD_UI.show)}<ChevronDown className={cx("size-4 transition", needs && "rotate-180")} /></button>} />
            <div className={cx(!needs && "max-xl:hidden")}>
            {/* grouped by why each document is needed, so each answer shows what it changes */}
            {sections.map((sec) => {
              // (the buyer's own insurance is asked by the question above, never ticked here: decision 19)
              const items = checklist.filter((i) => i.layer === sec.key && (!optional.some((r) => r.id === i.rule) || (i.rule === BUYER_INSURANCE && asking(i.rule))));
              const extras = optional.filter((r) => r.layer === sec.key && r.id !== BUYER_INSURANCE);
              if (!items.length && !extras.length && !sec.empty) return null;
              return (
                <div key={sec.key}>
                  <div className="border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{L(sec.title)}</div>
                  {/* (a section with nothing required but something good to add lists that, never "Nothing more" above it:
                      run I, 10 November, D383) */}
                  {items.length ? (
                    <ul className="divide-y divide-line">
                      {items.map((i) => (
                        <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12.5px]">
                          <span className="min-w-0"><span className="block truncate font-medium">{L(i.label)}</span><span className="block truncate text-[12px] text-muted">{i.type === "MANDATE" && covering ? <>{say(coveredBy)} {L(st.orgs[covering].short)}</> : <>{dueWords(i) && <>{L(dueWords(i)!)} · </>}{((w) => "agent" in w ? L(w.agent) : "forwarder" in w ? (fwdName || say(WIZARD_UI.yourForwarder)) : "you" in w ? say(WIZARD_UI.you) : "bank" in w ? say(WIZARD_UI.yourBank) : "other" in w ? say(ow.owner(otherName(w.other))) : "supplier" in w ? (supplierName || say(WIZARD_UI.yourSupplierShort)) : <OrgLine org={st.orgs[w.org]} />)(senderOfDraft(i))}</>}</span>
                            {/* (the commercial invoice decides it, Customs Instruction 43/2024: not for food, whose batches and expiry it gives) */}
                            {i.type === "PL" && !packingKept(pst, pv) && <span className="block text-[12px] text-muted">{L(packingAskedWords(draft))}</span>}</span>
                          {i.type === "MANDATE" && (signs || byEmail) && <span className="shrink-0 text-[12px] text-muted">{say(WIZARD_UI.signedAsTheFileOpens)}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : sec.empty && !extras.length ? <p className="border-b border-line px-5 py-2.5 text-[12px] text-muted">{sec.empty && L(sec.empty)}</p> : null}
                  {extras.map((r) => (
                    <label key={r.id} className="flex cursor-pointer items-start gap-3 border-b border-line px-5 py-2.5 text-[12.5px]">
                      <input type="checkbox" checked={asking(r.id)} onChange={(e) => set({ asked: e.target.checked ? [...(f.asked ?? []), r.id] : (f.asked ?? []).filter((x) => x !== r.id) })} className="mt-0.5 size-4 accent-[#0e2a4f]" />
                      <span className="min-w-0"><span className="block font-medium">{L(r.label ?? docOn(draft, r.type))}</span>
                        <span className="block text-[12px] text-muted">{say(WIZARD_UI.goodToAddNotRequired)} {L(r.optional!)}</span></span>
                    </label>
                  ))}
                </div>
              );
            })}
            </div>
          </Card>
        </div>
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} act={byEmail ? { name: "appointBrokerByEmail", args: [mail, f.shareNew] } : { name: "appointBroker", args: [signs, signing ? f.shareNew : willShare] }} title={say(WIZARD_UI.customsBrokerAppointment)}
        fields={[{ label: say(WIZARD_UI.customsBroker), value: signing || signs ? L(st.orgs[signing || signs]?.name ?? atMail?.name ?? { en: "", ar: "" }) : mail },
          { label: say(WIZARD_UI.licence), value: st.orgs[signing || signs]?.ids.brokerLicence ?? (atMail && atMail.id === (signing || signs) ? atMail.licence : undefined) ?? (byEmail ? say(WIZARD_UI.checkedBySilaAsIt) : "") },
          { label: say(APPOINTMENT.covers), value: say(APPOINTMENT.everyShipment) }, { label: say(WIZARD_UI.thisShipment), value: `${L(draft.goods)}${supplierName ? ` · ${supplierName}` : ""}` }, { label: say(WIZARD_UI.sendToCustomsBeforeArrival), value: (signing || byEmail ? f.shareNew : willShare) ? say(WIZARD_UI.yes) : say(WIZARD_UI.no) }]}
        confirmLabel={say(WIZARD_UI.signAppointment)} onSigned={(a) => open(byEmail ? { email: a[0], share: a[1] } : { broker: a[0], share: a[1] })} />
    </>
  );
}
