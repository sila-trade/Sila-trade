"use client";
import { agenciesOn } from "@/lib/sila/env";
import { knownLaterWords, modeTerms } from "@/lib/sila/mode-words";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, FilePlus2, Plane, Ship, Truck } from "lucide-react";
import { useT } from "../i18n-provider";
import { OrgLine, useSay, useTx } from "./bits";
import { autoSendWords, dealMeansWords, openingWords, wizardWords, orderGoesWords, otherSuppliersWords, SUPPLIERS_SHOWN } from "@/lib/sila/goods-words";
import { GoodsPicker, useTariff } from "./tariff-codes";
import { btn, Card, CardHeader, cx, field, label, PageHeader } from "../ui";
import { type Bi, lowerFirst } from "@/lib/i18n";
import { billChoices, billHint, countriesBy, COUNTRY, DOC, docOn, dueWords, MODE, MODE_WAY, originGroup, PAYMENTS, RULES } from "@/lib/sila/catalog";
import { packingKept } from "@/lib/sila/engine";
import { citeText } from "@/lib/sila/law";
import { buyerCarries } from "@/lib/sila/incoterms";
import { currencies } from "@/lib/sila/tariff";
import { useMe } from "@/lib/sila/me";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { appointBroker, appointBrokerByEmail, createShipment, inviteOrg } from "@/lib/sila/store";
import { SignDrawer } from "../sign-drawer";
import { emptyForm, type Other, SEVERAL, STEP_NAME, transportDoc, type WizardForm as Form, wizardModel } from "@/lib/sila/wizard-page";
import type { Mode, Org, Payment, Shipment, State } from "@/lib/sila/types";
import { autoRoute } from "@/lib/sila/view";
import { permitsFirst } from "@/lib/sila/process";
import { partyLabel } from "./release";
import { HOME } from "@/lib/sila/home";
import { packingAskedWords } from "@/lib/sila/doc-words";
import { supplierClearsWords } from "@/lib/sila/file-words";

const MODES: { k: Mode; icon: typeof Ship; name: Bi }[] = [
  { k: "sea", icon: Ship, name: MODE.sea }, { k: "air", icon: Plane, name: MODE.air }, { k: "land", icon: Truck, name: MODE.land },
];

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
 * the documents it will need follow each answer as it is given. Only the importer opens a shipment: its broker is named
 * on the last step (a broker invites its clients, and opens none for them: the owner, 3 November).
 */
