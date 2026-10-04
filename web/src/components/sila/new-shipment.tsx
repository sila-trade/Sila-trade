"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, FilePlus2, Plane, Ship, Truck } from "lucide-react";
import { useT } from "../i18n-provider";
import { OrgLine, useTx } from "./bits";
import { TariffCodes, useTariff } from "./tariff-codes";
import { btn, Card, CardHeader, cx, field, label, PageHeader } from "../ui";
import { type Bi, lowerFirst } from "@/lib/i18n";
import { countriesBy, COUNTRY, GOODS, GOODS_ORDER, goodsFor, MILESTONE, originGroup, PAYMENTS, POSTS } from "@/lib/sila/catalog";
import { addDays, buildChecklist, goodsOf, rulesAt, standInLines } from "@/lib/sila/engine";
import { tariffLines } from "@/lib/sila/tariff";
import { useMe } from "@/lib/sila/me";
import { LIVE } from "@/lib/mode";
import { kwDay } from "@/lib/format";
import { createShipment, inviteOrg } from "@/lib/sila/store";
import type { Goods, Layer, Mode, Payment, Shipment } from "@/lib/sila/types";

const b = (en: string, ar: string): Bi => ({ en, ar });
const MODES: { k: Mode; icon: typeof Ship; name: Bi }[] = [
  { k: "sea", icon: Ship, name: b("Sea", "بحري") }, { k: "air", icon: Plane, name: b("Air", "جوي") }, { k: "land", icon: Truck, name: b("Road", "بري") },
];
/** Who pays what, by Incoterm, in a line: sea terms for sea, the any-mode terms otherwise. */
const TERMS: Record<Mode, { k: string; hint: Bi }[]> = {
  sea: [
    { k: "EXW", hint: b("You collect from the supplier", "تستلم أنت من المورد") },
    { k: "FOB", hint: b("Supplier loads the ship; you pay the sea freight", "يحمّل المورد السفينة، وتدفع أنت أجرة الشحن") },
    { k: "CFR", hint: b("Supplier pays the freight to Kuwait", "يدفع المورد أجرة الشحن حتى الكويت") },
    { k: "CIF", hint: b("Supplier pays freight and insurance to Kuwait", "يدفع المورد الشحن والتأمين حتى الكويت") },
    { k: "DAP", hint: b("Supplier delivers to you, before customs", "يسلّم المورد إليك قبل الجمارك") },
  ],
  air: [
    { k: "EXW", hint: b("You collect from the supplier", "تستلم أنت من المورد") },
    { k: "FCA", hint: b("Supplier hands the goods to your carrier", "يسلّم المورد البضاعة لناقلك") },
    { k: "CPT", hint: b("Supplier pays the carriage to Kuwait", "يدفع المورد النقل حتى الكويت") },
    { k: "CIP", hint: b("Supplier pays carriage and insurance to Kuwait", "يدفع المورد النقل والتأمين حتى الكويت") },
    { k: "DAP", hint: b("Supplier delivers to you, before customs", "يسلّم المورد إليك قبل الجمارك") },
  ],
  land: [
    { k: "EXW", hint: b("You collect from the supplier", "تستلم أنت من المورد") },
    { k: "FCA", hint: b("Supplier hands the goods to your carrier", "يسلّم المورد البضاعة لناقلك") },
    { k: "CPT", hint: b("Supplier pays the trucking to Kuwait", "يدفع المورد النقل البري حتى الكويت") },
    { k: "DAP", hint: b("Supplier delivers to you, before customs", "يسلّم المورد إليك قبل الجمارك") },
  ],
};
type Step = "client" | "supplier" | "goods" | "transport" | "broker";
const STEP_NAME: Record<Step, Bi> = { client: b("Client", "العميل"), supplier: b("Supplier", "المورد"), goods: b("Goods", "البضاعة"), transport: b("Transport", "النقل"), broker: b("Broker", "المخلّص") };

/**
 * Open a shipment in four short steps, asking only what an importer knows on the day it orders: who is sending it
 * and how it's paid, what the goods are, how and roughly when they travel, and who clears them. The invoice number,
 * HS codes, weights and packages come later, from the supplier's own documents. A broker opens one the same way for a
 * client who appointed it: the client first, and no broker step.
 */
