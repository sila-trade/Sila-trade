"use client";
import Link from "next/link";
import { useState } from "react";
import { CircleAlert, FileText, Scale, ShieldAlert, ShieldCheck } from "lucide-react";
import { fmtDate, fmtNum } from "@/lib/format";
import { COUNTRY, POSTS } from "@/lib/sila/catalog";
import { docOf, stage } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { ATTENTION_RANK, attentionOf, signalsOf } from "@/lib/sila/signals";
import type { Line, Shipment, State } from "@/lib/sila/types";
import { valuationOf, WORTH_A_CHECK } from "@/lib/sila/valuation";
import { useT } from "../i18n-provider";
import { Badge, Card, CardHeader, cx, field, Flag } from "../ui";
import { OrgLine, Progress, rel, useNow, useTx } from "./bits";
import { TariffNote } from "./tariff-codes";
import { DocInline } from "./doc-inline";

/** The posts an officer covers: their own post, or every post for the pre-arrival desk (no post). */
export const postsOf = (me: Me) => (me.person.post ? [me.person.post] : Object.keys(POSTS));
/** The first post an officer covers (the head's post for the monthly brief). */
export const postOf = (me: Me) => postsOf(me)[0];

/** Shipments the trader shared with customs, for the posts given (need to know, 07 §4). */
export const sharedAt = (st: State, posts: string | string[]) => {
  const set = new Set(Array.isArray(posts) ? posts : [posts]);
  return st.shipments.filter((s) => s.customs.shared && set.has(s.post));
};

export const isOpenForCustoms = (s: Shipment) => ["collecting", "problems", "ready"].includes(stage(s));

/** Files in the order an officer should look at them: most signals first, then the soonest arrival. */
export const byAttention = (st: State, now: number) => (a: Shipment, c: Shipment) =>
  ATTENTION_RANK(attentionOf(signalsOf(st, a, now))) - ATTENTION_RANK(attentionOf(signalsOf(st, c, now))) || a.eta.localeCompare(c.eta);

/** How a file's signals read in a list: the level as a status, and the first signal. */
export function Attention({ s, st, brief }: { s: Shipment; st: State; brief?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const sig = signalsOf(st, s, now);
  const level = attentionOf(sig);
  const label = level === "high" ? tx("Look closely", "يستحق التدقيق") : level === "medium" ? tx("Worth a check", "يستحق المراجعة") : level === "low" ? tx("Minor", "طفيف") : tx("No signals", "لا مؤشرات");
  return (
    <span className={cx("flex min-w-0 flex-col items-start gap-0.5", !brief && "w-full")}>
      <Badge tone={level === "high" ? "bad" : level === "medium" ? "warn" : level === "low" ? "neutral" : "ok"}>{label}{sig.length > 1 ? ` · ${sig.length}` : ""}</Badge>
      {!brief && sig[0] && <span className="line-clamp-1 max-w-full text-[12px] text-muted">{L(sig[0].text)}</span>}
    </span>
  );
}

/** A shared file as a row: what it is, when it lands, how complete, any problem, reviewed or not. */
export function PackRow({ s, st }: { s: Shipment; st: State }) {
  const { L, lang } = useT();
  const tx = useTx();
  const officer = s.customs.assignee ? st.people[s.customs.assignee] : undefined;
  return (
    // Container query: the row goes to four columns only when its own card is wide enough, not the window.
    <Link href={`/customs/pack/?id=${s.id}`} className="@container block hover:bg-surface-2">
     <div className="grid grid-cols-[minmax(6rem,1fr)_minmax(0,2fr)] items-center gap-x-4 gap-y-2 px-5 py-3.5 @3xl:grid-cols-[minmax(0,1fr)_8.5rem_12rem_6.5rem]">
      <div className="col-span-2 min-w-0 @3xl:col-span-1">
        <div className="flex min-w-0 items-center gap-2">
          <span className="ltr shrink-0 font-mono text-[12px] text-faint">{s.id}</span>
          <span className="truncate text-[13.5px] font-semibold">{L(s.goods)}</span>
        </div>
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-[12px] text-muted">
          <Flag cc={s.origin.from ?? s.origin.country} /><span className="truncate">{L(s.origin.place)}</span><span className="inline-block text-faint rtl:-scale-x-100">→</span><span className="truncate">{L(POSTS[s.post].name)}</span>
        </div>
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12px] text-muted"><OrgLine org={st.orgs[s.importer]} flag={false} /><span className="text-faint">·</span><OrgLine org={st.orgs[s.broker ?? ""]} flag={false} /></div>
      </div>
      <Progress s={s} />
      <div className="flex w-full min-w-0 flex-col items-start gap-1">
        <Attention s={s} st={st} />
        <span className="text-[12px]">{s.customs.reviewed ? <span className="text-ok">{tx("Reviewed", "رُوجع")} {rel(s.customs.reviewed.at, lang)}</span> : <span className="text-faint">{tx("Not reviewed", "لم يُراجع")}</span>}{officer && <span className="text-faint"> · {L(officer.name).split(" ")[0]}</span>}</span>
      </div>
      <div className="col-span-2 text-[12.5px] @3xl:col-span-1 @3xl:text-end">
        <span className="font-medium">{fmtDate(s.eta, lang)}</span> <span className="text-[12px] text-muted @3xl:block">{rel(s.eta, lang)}</span>
      </div>
     </div>
    </Link>
  );
}