function Wizard() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const router = useRouter();
  const [saved] = useState(() => (me ? loadDraft<Form>(me.org.id) : null));
  const opening = useRef(false);
  const [busy, setBusy] = useState(false);
  const [resumed, setResumed] = useState(!!saved);
  const [step, setStep] = useState(saved?.step ?? 0);
  const [needs, setNeeds] = useState(false);
  const [sign, setSign] = useState(false);
  const [supQuery, setSupQuery] = useState("");
  const [f, setF] = useState<Form>(() => ({ ...emptyForm(), ...(saved?.f ?? {}) }));
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));
  useTariff();
  const org = me?.org.id;
  // kept as it is answered, so leaving the form and coming back carries on
  useEffect(() => { if (org && (f.exporter || f.codes.length)) saveDraft(org, { f, step }); }, [org, f, step]);

  const st = me?.st;
  if (!me || !st) return null;
  if (me.org.profile !== "importer") return <Card className="p-8 text-center text-muted">{tx("Shipments are opened by the importer.", "يفتح المستورد ملفات شحناته.")}</Card>;

  const importer = me.org.id;
  // the form's answers as data (wizard-page.ts): what each step asks, whether it is answered, the documents the file needs
  const { keys, last, exporters, usual, allSuppliers, suppliers, pw, forwarders, brokers, ownBrokers, invited, pick, mandate, broker, awaited, mail, onSila, mailedYours, signing, byEmail, signs, covering, others, otherHome, goods, supplierCountry, claims, country, group, asksFrom, leaves, zone, asksMarket, market, fromZone, barred, mode, posts, post, terms, incoterm, arranging, carriers, newFwd, clrPick, telex, bulk, credits, drawing, fwdPick, supplierEmail, draft, payBi, checklist, optional, asking, agentRules, sections, fromSupplier, fwdAsk, valid, found } = wizardModel(st, importer, f, supQuery);
  const at = keys[step];
  // (the parties by name, in the reader's language)
  const setOther = (k: number, x: Partial<Other>) => set({ others: others.map((o, j) => (j === k ? { ...o, ...x } : o)) });
  const ow = otherSuppliersWords(L(st.orgs[f.exporter]?.short ?? { en: f.newName.trim(), ar: f.newName.trim() }));
  const supplierName = f.exporter === "__new" ? f.newName.trim() : L(st.orgs[f.exporter]?.short ?? { en: "", ar: "" });
  const otherName = (k: number) => { const o = others[k]; return !o ? "" : o.exporter === "__new" ? o.newName.trim() : L(st.orgs[o.exporter]?.short ?? { en: "", ar: "" }); };
  const fwdName = fwdPick === "__new" ? f.fwdName.trim() : fwdPick ? L(st.orgs[fwdPick]?.short ?? { en: "", ar: "" }) : "";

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
    const exporter = f.exporter === "__new" ? await inviteOrg(me.actor, f.newName.trim(), f.newCountry, f.newEmail.trim()) : f.exporter;
    const forwarder = fwdPick === "__new" ? await inviteOrg(me.actor, f.fwdName.trim(), f.fwdCountry, f.fwdEmail.trim(), "forwarder") : fwdPick || undefined;
    // further suppliers: a new one invited by its e-mail, as the first
    const more: { exporter: string; codes: string[]; origin?: string }[] = [];
    for (const o of others) more.push({ exporter: o.exporter === "__new" ? await inviteOrg(me.actor, o.newName.trim(), o.newCountry, o.newEmail.trim()) : o.exporter, codes: o.codes, ...(o.origin ? { origin: o.origin } : {}) });
    // the broker invited: Sila e-mails it, and the file waits for it: it goes to it once it has registered and the
    // importer signed its appointment
    const waiting = appointing ? undefined : awaited || undefined;
    const to = appointing ? undefined : broker || (mailedYours ? onSila : "") || undefined;
    // the goods' lines stand in for the invoice's until the supplier sends it; their name and kind come from the tariff
    clearDraft(me.org.id);
    const id = await createShipment(me.actor, {
      mode: mode!, country, from: leaves || undefined, ...(fromZone ? { freeZone: true } : {}), post, exporter, forwarder, broker: to, ...(!to && waiting ? { awaitingBroker: waiting } : {}),
      // (the rule alone: the place follows from it as the file opens, catalog.ts openingPlace)
      currency: f.currency, incoterm, codes: f.codes, value: Number(f.value) || undefined,
      // with a broker still to accept, the file is shared once they do
      // (a broker invited now: its appointment, signed once it registers, carries the consent)
      // (the clearance left to another party: the importer's own answer, for the broker it names)
      share: arranging ? f.share : (!!to || !!waiting) && f.share && (pick === "invite" || !!mandate?.shareWithCustoms), payment: (f.payment || undefined) as Payment | undefined,
      ...(f.payment === "cad" ? { collection: f.collection ?? "dp" } : {}),
      ...(mode === "sea" && f.bill ? { billKind: f.bill } : {}),
      ...(telex ? { telex: true } : {}),
      ...(drawing ? { credit: drawing.file } : {}),
      ...(f.financing && (f.payment === "lc" || (f.payment === "cad" && f.collection !== "da")) ? { financing: f.financing } : {}),
      ...(bulk ? { bulk: true } : {}),
      ...(mode === "land" && f.multimodal ? { multimodal: true } : {}),
      ...(f.auto ? { autoRelease: true } : {}),
      ...(more.length ? { others: more } : {}),
      ...(optional.some((r) => asking(r.id)) ? { asked: optional.filter((r) => asking(r.id)).map((r) => r.id) } : {}),
      // the clearance left to another party: a forwarder or line on Sila by its id, a new one by its e-mail
      ...(arranging ? { clearance: { as: arranging, ...(arranging === "supplier" ? {} : { org: clrPick === "__fwd" ? forwarder! : clrPick === "__new" ? { name: f.clrName!.trim(), email: f.clrEmail!.trim(), country: f.clrCountry! } : clrPick }) } } : {}),
    });
    // (not opened: the draft is kept, to try again)
    if (!id) { saveDraft(me.org.id, { f, step }); return; }
    if (appointing?.email) await appointBrokerByEmail(me.actor, appointing.email, appointing.share, id);
    else if (appointing?.broker) await appointBroker(me.actor, appointing.broker, appointing.share, id);
    clearDraft(me.org.id);
    router.push(`/trade/shipment/?id=${id}`);
  };
  // a broker appointed now: the signature first, then the file opens and goes to them
  const submit = () => (signs || byEmail ? setSign(true) : open());

  // (min-w-0: a long company name is cut short inside its choice, never widens a phone's page, 7 November)
  const choice = (on: boolean) => cx("min-w-0 rounded-xl border px-4 py-3 text-start text-[13.5px] transition", on ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(6_18_42/0.35)] ring-2 ring-sea-400/20" : "border-line bg-surface-solid/60 hover:border-line-strong");
  const termButton = (t: { k: string; hint: Bi }) => (
    <button key={t.k} onClick={() => set({ incoterm: t.k })} aria-pressed={incoterm === t.k} className={choice(incoterm === t.k)}>
      <span className="ltr block font-medium text-fg">{t.k}</span><span className="mt-0.5 block text-[12px] text-muted">{L(t.hint)}</span>
    </button>
  );
  const sub = tx(knownLaterWords(mode).en, knownLaterWords(mode).ar);
  // where documents would go if they were sent on automatically: each party, with what it uses (the parties the file
  // will name stand in under their own ids, so a new supplier or forwarder, or a broker still to accept, shows by name)
  const willShare = f.share && (mandate ? !!mandate.shareWithCustoms : mailedYours ? !!brokers.find((m) => m.broker === onSila)?.shareWithCustoms : signing || byEmail ? f.shareNew : false);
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
    // the heading names the supplier: the options say "the supplier"
    const h = k === "advance" ? tx("You pay the supplier before the goods ship. It then sends you the original documents.", "تدفعون إلى المورد قبل شحن البضاعة، ثم يرسل إليكم المستندات الأصلية.")
      : k === "open" ? tx("You pay the supplier an agreed time after the goods ship, such as 30 or 60 days. It sends you the original documents.", "تدفعون إلى المورد بعد الشحن بمدة متفق عليها، كأن تكون 30 أو 60 يوماً، ويرسل إليكم المستندات الأصلية.")
      : k === "cad" ? tx("The supplier's bank sends the original documents to your bank. You pay, or accept a draft, there and it hands them to you.", "يرسل بنك المورد المستندات الأصلية إلى بنككم، فتدفعون أو تقبلون كمبيالة لديه ويسلّمها إليكم.")
      : k === "ncv" ? tx("Samples, or goods replaced free of charge: you pay nothing. The supplier's proforma invoice states their value for customs.", "عيّنات، أو بضاعة تُستبدل مجاناً: لا تدفعون شيئاً، وتذكر فاتورة المورد المبدئية قيمتها للجمارك.")
      : tx("Your bank opens a letter of credit. It pays the supplier once the documents match it, then hands them to you.", "يفتح بنككم اعتماداً مستندياً، فيدفع إلى المورد عندما تطابقه المستندات ثم يسلّمها إليكم.");
    return exw ? `${h} ${tx("Unusual with EXW: the transport document is issued to your forwarder, not to the supplier.", "غير معتاد مع EXW: يصدر مستند النقل لوكيل شحنكم لا للمورد.")}` : h;
  };

  // what this deal means for the file: who books the transport, whether a bank is in it, how the originals travel (goods-words.ts)
  const supplierBi = f.exporter === "__new" ? { en: f.newName.trim(), ar: f.newName.trim() } : st.orgs[f.exporter]?.short;
  const means = dealMeansWords({ incoterm, payment: f.payment as Payment | "", collection: f.collection, drawing, financing: f.financing || undefined, mode, bill: f.bill, telex, multimodal: f.multimodal, bulk }, supplierBi);
  // a bank holds title to the goods through the documents: under a credit or a collection
  const banks = f.payment === "lc" || f.payment === "cad";

  // where the goods were made: from the supplier's country, or (a broker opening the file, with no supplier) stated
  const originField = (
    <div className="mt-4 grid gap-1.5 sm:max-w-sm">
      <label className={cx(label, "mb-0")} htmlFor="origin">{tx("Goods made in", "بلد منشأ البضاعة")}</label>
      <select id="origin" value={country} onChange={(e) => set({ origin: e.target.value === supplierCountry && !claims ? "" : e.target.value })} className={field}>
        {!country && <option value="" disabled>{tx("Choose", "اختاروا")}</option>}
        {countriesBy(L, [HOME.country]).map(([k, n]) => <option key={k} value={k}>{L(n)}</option>)}
      </select>
      {!country && claims && <p className="text-[12px] text-muted">{tx("Where the goods were made, as the supplier's invoice will state: a GCC or Arab origin is duty-free, on its certificate of origin.", "حيث صُنعت البضاعة كما ستذكر فاتورة المورد: المنشأ الخليجي أو العربي معفى من الرسوم بشهادة منشئه.")}</p>}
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
        {zone && <p className="text-[12px] text-muted">{say(wizardWords.fromZone(zone))}</p>}
        {/* foreign goods in a GCC country: in its local market, or in a free zone there */}
        {asksMarket && <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
          {([["local", tx("Local market", "السوق المحلية"), L(wizardWords.localMarket(COUNTRY[leaves]))],
            ["fz", tx("Free zone", "منطقة حرة"), L(wizardWords.freeZone(COUNTRY[leaves]))]] as const).map(([k, n, h]) => (
            <button key={k} onClick={() => set({ market: k })} aria-pressed={market === k} className={choice(market === k)}>
              <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
            </button>
          ))}
        </div>}
        {/* goods from a free zone never entered the GCC: imports from outside, charged in Kuwait (the GCC customs union, item 4) */}
        {fromZone && <p className="text-[12px] text-muted">{tx("Goods from a free zone are treated as imported from outside the GCC: Kuwait charges the duty.", "تُعامل البضاعة الخارجة من منطقة حرة معاملة المستوردة من خارج دول المجلس: تُحصّل الكويت الرسوم.")}</p>}
        {/* goods made outside the GCC that leave from a GCC country entered the customs union there (GCC single point of entry) */}
        {market === "local" && <p className="text-[12px] text-muted">{say(wizardWords.enteredGcc(COUNTRY[leaves]))}</p>}
      </div>}
    </div>
  );
  return (
    <>
      <PageHeader title={tx("New shipment", "شحنة جديدة")} sub={sub} />
      {resumed && (
        <p className="-mt-2 mb-4 text-[13px] text-muted">{(() => {
          // what is already chosen, so the draft picked up is the one meant
          return say(wizardWords.carryingOn({ supplier: supplierBi, goods: f.codes.length ? goods : undefined, way: mode ? MODE_WAY[mode] : undefined, terms: incoterm || undefined, payment: payBi }));
        })()}{" "}
          <button onClick={() => { clearDraft(me.org.id); setF(emptyForm()); setStep(0); setResumed(false); }} className="font-medium text-accent-text hover:underline">{tx("Start over", "ابدأوا من جديد")}</button></p>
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
          {at === "supplier" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("Who is your supplier?", "من مورّدكم؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("The company selling you the goods. It gets one request for exactly the documents this shipment needs.", "الشركة التي تبيعكم البضاعة. يصلها طلب واحد بالمستندات التي تحتاجها هذه الشحنة بالضبط.")}</p>
                {allSuppliers.length > SUPPLIERS_SHOWN && <div className="mt-3">
                  <label className="sr-only" htmlFor="sup-search">{say(pw.search)}</label>
                  <input id="sup-search" type="search" autoComplete="off" value={supQuery} onChange={(e) => setSupQuery(e.target.value)} className={field} placeholder={say(pw.placeholder)} />
                  {(supQuery.trim() ? (found.length ? undefined : pw.none) : pw.recent) && <p className="mt-1 text-[12px] text-muted">{say((supQuery.trim() ? pw.none : pw.recent)!)}</p>}
                </div>}
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button onClick={() => set({ exporter: "__new", origin: "", leaves: "", market: undefined })} aria-pressed={f.exporter === "__new"} className={choice(f.exporter === "__new")}>
                    <span className="font-medium text-fg">{tx("A new supplier", "مورد جديد")}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">{tx("It gets a secure link. No account needed", "يصله رابط آمن دون حاجة إلى حساب")}</span>
                  </button>
                  {suppliers.map((o) => (
                    <button key={o.id} onClick={() => set({ exporter: o.id, origin: "", leaves: "", market: undefined })} aria-pressed={f.exporter === o.id} className={choice(f.exporter === o.id)}>
                      <OrgLine org={o} className="font-medium text-fg" />
                      <span className="mt-0.5 block text-[12px] text-muted">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}{usual.has(o.id) ? tx(" · on your earlier shipments", " · في شحناتكم السابقة") : ""}{o.member ? "" : tx(" · not on Sila yet", " · غير مسجّل في صلة بعد")}</span>
                      {!o.member && o.email && <span className="ltr mt-0.5 block truncate text-[12px] text-faint">{o.email}</span>}
                    </button>
                  ))}
                </div>
                {f.exporter === "__new" && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div><label className={label} htmlFor="new-name">{tx("Supplier's company name", "اسم شركة المورد")}</label><input id="new-name" autoComplete="off" value={f.newName} onChange={(e) => set({ newName: e.target.value })} className={field} /></div>
                    <div><label className={label} htmlFor="new-email">{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id="new-email" type="email" autoComplete="off" value={f.newEmail} onChange={(e) => set({ newEmail: e.target.value })} className={cx(field, "ltr")} placeholder="export@supplier.com" /></div>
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
                <h2 className="text-[17px] font-semibold">{tx("What are you importing?", "ماذا تستوردون؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("Pick the goods in Kuwait's customs tariff: search, or browse it by category. The approvals and documents they need follow from the lines.", "اختاروا البضاعة في التعرفة الجمركية الكويتية بالبحث أو بالتصفح حسب الفئة، وتتبع البنودَ الموافقاتُ والمستندات التي تحتاجها.")}</p>
                {others.length > 0 && <h3 className="mt-4 text-[13px] font-semibold text-fg">{say(ow.firstGoods)}</h3>}
                <div className="mt-3"><GoodsPicker codes={f.codes} onChange={(codes) => set({ codes })} label={f.codes.length ? tx("Add more goods", "أضيفوا بضاعة أخرى") : tx("Find the goods", "ابحثوا عن البضاعة")} /></div>
              </div>
              {/* goods from further suppliers, loaded together: each supplier with its goods from the tariff (the owner, 6 November) */}
              <div>
                <h3 className="text-[14px] font-semibold text-fg">{say(ow.title)}</h3>
                <p className="mb-3 mt-1 text-[12.5px] text-muted">{say(ow.hint)}</p>
                {others.map((o, k) => (
                  <div key={k} className="mb-3 rounded-xl border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <select aria-label={say(ow.which)} value={o.exporter} onChange={(e) => setOther(k, { exporter: e.target.value })} className={cx(field, "min-w-0 flex-1")}>
                        <option value="" disabled>{say(ow.which)}</option>
                        {exporters.filter((x) => x.id !== f.exporter).map((x) => <option key={x.id} value={x.id}>{L(x.short)}</option>)}
                        <option value="__new">{say(ow.newOne)}</option>
                      </select>
                      <button onClick={() => set({ others: others.filter((_, j) => j !== k) })} className={cx(btn.ghost, "px-3 py-1.5")}>{say(ow.remove)}</button>
                    </div>
                    {o.exporter === "__new" && (
                      <div className="mt-2 grid gap-2 sm:grid-cols-3">
                        <input aria-label={tx("Company name", "اسم الشركة")} placeholder={tx("Company name", "اسم الشركة")} value={o.newName} onChange={(e) => setOther(k, { newName: e.target.value })} className={field} />
                        <input aria-label={tx("Its e-mail", "بريدها الإلكتروني")} placeholder={tx("Its e-mail", "بريدها الإلكتروني")} type="email" value={o.newEmail} onChange={(e) => setOther(k, { newEmail: e.target.value })} className={cx(field, "ltr")} />
                        <select aria-label={tx("Country", "الدولة")} value={o.newCountry} onChange={(e) => setOther(k, { newCountry: e.target.value })} className={field}>
                          <option value="" disabled>{tx("Country", "الدولة")}</option>
                          {countriesBy(L, [HOME.country]).map(([c, n]) => <option key={c} value={c}>{L(n)}</option>)}
                        </select>
                      </div>
                    )}
                    <div className="mt-2 max-w-sm">
                      <select aria-label={say(ow.madeIn)} value={o.origin ?? ""} onChange={(e) => setOther(k, { origin: e.target.value || undefined })} className={field}>
                        <option value="" disabled={!!otherHome(o) && originGroup(otherHome(o)) !== "other"}>{originGroup(otherHome(o)) === "other" ? say(ow.madeInOwn) : say(ow.madeIn)}</option>
                        {countriesBy(L, [HOME.country]).map(([c, n]) => <option key={c} value={c}>{L(n)}</option>)}
                      </select>
                    </div>
                    <div className="mt-3"><GoodsPicker id={`goods-search-${k + 2}`} codes={o.codes} onChange={(codes) => setOther(k, { codes })} label={say(o.codes.length ? ow.moreGoods : ow.goods)} /></div>
                  </div>
                ))}
                <button onClick={() => set({ others: [...others, { exporter: "", newName: "", newEmail: "", newCountry: "", codes: [] }] })} className={cx(btn.secondary, "px-3 py-1.5")}>{say(ow.add)}</button>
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
                  <p className="mt-1 text-[13px] text-muted">{tx("As on the supplier's proforma or your contract (Incoterms 2020). They decide who books and pays the transport.", "كما في فاتورة المورد المبدئية أو عقدكم (إنكوترمز 2020)، وتحدد من يحجز النقل ويدفعه.")}</p>
                  <h3 className="mt-4 text-[13px] font-semibold text-muted">{tx("You book the transport", "تحجزون أنتم النقل")}</h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">{terms.filter((t) => buyerCarries(t.k)).map(termButton)}</div>
                  <h3 className="mt-4 text-[13px] font-semibold text-muted">{tx("The supplier books the transport", "يحجز المورد النقل")}</h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">{terms.filter((t) => !buyerCarries(t.k)).map(termButton)}</div>
                </div>
                {incoterm && <div>
                  <h2 className="text-[17px] font-semibold">{say(wizardWords.howPay(supplierBi))}</h2>
                  <p className="mt-1 text-[13px] text-muted">{tx("It decides when the supplier is paid and how the original documents reach you.", "يحدد متى يُدفع للمورد وكيف تصلكم المستندات الأصلية.")}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {PAYMENTS.filter((p) => !others.length || SEVERAL.includes(p.k)).map((p) => (
                      <button key={p.k} onClick={() => set({ payment: p.k })} aria-pressed={f.payment === p.k} className={choice(f.payment === p.k)}>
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
                        <span className="block font-medium text-fg">{say(wizardWords.underCredit(k.ref))}</span><span className="mt-0.5 block text-[12px] text-muted">{say(wizardWords.creditDrawn(k.file))}</span>
                      </button>
                    ))}
                  </div>}
                  {/* a collection is against payment or against acceptance of a draft (URC 522) */}
                  {f.payment === "cad" && <div className="mt-3 flex flex-wrap gap-2">
                    {([["dp", tx("Against payment (D/P)", "مقابل الدفع (D/P)"), tx("You pay, then your bank hands over the documents.", "تدفعون ثم يسلّمكم بنككم المستندات.")],
                      ["da", tx("Against acceptance (D/A)", "مقابل القبول (D/A)"), tx("You accept a draft payable later, and get the documents then.", "تقبلون كمبيالة تُدفع لاحقاً وتستلمون المستندات عندها.")]] as const).map(([k, n, h]) => (
                      <button key={k} onClick={() => set({ collection: k })} className={cx(choice((f.collection ?? "dp") === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                  {/* paid through the banks against payment: the importer's bank may finance it (the bank decides) */}
                  {(f.payment === "lc" || (f.payment === "cad" && (f.collection ?? "dp") === "dp")) && <div className="mt-4">
                    <h3 className="text-[14px] font-semibold">{tx("Does your bank finance it?", "هل يموّلها بنككم؟")}</h3>
                    {/* (chosen once, with the file: the owner, 3 November) */}
                    <p className="mt-0.5 text-[12.5px] text-muted">{tx("Chosen now, with the file: it stays as chosen.", "يُختار الآن مع الملف، ويبقى كما اخترتموه.")}</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      {([["", tx("Not financed", "دون تمويل"), tx("You pay the bank for the documents.", "تدفعون للبنك قيمة المستندات.")],
                        ["trust_receipt", tx("Import loan against a trust receipt", "قرض استيراد مقابل إيصال أمانة"), tx("The bank pays, releases the documents against your trust receipt, and you repay later.", "يدفع البنك، ويفرج عن المستندات مقابل إيصال الأمانة، وتسدّدون لاحقاً.")],
                        ["murabaha", tx("Murabaha", "مرابحة"), tx("The bank buys the goods and sells them to you, payable later.", "يشتري البنك البضاعة ويبيعها لكم بثمن مؤجل.")]] as const).map(([k, n, h]) => (
                        <button key={k} onClick={() => set({ financing: k })} aria-pressed={(f.financing ?? "") === k} className={choice((f.financing ?? "") === k)}>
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
                    {([[false, say(DOC.CMR.name), tx("The truck's own document, from wherever it is loaded.", "مستند الشاحنة نفسها، من حيث تُحمَّل.")],
                      [true, tx("Multimodal bill of lading", "سند الشحن متعدد الوسائط"), tx("One bill from origin: by sea to a GCC port, then on by truck. Usually a FIATA FBL.", "سند شحن واحد من بلد المنشأ: بحراً إلى ميناء خليجي ثم بالشاحنة. وغالباً سند شحن فياتا FBL.")]] as const).map(([k, n, h]) => (
                      <button key={String(k)} onClick={() => set({ multimodal: k })} aria-pressed={!!f.multimodal === k} className={choice(!!f.multimodal === k)}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>
                </div>}
                {/* by sea, the bill the buyer and seller agreed on: whoever books the transport asks the carrier for it */}
                {mode === "sea" && incoterm && f.payment && <div>
                  <h2 className="text-[17px] font-semibold">{tx("Which transport document?", "أي مستند نقل؟")}</h2>
                  <p className="mt-1 text-[13px] text-muted">{buyerCarries(incoterm)
                    ? tx("As agreed with the supplier. You ask the carrier or your forwarder for it when booking.", "كما اتُّفق مع المورد، وتطلبونها من الناقل أو وكيل شحنكم عند الحجز.")
                    : say(wizardWords.asAgreed(supplierBi))}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {billChoices().map((k) => (
                      <button key={k.k} onClick={() => set({ bill: k.k })} aria-pressed={f.bill === k.k} className={choice(f.bill === k.k)}>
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
                    {([[false, tx("Originals by courier", "الأصول بالبريد السريع"), tx("The supplier sends you the originals.", "يرسل المورد إليكم الأصول.")],
                      [true, tx("Telex release", "إفراج برقي"), tx("The supplier surrenders the originals at origin. None travel.", "يسلّم المورد الأصول في بلد الشحن، ولا يُرسل أي أصل.")]] as const).map(([k, n, h]) => (
                      <button key={String(k)} onClick={() => set({ telex: k })} className={cx(choice(!!f.telex === k), "flex-1 basis-56")}>
                        <span className="block font-medium text-fg">{n}</span><span className="mt-0.5 block text-[12px] text-muted">{h}</span>
                      </button>
                    ))}
                  </div>}
                </div>}
                {means.length > 0 && (
                  <div className="rounded-xl bg-ice-100/70 px-4 py-4">
                    <h3 className="text-[14px] font-semibold">{tx("What this means for the file", "أثر ذلك على الملف")}</h3>
                    <ul className="mt-2 space-y-1.5 text-[13.5px] text-fg">{means.map((m) => <li key={m.en} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(m)}</li>)}</ul>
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
                <p className="mt-2 text-[12px] text-faint">{say(openingWords.bookingDates(transportDoc(mode, f.bill, { bulk, multimodal: f.multimodal }), buyerCarries(incoterm), supplierBi))}</p>
              </div>
              {buyerCarries(incoterm) && <div className="max-w-sm">
                <label className={label} htmlFor="forwarder">{tx("Your forwarder, if you've booked one", "وكيل شحنكم، إن كنتم قد حجزتم معه")}</label>
                <select id="forwarder" value={f.forwarder} onChange={(e) => set({ forwarder: e.target.value })} className={field}><option value="">{tx("None, or not yet", "لا يوجد، أو ليس بعد")}</option>{forwarders.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}<option value="__new">{tx("A new forwarder", "وكيل شحن جديد")}</option></select>
                <p className="mt-1 text-[12px] text-faint">{say(openingWords.ownRequest(fwdAsk(mode)))}</p>
                {f.forwarder === "__new" && <div className="mt-2 grid gap-2">
                  <div><label className={label} htmlFor="fwd-name">{tx("Forwarder's company name", "اسم شركة وكيل الشحن")}</label><input id="fwd-name" autoComplete="off" value={f.fwdName} onChange={(e) => set({ fwdName: e.target.value })} className={field} /></div>
                  <div><label className={label} htmlFor="fwd-email">{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id="fwd-email" autoComplete="off" type="email" value={f.fwdEmail} onChange={(e) => set({ fwdEmail: e.target.value })} className={cx(field, "ltr")} placeholder="ops@forwarder.com" /></div>
                  <div><label className={label} htmlFor="fwd-country">{tx("Country", "الدولة")}</label><select id="fwd-country" value={f.fwdCountry} onChange={(e) => set({ fwdCountry: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                </div>}
              </div>}
            </div>
          )}

          {at === "broker" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("Who arranges the customs clearance?", "من يرتّب التخليص الجمركي؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("A licensed customs broker prepares the declaration from the file and files it in the customs system. You appoint yours once, and the appointment covers every shipment you give it; or leave it to the company that arranges the clearance for you: it names the broker, and one you haven't appointed yet you appoint first.", "يُعدّ مخلّص جمركي مرخّص البيان من الملف ويقدّمه في النظام الجمركي. تفوّضون مخلّصكم مرة واحدة، فيغطّي التفويض كل شحنة تسلّمونها إليه؛ أو اتركوا ذلك لمن يرتّب لكم التخليص: يسمّي المخلّص، ومن لم تفوّضوه بعد تفوّضونه أولاً.")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {brokers.map((m) => <button key={m.broker} onClick={() => set({ broker: m.broker })} aria-pressed={pick === m.broker} className={choice(pick === m.broker)}><OrgLine org={st.orgs[m.broker]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{tx("Your broker: your appointment covers this shipment, nothing to sign. The shipment goes to it once it accepts", "مخلّصكم: يغطّي تفويضكم هذه الشحنة دون توقيع. وتُسلَّم إليه عند قبوله")}</span></button>)}
                  {ownBrokers.map((m) => <button key={m.broker} onClick={() => set({ broker: `sign:${m.broker}` })} aria-pressed={pick === `sign:${m.broker}`} className={choice(pick === `sign:${m.broker}`)}><OrgLine org={st.orgs[m.broker]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{m.state === "pending" && m.invitedBy === m.broker ? tx("It invited you: you sign its appointment as you open the file. The shipment goes to it once it accepts", "دعاكم: توقّعون تفويضه عند فتح الملف، ويصله عند قبوله") : m.state === "pending" ? tx("Registered: you sign its appointment as you open the file. The shipment goes to it once it accepts", "سجّل في صلة: توقّعون تفويضه عند فتح الملف، ويصله عند قبوله") : tx("Your broker before: you sign a new appointment as you open the file. The shipment goes to it once it accepts", "مخلّصكم سابقاً: توقّعون تفويضاً جديداً عند فتح الملف، ويصله عند قبوله")}</span></button>)}
                  {invited.map((m) => <button key={m.broker} onClick={() => set({ broker: `wait:${m.broker}` })} aria-pressed={pick === `wait:${m.broker}`} className={choice(pick === `wait:${m.broker}`)}><span className="block font-medium text-fg">{L(st.orgs[m.broker].short)}</span><span className="mt-0.5 block text-[12px] text-muted">{m.state === "requested" ? tx("Asked: the file goes to it once it accepts", "طُلب: يصله الملف عند قبوله") : tx("Invited, not on Sila yet: the file waits for it", "مدعو ولم يسجّل في صلة بعد: ينتظره الملف")}</span></button>)}
                  <button onClick={() => set({ broker: "invite" })} aria-pressed={pick === "invite"} className={choice(pick === "invite")}><span className="block font-medium text-fg">{brokers.length || ownBrokers.length || invited.length ? tx("Add another broker", "أضيفوا مخلّصاً آخر") : tx("Add my broker", "أضيفوا مخلّصكم")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("By its e-mail: you sign its appointment as you open the file, and Sila finds it on Sila or invites it", "ببريده: توقّعون تفويضه عند فتح الملف، وتجده صلة فيها أو تدعوه")}</span></button>
                  <button onClick={() => set({ broker: "later" })} aria-pressed={pick === "later"} className={choice(pick === "later")}><span className="block font-medium text-fg">{tx("Choose later", "اختاروا لاحقاً")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("From the file, before the goods arrive", "من الملف، قبل وصول البضاعة")}</span></button>
                </div>
                <h3 className="mt-5 text-[13px] font-semibold text-muted">{tx("Or another party arranges it", "أو يرتّبه طرف آخر")}</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <button onClick={() => set({ broker: "arr:forwarder", clrOrg: "" })} aria-pressed={arranging === "forwarder"} className={choice(arranging === "forwarder")}><span className="block font-medium text-fg">{tx("Your forwarder", "وكيل شحنكم")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("It collects the delivery order and has the goods cleared and delivered: it names the broker", "يستلم إذن التسليم ويتولى تخليص البضاعة وتوصيلها: يسمّي المخلّص")}</span></button>
                  {mode === "sea" && <button onClick={() => set({ broker: "arr:line", clrOrg: "" })} aria-pressed={arranging === "line"} className={choice(arranging === "line")}><span className="block font-medium text-fg">{tx("The shipping line or its agent", "الخط الملاحي أو وكيله")}</span><span className="mt-0.5 block text-[12px] text-muted">{tx("Door delivery: the line has the goods cleared and delivered, and names the broker", "التوصيل إلى المستودع: يتولى الخط تخليص البضاعة وتوصيلها ويسمّي المخلّص")}</span></button>}
                  {/^D/.test(incoterm) && <button onClick={() => set({ broker: "arr:supplier" })} aria-pressed={arranging === "supplier"} className={choice(arranging === "supplier")}><span className="block font-medium text-fg">{tx("The supplier", "المورد")}</span><span className="mt-0.5 block text-[12px] text-muted">{L(supplierClearsWords(incoterm))}</span></button>}
                </div>
                {(arranging === "forwarder" || arranging === "line") && (
                  <div className="mt-3 max-w-sm space-y-2">
                    <label className={label} htmlFor="clr-org">{arranging === "forwarder" ? tx("Your forwarder", "وكيل شحنكم") : tx("The shipping line or its agent", "الخط الملاحي أو وكيله")}</label>
                    <select id="clr-org" value={clrPick} onChange={(e) => set({ clrOrg: e.target.value })} className={field}>
                      <option value="" disabled>{tx("Choose", "اختاروا")}</option>
                      {arranging === "forwarder" && newFwd && <option value="__fwd">{f.fwdName.trim()}</option>}
                      {(arranging === "forwarder" ? forwarders : carriers).map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
                      <option value="__new">{arranging === "forwarder" ? tx("A new forwarder", "وكيل شحن جديد") : tx("Another line or agent", "خط أو وكيل آخر")}</option>
                    </select>
                    {clrPick === "__new" && <>
                      <div><label className={label} htmlFor="clr-name">{tx("Company name", "اسم الشركة")}</label><input id="clr-name" autoComplete="off" value={f.clrName ?? ""} onChange={(e) => set({ clrName: e.target.value })} className={field} /></div>
                      <div><label className={label} htmlFor="clr-email">{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id="clr-email" autoComplete="off" type="email" value={f.clrEmail ?? ""} onChange={(e) => set({ clrEmail: e.target.value })} className={cx(field, "ltr")} /></div>
                      <div><label className={label} htmlFor="clr-country">{tx("Country", "الدولة")}</label><select id="clr-country" value={f.clrCountry ?? ""} onChange={(e) => set({ clrCountry: e.target.value })} className={field}><option value="" disabled>{tx("Choose", "اختاروا")}</option>{countriesBy(L).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                    </>}
                    <p className="text-[12px] text-faint">{tx("It gets its own link to name the broker. No account needed.", "يصلها رابط خاص لتسمية المخلّص دون حاجة إلى حساب.")}</p>
                  </div>
                )}
                {/* the clearance left to another party: this file's answer, for the broker it names */}
                {arranging && (
                  <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                    <input type="checkbox" checked={f.share} onChange={(e) => set({ share: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                    <span><span className="font-medium text-fg">{tx("Let customs see the file before the goods arrive", "اسمحوا للجمارك برؤية الملف قبل وصول البضاعة")}</span>
                      <span className="block text-[12.5px] text-muted">{agenciesOn() ? tx("Customs officers and the agencies that approve these goods see it, with the documents each uses, before arrival, once the broker accepts. You see every time customs opens it.", "يطّلع عليه موظفو الجمارك والجهات التي تعتمد هذه البضاعة، مع المستندات التي تستخدمها كل جهة، قبل الوصول، بعد قبول المخلّص. وتطّلعون على كل مرة تفتحه فيها الجمارك.")
                        : tx("Customs officers see it, with the documents they use, before arrival, once the broker accepts. You see every time customs opens it.", "يطّلع عليه موظفو الجمارك، مع المستندات التي يستخدمونها، قبل الوصول، بعد قبول المخلّص. وتطّلعون على كل مرة تفتحه فيها الجمارك.")}</span></span>
                  </label>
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
                    <div><label className={label} htmlFor="ib-email">{tx("Its e-mail", "بريدها الإلكتروني")}</label><input id="ib-email" autoComplete="off" type="email" value={f.ibEmail} onChange={(e) => set({ ibEmail: e.target.value })} className={cx(field, "ltr")} /></div>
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
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{L(orderGoesWords({ name: supplierName, email: supplierEmail, payment: f.payment, credit: drawing?.ref, docs: fromSupplier }))}</li>
                  {/* each further supplier: its own invoice, asked as the file opens, on its own link (D248) */}
                  {others.map((_, k) => <li key={`other-${k}`} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(ow.asked(otherName(k)))}</li>)}
                  {/* the importer's forwarder books once the deal stands: after the proforma, the credit, or the payment in advance */}
                  {fwdName && mode && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.forwarderAsked(fwdName, fwdAsk(mode), f.payment))}</li>}
                  {/* an eBL: who it passes through registers from its link (policy: mustRegister); everyone else works from links */}
                  {mode === "sea" && f.bill === "ebl" && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{f.payment === "lc" || f.payment === "cad"
                    ? tx("The bill of lading is electronic: the supplier, whoever issues the bill, both banks and the shipping agent register on Sila from their links before they take part.", "سند الشحن إلكتروني: يسجّل المورد ومُصدِر سند الشحن والبنكان والوكيل الملاحي في صلة من روابطهم قبل أن يشاركوا.")
                    : tx("The bill of lading is electronic: the supplier, whoever issues the bill and the shipping agent register on Sila from their links before they take part.", "سند الشحن إلكتروني: يسجّل المورد ومُصدِر سند الشحن والوكيل الملاحي في صلة من روابطهم قبل أن يشاركوا.")}</li>}
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.papers(signing ? "signing" : mandate ? "signed" : undefined))}</li>
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{signing ? say(openingWords.signing(brokerName))
                    : byEmail ? say(openingWords.byEmail(brokerName))
                    : arranging ? say(openingWords.arranging(arranging === "supplier" ? "supplier" : arranging === "line" ? "line" : "forwarder",
                        arranging === "supplier" ? supplierName : clrPick === "__fwd" ? f.fwdName.trim() : clrPick === "__new" && f.clrName?.trim() ? f.clrName.trim() : clrPick && !clrPick.startsWith("__") ? L(st.orgs[clrPick]?.short ?? { en: "", ar: "" }) : undefined))
                    : pick === "invite" ? tx("Give the brokerage's e-mail.", "اذكروا البريد الإلكتروني لمكتب التخليص.")
                    : awaited ? say(openingWords.awaited(brokerName))
                    : broker ? say(openingWords.appointed(brokerName))
                    : !pick ? tx("Choose which of your brokers clears it.", "اختاروا أيّ مخلّصيكم يخلّصها.")
                    : tx("No broker yet: choose one from the file before the goods arrive.", "لا مخلّص بعد: اختاروا مخلّصكم من الملف قبل وصول البضاعة.")}</li>
                  {/* paid by a credit: the bank's part comes from the file, through its own link */}
                  {/* a further shipment under a credit already issued: the importer's copy of it goes on the file, with its bank */}
                  {f.payment === "lc" && drawing && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.creditCopy(drawing.ref, drawing.file))}</li>}
                  {f.payment === "lc" && !drawing && (() => {
                    // the permits the goods need before they ship are applied for with the proforma, before the credit
                    const permits = permitsFirst({ payment: f.payment, checklist }).map((i) => i.label);
                    return <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{say(openingWords.creditAsked(permits))}</li>;
                  })()}
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx("Deadlines that count from departure start once the booking sets its dates.", "تبدأ المهل التي تُحسب من موعد الشحن عندما يحدد الحجز مواعيده.")}</li>
                </ul>
              </div>
              {/* how what comes in goes on: by the importer's hand, or by itself to the parties that use it */}
              {(
                <fieldset className="mt-4 rounded-xl border border-line bg-white p-4">
                  <legend className="px-1 text-[14px] font-semibold">{tx("When documents come in", "عند وصول المستندات")}</legend>
                  <div className="space-y-3 text-[13.5px]">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="sending" checked={!f.auto} onChange={() => set({ auto: false })} className="mt-1 size-4 accent-[#0e2a4f]" />
                      <span><span className="font-medium text-fg">{tx("You send them on", "ترسلونها بأنفسكم")}</span>
                        <span className="block text-[12.5px] text-muted">{tx("Each comes to you first. You check it and send it on from the file.", "يصل كل مستند إليكم أولاً، فتراجعونه وترسلونه من الملف.")}</span></span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="sending" checked={!!f.auto} onChange={() => set({ auto: true })} className="mt-1 size-4 accent-[#0e2a4f]" />
                      <span className="min-w-0"><span className="font-medium text-fg">{tx("Send them on automatically", "أرسلوها تلقائياً")}</span>
                        <span className="block text-[12.5px] text-muted">{say(autoSendWords(sendsTo.length))}</span>
                        <ul className="mt-1 space-y-0.5 text-[12.5px] text-muted">
                          {sendsTo.map((x) => <li key={x.org}><span className="text-fg">{L(partyLabel(pst, pv, x.org))}</span>: {x.types.map((t) => L(docOn(pv, t))).join(tx(", ", "، "))}</li>)}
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
              : <button disabled={!valid.every(Boolean) || busy} onClick={submit} className={btn.primary}><FilePlus2 className="size-4" />{busy ? tx("Opening the file…", "يُفتح الملف…") : tx("Open the file and ask your supplier", "افتحوا الملف واطلبوا من مورّدكم")}</button>}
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
                  <div className="border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{L(sec.title)}</div>
                  {/* (a section with nothing required but something good to add lists that, never "Nothing more" above it:
                      run I, 10 November, D383) */}
                  {items.length ? (
                    <ul className="divide-y divide-line">
                      {items.map((i) => (
                        <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12.5px]">
                          <span className="min-w-0"><span className="block truncate font-medium">{L(i.label)}</span><span className="block truncate text-[12px] text-muted">{i.type === "MANDATE" && covering ? <>{tx("Covered by your appointment of", "يغطّيه تفويضكم لـ")} {L(st.orgs[covering].short)}</> : <>{dueWords(i) && <>{L(dueWords(i)!)} · </>}{agentRules.has(i.rule ?? "") ? (mode === "sea" && fwdName ? fwdName : L(modeTerms(mode).agent)) : f.forwarder && i.owner === draft.forwarder ? (fwdName || tx("Your forwarder", "وكيل شحنكم")) : i.owner === me.org.id ? tx("You", "أنتم") : i.owner.startsWith("__other_") ? say(ow.owner(otherName(+i.owner.slice(8)))) : !st.orgs[i.owner] ? (supplierName || tx("Your supplier", "المورد")) : <OrgLine org={st.orgs[i.owner]} />}</>}</span>
                            {/* (the commercial invoice decides it, Customs Instruction 43/2024: not for food, whose batches and expiry it gives) */}
                            {i.type === "PL" && !packingKept(pst, pv) && <span className="block text-[12px] text-muted">{L(packingAskedWords(draft))}</span>}</span>
                          {i.type === "MANDATE" && (signs || byEmail) && <span className="shrink-0 text-[12px] text-muted">{tx("Signed as the file opens", "يوقَّع عند فتح الملف")}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : sec.empty && !extras.length ? <p className="border-b border-line px-5 py-2.5 text-[12px] text-muted">{sec.empty && L(sec.empty)}</p> : null}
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
      <SignDrawer open={sign} onClose={() => setSign(false)} act={byEmail ? { name: "appointBrokerByEmail", subject: mail } : { name: "appointBroker", subject: signs }} title={tx("Customs broker appointment", "تفويض المخلّص الجمركي")}
        fields={[{ label: tx("Customs broker", "المخلّص الجمركي"), value: signing || signs ? L(st.orgs[signing || signs]?.name ?? { en: "", ar: "" }) : mail },
          { label: tx("Licence", "الرخصة"), value: st.orgs[signing || signs]?.ids.brokerLicence ?? (byEmail ? tx("Checked by Sila as it registers", "تتحقق منها صلة عند تسجيله") : "") },
          { label: tx("Covers", "يغطّي"), value: tx("Every shipment you give them, until either of you ends it", "كل شحنة تسلّمونها إليه، حتى ينهيه أحد الطرفين") }, { label: tx("This shipment", "هذه الشحنة"), value: `${L(draft.goods)}${supplierName ? ` · ${supplierName}` : ""}` }, { label: tx("Send to customs before arrival", "إرسال إلى الجمارك قبل الوصول"), value: (signing || byEmail ? f.shareNew : willShare) ? tx("Yes", "نعم") : tx("No", "لا") }]}
        confirmLabel={tx("Sign appointment", "توقيع التفويض")} onSigned={() => open(byEmail ? { email: mail, share: f.shareNew } : { broker: signs, share: (signing ? f.shareNew : willShare) })} />
    </>
  );
}