export function NewShipment() {
  const me = useMe();
  const params = useSearchParams();
  const { L } = useT();
  const tx = useTx();
  const router = useRouter();
  // the calendar day in Kuwait, as dates are shown, not in UTC
  const today = kwDay(new Date().toISOString());
  const [step, setStep] = useState(0);
  const [needs, setNeeds] = useState(false);
  const [f, setF] = useState({
    exporter: "", newName: "", newEmail: "", newCountry: "CN", origin: "", forwarder: "", fwdName: "", fwdEmail: "", fwdCountry: "", payment: "" as Payment | "",
    goods: "", kind: "" as Goods | "", hs: "", value: "", currency: "USD",
    mode: "sea" as Mode, place: "", post: "", etd: kwDay(addDays(new Date().toISOString(), 7)), eta: kwDay(addDays(new Date().toISOString(), 28)), incoterm: "",
    broker: "", share: true, client: params.get("client") ?? "", bank: "", bankName: "", bankEmail: "",
    lcRef: "", lcAmount: "", lcLatest: "", lcExpiry: "",
  });
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const tariffIn = useTariff();

  const st = me?.st;
  if (!me || !st) return null;
  const forBroker = me.ws === "broker";
  if (!forBroker && me.org.profile !== "importer") return <Card className="p-8 text-center text-muted">{tx("Shipments are opened by the importer or its broker.", "يفتح الشحنات المستورد أو مخلّصه.")}</Card>;

  // a broker's clients: the importers who appointed it
  const clients = forBroker ? st.mandates.filter((m) => m.broker === me.org.id && m.state === "active") : [];
  const importer = forBroker ? (clients.some((m) => m.importer === f.client) ? f.client : "") : me.org.id;
  const clientName = importer ? L(st.orgs[importer].short) : tx("your client", "عميلك");
  const keys: Step[] = forBroker ? ["client", "supplier", "goods", "transport"] : ["supplier", "goods", "transport", "broker"];
  const at = keys[step];
  const last = keys.length - 1;

  // what the company already has on Sila
  const exporters = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "exporter");
  const usual = new Set(st.shipments.filter((s) => s.importer === importer).map((s) => s.exporter));
  const suppliers = [...exporters.filter((o) => usual.has(o.id)), ...exporters.filter((o) => !usual.has(o.id))];
  const forwarders = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.profile === "forwarder");
  // paid through the banks: the importer's bank in Kuwait gets its link to the documents
  const banks = Object.values(st.orgs).filter((o) => o.kind === "bank" && o.country === "KW" && o.verified === "verified");
  const throughBank = f.payment === "lc" || f.payment === "cad";
  // a bank not on Sila yet is named by its trade-finance e-mail; Sila sends it the link when the documents are in
  const bank = f.bank === "__new" || banks.some((o) => o.id === f.bank) ? f.bank : banks[0]?.id ?? "__new";
  const bankOk = !throughBank || bank !== "__new" || (!!f.bankName.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.bankEmail.trim()));
  // a credit's number, amount and expiry are on the importer's copy of it (UCP 600 Art. 6 d)
  const creditOk = f.payment !== "lc" || !LIVE || (!!f.lcRef.trim() && Number(f.lcAmount) > 0 && !!f.lcExpiry && (!f.lcLatest || f.lcLatest <= f.lcExpiry));
  // a forwarder not on Sila yet is named by its e-mail: it gets its own request link, like the supplier
  const fwdOk = f.forwarder !== "__new" || (!!f.fwdName.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.fwdEmail.trim()));
  const brokers = forBroker ? clients.filter((m) => m.importer === importer) : st.mandates.filter((m) => m.importer === me.org.id && m.state === "active");
  const broker = forBroker ? me.org.id : f.broker || brokers[0]?.broker || "";
  const mandate = brokers.find((m) => m.broker === broker);
  const hsList = f.hs.split(/[\s,;]+/).map((x) => x.replace(/\D/g, "")).filter(Boolean);
  // codes that are all lines of Kuwait's tariff decide the type of goods and the approvals; otherwise the importer's choice
  const kw = tariffLines(hsList.map((hs) => ({ hs })));
  // goods Kuwait prohibits can't be imported, so no file opens for them
  const codesOk = !hsList.length || (!!kw && !kw.some((l) => l.prohibited.length)) || !tariffIn;
  const category: Goods = kw ? goodsOf(kw) : hsList.length && !f.kind ? goodsFor(hsList) : (f.kind || "general");
  // where the goods are made: the supplier's country unless the importer says otherwise (a trader re-exporting)
  const supplierCountry = f.exporter === "__new" ? f.newCountry : st.orgs[f.exporter]?.country ?? "CN";
  const country = f.origin || supplierCountry;
  const group = originGroup(country);
  const posts = Object.entries(POSTS).filter(([, p]) => p.mode === f.mode);
  const post = POSTS[f.post]?.mode === f.mode ? f.post : posts[0][0];
  const terms = TERMS[f.mode];
  const incoterm = terms.some((t) => t.k === f.incoterm) ? f.incoterm : f.mode === "sea" ? "CFR" : "CPT";
  const supplierName = f.exporter === "__new" ? f.newName.trim() : L(st.orgs[f.exporter]?.short ?? { en: "", ar: "" });

  const draft: Shipment = {
    id: "draft", goods: { en: f.goods, ar: f.goods }, category, mode: f.mode, origin: { country, place: { en: f.place, ar: f.place } }, post,
    etd: new Date(f.etd).toISOString(), eta: new Date(f.eta).toISOString(), importer: importer || "x", exporter: f.exporter || "x", forwarder: f.forwarder || undefined, broker: broker || undefined,
    currency: f.currency, incoterm, lines: kw ? standInLines("draft", { en: f.goods, ar: f.goods }, country, hsList) : [], refs: {}, checklist: [], docs: [], checks: [], declaration: { state: "not_ready" },
    customs: { shared: false, questions: [], notes: [], views: [] }, events: [], createdAt: "", createdBy: me.org.id,
  };
  const checklist = buildChecklist(draft, rulesAt(st, post));
  const kindKnown = !!f.kind || hsList.length > 0;
  // the shipping agent isn't known when the file opens: its documents name the role, not a company
  const agentRules = new Set(rulesAt(st, post).filter((r) => r.owner === "agent").map((r) => r.id));
  const sections: { key: Layer; title: string; empty?: string }[] = [
    { key: "baseline", title: tx("Every import", "كل استيراد") },
    { key: "origin", title: f.exporter || f.origin ? tx(`Made in ${L(COUNTRY[country] ?? { en: country, ar: country })}`, `صُنعت في ${L(COUNTRY[country] ?? { en: country, ar: country })}`) : tx("Where the goods are made", "بلد المنشأ") },
    { key: "mode", title: f.mode === "sea" ? tx("By sea", "بحراً") : f.mode === "air" ? tx("By air", "جواً") : tx("By road", "براً") },
    { key: "goods", title: kindKnown ? L(GOODS[category].name) : tx("Approvals for the goods", "موافقات البضاعة"),
      empty: kindKnown ? tx("No approval needed for these goods.", "لا تحتاج هذه البضاعة إلى موافقة.") : tx("Added when you describe the goods.", "تُضاف عند وصف البضاعة.") },
    { key: "terms", title: tx(`${incoterm} terms`, `شرط ${incoterm}`) },
  ];
  const fromPapers = checklist.filter((i) => st.papers.some((p) => p.org === importer && p.type === i.type) || (i.type === "MANDATE" && mandate)).length;
  const fromSupplier = checklist.filter((i) => i.owner === draft.exporter && !(i.type === "BL" || i.type === "CMR" || i.type === "AWB")).length;

  const ok: Record<Step, boolean> = {
    client: !!importer,
    supplier: !!f.exporter && (f.exporter !== "__new" || (!!f.newName.trim() && f.newEmail.includes("@"))) && !!f.payment && bankOk && creditOk && fwdOk,
    goods: !!f.goods.trim() && (!!f.kind || hsList.length > 0) && codesOk,
    transport: !!f.etd && !!f.eta && f.eta >= f.etd,
    broker: true,
  };
  const valid = keys.map((k) => ok[k]);

  const submit = async () => {
    // the named place: where the seller hands over (E and F terms) or where it pays the carriage to (C and D terms)
    const named = /^[EF]/.test(incoterm) ? (f.place.trim().split(",")[0] || (COUNTRY[country]?.en ?? country)) : POSTS[post].name.en.split(" ")[0];
    const exporter = f.exporter === "__new" ? await inviteOrg(me.actor, f.newName.trim(), f.newCountry, f.newEmail.trim()) : f.exporter;
    const forwarder = f.forwarder === "__new" ? await inviteOrg(me.actor, f.fwdName.trim(), f.fwdCountry || supplierCountry, f.fwdEmail.trim(), "forwarder") : f.forwarder || undefined;
    // HS codes, when the importer knows them, stand in for the goods lines until the supplier's invoice supplies them
    const codes = hsList.map((hs) => (kw || !tariffIn ? hs.padEnd(12, "0").slice(0, 12) : hs));
    const id = await createShipment(me.actor, {
      goods: { en: f.goods.trim(), ar: f.goods.trim() }, category, mode: f.mode, country, from: supplierCountry,
      place: { en: f.place.trim() || (COUNTRY[country]?.en ?? country), ar: f.place.trim() || (COUNTRY[country]?.ar ?? country) }, post,
      etd: new Date(f.etd).toISOString(), eta: new Date(f.eta).toISOString(), exporter, forwarder, broker: broker || undefined,
      currency: f.currency, incoterm: `${incoterm} ${named}`, codes: codes.length ? codes : undefined, value: Number(f.value) || undefined,
      share: f.share && !!mandate?.shareWithCustoms, payment: (f.payment || undefined) as Payment | undefined, bank: throughBank ? (bank === "__new" ? { name: f.bankName.trim(), email: f.bankEmail.trim(), country: "KW" } : bank) : undefined,
      credit: throughBank && (f.lcRef.trim() || f.lcAmount || f.lcExpiry) ? { ref: f.lcRef.trim() || undefined, amount: f.payment === "lc" ? Number(f.lcAmount) || undefined : undefined,
        latestShipment: f.payment === "lc" && f.lcLatest ? new Date(f.lcLatest).toISOString() : undefined, expiry: f.payment === "lc" && f.lcExpiry ? new Date(f.lcExpiry).toISOString() : undefined } : undefined,
      importer: forBroker ? importer : undefined,
    });
    if (id) router.push(forBroker ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);
  };

  const choice = (on: boolean) => cx("rounded-xl border px-4 py-3 text-start text-[13.5px] transition", on ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(6_18_42/0.35)] ring-2 ring-sea-400/20" : "border-line bg-surface-solid/60 hover:border-line-strong");

  return (
    <>
      <PageHeader title={forBroker ? tx("New file for a client", "ملف جديد لعميل") : tx("New shipment", "شحنة جديدة")}
        sub={forBroker ? tx("Four short steps, for a client who appointed you. The invoice number, weights and HS codes come later, from the supplier's own documents.", "أربع خطوات قصيرة لعميل فوّضك. رقم الفاتورة والأوزان ورموز النظام المنسق تأتي لاحقاً من مستندات المورد نفسها.") : tx("Four short steps. Only what you know today: the invoice number, weights and HS codes come later, from your supplier's own documents.", "أربع خطوات قصيرة، بما تعرفه اليوم فقط: رقم الفاتورة والأوزان ورموز النظام المنسق تأتي لاحقاً من مستندات المورد نفسها.")} />

      <ol className="mb-5 grid grid-cols-4 gap-1.5 sm:gap-2" aria-label={tx("Steps", "الخطوات")}>
        {keys.map((k, i) => (
          <li key={i}>
            <button disabled={i === step || !(i < step || valid.slice(0, i).every(Boolean))} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)} className="block w-full text-start disabled:cursor-default">
              <span className={cx("block h-1 rounded-full", i < step ? "bg-sea-500" : i === step ? "bg-sea-300" : "bg-line-strong")} />
              <span className={cx("mt-1.5 flex items-center gap-1 text-[12.5px]", i === step ? "font-semibold text-fg" : i < step ? "text-muted" : "text-faint")}>{i < step && <Check className="size-3.5 text-sea-500" />}{L(STEP_NAME[k])}</span>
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
                <p className="mt-1 text-[13px] text-muted">{tx("Clients who appointed you. Their company papers and your appointment fill in the file by themselves.", "العملاء الذين فوّضوك. تملأ أوراق شركتهم وتفويضك الملف تلقائياً.")}</p>
                {clients.length === 0
                  ? <p className="mt-3 rounded-xl border border-line px-4 py-3 text-[13.5px] text-muted">{tx("No client has appointed you yet. Invite one from your desk.", "لم يفوّضك أي عميل بعد. ادعُ عميلاً من مكتبك.")}</p>
                  : <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {clients.map((m) => <button key={m.importer} onClick={() => set({ client: m.importer })} className={choice(importer === m.importer)}><OrgLine org={st.orgs[m.importer]} className="font-medium text-fg" /><span className="mt-0.5 block text-[12px] text-muted">{m.shareWithCustoms ? tx("Shares files with customs before arrival", "يشارك الملفات مع الجمارك قبل الوصول") : tx("Doesn't share files with customs", "لا يشارك الملفات مع الجمارك")}</span></button>)}
                    </div>}
              </div>
            </div>
          )}

          {at === "supplier" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("Who is sending it?", "من يرسل الشحنة؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("They'll get one request for exactly the documents this shipment needs.", "سيصله طلب واحد بالمستندات التي تحتاجها هذه الشحنة بالضبط.")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {suppliers.map((o) => (
                    <button key={o.id} onClick={() => set({ exporter: o.id, origin: "" })} className={choice(f.exporter === o.id)}>
                      <OrgLine org={o} className="font-medium text-fg" />
                      <span className="mt-0.5 block text-[12px] text-muted">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}{usual.has(o.id) ? (forBroker ? tx(" · shipped with them before", " · شحن معهم من قبل") : tx(" · you've shipped with them", " · شحنت معهم من قبل")) : ""}{o.member ? "" : tx(" · not on Sila yet", " · غير مسجّل بعد")}</span>
                    </button>
                  ))}
                  <button onClick={() => set({ exporter: "__new", origin: "" })} className={choice(f.exporter === "__new")}>
                    <span className="font-medium text-fg">{tx("Someone new", "مورد جديد")}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">{tx("They get a secure link; no account needed", "يصلهم رابط آمن دون حاجة إلى حساب")}</span>
                  </button>
                </div>
                {f.exporter === "__new" && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div><label className={label} htmlFor="new-name">{tx("Company name", "اسم الشركة")}</label><input id="new-name" value={f.newName} onChange={(e) => set({ newName: e.target.value })} className={field} /></div>
                    <div><label className={label} htmlFor="new-email">{tx("Their e-mail", "بريدهم")}</label><input id="new-email" value={f.newEmail} onChange={(e) => set({ newEmail: e.target.value })} className={field} placeholder="export@supplier.com" /></div>
                    <div><label className={label} htmlFor="new-country">{tx("Country", "الدولة")}</label><select id="new-country" value={f.newCountry} onChange={(e) => set({ newCountry: e.target.value })} className={field}>{countriesBy(L, ["KW"]).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                  </div>
                )}
                {f.exporter && (
                  <div className="mt-4 grid gap-1.5 sm:max-w-sm">
                    <label className={cx(label, "mb-0")} htmlFor="origin">{tx("Goods made in", "بلد منشأ البضاعة")}</label>
                    <select id="origin" value={country} onChange={(e) => set({ origin: e.target.value === supplierCountry ? "" : e.target.value })} className={field}>
                      {countriesBy(L, ["KW"]).map(([k, n]) => <option key={k} value={k}>{L(n)}</option>)}
                    </select>
                    <p className="text-[12px] text-muted">{group === "gcc" ? tx("GCC origin: duty-free with a GCC certificate of origin.", "منشأ خليجي: معفاة من الرسوم بشهادة منشأ خليجية.") : group === "arab" ? tx("Arab origin: duty-free with an Arab certificate of origin (GAFTA).", "منشأ عربي: معفاة من الرسوم بشهادة منشأ عربية.") : tx("Certificate of origin legalised by the Kuwaiti embassy.", "شهادة منشأ مصدّقة من السفارة الكويتية.")}</p>
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-[17px] font-semibold">{forBroker ? tx(`How is ${clientName} paying them?`, `كيف يدفع ${clientName} للمورد؟`) : tx("How are you paying them?", "كيف تدفع للمورد؟")}</h2>
                <p className="mt-1 text-[13px] text-muted">{tx("It decides where the original documents go, so Sila can tell you where to collect them.", "يحدد ذلك وجهة المستندات الأصلية، فتخبرك صلة من أين تستلمها.")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {PAYMENTS.map((p) => (
                    <button key={p.k} onClick={() => set({ payment: p.k })} className={choice(f.payment === p.k)}>
                      <span className="block font-medium text-fg">{L(p.name)}</span><span className="mt-0.5 block text-[12px] text-muted">{L(p.hint)}</span>
                    </button>
                  ))}
                </div>
                {throughBank && (
                  <div className="mt-4 max-w-sm">
                    <label className={label} htmlFor="bank">{forBroker ? tx(`${clientName}'s bank`, `بنك ${clientName}`) : tx("Your bank", "بنكك")}</label>
                    <select id="bank" value={bank} onChange={(e) => set({ bank: e.target.value })} className={field}>{banks.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}<option value="__new">{tx("Another bank", "بنك آخر")}</option></select>
                    {bank === "__new" && <div className="mt-2 grid gap-2">
                      <div><label className={label} htmlFor="bank-name">{tx("Bank", "البنك")}</label><input id="bank-name" value={f.bankName} onChange={(e) => set({ bankName: e.target.value })} className={field} /></div>
                      <div><label className={label} htmlFor="bank-email">{tx("Trade finance e-mail", "بريد تمويل التجارة")}</label><input id="bank-email" type="email" value={f.bankEmail} onChange={(e) => set({ bankEmail: e.target.value })} className={cx(field, "ltr")} /></div>
                    </div>}
                    {f.payment === "lc" ? <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <div><label className={label} htmlFor="lc-ref">{tx("Credit number", "رقم الاعتماد")}</label><input id="lc-ref" value={f.lcRef} onChange={(e) => set({ lcRef: e.target.value })} className={cx(field, "ltr")} /></div>
                      <div><label className={label} htmlFor="lc-amount">{tx("Amount", "المبلغ")}</label><div className="flex gap-2"><select aria-label={tx("Currency", "العملة")} value={f.currency} onChange={(e) => set({ currency: e.target.value })} className={cx(field, "w-24")}>{["USD", "EUR", "KWD", "CNY", "AED", "SAR"].map((c) => <option key={c}>{c}</option>)}</select><input id="lc-amount" value={f.lcAmount} onChange={(e) => set({ lcAmount: e.target.value.replace(/[^\d.]/g, "") })} inputMode="decimal" className={field} /></div></div>
                      <div><label className={label} htmlFor="lc-latest">{tx("Latest shipment date", "آخر موعد للشحن")}</label><input id="lc-latest" type="date" value={f.lcLatest} onChange={(e) => set({ lcLatest: e.target.value })} className={field} /></div>
                      <div><label className={label} htmlFor="lc-expiry">{tx("Expiry", "انتهاء الصلاحية")}</label><input id="lc-expiry" type="date" value={f.lcExpiry} onChange={(e) => set({ lcExpiry: e.target.value })} className={field} /></div>
                    </div> : <div className="mt-2"><label className={label} htmlFor="dc-ref">{tx("The bank's reference, if you have it", "مرجع البنك، إن وُجد")}</label><input id="dc-ref" value={f.lcRef} onChange={(e) => set({ lcRef: e.target.value })} className={cx(field, "ltr")} /></div>}
                    <p className="mt-1 text-[12px] text-muted">{f.payment === "lc" ? tx("Once every document the letter of credit calls for is in, Sila sends the bank a link to examine them.", "عند اكتمال المستندات التي يطلبها الاعتماد، ترسل صلة إلى البنك رابطاً لفحصها.") : tx("Once every document the collection lists is in, Sila sends the bank a link to present them for payment.", "عند اكتمال المستندات التي يذكرها التحصيل، ترسل صلة إلى البنك رابطاً لتقديمها للدفع.")}</p>
                  </div>
                )}
              </div>
              <div className="max-w-sm">
                <label className={label} htmlFor="forwarder">{tx("Forwarder, if one is booked", "وكيل الشحن، إن حُجز مع أحد")}</label>
                <select id="forwarder" value={f.forwarder} onChange={(e) => set({ forwarder: e.target.value })} className={field}><option value="">{tx("None, or not yet", "لا يوجد، أو ليس بعد")}</option>{forwarders.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}<option value="__new">{tx("Someone new", "وكيل شحن جديد")}</option></select>
                {f.forwarder === "__new" && <div className="mt-2 grid gap-2">
                  <div><label className={label} htmlFor="fwd-name">{tx("Company name", "اسم الشركة")}</label><input id="fwd-name" value={f.fwdName} onChange={(e) => set({ fwdName: e.target.value })} className={field} /></div>
                  <div><label className={label} htmlFor="fwd-email">{tx("Their e-mail", "بريدهم")}</label><input id="fwd-email" type="email" value={f.fwdEmail} onChange={(e) => set({ fwdEmail: e.target.value })} className={cx(field, "ltr")} placeholder="ops@forwarder.com" /></div>
                  <div><label className={label} htmlFor="fwd-country">{tx("Country", "الدولة")}</label><select id="fwd-country" value={f.fwdCountry || supplierCountry} onChange={(e) => set({ fwdCountry: e.target.value })} className={field}>{countriesBy(L, ["KW"]).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></div>
                </div>}
              </div>
            </div>
          )}

          {at === "goods" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{forBroker ? tx("What are they importing?", "ماذا يستورد العميل؟") : tx("What are you importing?", "ماذا تستورد؟")}</h2>
                <div className="mt-3"><label className={label} htmlFor="goods">{tx("In a few words", "بكلمات قليلة")}</label><input id="goods" value={f.goods} onChange={(e) => set({ goods: e.target.value })} className={field} placeholder={tx("e.g. Office chairs and desks", "مثال: كراسي ومكاتب")} /></div>
              </div>
              <div>
                <h3 className="text-[14px] font-semibold">{tx("What kind of goods?", "ما نوع البضاعة؟")}</h3>
                {kw
                  ? <p className="mt-1 text-[13px] text-muted">{tx(`From the codes, Kuwait's tariff decides the approvals: ${lowerFirst(L(GOODS[category].name))}. They are in the list on the right.`, `من الرموز تحدد التعرفة الكويتية الموافقات: ${L(GOODS[category].name)}. تجدها في القائمة.`)}</p>
                  : <p className="mt-1 text-[13px] text-muted">{tx("Some goods need an approval from a Kuwaiti authority; it's added to the checklist. With HS codes, Kuwait's tariff decides it line by line.", "تحتاج بعض البضائع إلى موافقة جهة كويتية وتُضاف إلى القائمة. ومع رموز HS تحددها التعرفة الكويتية بنداً بنداً.")}</p>}
                {!kw && <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {GOODS_ORDER.map((g) => (
                    <button key={g} onClick={() => set({ kind: g })} className={choice(category === g && (!!f.kind || hsList.length > 0))}>
                      <span className="block font-medium text-fg">{L(GOODS[g].name)}</span>
                      {GOODS[g].examples && <span className="mt-0.5 block text-[12px] text-muted">{L(GOODS[g].examples!)}</span>}
                      {GOODS[g].agency && <span className="mt-0.5 block text-[12px] text-muted">{tx("Needs", "تحتاج")} {L(GOODS[g].agency!)}</span>}
                    </button>
                  ))}
                </div>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <TariffCodes value={f.hs} onChange={(hs) => set({ hs })} hint={tx("Optional. Your broker confirms them from the supplier's invoice.", "اختياري، ويؤكدها مخلّصك من فاتورة المورد.")} />
                <div className="min-w-0"><label className={label}>{tx("Approximate value, if you know it", "القيمة التقريبية، إن كنت تعرفها")}</label><div className="flex gap-2"><select value={f.currency} onChange={(e) => set({ currency: e.target.value })} className={cx(field, "w-24")}>{["USD", "EUR", "KWD", "CNY", "AED", "SAR"].map((c) => <option key={c}>{c}</option>)}</select><input value={f.value} onChange={(e) => set({ value: e.target.value })} inputMode="numeric" className={field} /></div></div>
              </div>
            </div>
          )}

          {at === "transport" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("How is it travelling?", "كيف ستُنقل؟")}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MODES.map(({ k, icon: Icon, name }) => (
                    <button key={k} onClick={() => set({ mode: k })} className={cx(choice(f.mode === k), "inline-flex items-center gap-2 py-2.5")}><Icon className="size-4" />{L(name)}</button>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className={label} htmlFor="place">{tx("From (city or port)", "من (مدينة أو ميناء)")}</label><input id="place" value={f.place} onChange={(e) => set({ place: e.target.value })} className={field} placeholder={tx("e.g. Jebel Ali", "مثال: جبل علي")} /></div>
                <div><label className={label} htmlFor="post">{tx("Arriving at", "الوصول إلى")}</label><select id="post" value={post} onChange={(e) => set({ post: e.target.value })} className={field}>{posts.map(([k, p]) => <option key={k} value={k}>{L(p.name)}</option>)}</select></div>
                <div><label className={label} htmlFor="etd">{tx("Leaves around", "يغادر نحو")}</label><input id="etd" type="date" min={today} value={f.etd} onChange={(e) => set({ etd: e.target.value })} className={field} /></div>
                <div><label className={label} htmlFor="eta">{tx("Arrives around", "يصل نحو")}</label><input id="eta" type="date" min={f.etd} value={f.eta} onChange={(e) => set({ eta: e.target.value })} className={field} /></div>
              </div>
              {f.eta < f.etd
                ? <p className="-mt-3 text-[12.5px] text-bad">{tx("The arrival date is before the departure date.", "تاريخ الوصول قبل تاريخ المغادرة.")}</p>
                : <p className="-mt-3 text-[12px] text-faint">{f.mode === "land" ? tx("Rough dates are fine. The supplier updates them when the truck leaves.", "التواريخ التقريبية كافية، ويحدّثها المورد عند انطلاق الشاحنة.") : f.mode === "air" ? tx("Rough dates are fine. The forwarder or airline updates them once the goods are booked.", "التواريخ التقريبية كافية، ويحدّثها وكيل الشحن أو شركة الطيران بعد الحجز.") : tx("Rough dates are fine. The forwarder or shipping line updates them once the goods are booked.", "التواريخ التقريبية كافية، ويحدّثها وكيل الشحن أو الخط الملاحي بعد الحجز.")}</p>}
              <div>
                <h3 className="text-[14px] font-semibold">{tx("Who pays the transport?", "من يدفع النقل؟")}</h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {terms.map((t) => (
                    <button key={t.k} onClick={() => set({ incoterm: t.k })} className={choice(incoterm === t.k)}>
                      <span className="block font-medium text-fg"><span className="ltr">{t.k}</span></span><span className="mt-0.5 block text-[12px] text-muted">{L(t.hint)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {at === "broker" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[17px] font-semibold">{tx("Who clears it through customs?", "من يخلّصها من الجمارك؟")}</h2>
                {brokers.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-line px-4 py-3 text-[13.5px] text-muted">
                    {tx("You haven't appointed a broker yet. You can open the file now and appoint one before the goods arrive.", "لم تفوّض مخلّصاً بعد، ويمكنك فتح الملف الآن وتفويض مخلّص قبل وصول البضاعة.")}
                    <Link href="/trade/partners/" className="mt-2 block font-medium text-accent-text">{tx("Appoint a broker", "فوّض مخلّصاً")}</Link>
                  </div>
                ) : brokers.length === 1 ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white px-4 py-3">
                    <span><OrgLine org={st.orgs[brokers[0].broker]} className="font-medium text-fg" /><span className="block text-[12px] text-muted">{tx("Your appointed broker", "مخلّصك المفوَّض")}</span></span>
                    <Link href="/trade/partners/" className="text-[12.5px] font-medium text-accent-text">{tx("Change", "تغيير")}</Link>
                  </div>
                ) : (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {brokers.map((m) => <button key={m.broker} onClick={() => set({ broker: m.broker })} className={choice(broker === m.broker)}><OrgLine org={st.orgs[m.broker]} className="font-medium text-fg" /></button>)}
                  </div>
                )}
              </div>
              {mandate && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 text-[13.5px] leading-relaxed">
                  <input type="checkbox" checked={f.share && mandate.shareWithCustoms} disabled={!mandate.shareWithCustoms} onChange={(e) => set({ share: e.target.checked })} className="mt-1 size-4 accent-[#0e2a4f]" />
                  <span><span className="font-medium text-fg">{tx("Let customs see the file before the goods arrive", "اسمح للجمارك برؤية الملف قبل وصول البضاعة")}</span>
                    <span className="block text-[12.5px] text-muted">{mandate.shareWithCustoms ? tx("Only the customs post at the arrival port. You see every time they open it.", "منفذ الوصول فقط، وترى كل مرة يفتحونه.") : tx("Turn on sharing in your broker appointment first.", "فعّل المشاركة في تفويض المخلّص أولاً.")}</span></span>
                </label>
              )}
            </div>
          )}

          {step === last && <div className="mt-6">
              <div className="rounded-xl bg-ice-100/70 px-4 py-4">
                <h3 className="text-[14px] font-semibold">{tx("What happens when you open it", "ما الذي يحدث عند فتح الملف")}</h3>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-fg">
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx(`${supplierName || "Your supplier"} gets one request for ${fromSupplier} document${fromSupplier === 1 ? "" : "s"}.`, `يصل ${supplierName || "المورد"} طلب واحد بـ${fromSupplier} مستندات.`)}</li>
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{forBroker ? tx(`${fromPapers} fill themselves from ${clientName}'s company papers and your appointment.`, `${fromPapers} تُملأ من أوراق شركة ${clientName} وتفويضك.`) : tx(`${fromPapers} fill themselves from your company papers and broker appointment.`, `${fromPapers} تُملأ من أوراق شركتك وتفويض المخلّص.`)}</li>
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{tx("Each document is checked against the others as it arrives; you see what's missing and who owes it.", "يُطابَق كل مستند مع البقية فور وصوله، وترى الناقص ومن عليه.")}</li>
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sea-600" />{forBroker ? tx(`${clientName} sees the file and every step; you prepare the declaration from the checked documents.`, `يرى ${clientName} الملف وكل خطوة، وتُعدّ أنت البيان من المستندات المفحوصة.`) : tx("Your broker prepares the declaration from the checked documents when the goods arrive.", "يُعدّ مخلّصك البيان من المستندات المفحوصة عند وصول البضاعة.")}</li>
                </ul>
              </div>
          </div>}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
            {step > 0 ? <button onClick={() => setStep(step - 1)} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Back", "رجوع")}</button> : <span />}
            {step < last
              ? <button disabled={!valid[step]} onClick={() => setStep(step + 1)} className={btn.primary}>{tx("Continue", "متابعة")}<ArrowRight className="size-4 rtl:-scale-x-100" /></button>
              : <button disabled={!valid.every(Boolean)} onClick={submit} className={btn.primary}><FilePlus2 className="size-4" />{tx(`Open the file and ask ${supplierName || "the supplier"}`, `افتح الملف واطلب من ${supplierName || "المورد"}`)}</button>}
          </div>
        </Card>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader title={tx("What this shipment will need", "ما ستحتاجه هذه الشحنة")} count={checklist.length} sub={tx("By what decides each one. It changes as you answer.", "حسب ما يحدد كل مستند، وتتغير مع إجاباتك.")}
              action={<button onClick={() => setNeeds(!needs)} aria-expanded={needs} className={cx(btn.ghost, "-my-1 px-2 py-1 text-[12.5px] xl:hidden")}>{needs ? tx("Hide", "إخفاء") : tx("Show", "عرض")}<ChevronDown className={cx("size-4 transition", needs && "rotate-180")} /></button>} />
            <div className={cx(!needs && "max-xl:hidden")}>
            {/* grouped by why each document is needed, so each answer shows what it changes */}
            {sections.map((sec) => {
              const items = checklist.filter((i) => i.layer === sec.key);
              if (!items.length && !sec.empty) return null;
              return (
                <div key={sec.key}>
                  <div className="border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{sec.title}</div>
                  {items.length ? (
                    <ul className="divide-y divide-line">
                      {items.map((i) => (
                        <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12.5px]">
                          <span className="min-w-0"><span className="block truncate font-medium">{L(i.label)}</span><span className="block truncate text-[12px] text-muted">{L(MILESTONE[i.due].label)} · {agentRules.has(i.rule ?? "") ? tx("The carrier's shipping agent", "الوكيل الملاحي للناقل") : i.owner === me.org.id ? tx("You", "أنت") : (i.owner === importer || st.rules.find((r) => r.id === i.rule)?.owner === "importer") && forBroker ? (importer ? clientName : tx("Your client", "عميلك")) : !st.orgs[i.owner] ? (supplierName || tx("Your supplier", "المورد")) : <OrgLine org={st.orgs[i.owner]} />}</span></span>
                          {(i.type === "CR" || i.type === "IL" || i.type === "SIG" || (i.type === "MANDATE" && mandate)) && <span className="shrink-0 text-[12px] text-ok">{forBroker ? tx("from their papers", "من أوراقهم") : tx("from your papers", "من أوراقك")}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : <p className="border-b border-line px-5 py-2.5 text-[12px] text-muted">{sec.empty}</p>}
                </div>
              );
            })}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
