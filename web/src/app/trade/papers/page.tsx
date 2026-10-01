"use client";
import { useState } from "react";
import { BadgeCheck, CircleAlert, Eye, RefreshCcw } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, rel, useNow, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { renewPaper } from "@/lib/sila/store";
import type { DocType } from "@/lib/sila/types";

/** Company papers: entered once, reused on every file and with every broker; expiry is watched. */
export default function Papers() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const [renew, setRenew] = useState<DocType | null>(null);
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const papers = st.papers.filter((p) => p.org === me.org.id);
  const mandates = st.mandates.filter((m) => m.importer === me.org.id && m.state === "active");
  const used = (doc: string) => st.shipments.filter((s) => s.checklist.some((i) => i.doc === doc)).length;
  return (
    <>
      <PageHeader eyebrow={L(me.org.short)} title={lang === "ar" ? <>أوراق <em>الشركة</em></> : <>Company <em>papers</em></>}
        sub={tx("Kept once and attached to every shipment file automatically. Your broker sees them without asking; Sila warns you before anything expires.", "تُحفظ مرة وتُرفق بكل ملف تلقائياً. يراها مخلّصك دون طلب، وتنبّهك صلة قبل انتهاء أي منها.")} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader eyebrow={tx("Papers", "الأوراق")} title={tx(`${papers.length} on file`, `${papers.length} محفوظة`)} />
          {papers.length === 0 ? <Empty icon="archive" title={tx("No company papers", "لا أوراق للشركة")} sub={me.org.country === "KW" ? undefined : tx("Kuwaiti importers keep their CR, import licence and signature authentication here. As an exporter, your verification is what buyers rely on.", "يحفظ المستوردون الكويتيون هنا السجل والرخصة واعتماد التوقيع. أما المصدّر فيعتمد المشترون على توثيقه.")} /> : (
            <ul className="divide-y divide-line">
              {papers.map((p) => {
                const left = p.validUntil ? new Date(p.validUntil).getTime() - now : Infinity;
                const tone = left < 0 ? "bad" : left < 60 * DAY ? "warn" : "ok";
                return (
                  <li key={p.doc} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="text-[14px] font-semibold">{L(DOC[p.type].name)}</div>
                      <div className="mt-0.5 text-[12px] text-muted">{L(p.issuedBy)} · <span className="ltr font-mono">{p.number}</span></div>
                      <div className="mt-0.5 text-[11.5px] text-faint">{tx(`Used on ${used(p.doc)} files`, `مستخدمة في ${used(p.doc)} ملفات`)}</div>
                    </div>
                    <Badge tone={tone}>{p.validUntil ? (left < 0 ? tx("Expired", "منتهية") : `${tx("Valid until", "سارية حتى")} ${fmtDate(p.validUntil, lang)}`) : tx("No expiry", "دون انتهاء")}</Badge>
                    {p.validUntil && left < 60 * DAY && <span className="text-[12px] text-warn">{rel(p.validUntil, lang)}</span>}
                    <div className="flex gap-2">
                      <button onClick={() => setView(p.doc)} className={cx(btn.ghost, "px-2.5 py-1.5")}><Eye className="size-4" /></button>
                      <button onClick={() => setRenew(p.type)} className={cx(btn.secondary, "px-3 py-1.5")}><RefreshCcw className="size-4" />{tx("Upload renewed", "رفع المجدّدة")}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader eyebrow={tx("Verification", "التوثيق")} title={me.org.verified === "verified" ? tx("Verified by Sila", "موثّقة لدى صلة") : tx("Verification pending", "التوثيق قيد المراجعة")}
              action={me.org.verified === "verified" ? <BadgeCheck className="size-5 text-sea-500" /> : <CircleAlert className="size-5 text-warn" />} />
            <p className="px-5 py-4 text-[12.5px] leading-relaxed text-muted">{me.org.country === "KW" ? tx("Checked against the commercial registry (MOCI) and your KCCI signature authentication. Every document you sign carries this.", "مطابقة مع السجل التجاري واعتماد التوقيع من الغرفة. يحمل كل مستند توقّعه هذا التوثيق.") : tx("One verification covers every Kuwaiti buyer: your documents show as coming from a verified company.", "توثيق واحد يكفي لكل المشترين في الكويت: تظهر مستنداتك صادرة عن شركة موثّقة.")}</p>
          </Card>
          {mandates.length > 0 && (
            <Card>
              <CardHeader eyebrow={tx("Shared with", "مشاركة مع")} title={tx("Your broker sees these", "يراها مخلّصك")} />
              <ul className="divide-y divide-line">{mandates.map((m) => <li key={m.id} className="px-5 py-3 text-[13px]"><OrgLine org={st.orgs[m.broker]} /><div className="text-[11.5px] text-muted">{tx("until", "حتى")} {fmtDate(m.until, lang)}</div></li>)}</ul>
            </Card>
          )}
        </div>
      </div>
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
      <SignDrawer open={!!renew} onClose={() => setRenew(null)} title={renew ? tx(`Renewed ${DOC[renew].name.en}`, `${DOC[renew].name.ar} المجدّدة`) : ""}
        fields={renew ? [{ label: tx("Document", "المستند"), value: L(DOC[renew].name) }, { label: tx("Company", "الشركة"), value: L(me.org.name) }] : []}
        onSigned={() => renew && renewPaper(me.actor, renew)} />
    </>
  );
}