/** A shared file on one line, for overviews: what it is, from where, its signal and when it lands. */
export function PackLine({ s, st, post }: { s: Shipment; st: State; post?: boolean }) {
  const { L, lang } = useT();
  return (
    <Link href={`/customs/pack/?id=${s.id}`} className="@container block hover:bg-surface-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3 @xl:flex-nowrap">
        <div className="min-w-0 basis-full @xl:flex-1 @xl:basis-auto">
          <div className="flex min-w-0 items-center gap-2">
            <span className="ltr shrink-0 font-mono text-[12px] text-faint">{s.id}</span>
            <span className="truncate text-[13.5px] font-semibold">{L(s.goods)}</span>
          </div>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12px] text-muted">
            <Flag cc={s.origin.from ?? s.origin.country} /><span className="truncate">{L(s.origin.place)}</span>
            {post && <><span className="inline-block text-faint rtl:-scale-x-100">→</span><span className="truncate">{L(POSTS[s.post].name)}</span></>}
          </div>
        </div>
        <Attention s={s} st={st} brief />
        <span className="ms-auto shrink-0 text-end text-[12.5px] @xl:w-24"><span className="font-medium">{fmtDate(s.eta, lang)}</span><span className="block text-[12px] text-muted">{rel(s.eta, lang)}</span></span>
      </div>
    </Link>
  );
}

/** A line's value against Kuwait's imports of the same product from the same country (UN Comtrade). */
function Benchmark({ l, s }: { l: Line; s: Shipment }) {
  const { L, lang } = useT();
  const tx = useTx();
  const v = valuationOf(l, s);
  if (!v) return null;
  const c = L(COUNTRY[l.origin] ?? { en: l.origin, ar: l.origin });
  const n = (x: number) => x.toLocaleString(lang === "ar" ? "ar-KW" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2, numberingSystem: "latn" } as Intl.NumberFormatOptions);
  return (
    <span className={cx("block text-[12px]", v.ratio < WORTH_A_CHECK ? "font-medium text-warn" : "text-muted")}>
      {tx(`KWD ${n(v.declared)} ${v.per.en}; Kuwait's imports from ${c}: KWD ${n(v.benchmark)} (UN Comtrade, ${v.years}, CIF) · ${Math.round(v.ratio * 100)}%`, `${n(v.declared)} د.ك ${v.per.ar}؛ واردات الكويت من ${c}: ${n(v.benchmark)} د.ك (UN Comtrade، ${v.years}، سيف) · ${Math.round(v.ratio * 100)}%`)}
      {v.stake > 0 && v.ratio < WORTH_A_CHECK && tx(` · about KWD ${fmtNum(Math.round(v.stake), lang)} of duty at stake`, ` · نحو ${fmtNum(Math.round(v.stake), lang)} د.ك من الرسوم معرّضة`)}
    </span>
  );
}

/**
 * Revenue protection (07 §8.2): the exporter's own signed invoice, next to the value declared in MicroClear.
 * A gap is the classic undervaluation signal. The comparison stays with the officer; nothing is decided in Sila.
 */
