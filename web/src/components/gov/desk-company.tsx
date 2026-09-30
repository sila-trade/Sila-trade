"use client";
import Link from "next/link";
import { BadgeCheck, FileSearch, ShieldAlert } from "lucide-react";
import { useStore } from "@/lib/store";
import { fmtDate, fmtKwd } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Empty, Flag, Icon3D, Modal, btn, cx } from "@/components/ui";
import { GovFilingsTable } from "./filings-table";
import { COUNTRY, VERIF, profileOf } from "./desk-data";
import { toneFill } from "./desk-ui";

/** Company profile as customs sees it: registration, verification evidence, risk notes and filings. */
export function CompanyProfileModal({ id, onClose }: { id: string | null; onClose: () => void }) {
  const s = useStore();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const p = id ? profileOf(s, id) : undefined;

  return (
    <Modal open={!!id} onClose={onClose} wide
      title={p ? <span className="flex items-center gap-2"><Flag cc={p.c.country} />{L(p.c.name)}</span> : tx("Company", "الشركة")}
      footer={<>
        <Link href="/verify/" className={btn.secondary}><FileSearch className="size-4" />{tx("Verify a document", "التحقق من مستند")}</Link>
        <button onClick={onClose} className={btn.primary}>{tx("Close", "إغلاق")}</button>
      </>}>
      {!p ? (
        <Empty icon="company" title={tx("Company not found", "الشركة غير موجودة")} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start gap-5">
            <Icon3D name="company" className="size-16 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="eyebrow text-faint">{L(p.c.kind)} · {COUNTRY[p.c.country] ? L(COUNTRY[p.c.country]) : p.c.country}</div>
              <div className="display mt-1.5 text-[24px] uppercase text-navy-800">{L(p.c.name)}</div>
              <div className="mt-1 text-[12.5px] text-muted">{lang === "ar" ? p.c.name.en : p.c.name.ar}</div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge tone={VERIF[p.verif.state].tone}>{p.verif.state === "verified" && <BadgeCheck className="size-3" />}{L(VERIF[p.verif.state].label)}</Badge>
                {p.c.cr && <span className="ltr rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">{p.c.cr}</span>}
                <span className="ltr rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-faint">SILA-ID {p.c.id.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {[
              { k: tx("Filings", "البيانات"), v: p.declared.length, sub: tx(`${p.asImporter} import · ${p.asExporter} export`, `${p.asImporter} استيراد · ${p.asExporter} تصدير`) },
              { k: tx("Open cases", "قضايا مفتوحة"), v: p.open, sub: p.asBroker ? tx(`${p.asBroker} as broker`, `${p.asBroker} كمخلّص`) : "—" },
              { k: tx("Declared value", "القيمة المصرّح بها"), v: p.valueKwd ? fmtKwd(p.valueKwd, lang) : "—", sub: tx(`${p.accepted} cleared · ${p.rejected} rejected`, `${p.accepted} مُفرج · ${p.rejected} مرفوض`) },
              { k: tx("Avg. risk score", "متوسط درجة المخاطر"), v: p.avgRisk === undefined ? "—" : Math.round(p.avgRisk), sub: p.lastActivity ? tx(`Last active ${fmtDate(p.lastActivity, lang)}`, `آخر نشاط ${fmtDate(p.lastActivity, lang)}`) : tx("No activity", "لا يوجد نشاط") },
            ].map((x) => (
              <div key={x.k} className="bg-surface-solid p-4">
                <dt className="eyebrow text-faint">{x.k}</dt>
                <dd className="mt-2 text-[20px] font-semibold tabular-nums text-fg">{x.v}</dd>
                <dd className="mt-1 text-[11.5px] text-muted">{x.sub}</dd>
              </div>
            ))}
          </dl>

          <div className="grid gap-6 md:grid-cols-2">
            <section>
              <h3 className="eyebrow mb-3 flex items-center gap-2 text-faint"><ShieldAlert className="size-3.5" />{tx("Risk notes", "ملاحظات المخاطر")}</h3>
              {p.notes.length === 0 ? (
                <p className="rounded-xl border border-line bg-ok-soft/60 px-4 py-3 text-[13px] text-ok">{tx("No adverse findings on record.", "لا توجد ملاحظات سلبية مسجلة.")}</p>
              ) : (
                <ul className="space-y-2">
                  {p.notes.map((n, i) => (
                    <li key={i} className="flex items-start gap-2.5 rounded-xl border border-line bg-white/50 px-3.5 py-2.5 text-[13px]">
                      <span className={cx("mt-1.5 size-1.5 shrink-0 rounded-full", toneFill(n.tone))} />{L(n.text)}
                    </li>
                  ))}
                </ul>
              )}
              {p.ports.length > 0 && (
                <div className="mt-4">
                  <div className="eyebrow mb-2 text-faint">{tx("Ports of entry used", "منافذ الدخول المستخدمة")}</div>
                  <div className="flex flex-wrap gap-1.5">{p.ports.map((x) => <span key={x.en} className="rounded-full bg-surface-2 px-2.5 py-1 text-[12px] text-muted">{L(x)}</span>)}</div>
                </div>
              )}
            </section>
            <section>
              <h3 className="eyebrow mb-3 flex items-center gap-2 text-faint"><BadgeCheck className="size-3.5" />{tx("Verification (KYB)", "التحقق من الشركة")}</h3>
              <div className="rounded-xl border border-line bg-white/50 p-4 text-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <Badge tone={VERIF[p.verif.state].tone}>{L(VERIF[p.verif.state].label)}</Badge>
                  {p.verif.record && <span className="text-[11.5px] text-faint">{fmtDate(p.verif.record.decidedAt ?? p.verif.record.submitted, lang, true)}</span>}
                </div>
                {p.verif.record ? (
                  <>
                    <p className="mt-3 text-muted">{L(p.verif.record.reason)}</p>
                    <ul className="mt-3 space-y-1.5">
                      {p.verif.record.evidence.map((e, i) => (
                        <li key={i} className="flex items-start gap-2 text-[12.5px]"><span className="mt-[7px] size-1 shrink-0 rounded-full bg-sea-500" />{L(e)}</li>
                      ))}
                    </ul>
                    {p.verif.record.note && <p className="mt-3 border-t border-line pt-3 text-[12.5px] italic text-muted">“{p.verif.record.note}”</p>}
                  </>
                ) : (
                  <p className="mt-3 text-muted">
                    {p.c.verified
                      ? tx("Registry extract and bank verification wire on file. Verified by Sila operations.", "مستخرج السجل وحوالة التحقق البنكي مسجّلة. تحقق منها فريق صلة.")
                      : tx("No verification evidence submitted yet.", "لم تُقدَّم أدلة تحقق بعد.")}
                  </p>
                )}
                <p className="mt-3 text-[11.5px] text-faint">{tx("Verification is performed by Sila operations; customs sees the outcome and evidence.", "يجري فريق صلة التحقق؛ وتطلع الجمارك على النتيجة والأدلة.")}</p>
              </div>
            </section>
          </div>

          <section>
            <h3 className="eyebrow mb-3 text-faint">{tx("Filings involving this company", "البيانات المتعلقة بهذه الشركة")} · <span className="tabular-nums">{p.filings.length}</span></h3>
            <div className="overflow-hidden rounded-2xl border border-line">
              <GovFilingsTable rows={p.filings} cols={["ref", "parties", "submitted", "risk", "status", "open"]}
                empty={<Empty icon="documents" title={tx("No filings", "لا توجد بيانات")} sub={tx("This company has not been party to a pre-clearance filing.", "لم تكن هذه الشركة طرفاً في أي بيان مسبق.")} />} />
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}
