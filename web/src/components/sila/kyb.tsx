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
import { Badge, btn, Card, CardHeader, cx, field, label, More } from "../ui";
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

/** A sanctions alert's possible matches, for the reviewer to compare: the list, the reference, the name, and the words
 * that matched and how (the same word, or the same name in another spelling), with those left over. */
export function Matches({ a, matches }: { a?: KybAlert; matches?: SanctionMatch[] }) {
  const { L } = useT();
  const tx = useTx();
  const ms = matches ?? a?.matches;
  if (!ms?.length) return null;
  return (
    <More show={tx(`Show the ${ms.length === 1 ? "match" : `${ms.length} matches`}`, `اعرضوا ${ms.length === 1 ? "التطابق" : `التطابقات (${ms.length})`}`)} hide={tx("Hide the matches", "أخفوا التطابقات")} className="mt-1">
      <ul className="mt-2 space-y-1.5 rounded-lg border border-line px-3 py-2 text-[12.5px]">
        {ms.map((m) => (
          <li key={`${m.list}:${m.ref}`}>
            <span className="font-medium">{m.listed}</span>
            <span className="text-muted"> · {L(SANCTION_LIST[m.list])} <span className="ltr font-mono">{m.ref}</span></span>
            {m.words?.length ? <span className="block text-[12px] text-muted">{tx("Matched: ", "تطابق: ")}{m.words.map((w, i) => <span key={i}>{i > 0 && " · "}<bdi>{w.ours}</bdi>{w.how === "same" ? tx(", the same word", "، الكلمة نفسها") : <> = <bdi>{w.listed}</bdi>{tx(", another spelling", "، بتهجئة أخرى")}</>}</span>)}</span> : null}
            {m.unmatched && (m.unmatched.ours.length || m.unmatched.listed.length) ? <span className="block text-[12px] text-muted">{tx("Not matched: ", "دون تطابق: ")}{[...m.unmatched.ours.map((w) => tx(`${w} (ours)`, `${w} (لدينا)`)), ...m.unmatched.listed.map((w) => tx(`${w} (listed)`, `${w} (في القائمة)`))].join(" · ")}</span> : null}
            {(m.countries?.length || m.programs?.length) ? <span className="block text-[12px] text-faint">{[...(m.countries ?? []), ...(m.programs ?? [])].join(" · ")}</span> : null}
          </li>
        ))}
      </ul>
    </More>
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
  // (only Sila suspending it holds it; a possible match is for Sila's reviewer, never shown here)
  if (status === "hold") return <p className="mt-1 text-[12px] font-medium text-bad">{tx("Suspended by Sila", "علّقتها صلة")}{o.suspended?.reason ? `: ${o.suspended.reason}` : ""}</p>;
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
      <CardHeader title={ta("Your company on Sila", "شركتكم في صلة", "شركتكم في صلة")} action={<Badge tone={kybTone(status)}>{L(KYB_STATUS[status])}</Badge>} />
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
        ) : onLink && LIVE ? <p className="text-[12.5px] text-muted">{ta("To change the bank account on your invoices, ", "لتغيير الحساب المصرفي في فواتيركم، ", "لتغيير الحساب المصرفي في فواتيركم، ")}<Link href="/trade/settings/" className="font-medium text-accent-text">{ta("sign in to your workspace", "سجّلوا الدخول إلى مساحة عملكم", "سجّلوا الدخول إلى مساحة عملكم")}</Link>.</p>
          : <button onClick={() => { setBank(o.kyb?.given?.bank ?? ""); setIban(o.kyb?.given?.iban ?? ""); setOpen(true); }} className={btn.secondary}>{ta("Change the bank account on your invoices", "غيّروا الحساب المصرفي في فواتيركم", "غيّر الحساب المصرفي في فواتيركم")}</button>}
      </div>
    </Card>
  );
}
