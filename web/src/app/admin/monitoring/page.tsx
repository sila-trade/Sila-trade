"use client";
import { useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useNow, useTx } from "@/components/sila/bits";
import { CheckMark, Monitoring as Screened, OpenAlerts } from "@/components/sila/kyb";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, field, Modal, PageHeader, Stat, Tabs } from "@/components/ui";
import { fmtDate, fmtTime } from "@/lib/format";
import { COUNTRY } from "@/lib/sila/catalog";
import { ALERT_KIND, KYB_KEYS, KYB_NAME, KYB_STATUS, kybStatus, kybTone, lastScreening, monitored } from "@/lib/sila/kyb";
import { useMe } from "@/lib/sila/me";
import { decideAlert, makeCheck } from "@/lib/sila/store";
import type { KybKey } from "@/lib/sila/types";

/**
 * Foreign companies, watched all the time: what monitoring found (a registry change, a new bank account or signer, a
 * possible sanctions match, a pattern across files), for a reviewer to clear or confirm; and each company's four checks.
 */
export default function MonitoringPage() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [tab, setTab] = useState<"alerts" | "companies">("alerts");
  const [decide, setDecide] = useState<{ org: string; alert: string; clear: boolean } | null>(null);
  const [check, setCheck] = useState<{ org: string; key: KybKey } | null>(null);
  const [note, setNote] = useState("");
  const [sign, setSign] = useState(false);
  if (!me) return null;
  const st = me.st;
  const orgs = Object.values(st.orgs).filter(monitored).sort((a, b) => L(a.short).localeCompare(L(b.short)));
  const alerts = orgs.flatMap((o) => o.kyb!.alerts.map((a) => ({ o, a }))).sort((x, y) => Number(y.a.state === "open") - Number(x.a.state === "open") || y.a.at.localeCompare(x.a.at));
  const open = alerts.filter((x) => x.a.state === "open").length;
  const target = decide ? alerts.find((x) => x.a.id === decide.alert) : undefined;
  const checkOrg = check ? st.orgs[check.org] : undefined;
  const close = () => { setDecide(null); setCheck(null); setSign(false); setNote(""); };
  return (
    <>
      <PageHeader title={tx("Monitoring", "المراقبة")} sub={tx("Foreign companies, screened every day and watched for changes.", "الشركات الأجنبية، تُفحص يومياً وتُراقب تغيّراتها.")} />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Stat label={tx("Companies monitored", "الشركات المراقبة")} value={orgs.length} hint={tx(`${orgs.filter((o) => kybStatus(o) === "verified").length} verified`, `${orgs.filter((o) => kybStatus(o) === "verified").length} موثّقة`)} />
        <Stat label={tx("Open alerts", "تنبيهات مفتوحة")} value={open} hint={tx("to clear or confirm", "للإغلاق أو التأكيد")} tone={open ? "warn" : "ok"} />
        <Stat label={tx("Last screening", "آخر فحص")} value={fmtTime(lastScreening(now), lang)} hint={fmtDate(lastScreening(now), lang)} />
      </div>
      <div className="mb-4"><Tabs value={tab} onChange={setTab} label={tx("Monitoring", "المراقبة")} items={[{ value: "alerts", label: tx("Alerts", "التنبيهات"), count: open }, { value: "companies", label: tx("Companies", "الشركات"), count: orgs.length }]} /></div>

      {tab === "alerts" && (
        <Card>
          {alerts.length === 0 ? <Empty icon="verify" title={tx("Nothing found", "لا شيء")} /> : (
            <ul className="divide-y divide-line">
              {alerts.map(({ o, a }) => (
                <li key={a.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                  {a.state === "open" ? <CircleAlert className={cx("mt-0.5 size-4 shrink-0", a.kind === "pattern" ? "text-warn" : "text-bad")} /> : <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />}
                  <div className="min-w-0 flex-1 basis-72">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted"><span className="text-[13px] font-semibold text-fg"><OrgLine org={o} /></span><span>· {L(ALERT_KIND[a.kind])} · {fmtDate(a.at, lang, true)}</span></div>
                    <p className="mt-1 text-[13px]">{L(a.text)}</p>
                    {a.decided && <p className="mt-1 text-[12px] text-muted">{a.state === "cleared" ? tx("Cleared", "أُغلق") : tx("Confirmed; company suspended", "تأكّد؛ عُلّقت الشركة")} · {L(st.people[a.decided.by]?.name ?? { en: "", ar: "" })} · {fmtDate(a.decided.at, lang)}{a.decided.note ? ` · ${a.decided.note}` : ""}</p>}
                  </div>
                  {a.state === "open" && (
                    <div className="flex gap-2">
                      <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: true }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("Clear", "إغلاق")}</button>
                      {a.kind !== "pattern" && <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: false }); }} className={cx(btn.danger, "px-3 py-1.5 text-[12.5px]")}>{tx("Suspend company", "تعليق الشركة")}</button>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "companies" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {orgs.map((o) => {
            const status = kybStatus(o);
            return (
              <Card key={o.id}>
                <CardHeader title={<OrgLine org={o} />} sub={`${L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}${o.kyb!.since ? ` · ${tx("verified since", "موثّقة منذ")} ${fmtDate(o.kyb!.since, lang)}` : ""}`} action={<Badge tone={kybTone(status)}>{L(KYB_STATUS[status])}</Badge>} />
                <OpenAlerts o={o} />
                <ul className="divide-y divide-line py-1.5">
                  {KYB_KEYS.map((k) => {
                    const c = o.kyb!.checks[k];
                    return (
                      <li key={k} className="flex items-start gap-3 px-5 py-2.5">
                        <CheckMark c={c} className="mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] font-medium">{L(KYB_NAME[k])}{c.at && <span className="text-[12px] font-normal text-faint">{fmtDate(c.at, lang)}</span>}</div>
                          <div className="text-[12px] text-muted">{L(c.source)}{c.ref && <span className="ltr font-mono text-faint"> · {c.ref}</span>}</div>
                        </div>
                        {(c.state === "pending" || c.state === "missing") && <button onClick={() => { setNote(""); setCheck({ org: o.id, key: k }); }} className={cx(btn.secondary, "shrink-0 px-2.5 py-1 text-[12px]")}>{tx("Mark checked", "تأكيد الفحص")}</button>}
                      </li>
                    );
                  })}
                </ul>
                <Screened o={o} className="border-t border-line px-5 py-3" />
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={(!!decide || !!check) && !sign} onClose={close}
        title={check ? tx(`${KYB_NAME[check.key].en}: ${checkOrg ? checkOrg.short.en : ""}`, `${KYB_NAME[check.key].ar}: ${checkOrg ? checkOrg.short.ar : ""}`) : decide?.clear ? tx("Clear the alert", "إغلاق التنبيه") : tx("Suspend the company", "تعليق الشركة")}
        footer={<><button onClick={close} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!note.trim()} onClick={() => setSign(true)} className={decide && !decide.clear ? btn.danger : btn.primary}>{tx("Continue to sign", "متابعة للتوقيع")}</button></>}>
        <p className="mb-3 text-[12.5px] text-muted">{check ? tx("Record where the check was made. It shows on every file the company is on.", "سجّل أين تم الفحص. يظهر في كل ملف للشركة.") : decide?.clear ? tx("The check it held stands again, and the files it is on show it.", "يعود الفحص المعلّق سارياً وتظهر ذلك ملفاتها.") : tx("Its people can't act on Sila, and every file it is on shows the suspension.", "لا يستطيع أفرادها العمل في صلة، وتظهر التعليق كل ملفاتها.")}</p>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} aria-label={tx("Note", "ملاحظة")} className={field}
          placeholder={check ? tx("e.g. Bank letter: account in the company's name", "مثال: خطاب بنكي: حساب باسم الشركة") : decide?.clear ? tx("e.g. Bank letter for the new account checked", "مثال: تم التحقق من خطاب البنك للحساب الجديد") : tx("Reason the company and its buyers will see", "السبب الذي ستراه الشركة ومشتروها")} />
      </Modal>
      <SignDrawer open={sign} onClose={close} tone={decide && !decide.clear ? "danger" : "admin"}
        title={check ? tx(`Check made: ${KYB_NAME[check.key].en.toLowerCase()}`, `تم الفحص: ${KYB_NAME[check.key].ar}`) : decide?.clear ? tx("Clear the alert", "إغلاق التنبيه") : tx(`Suspend ${target ? target.o.short.en : ""}`, `تعليق ${target ? target.o.short.ar : ""}`)}
        fields={[
          { label: tx("Company", "الشركة"), value: L((checkOrg ?? target?.o)?.name ?? { en: "", ar: "" }) },
          ...(target ? [{ label: tx("Alert", "التنبيه"), value: L(target.a.text) }] : []),
          { label: tx("Note", "ملاحظة"), value: note },
        ]}
        onSigned={() => { if (check) makeCheck(me.actor, check.org, check.key, note.trim()); else if (decide) decideAlert(me.actor, decide.org, decide.alert, decide.clear, note.trim()); close(); }} />
    </>
  );
}
