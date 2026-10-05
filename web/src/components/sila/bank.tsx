"use client";
import { useState } from "react";
import { Check, ChevronDown, CircleCheck, FileText, Landmark, Lock, Minus, X } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { againstTerms, bankItems, bankKind, bankStatus, caseCurrency } from "@/lib/sila/bank";
import { DOC } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { bankDecide, bankRelease } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { termsIn } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field } from "../ui";
import { ItemBadge, OrgLine, RouteLine, useTx } from "./bits";
import { DocInline, DownloadAll } from "./doc-inline";
import { Logo } from "../logo";

const TONE = { waiting: "neutral", examining: "info", discrepant: "bad", payable: "ok", released: "ok" } as const;

/**
 * The importer's bank on its link to the file (research/16): the documents a letter of credit or a collection calls
 * for, read against its terms and against each other, and the bank's own decision, signed. Issuing the credit and
 * moving the money stay in the bank's systems.
 */
export function BankView({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  // the one document open in place: under a line of the terms, or in the list
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (k: string) => setOpen(open === k ? null : k);
  const [text, setText] = useState("");
  const [sign, setSign] = useState<"comply" | "discrepant" | "release" | null>(null);
  const [early, setEarly] = useState(false);
  const k = s.bank!;
  const st = me.st;
  const lc = s.payment === "lc";
  const kind = L(bankKind(s));
  const items = bankItems(s);
  const presented = items.filter((x) => x.item?.doc).length;
  const rows = againstTerms(st, s);
  const presentedIds = items.map((x) => x.item?.doc).filter((x): x is string => !!x);
  const money = (n: number) => `${caseCurrency(s)} ${n.toLocaleString(lang === "ar" ? "ar-KW" : "en-GB", { maximumFractionDigits: 2, numberingSystem: "latn" } as Intl.NumberFormatOptions)}`;
  const importer = L(st.orgs[s.importer]?.short ?? { en: "", ar: "" }), exporter = L(st.orgs[s.exporter]?.short ?? { en: "", ar: "" });
  const facts: [string, React.ReactNode][] = [
    [lc ? tx("Applicant", "طالب الاعتماد") : tx("Drawee", "المسحوب عليه"), <OrgLine key="a" org={st.orgs[s.importer]} />],
    [lc ? tx("Beneficiary", "المستفيد") : tx("Drawer", "الساحب"), <OrgLine key="b" org={st.orgs[s.exporter]} />],
    [tx("Amount", "المبلغ"), money(k.amount)],
    [tx("Terms of sale", "شروط البيع"), termsIn(s.incoterm, lang)],
    ...(k.latestShipment ? [[tx("Latest shipment", "آخر موعد للشحن"), fmtDate(k.latestShipment, lang)] as [string, React.ReactNode]] : []),
    ...(k.expiry ? [[tx("Expiry", "انتهاء الصلاحية"), fmtDate(k.expiry, lang)] as [string, React.ReactNode]] : []),
  ];
  // the first page of "Download all": the case, the terms against the documents, and the decision so far
  const cover = (
    <div className="text-fg">
      <div className="flex items-start justify-between gap-6 border-b border-line pb-4">
        <div><Logo lang={lang} size="sm" /><h2 className="mt-3 text-[21px] font-semibold">{L(bankKind(s))} <span className="ltr font-mono">{k.ref}</span></h2><div className="mt-1 text-[13px] text-muted">{L(s.goods)} · <span className="ltr font-mono">{s.id}</span></div></div>
        <div className="text-end text-[12px] text-muted">{L(me.org.name)}<br />{fmtDate(new Date().toISOString(), lang, true)}</div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-[12px]">{facts.map(([label, v]) => <div key={label}><dt className="text-[12px] text-muted">{label}</dt><dd className="mt-0.5">{v}</dd></div>)}</dl>
      <h3 className="mt-6 text-[14px] font-semibold">{tx("Against the terms", "مقابل الشروط")}</h3>
      <ul className="mt-2 divide-y divide-line border-y border-line text-[12px]">{rows.map((r) => <li key={r.label.en} className="flex gap-3 py-2"><span className={cx("w-16 shrink-0 font-medium", r.ok === null ? "text-faint" : r.ok ? "text-ok" : "text-bad")}>{r.ok === null ? tx("Waiting", "بانتظار") : r.ok ? tx("Agrees", "مطابق") : tx("Differs", "مختلف")}</span><span><span className="font-medium">{L(r.label)}</span> · {L(r.detail)}</span></li>)}</ul>
      <h3 className="mt-6 text-[14px] font-semibold">{tx("Documents", "المستندات")}</h3>
      <ol className="mt-2 list-decimal ps-5 text-[12px]">{presentedIds.map((id) => <li key={id}>{L(DOC[st.docs[id].type].name)} · {L(st.orgs[st.docs[id].submittedBy]?.short ?? { en: "", ar: "" })} · <span className="ltr font-mono">sha256 {st.docs[id].fingerprint.slice(0, 16)}…</span></li>)}</ol>
      <p className="mt-6 text-[12px] text-muted">{L(bankStatus(s))}{k.discrepancies ? ` · ${k.discrepancies}` : ""}</p>
    </div>
  );
  return (
    <>
      <div className="rise">
        <div className="mb-1 flex items-center gap-1.5 text-[13px] text-muted"><Lock className="size-3.5" />{tx(`Secure link for ${L(me.org.short)}`, `رابط آمن لـ${L(me.org.short)}`)}</div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="title text-[24px] text-fg sm:text-[28px]">{kind} <span className="ltr font-mono text-[0.8em]">{k.ref}</span></h1>
          <DownloadAll ids={presentedIds} st={st} cover={cover} label={tx(`Download all documents (${presentedIds.length})`, `تنزيل كل المستندات (${presentedIds.length})`)} />
        </div>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">{lc ? tx("Every document the credit calls for, read against its terms and against each other. The examination and the decision are yours; Sila records them in the shipment file.", "كل مستند يطلبه الاعتماد، مقروءاً مقابل شروطه ومقابل بعضه. الفحص والقرار لكم، وتسجّلهما صلة في ملف الشحنة.")
          : tx("Every document the collection lists, each signed by its sender, with Sila's checks for reference. They are presented to the importer for payment; you release them once paid.", "كل مستند يذكره التحصيل، وكلٌّ موقّع من مرسله، مع فحوصات صلة للاطلاع. تُقدَّم للمستورد للدفع، وتفرجون عنها بعد السداد.")}</p>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title={L(s.goods)} sub={<span className="ltr font-mono">{s.id}{s.refs.invoice ? ` · ${s.refs.invoice}` : ""}</span>} action={<Badge tone={TONE[k.state]}>{L(bankStatus(s))}</Badge>} />
            <div className="border-b border-line px-5 py-3"><RouteLine s={s} /></div>
            <dl className="divide-y divide-line text-[12.5px]">
              {facts.map(([label, v]) => <div key={label} className="flex justify-between gap-4 px-5 py-2.5"><dt className="shrink-0 text-muted">{label}</dt><dd className="min-w-0 text-end">{v}</dd></div>)}
            </dl>
          </Card>

          <Card>
            <CardHeader title={tx("Against the terms", "مقابل الشروط")} sub={tx("What the documents say, against what the bank holds.", "ما تقوله المستندات، مقابل ما لدى البنك.")} />
            <ul className="divide-y divide-line">
              {rows.map((r, n) => (
                <li key={r.label.en} className="flex items-start gap-3 px-5 py-3 text-[13px]">
                  {r.ok === null ? <Minus className="mt-0.5 size-4 shrink-0 text-faint" /> : r.ok ? <Check className="mt-0.5 size-4 shrink-0 text-ok" /> : <X className="mt-0.5 size-4 shrink-0 text-bad" />}
                  <div className="min-w-0 flex-1">
                    <span className="block font-medium text-fg">{L(r.label)}</span>
                    <span className={cx("block text-[12.5px]", r.ok === false ? "text-bad" : "text-muted")}>{L(r.detail)}</span>
                    {r.docs.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {r.docs.filter((id) => st.docs[id]).map((id) => (
                          <button key={id} onClick={() => toggle(`t${n}:${id}`)} aria-expanded={open === `t${n}:${id}`}
                            className={cx("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[12px] font-medium transition", open === `t${n}:${id}` ? "border-sea-300 bg-ice-100 text-fg" : "border-line bg-surface text-muted hover:text-fg")}>
                            <FileText className="size-3.5" />{L(DOC[st.docs[id].type].short)}
                          </button>
                        ))}
                      </div>
                    )}
                    {r.docs.map((id) => open === `t${n}:${id}` && <DocInline key={id} id={id} st={st} onClose={() => setOpen(null)} />)}
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title={tx("Documents", "المستندات")} sub={tx(`${presented} of ${items.length} in. What the ${lc ? "credit" : "collection"} calls for, each signed by its sender.`, `${presented} من ${items.length} مقدّمة. ما يطلبه ${lc ? "الاعتماد" : "التحصيل"}، وكلٌّ موقّع من مرسله.`)} />
            <ul className="divide-y divide-line">
              {items.map(({ type, item }) => (
                <li key={type} className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{L(item?.label ?? DOC[type].name)}</span>
                      <span className="block truncate text-[12px] text-muted">{item?.doc ? <>{L(st.orgs[st.docs[item.doc]?.submittedBy]?.short ?? { en: "", ar: "" })} · {fmtDate(st.docs[item.doc]?.at, lang)}</> : tx("Not in the file yet", "لم يصل إلى الملف بعد")}</span>
                    </span>
                    {item && <ItemBadge it={item} />}
                    {item?.doc && <button onClick={() => toggle(`d:${item.doc}`)} aria-expanded={open === `d:${item.doc}`} className={cx(btn.ghost, "px-2 py-1 text-[12.5px]")}>{open === `d:${item.doc}` ? tx("Hide", "إخفاء") : tx("Open", "افتح")}<ChevronDown className={cx("size-4 transition", open === `d:${item.doc}` && "rotate-180")} /></button>}
                  </div>
                  {item?.doc && open === `d:${item.doc}` && <DocInline id={item.doc} st={st} onClose={() => setOpen(null)} />}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card className="lg:sticky lg:top-6">
          <CardHeader title={tx("Your decision", "قراركم")} action={<Landmark className="size-4 text-faint" />} />
          <div className="space-y-3 px-5 py-4 text-[13px]">
            {k.state === "waiting" && <>
              <p className="text-muted">{tx(`Waiting for ${items.length - presented} of ${items.length} documents. You'll be e-mailed when all are in.`, `بانتظار ${items.length - presented} من ${items.length} مستندات. يصلكم بريد عند اكتمالها.`)}</p>
              {/* the bank decides on what is presented: before every document is in too, its own call (recorded) */}
              {!early && <button onClick={() => setEarly(true)} className={cx(btn.secondary, "w-full")}>{lc ? tx("Examine what's in now", "افحصوا الموجود الآن") : tx("Release the documents now", "أفرجوا عن المستندات الآن")}</button>}
            </>}
            {lc && (k.state === "examining" || (k.state === "waiting" && early)) && (
              <>
                <button onClick={() => setSign("comply")} className={cx(btn.primary, "w-full")}><CircleCheck className="size-4" />{tx("The documents comply", "المستندات مطابقة")}</button>
                <label className="block text-[12px] font-medium text-muted" htmlFor="disc">{tx("Discrepancies", "الاختلافات")}</label>
                <textarea id="disc" rows={3} value={text} onChange={(e) => setText(e.target.value)} className={field} placeholder={tx("e.g. Insurance certificate missing; invoice amount exceeds the credit", "مثال: شهادة التأمين غير موجودة؛ مبلغ الفاتورة يتجاوز الاعتماد")} />
                <button disabled={!text.trim()} onClick={() => setSign("discrepant")} className={cx(btn.secondary, "w-full")}>{tx("Record the discrepancies", "سجّلوا الاختلافات")}</button>
              </>
            )}
            {lc && k.state === "discrepant" && (
              <>
                <div className="rounded-lg bg-bad-soft px-3 py-2 text-[12.5px] text-bad">{k.discrepancies}</div>
                {k.waived
                  ? <>
                      <p className="text-muted">{tx(`${importer} waived the discrepancies on ${fmtDate(k.waived.at, "en")}.`, `تنازلت ${importer} عن الاختلافات في ${fmtDate(k.waived.at, "ar")}.`)}</p>
                      <button onClick={() => setSign("comply")} className={cx(btn.primary, "w-full")}><CircleCheck className="size-4" />{tx("Accept the waiver", "اقبلوا التنازل")}</button>
                    </>
                  : <p className="text-muted">{tx(`Waiting for ${importer} to waive them, or ${exporter} to correct the documents.`, `بانتظار تنازل ${importer} عنها، أو تصحيح ${exporter} للمستندات.`)}</p>}
              </>
            )}
            {(k.state === "payable" || (!lc && k.state === "waiting" && early)) && (
              <>
                <p className="text-muted">{!lc ? tx("Presented for payment.", "مقدّمة للدفع.") : k.waived ? tx(`You accepted ${importer}'s waiver.`, `قبلتم تنازل ${importer}.`) : tx("The documents comply.", "المستندات مطابقة.")} {tx(`Release them to ${importer} once ${money(k.amount)} is paid${lc ? " under the credit" : ""}.`, `أفرجوا عنها إلى ${importer} بعد سداد ${money(k.amount)}${lc ? " بموجب الاعتماد" : ""}.`)}</p>
                <button onClick={() => setSign("release")} className={cx(btn.primary, "w-full")}>{tx("Paid: release the documents", "تم الدفع: أفرجوا عن المستندات")}</button>
              </>
            )}
            {k.state === "released" && <p className="rounded-lg bg-ok-soft px-3 py-2 text-ok">{tx(`Released to ${importer}`, `أُفرج عنها إلى ${importer}`)}{k.releasedAt ? ` · ${fmtDate(k.releasedAt, lang)}` : ""}</p>}
          </div>
        </Card>
      </div>

      <SignDrawer open={!!sign} onClose={() => setSign(null)} tone="company"
        signer={{ name: me.person.name, role: me.person.role, org: me.org.short }}
        title={sign === "release" ? tx(`Release the documents under ${k.ref}`, `الإفراج عن المستندات بموجب ${k.ref}`) : sign === "comply" ? (k.waived ? tx(`Waiver accepted under ${k.ref}`, `قبول التنازل بموجب ${k.ref}`) : tx(`Documents comply with ${k.ref}`, `مطابقة المستندات لـ${k.ref}`)) : tx(`Discrepancies under ${k.ref}`, `اختلافات بموجب ${k.ref}`)}
        fields={[
          { label: kind, value: k.ref, mono: true },
          { label: tx("File", "الملف"), value: s.id, mono: true },
          { label: tx("Amount", "المبلغ"), value: money(k.amount) },
          ...(sign === "discrepant" ? [{ label: tx("Discrepancies", "الاختلافات"), value: text.trim() }] : []),
          ...(k.state === "waiting" ? [{ label: tx("Not in yet", "لم يُقدَّم بعد"), value: tx(`${items.length - presented} of ${items.length} documents`, `${items.length - presented} من ${items.length} مستندات`) }] : []),
          { label: tx("Meaning", "المعنى"), value: sign === "release" ? tx(`Paid; the documents go to ${importer}`, `تم الدفع؛ تذهب المستندات إلى ${importer}`) : sign === "comply" ? (k.waived ? tx(`${importer}'s waiver is accepted; the documents are taken up`, `قُبل تنازل ${importer}؛ وتُقبل المستندات`) : tx("The documents comply with the terms", "المستندات مطابقة للشروط")) : tx("The documents don't comply as presented", "المستندات غير مطابقة كما قُدّمت") },
        ]}
        confirmLabel={sign === "release" ? tx("Sign and release", "وقّعوا وأفرجوا") : tx("Sign", "وقّعوا")}
        onSigned={() => { if (sign === "release") bankRelease(me.actor, s.id); else bankDecide(me.actor, s.id, sign === "comply", text); setText(""); }} />
    </>
  );
}
