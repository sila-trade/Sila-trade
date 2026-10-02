"use client";
import { useRef, useState } from "react";
import { BadgeCheck, CircleAlert, Eye, FileUp, RefreshCcw, Sparkles } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, rel, useNow, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, Modal, PageHeader } from "@/components/ui";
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
  // the renewed paper itself, chosen before signing: a file, or the example
  const [file, setFile] = useState<{ name: string } | null>(null);
  const [sign, setSign] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const done = () => { setRenew(null); setFile(null); setSign(false); };
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const papers = st.papers.filter((p) => p.org === me.org.id);
  const mandates = st.mandates.filter((m) => m.importer === me.org.id && m.state === "active");
  const used = (doc: string) => st.shipments.filter((s) => s.checklist.some((i) => i.doc === doc)).length;
  return (
    <>
      <PageHeader title={tx("Company papers", "أوراق الشركة")}
        sub={tx("Attached to every shipment file. You're notified before anything expires.", "تُرفق بكل ملف شحنة، ويصلك تنبيه قبل انتهاء أي منها.")} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader title={tx("Company papers", "أوراق الشركة")} count={papers.length} />
          {papers.length === 0 ? <Empty icon="archive" title={tx("No company papers", "لا أوراق للشركة")} sub={me.org.country === "KW" ? undefined : tx("Your company's verification and registration documents.", "توثيق شركتك ومستندات تسجيلها.")} /> : (
            <ul className="divide-y divide-line">
              {papers.map((p) => {
                const left = p.validUntil ? new Date(p.validUntil).getTime() - now : Infinity;
                const tone = left < 0 ? "bad" : left < 60 * DAY ? "warn" : "ok";
                return (
                  <li key={p.doc} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="text-[14px] font-semibold">{L(DOC[p.type].name)}</div>
                      <div className="mt-0.5 text-[12px] text-muted">{L(p.issuedBy)} · <span className="ltr font-mono">{p.number}</span></div>
                      <div className="mt-0.5 text-[11.5px] text-faint">{tx(`Used on ${used(p.doc)} file${used(p.doc) === 1 ? "" : "s"}`, `مستخدمة في ${used(p.doc)} ملفات`)}</div>
                    </div>
                    <Badge tone={tone}>{p.validUntil ? (left < 0 ? tx("Expired", "منتهية") : `${tx("Valid until", "سارية حتى")} ${fmtDate(p.validUntil, lang)}`) : tx("No expiry", "دون انتهاء")}</Badge>
                    {p.validUntil && left < 60 * DAY && <span className="text-[12px] text-warn">{rel(p.validUntil, lang)}</span>}
                    <div className="flex gap-2">
                      <button onClick={() => setView(p.doc)} aria-label={tx("View", "عرض")} title={tx("View", "عرض")} className={cx(btn.ghost, "px-2.5 py-1.5")}><Eye className="size-4" /></button>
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
            <CardHeader title={me.org.verified === "verified" ? tx("Verified by Sila", "موثّقة لدى صلة") : tx("Verification pending", "التوثيق قيد المراجعة")} action={me.org.verified === "verified" ? <BadgeCheck className="size-5 text-sea-500" /> : <CircleAlert className="size-5 text-warn" />} />
            <p className="px-5 py-4 text-[12.5px] leading-relaxed text-muted">{me.org.country === "KW" ? tx("Checked against the commercial registry (MOCI) and KCCI signature authentication.", "مُتحقق منها مقابل السجل التجاري (وزارة التجارة) وتصديق التوقيع من غرفة التجارة.") : tx("Your documents show as coming from a verified company.", "تظهر مستنداتك صادرة عن شركة موثّقة.")}</p>
          </Card>
          {mandates.length > 0 && (
            <Card>
              <CardHeader title={tx("Your broker sees these", "يراها مخلّصك")} />
              <ul className="divide-y divide-line">{mandates.map((m) => <li key={m.id} className="px-5 py-3 text-[13px]"><OrgLine org={st.orgs[m.broker]} /><div className="text-[11.5px] text-muted">{tx("until", "حتى")} {fmtDate(m.until, lang)}</div></li>)}</ul>
            </Card>
          )}
        </div>
      </div>
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
      <Modal open={!!renew && !sign} onClose={done} title={renew ? tx(`Renewed ${L(DOC[renew].name).toLowerCase()}`, `${L(DOC[renew].name)} المجدّدة`) : ""}
        footer={<><button onClick={done} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!file} onClick={() => setSign(true)} className={btn.primary}>{tx("Sign and replace", "وقّع واستبدل")}</button></>}>
        <p className="text-[13px] text-muted">{tx("It replaces the current one on every open file and with your broker; the old one stays on the record.", "تحل محل الحالية في كل ملف مفتوح ولدى مخلّصك، وتبقى القديمة في السجل.")}</p>
        {file ? (
          <div className="mt-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]"><span className="font-medium">{file.name}</span><span className="block text-[12px] text-muted">{tx("Ready to sign.", "جاهز للتوقيع.")}</span></div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{tx("Choose the file", "اختر الملف")}</button>
            <button onClick={() => renew && setFile({ name: tx(`${DOC[renew].name.en}, renewed`, `${DOC[renew].name.ar}، مجدّدة`) })} className={btn.secondary}><Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}</button>
            <input ref={input} type="file" className="hidden" accept=".pdf,image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile({ name: f.name }); }} />
          </div>
        )}
      </Modal>
      <SignDrawer open={!!renew && sign} onClose={() => setSign(false)} title={renew ? tx(`Renewed ${DOC[renew].name.en}`, `${DOC[renew].name.ar} المجدّدة`) : ""}
        fields={renew ? [{ label: tx("Document", "المستند"), value: L(DOC[renew].name) }, { label: tx("File", "الملف"), value: file?.name ?? "" }, { label: tx("Company", "الشركة"), value: L(me.org.name) }] : []}
        onSigned={() => { if (renew) renewPaper(me.actor, renew); done(); }} />
    </>
  );
}