export function InvoiceCompare({ s, st }: { s: Shipment; st: State }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [declared, setDeclared] = useState("");
  const [showInv, setShowInv] = useState(false);
  const inv = docOf(st, s, "INV");
  const exp = st.orgs[s.exporter];
  if (!inv) return (
    <Card>
      <CardHeader title={tx("Exporter's invoice", "فاتورة المصدّر")} sub={tx("Not submitted yet", "لم تُقدَّم بعد")} />
    </Card>
  );
  const total = inv.total ?? 0;
  const d = Number(declared.replace(/[^\d.]/g, ""));
  const gap = d ? Math.round(((total - d) / total) * 1000) / 10 : null;
  return (
    <Card>
      <CardHeader title={<>{tx("Exporter's invoice", "فاتورة المصدّر")} · <span className="ltr tabular-nums">{`${inv.currency} ${fmtNum(total, lang)}`}</span></>} sub={<span className="inline-flex flex-wrap items-center gap-1.5">{tx("Signed by", "وقّعها")} {L(st.people[inv.person]?.name ?? { en: "", ar: "" })} · <OrgLine org={exp} /> · {fmtDate(inv.at, lang)}</span>} action={exp?.verified === "verified" ? undefined : <CircleAlert className="size-5 text-warn" />} />
      <div className="divide-y divide-line">
        {(inv.lines ?? []).map((l, i) => (
          <div key={i} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12.5px]">
            <span className="min-w-0"><span className="block truncate">{L(l.desc)}</span><span className="ltr block text-start font-mono text-[12px] text-faint">{l.hs} · {fmtNum(l.qty, lang)} {l.unit}</span><TariffNote hs={l.hs} /><Benchmark l={l} s={s} /></span>
            <span className="shrink-0 tabular-nums">{fmtNum(l.value, lang)}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-line px-5 py-3">
        <button onClick={() => setShowInv(!showInv)} aria-expanded={showInv} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
          <FileText className="size-3.5" />{showInv ? tx("Hide the invoice", "إخفاء الفاتورة") : tx("Open the invoice as signed", "افتح الفاتورة كما وُقّعت")}
        </button>
        {showInv && <DocInline id={inv.id} st={st} onClose={() => setShowInv(false)} />}
      </div>
      <div className="border-t border-line bg-surface-2/50 px-5 py-4">
        <label htmlFor="declared" className="flex items-center gap-1.5 text-[12.5px] font-medium text-fg"><Scale className="size-3.5 text-muted" />{tx("Compare with the declaration in MicroClear", "قارن بالبيان في مايكروكلير")}</label>
        {/* Sila isn't connected to MicroClear: the officer reads the declared value there and enters it here to compare */}
        <p className="mb-2.5 mt-1 text-[12px] text-muted">
          {tx("Enter the customs value from the MicroClear declaration.", "أدخل القيمة الجمركية من البيان في مايكروكلير.")}
          {!(s.declaration.tempNo || s.declaration.finalNo) && <span className="text-faint"> {tx("Not declared yet.", "لم يُقدَّم البيان بعد.")}</span>}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[12.5px] text-muted">{inv.currency}</span>
          <input id="declared" value={declared} onChange={(e) => setDeclared(e.target.value)} inputMode="decimal" className={cx(field, "py-2")} placeholder={tx("Declared value", "القيمة المصرّح بها")} />
        </div>
        {gap !== null && (
          <div className={cx("mt-2.5 flex items-start gap-2 rounded-xl px-3 py-2 text-[12.5px]", gap > 5 ? "bg-bad-soft text-bad" : gap < -5 ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok")}>
            {gap > 5 ? <ShieldAlert className="mt-0.5 size-4 shrink-0" /> : <ShieldCheck className="mt-0.5 size-4 shrink-0" />}
            <span>{gap > 5 ? tx(`Declared ${gap}% below the exporter's invoice. Possible undervaluation.`, `مصرّح به أقل بنسبة ${gap}% من فاتورة المصدّر. احتمال خفض القيمة.`)
              : gap < -5 ? tx(`Declared ${-gap}% above the invoice. Freight or insurance may be included.`, `مصرّح به أعلى بنسبة ${-gap}% من الفاتورة. قد يشمل الشحن أو التأمين.`)
                : tx("Matches the exporter's invoice.", "يطابق فاتورة المصدّر.")}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
