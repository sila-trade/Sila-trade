"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CircleCheck, CircleX, FileDown, FileStack, Minus, Plus } from "lucide-react";
import { fmtDate, short as shortHash } from "@/lib/format";
import { termsIn, arDocs } from "@/lib/i18n";
import { bankCalls, bankSetDefault, bankSetDocs, creditCurrency, creditOf, notIn, setFooter, setTransport } from "@/lib/sila/bank";
import { CARRIAGE_TYPES, COUNTRY, docOn, POSTS } from "@/lib/sila/catalog";
import { collectingOf, docOf } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { canMakeBankSet, onImporterSide } from "@/lib/sila/policy";
import { makeBankSet } from "@/lib/sila/store";
import { LIVE } from "@/lib/mode";
import { download } from "@/lib/live/api";
import type { BankSet, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Logo } from "../logo";
import { verifyHost } from "../qr";
import { btn, Card, CardHeader, cx, Empty, field, label } from "../ui";
import { HasOwnBack } from "../shell";
import { OrgLine, useTx } from "./bits";
import { HashGlyph, Paper } from "./paper";
import { Original } from "../live/original";
import { SetAtBank, setStanding } from "./bank-acts";

import { bankSetHref } from "@/lib/sila/plan";
import { HOME } from "@/lib/sila/home";
export { bankSetHref };

/** A set is seen by the company that made it, and by the importer and its broker (the file is theirs). */
export const seesSet = (s: Shipment, set: BankSet, org: string) => set.org === org || set.to === org || set.via === org || onImporterSide(s, org);
export const setsOn = (me: Me, s: Shipment) => (me.st.bankSets ?? []).filter((x) => x.shipment === s.id && seesSet(s, x, me.org.id)).sort((a, b) => b.at.localeCompare(a.at));

const money = (st: Me["st"], s: Shipment, n: number, lang: string) => `${creditCurrency(st, s)} ${n.toLocaleString(HOME.locale[lang as "en" | "ar"], { maximumFractionDigits: 2, numberingSystem: "latn" } as Intl.NumberFormatOptions)}`;

