"use client";
import Link from "next/link";
import { LIVE } from "@/lib/mode";
import { useState } from "react";
import { CircleAlert, CircleCheck, CircleDashed, CirclePause } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { ALERT_KIND, KYB_KEYS, KYB_NAME, KYB_STATUS, kybStatus, kybTone, openAlerts, SANCTION_LIST, screenedOn } from "@/lib/sila/kyb";
import { useMe, type Me } from "@/lib/sila/me";
import { changeAccount } from "@/lib/sila/store";
import type { KybAlert, KybCheck, Org, SanctionMatch } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, Flag, label, More } from "../ui";
import { useNow, useTx } from "./bits";

/** One check's mark: made, waiting to be made, or held after a change. */
export function CheckMark({ c, className }: { c: KybCheck; className?: string }) {
  const cls = cx("size-4 shrink-0", className);
  return c.state === "ok" ? <CircleCheck className={cx(cls, "text-ok")} /> : c.state === "suspended" ? <CirclePause className={cx(cls, "text-bad")} /> : <CircleDashed className={cx(cls, "text-faint")} />;
}

/** The three checks on a company, each with where it was made and when. */
export function KybChecks({ o }: { o: Org }) {
  const { L, lang } = useT();
  if (!o.kyb) return null;
  return (
    <ul className="divide-y divide-line">
      {KYB_KEYS.map((k) => {
        const c = o.kyb!.checks[k];
        return (
          <li key={k} className="flex items-start gap-3 px-5 py-2.5">
            <CheckMark c={c} className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] font-medium">{L(KYB_NAME[k])}{c.at && <span className="text-[12px] font-normal text-faint">{fmtDate(c.at, lang)}</span>}</div>
              <div className="text-[12px] text-muted">{L(c.source)}{c.ref && !c.source.en.includes(c.ref.replace(/^LEI /, "")) && <span className="ltr font-mono text-faint"> · {c.ref}</span>}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** What monitoring found and nobody has looked at yet. */
export function OpenAlerts({ o }: { o: Org }) {
  const { L, lang } = useT();
  const open = openAlerts(o);
  if (!open.length) return null;
  return (
    <div className="space-y-2 px-5 pt-4">
      {open.map((a) => (
        <div key={a.id} className="flex items-start gap-2 rounded-lg bg-bad-soft px-3 py-2 text-[12.5px] text-bad">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
          <span><span className="font-semibold">{L(ALERT_KIND[a.kind])}</span> · {fmtDate(a.at, lang)}<span className="block text-fg">{L(a.text)}</span></span>
        </div>
      ))}
    </div>
  );
}

/** When the company was last screened and against which lists. */
export function Monitoring({ o, className }: { o: Org; className?: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const me = useMe();
  if (!me) return null;
  const on = screenedOn(me.st, o, now);
  return (
    <p className={cx("text-[12px] text-muted", className)}>
      {on ? <>{tx("Screened", "فُحص")} {fmtDate(on.at, lang, true)} {tx("against the", "مقابل")} {L(on.lists)}.</> : tx("Not screened against the sanctions lists yet.", "لم تُفحص مقابل قوائم العقوبات بعد.")}
    </p>
  );
}

/** A sanctions alert's possible matches, for the reviewer to compare: the list, the reference, the name and how close. */
export function Matches({ a, matches }: { a?: KybAlert; matches?: SanctionMatch[] }) {
  const { L } = useT();
  const tx = useTx();
  const ms = matches ?? a?.matches;
  if (!ms?.length) return null;
  return (
    <More show={tx(`Show the ${ms.length === 1 ? "match" : `${ms.length} matches`}`, `اعرض ${ms.length === 1 ? "التطابق" : `التطابقات (${ms.length})`}`)} hide={tx("Hide the matches", "أخفِ التطابقات")} className="mt-1">
      <ul className="mt-2 space-y-1.5 rounded-lg border border-line px-3 py-2 text-[12.5px]">
        {ms.map((m) => (
          <li key={`${m.list}:${m.ref}`}>
            <span className="font-medium">{m.listed}</span>
            <span className="text-muted"> · {L(SANCTION_LIST[m.list])} <span className="ltr font-mono">{m.ref}</span> · {tx(`${Math.round(m.score * 100)}% of the name`, `${Math.round(m.score * 100)}% من الاسم`)}</span>
            {(m.countries?.length || m.programs?.length) ? <span className="block text-[12px] text-faint">{[...(m.countries ?? []), ...(m.programs ?? [])].join(" · ")}</span> : null}
          </li>
        ))}
      </ul>
    </More>
  );
}

/**
 * A file's exporter as Sila knows it: where it stands, what monitoring found, the three checks and when it was last
 * screened. For customs and the agencies.
 */
export function ExporterCard({ o, title, children }: { o?: Org; title?: React.ReactNode; children?: React.ReactNode }) {
  const { L } = useT();
  const tx = useTx();
  if (!o) return null;
  const status = kybStatus(o);
  // a verified exporter in one line, with the checks behind it on demand; anything less shows its checks straight away
  const clear = status === "verified" && !openAlerts(o).length;
  return (
    <Card>
      <CardHeader title={title ?? tx("Exporter", "المصدّر")} sub={<><span className="inline-flex items-center gap-1.5"><Flag cc={o.country} />{L(o.short)}</span>{o.activity && <span className="mt-0.5 block text-[12px] text-faint">{o.activity === "maker" ? tx("Makes the goods it sells", "تصنّع ما تبيعه") : tx("Trades goods made by others", "تتاجر في بضائع يصنعها غيرها")}</span>}</>} action={<Badge tone={kybTone(status)}>{L(KYB_STATUS[status])}</Badge>} />
      <OpenAlerts o={o} />
      {!o.kyb ? <p className="px-5 py-4 text-[12.5px] text-muted">{o.verified === "verified" ? tx("Verified by Sila.", "موثّقة لدى صلة.") : tx("Not verified yet.", "لم تُوثّق بعد.")}</p>
        : clear ? (
          <div className="px-5 py-3 text-[12.5px]">
            <p className="text-muted">{o.kyb.since ? tx(`Verified by Sila on ${fmtDate(o.kyb.since, "en")} · screened daily`, `وثّقتها صلة في ${fmtDate(o.kyb.since, "ar")} · تُفحص يومياً`) : tx("Verified by Sila · screened daily", "وثّقتها صلة · تُفحص يومياً")}</p>
            <Changed o={o} />
            <More show={tx("Show the checks", "اعرض عمليات التحقق")} hide={tx("Hide the checks", "أخفِ عمليات التحقق")} className="mt-1"><div className="-mx-5 mt-2 border-y border-line py-1"><KybChecks o={o} /></div><Monitoring o={o} className="my-2" /></More>
          </div>
        ) : <><div className="py-1.5"><KybChecks o={o} /></div><Monitoring o={o} className="border-t border-line px-5 py-3" /></>}
      {children}
    </Card>
  );
}

/** What a verified supplier last changed in what verifies it, when and from where, and whether Sila is still checking it. */
function Changed({ o }: { o: Org }) {
  const tx = useTx();
  const c = o.kyb?.changed;
  if (!c) return null;
  const what = (l: "en" | "ar") => c.what.map((k) => (l === "en" ? KYB_NAME[k].en.toLowerCase() : KYB_NAME[k].ar)).join(l === "ar" ? "، " : ", ");
  const checking = c.what.some((k) => o.kyb!.checks[k].state !== "ok");
  const from = c.from === "link" ? tx("from its request link", "من رابط الطلب") : tx("in its workspace", "من مساحة عملها");
  return <p className="mt-1 text-[12px] text-muted">{tx(`Changed its ${what("en")} on ${fmtDate(c.at, "en")} ${from}`, `غيّرت ${what("ar")} في ${fmtDate(c.at, "ar")} ${from}`)}{checking ? tx(". Sila is checking the new details.", ". تتحقق صلة من البيانات الجديدة.") : "."}</p>;
}

/** For a buyer: where its supplier stands, in one line, with a warning when the bank account on its invoices changed. */
export function SupplierLine({ o }: { o: Org }) {
  const { L } = useT();
  const tx = useTx();
  if (!o.kyb) return null;
  const status = kybStatus(o);
  if (status === "hold") return <p className="mt-1 text-[12px] font-medium text-bad">{L(openAlerts(o)[0]?.text ?? KYB_STATUS.hold)}</p>;
  if (status === "verified") return <><p className="mt-1 text-[12px] text-muted">{tx("Verified by Sila", "وثّقتها صلة")} · {tx("screened daily", "تُفحص يومياً")}</p><Changed o={o} /></>;
  if (status === "refused") return <p className="mt-1 text-[12px] font-medium text-bad">{tx("Sila couldn't verify it", "تعذّر على صلة توثيقها")}: {o.kyb.refused?.reasons.map((r) => L(r)).join("; ")}</p>;
  return <p className="mt-1 text-[12px] text-warn">{status === "review" ? tx("Sila is verifying it", "تتحقق صلة منها") : tx("Hasn't given what verifies it yet", "لم تقدّم ما يوثّقها بعد")}</p>;
}

/**
 * For a supplier: how Sila knows its company, and the account its invoices are paid to, which it changes itself in its
 * workspace (never from a request link: whoever holds a link must not redirect a buyer's payments).
 */
export function OwnChecks({ me, onLink }: { me: Me; onLink?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const ta = (en: string, plural: string, one: string) => tx(en, onLink ? plural : one);
  const [open, setOpen] = useState(false);
  const [bank, setBank] = useState("");
  const [iban, setIban] = useState("");
  const o = me.org;
  if (!o.kyb) return null;
  const status = kybStatus(o);
  return (
    <Card className="mt-6">
      <CardHeader title={ta("Your company on Sila", "شركتكم في صلة", "شركتك في صلة")} action={<Badge tone={kybTone(status)}>{L(KYB_STATUS[status])}</Badge>} />
      <div className="py-1.5"><KybChecks o={o} /></div>
      <div className="border-t border-line px-5 py-4">
        {open ? (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label htmlFor="kyb-bank" className={label}>{tx("Bank and SWIFT code", "البنك ورمز السويفت")}</label><input id="kyb-bank" value={bank} onChange={(e) => setBank(e.target.value)} className={field} /></div>
              <div><label htmlFor="kyb-iban" className={label}>{tx("IBAN or account number", "رقم الآيبان أو رقم الحساب")}</label><input id="kyb-iban" value={iban} onChange={(e) => setIban(e.target.value)} className={cx(field, "ltr")} /></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button disabled={!iban.trim()} onClick={() => { changeAccount(me.actor, iban.trim(), bank.trim()); setOpen(false); }} className={btn.primary}>{ta("Change the account", "غيّروا الحساب", "غيّر الحساب")}</button>
              <button onClick={() => setOpen(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
            </div>
          </div>
        ) : onLink && LIVE ? <p className="text-[12.5px] text-muted">{ta("To change the bank account on your invoices, ", "لتغيير الحساب المصرفي في فواتيركم، ", "لتغيير الحساب المصرفي في فواتيرك، ")}<Link href="/trade/settings/" className="font-medium text-accent-text">{ta("sign in to your workspace", "سجّلوا الدخول إلى مساحة عملكم", "سجّل الدخول إلى مساحة عملك")}</Link>.</p>
          : <button onClick={() => { setBank(o.kyb?.given?.bank ?? ""); setIban(o.kyb?.given?.iban ?? ""); setOpen(true); }} className={btn.secondary}>{ta("Change the bank account on your invoices", "غيّروا الحساب المصرفي في فواتيركم", "غيّر الحساب المصرفي في فواتيرك")}</button>}
      </div>
    </Card>
  );
}