/** On the file, for a shipment paid through the banks: make a document set for the bank, and the sets made so far. */
export function BankSetCard({ s, me, token, className }: { s: Shipment; me: Me; token?: string; className?: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  if (!canMakeBankSet(me.st, s, me.actor)) return null;
  const sets = setsOn(me, s);
  if (!sets.length && !bankSetDocs(me.st, s).length) return null;
  const lc = s.payment === "lc";
  const ref = creditOf(me.st, s)?.ref;
  return (
    <Card className={className}>
      <CardHeader title={tx("Document set for the bank", "مجموعة مستندات للبنك")} count={sets.length || undefined}
        sub={lc ? tx(`The documents ${ref ?? "the credit"} calls for, checked against its terms, in one PDF to present.`, `المستندات التي يطلبها ${ref ?? "الاعتماد"}، مفحوصة مقابل شروطه، في ملف PDF واحد للتقديم.`)
          : tx(`The documents ${ref ?? "the collection"} lists, in one PDF to send with it.`, `المستندات التي يذكرها ${ref ?? "التحصيل"}، في ملف PDF واحد يُرسل معه.`)}
        action={<Link href={bankSetHref(me, s, undefined, token)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx("Make a set", "أعدّ مجموعة")}</Link>} />
      {!sets.length && <p className="px-5 py-3.5 text-[12.5px] text-muted">{tx("None made yet.", "لم تُعدّ أي مجموعة بعد.")}</p>}
      <ul className="divide-y divide-line">
        {sets.map((x) => (
          <li key={x.id}>
            <Link href={bankSetHref(me, s, x.id, token)} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
              <FileStack className="size-4 shrink-0 text-faint" />
              <span className="min-w-0 flex-1">
                <span className="ltr block truncate text-start font-mono text-[12.5px] font-medium">{x.id}</span>
                <span className="block truncate text-[12px] text-muted">{tx(`${x.docs.length} documents`, `${arDocs(x.docs.length)}`)} · {L(me.st.orgs[x.org]?.short ?? { en: "", ar: "" })} · {x.to ? setStanding(me, s, x, lang) : fmtDate(x.at, lang)}</span>
                {/* the bank's own words with its latest decision: what was found, so the seller knows what to correct */}
                {x.acts?.at(-1)?.note && <span className="mt-0.5 block text-[12px] text-fg">{x.acts.at(-1)!.note}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/**
 * Picking the documents for a new set: what the credit calls for (or a collection usually lists) is picked to begin
 * with. The maker names the bank it presents the set to; under a credit, the credit's own number goes with it.
 */
export function BankSetMaker({ s, me, token, back }: { s: Shipment; me: Me; token?: string; back: { href: string; label: string } }) {
  const { L, lang } = useT();
  const tx = useTx();
  const router = useRouter();
  const st = me.st;
  const [picked, setPicked] = useState<string[]>(() => bankSetDefault(st, s));
  // the seller's: the bank the credit is available with, where it names one
  const [bank, setBank] = useState("");
  const [ref, setRef] = useState("");
  const docs = bankSetDocs(st, s);
  const k = creditOf(st, s);
  const lc = s.payment === "lc";
  const missing = notIn(st, s, docs.map((d) => d.id));
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  // the seller's own bank, when it named one on the file: the set goes through it
  const own = me.org.id === s.exporter && s.sellerBank ? st.orgs[s.sellerBank] : undefined;
  const make = async () => {
    const id = await makeBankSet(me.actor, s.id, picked, { bank: own?.name.en ?? bank.trim(), ref: k?.ref ?? ref });
    if (id) router.replace(bankSetHref(me, s, id, token));
  };
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="mb-1 text-[13px] text-muted">{tx("Shipment file", "ملف الشحنة")} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
          <h1 className="title text-[22px] text-fg sm:text-[26px]">{tx("Document set for the bank", "مجموعة مستندات للبنك")}</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">{lc ? tx("Pick the documents to present under the credit. Sila puts them in one PDF with a schedule and a reference the bank can verify.", "اختر المستندات لتقديمها بموجب الاعتماد. تضعها صلة في ملف PDF واحد مع بيان بها ومرجع يتحقق منه البنك.")
            : tx("Pick the documents to send for collection. Sila puts them in one PDF with a schedule and a reference the bank can verify.", "اختر المستندات لإرسالها للتحصيل. تضعها صلة في ملف PDF واحد مع بيان بها ومرجع يتحقق منه البنك.")}</p>
        </div>
        <HasOwnBack /><Link href={back.href} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{back.label}</Link>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader title={tx("Documents", "المستندات")} sub={tx(`${picked.length} of ${docs.length} picked`, `${picked.length} من ${docs.length} مختارة`)} />
          <ul className="divide-y divide-line">
            {docs.map((d) => {
              const on = picked.includes(d.id);
              const called = bankCalls(st, s).some((t) => t === d.type || (t === "BL" && d.type === "EBL"));
              return (
                <li key={d.id}>
                  <label className="flex cursor-pointer items-center gap-3 px-5 py-3 hover:bg-surface-2">
                    <input type="checkbox" checked={on} onChange={() => toggle(d.id)} className="size-4 shrink-0 accent-sea-500" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{L(docOn(s, d.type))}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</span>
                      <span className="block truncate text-[12px] text-muted"><span className="ltr font-mono">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })} · {fmtDate(d.date, lang)}</span>
                    </span>
                    {called && (k?.calls || !lc) && <span className="shrink-0 text-[12px] text-muted">{k?.calls ? tx(`Called for by ${k.ref}`, `يطلبه ${k.ref}`) : tx("Usually listed", "يُذكر عادة")}</span>}
                  </label>
                </li>
              );
            })}
            {missing.map((t) => (
              <li key={t} className="flex items-center gap-3 px-5 py-3">
                <Minus className="size-4 shrink-0 text-faint" />
                <span className="min-w-0 flex-1 text-[13px] text-muted">{L(docOn(s, t))}</span>
                <span className="shrink-0 text-[12px] text-warn">{s.checklist.some((i) => i.type === t && i.held && i.state !== "needs_correction")
                  ? tx(`In the file; ${L(st.orgs[s.importer]?.short ?? { en: "the buyer", ar: "المشتري" })} hasn't sent it to you yet`, `في الملف؛ لم يرسله ${L(st.orgs[s.importer]?.short ?? { en: "", ar: "المشتري" })} إليك بعد`)
                  : tx("Not in the file yet", "لم يصل إلى الملف بعد")}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:sticky lg:top-6">
          <CardHeader title={k ? tx("Letter of credit", "الاعتماد المستندي") : tx("The bank", "البنك")} />
          <div className="space-y-3 px-5 py-4 text-[13px]">
            {k && (
              <dl className="space-y-2 text-[12.5px]">
                <div className="flex justify-between gap-3"><dt className="text-muted">{tx("Number", "الرقم")}</dt><dd className="ltr font-mono">{k.ref}</dd></div>
                {k.bank && <div className="flex justify-between gap-3"><dt className="text-muted">{tx("Issuing bank", "البنك المصدر")}</dt><dd className="text-end">{L(k.bank)}</dd></div>}
                {k.amount !== undefined && <div className="flex justify-between gap-3"><dt className="text-muted">{tx("Amount", "المبلغ")}</dt><dd>{money(st, s, k.amount, lang)}</dd></div>}
                {k.expiry && <div className="flex justify-between gap-3"><dt className="text-muted">{tx("Expiry", "انتهاء الصلاحية")}</dt><dd>{fmtDate(k.expiry, lang)}</dd></div>}
                {k.availableWith && <div className="flex justify-between gap-3"><dt className="text-muted">{tx("Available with", "متاح لدى")}</dt><dd className="text-end">{k.availableWith}</dd></div>}
              </dl>
            )}
            {s.bank && me.org.id === s.exporter && <div className="flex justify-between gap-3 text-[12.5px]"><span className="text-muted">{tx("Presented to", "يُقدَّم إلى")}</span><span className="text-end">{L(st.orgs[s.bank]?.short ?? { en: "", ar: "" })}</span></div>}
            {/* the seller's own bank, if it presents through one, is asked once, when it presents the set */}
            {own ? <div className="flex justify-between gap-3 text-[12.5px]"><span className="text-muted">{tx("Through your bank", "عبر بنكك")}</span><span className="text-end">{L(own.short)}</span></div>
              : me.org.id !== s.exporter && <div><label className={label} htmlFor="bs-bank">{tx("Presented to", "يُقدَّم إلى")}</label><input id="bs-bank" value={bank} onChange={(e) => setBank(e.target.value)} placeholder={tx("Your bank", "بنكك")} className={field} /></div>}
            {!k && <div><label className={label} htmlFor="bs-ref">{lc ? tx("Credit number", "رقم الاعتماد") : tx("Collection reference, if you have it", "مرجع التحصيل، إن وُجد")}</label><input id="bs-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>}
            <button disabled={!picked.length} onClick={make} className={cx(btn.primary, "w-full")}><FileStack className="size-4" />{tx("Make the set", "أعدّ المجموعة")}</button>
            <p className="text-[12px] text-muted">{me.org.id === s.exporter && s.bank ? tx("The set keeps each document at the version picked. You present it from the next page.", "تحتفظ المجموعة بكل مستند بالإصدار المختار، وتقدّمها من الصفحة التالية.") : tx("The set keeps each document at the version picked. It is recorded in the file's history.", "تحتفظ المجموعة بكل مستند بالإصدار المختار، وتُسجَّل في سجل الملف.")}</p>
          </div>
        </Card>
      </div>
    </>
  );
}

/** One printed page: a white A4 sheet on screen, a page of its own on paper. */
function Page({ children }: { children: React.ReactNode }) {
  return <section className="pkg-page mx-auto w-full max-w-[794px] bg-white px-6 py-7 text-fg shadow-[0_20px_60px_-30px_rgb(6_18_42/0.4)] sm:px-10 sm:py-9">{children}</section>;
}

/**
 * The set as one PDF: a schedule (the case, the parties, Sila's pre-check against the terms, the documents with their
 * fingerprints, and the set's reference to verify), then every document in it.
 */
export function BankSetPrint({ s, me, set, token, back }: { s: Shipment; me: Me; set: BankSet; token?: string; back: { href: string; label: string } }) {
  const { L, lang } = useT();
  const tx = useTx();
  const st = me.st;
  const k = creditOf(st, s);
  const lc = s.payment === "lc";
  const docs = set.docs.map((id) => st.docs[id]).filter(Boolean);
  const all = Object.values(st.docs);
  const newer = (id: string) => all.find((x) => x.supersedes === id);
  const maker = st.orgs[set.org];
  const inv = docs.find((d) => d.type === "INV") ?? docOf(st, s, "INV");
  const short = (org?: string) => L(st.orgs[org ?? ""]?.short ?? { en: "—", ar: "—" });
  const transport = setTransport(docs);
  const to = set.to ?? (set.org === s.exporter ? s.bank : undefined);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const toDrawee = s.payment === "cad" && me.org.id === s.importer && set.to === s.bank ? set.acts?.find((x) => x.kind === "presented") : undefined;
  // a collection's reference is the collecting bank's own: given when it took it on, or with its presentation
  const colRef = s.payment === "cad" && set.to === s.bank ? (collectingOf(s)?.ref || set.acts?.find((x) => x.kind === "presented")?.ref) : undefined;
  const facts: [string, React.ReactNode][] = [
    [lc ? tx("Letter of credit", "الاعتماد المستندي") : tx("Collection reference", "مرجع التحصيل"), (k?.ref ?? (set.ref || colRef)) ? <span key="r" className="ltr font-mono">{k?.ref ?? (set.ref || colRef)}</span> : "—"],
    ...(k?.bank ? [[tx("Issuing bank", "البنك المصدر"), L(k.bank)] as [string, React.ReactNode]] : []),
    // the seller's set goes to the buyer's bank on the file, through the seller's own bank (named when it made the set)
    [tx("Presented to", "يُقدَّم إلى"), to ? L(st.orgs[to]?.name ?? { en: "—", ar: "—" }) : set.bank ?? "—"],
    ...(to && (set.through ?? set.bank) ? [[tx("Through", "عبر"), set.through ?? set.bank] as [string, React.ReactNode]] : []),
    [lc ? tx("Applicant", "طالب الاعتماد") : tx("Drawee", "المسحوب عليه"), <OrgLine key="a" org={st.orgs[s.importer]} />],
    [lc ? tx("Beneficiary", "المستفيد") : tx("Drawer", "الساحب"), <OrgLine key="b" org={st.orgs[s.exporter]} />],
    [tx("Amount", "المبلغ"), k?.amount ? money(st, s, k.amount, lang) : inv?.total ? money(st, s, inv.total, lang) : "—"],
    // as the invoice presented states them
    [tx("Terms of sale", "شروط البيع"), termsIn(inv?.incoterm ?? s.incoterm, lang)],
    ...(k?.latestShipment ? [[tx("Latest shipment", "آخر موعد للشحن"), fmtDate(k.latestShipment, lang)] as [string, React.ReactNode]] : []),
    ...(k?.expiry ? [[tx("Expiry", "انتهاء الصلاحية"), fmtDate(k.expiry, lang)] as [string, React.ReactNode]] : []),
    [tx("Goods", "البضاعة"), <>{L(s.goods)} · {L(COUNTRY[s.origin.country] ?? { en: s.origin.country, ar: s.origin.country })} {tx("to", "إلى")} {L(POSTS[s.post].name)}</>],
    [tx("Made by", "أعدّها"), <>{L(st.people[set.by]?.name ?? { en: "—", ar: "—" })}, {L(maker?.short ?? { en: "", ar: "" })}<span className="text-muted"> · {fmtDate(set.at, lang, true)}</span></>],
  ];
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div className="min-w-0 max-w-2xl">
          <div className="mb-1 text-[13px] text-muted">{tx("Shipment file", "ملف الشحنة")} <span className="ltr font-mono text-[12.5px]">{s.id}</span></div>
          {/* to the importer, a collection's documents its bank presented to it, to pay for */}
          <h1 className="title text-[22px] text-fg sm:text-[26px]">{toDrawee ? tx("Documents presented to you", "مستندات مقدّمة إليك") : tx("Document set for the bank", "مجموعة مستندات للبنك")}</h1>
          <p className="mt-1.5 text-[13.5px] text-muted"><span className="ltr font-mono">{set.id}</span> · {toDrawee ? tx(`${docs.length} documents from ${short(set.org)}, presented by ${short(set.to)} on ${fmtDate(toDrawee.at, "en")}.`, `${arDocs(docs.length)} من ${short(set.org)}، قدّمها ${short(set.to)} في ${fmtDate(toDrawee.at, "ar")}.`)
            : tx(`${docs.length} documents, made ${fmtDate(set.at, "en")} by ${short(set.org)}.`, `${arDocs(docs.length)}، أعدّتها ${short(set.org)} في ${fmtDate(set.at, "ar")}.`)}</p>
          {failed && <p role="alert" className="mt-1 text-[13px] text-bad">{tx("The PDF couldn't be prepared. Try again in a moment.", "تعذّر تجهيز ملف PDF. حاول مجدداً بعد قليل.")}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <HasOwnBack /><Link href={back.href} className={btn.ghost}><ArrowLeft className="size-4 rtl:-scale-x-100" />{back.label}</Link>
          {canMakeBankSet(st, s, me.actor) && <Link href={bankSetHref(me, s, undefined, token)} className={btn.secondary}><Plus className="size-4" />{tx("Make another", "أعدّ مجموعة أخرى")}</Link>}
          {/* the product: Sila's own PDF of the set, made on the server from the documents' files and kept with its
              fingerprint; the demo prints the page */}
          <button disabled={saving} onClick={() => {
            if (!LIVE) { window.print(); return; }
            setSaving(true); setFailed(false);
            void download(`/api/bank-sets/${encodeURIComponent(set.id)}/pdf`, `${set.id}.pdf`).catch(() => setFailed(true)).finally(() => setSaving(false));
          }} className={btn.primary}><FileDown className="size-4" />{saving ? tx("Preparing…", "جارٍ التجهيز…") : tx("Save as PDF", "احفظ بصيغة PDF")}</button>
        </div>
      </div>

      <SetAtBank s={s} me={me} set={set} />

      <div className="space-y-6 print:space-y-0">
        <Page>
          <div className="flex items-start justify-between gap-6 border-b border-line pb-4">
            <div className="min-w-0">
              <Logo lang={lang} size="sm" />
              <h2 className="mt-3 text-[21px] font-semibold">{lc ? tx("Documents presented under a letter of credit", "مستندات مقدّمة بموجب اعتماد مستندي") : tx("Documents for collection", "مستندات للتحصيل")}</h2>
              <div className="ltr mt-1 text-start font-mono text-[13px] text-muted">{set.id}</div>
            </div>
            <div className="shrink-0 text-center">
              <HashGlyph value={set.id} className="size-20" />
              <div className="mt-1.5 max-w-[9rem] text-[10.5px] leading-snug text-muted">{tx("Scan to verify every document in this set", "امسح الرمز للتحقق من كل مستند في هذه المجموعة")}</div>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 text-[12px] sm:grid-cols-2">
            {facts.map(([key, v], i) => <div key={i}><dt className="text-[11.5px] text-muted">{key}</dt><dd className="mt-0.5">{v}</dd></div>)}
          </dl>

          {/* Sila's own pre-check is for the seller making the set: the bank examines the documents itself, and the
              set's PDF carries the documents alone */}
          {set.terms.length > 0 && set.org === me.org.id && <div className="print:hidden">
            <h3 className="mt-5 text-[14px] font-semibold">{k ? tx("Against the credit's terms", "مقابل شروط الاعتماد") : tx("Checks", "الفحوصات")}</h3>
            <ul className="mt-1.5 divide-y divide-line border-y border-line text-[12px]">
              {set.terms.map((r) => (
                <li key={r.label.en} className="flex items-start gap-2.5 py-1.5">
                  {r.ok === null ? <Minus className="mt-0.5 size-4 shrink-0 text-faint" /> : r.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : <CircleX className="mt-0.5 size-4 shrink-0 text-bad" />}
                  <div className="min-w-0 flex-1"><div className="font-medium">{L(r.label)}</div><div className={r.ok === false ? "text-bad" : "text-muted"}>{L(r.detail)}</div></div>
                  <span className={cx("shrink-0 text-[11.5px] font-medium", r.ok === null ? "text-faint" : r.ok ? "text-ok" : "text-bad")}>{r.ok === null ? tx("Not checked", "لم يُفحص") : r.ok ? tx("Agrees", "مطابق") : tx("Differs", "مختلف")}</span>
                </li>
              ))}
            </ul>
          </div>}

          <h3 className="mt-5 text-[14px] font-semibold">{tx("Documents in this set", "مستندات هذه المجموعة")}</h3>
          {/* on a phone, one document to a line; the table from a tablet up, and in print */}
          <ul className="mt-1.5 divide-y divide-line border-y border-line text-[12px] sm:hidden print:hidden">
            {docs.map((d, i) => (
              <li key={d.id} className="flex gap-3 py-2">
                <span className="w-4 shrink-0 tabular-nums text-muted">{i + 2}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{L(docOn(s, d.type))}{d.version > 1 ? ` v${d.version}` : ""}</span>
                  <span className="block text-muted"><span className="ltr font-mono">{d.number}</span> · {fmtDate(d.date, lang)}</span>
                  {newer(d.id) && <span className="block text-warn">{tx(`Replaced by v${newer(d.id)!.version} since`, `حلّ محله الإصدار ${newer(d.id)!.version} بعد ذلك`)}</span>}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-1.5 hidden overflow-x-auto sm:block print:block">
            <table className="w-full min-w-[560px] text-[11.5px]">
              <thead className="border-b border-line text-muted"><tr>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Page", "الصفحة")}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Document", "المستند")}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Number", "الرقم")}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Dated", "التاريخ")}</th>
                <th className="py-1.5 pe-3 text-start font-medium">{tx("Issued by", "أصدره")}</th>
                <th className="py-1.5 text-start font-medium">{tx("Fingerprint", "البصمة")}</th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {docs.map((d, i) => (
                  <tr key={d.id}>
                    <td className="py-1 pe-3 tabular-nums text-muted">{i + 2}</td>
                    <td className="py-1 pe-3">{L(docOn(s, d.type))}{d.version > 1 ? ` v${d.version}` : ""}{newer(d.id) && <span className="block text-warn print:hidden">{tx(`Replaced by v${newer(d.id)!.version} since`, `حلّ محله الإصدار ${newer(d.id)!.version} بعد ذلك`)}</span>}</td>
                    <td className="ltr py-1 pe-3 text-start font-mono">{d.number}</td>
                    <td className="py-1 pe-3 whitespace-nowrap">{fmtDate(d.date, lang)}</td>
                    {/* a certificate is issued by its chamber or authority; the company that sent it is on its page */}
                    {/* (a transport document the shipper uploaded is the carrier's: it is named as sent, never as the shipper's own) */}
                    <td className="py-1 pe-3">{d.issuingBody ? L(d.issuingBody) : CARRIAGE_TYPES.includes(d.type) && st.orgs[d.issuer ?? ""]?.kind !== "carrier" && st.orgs[d.issuer ?? ""]?.profile !== "forwarder" ? tx(`Sent by ${short(d.issuer)}`, `أرسله ${short(d.issuer)}`) : short(d.issuer)}</td>
                    <td className="ltr py-1 text-start font-mono text-muted">{shortHash(d.fingerprint)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 border-t border-line pt-2.5 text-[10.5px] leading-relaxed text-muted">
            {L(setFooter(s, transport, set.id, verifyHost()))}
          </p>
        </Page>

        {docs.map((d, i) => (
          <section key={d.id} className="pkg-page mx-auto w-full max-w-[794px]">
            <div className="mb-2 flex justify-between text-[11.5px] text-muted print:mb-3">
              <span>{tx(`Document ${i + 1} of ${docs.length}`, `المستند ${i + 1} من ${docs.length}`)} · {L(docOn(s, d.type))}</span>
              <span className="tabular-nums">{tx(`Page ${i + 2}`, `الصفحة ${i + 2}`)}</span>
            </div>
            {LIVE && d.file?.sha256 ? <Original sha256={d.file.sha256} fallback={<Paper doc={d} st={st} />} /> : <Paper doc={d} st={st} />}
          </section>
        ))}
      </div>
    </>
  );
}

/** The set for a page: a new one to make, or one already made (seen by its maker and the importer's side). */
export function BankSetScreen({ s, me, setId, token, back }: { s: Shipment; me: Me; setId?: string; token?: string; back: { href: string; label: string } }) {
  const tx = useTx();
  const set = setId ? (me.st.bankSets ?? []).find((x) => x.id === setId && x.shipment === s.id && seesSet(s, x, me.org.id)) : undefined;
  if (set) return <BankSetPrint s={s} me={me} set={set} token={token} back={back} />;
  if (setId || !canMakeBankSet(me.st, s, me.actor)) return <Card><Empty icon="inbox" title={tx("Set not found", "المجموعة غير موجودة")} action={<Link href={back.href} className={btn.secondary}>{back.label}</Link>} /></Card>;
  return <BankSetMaker s={s} me={me} token={token} back={back} />;
}
