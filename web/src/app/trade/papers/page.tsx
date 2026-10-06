"use client";
import { LIVE } from "@/lib/mode";
import { uploadFile } from "@/lib/live/state";
import type { Entered } from "@/lib/sila/actions";
import { EntryFields, entryOut, entryProblem } from "@/components/sila/entry";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, CircleAlert, Eye, FileUp, RefreshCcw, Sparkles } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, rel, useNow, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, Modal, PageHeader } from "@/components/ui";
import { fmtDate, kwDay } from "@/lib/format";
import { DOC, papersFor } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { readForForm, withReading } from "@/lib/live/reader";
import { useMe } from "@/lib/sila/me";
import { addPaper, renewPaper } from "@/lib/sila/store";
import type { DocType } from "@/lib/sila/types";

/** Company papers: entered once, reused on every file and with every broker; expiry is watched. */
export default function Papers() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  // a shipment sends the importer here for a paper it is missing (?add=IL): its upload opens
  const [renew, setRenew] = useState<DocType | null>(null);
  useEffect(() => {
    const open = () => { const t = new URLSearchParams(window.location.search).get("add"); if (t && ["CR", "IL", "SIG", "KCCI", "EXTRACT"].includes(t)) setRenew(t as DocType); };
    open();
  }, []);
  // the renewed paper itself, chosen before signing: a file, or the example
  const [file, setFile] = useState<{ name: string; size?: number; sha256?: string; mime?: string } | null>(null);
  const [entered, setEntered] = useState<Entered | null>(null);
  const [doubt, setDoubt] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [sign, setSign] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const done = () => {
    setRenew(null); setFile(null); setSign(false); setEntered(null); setDoubt(null); setFailed(false);
    if (window.location.search.includes("add=")) history.replaceState(null, "", window.location.pathname);
  };
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const papers = st.papers.filter((p) => p.org === me.org.id);
  const mandates = st.mandates.filter((m) => m.importer === me.org.id && m.state === "active");
  const entryWrong = LIVE && renew && file ? (entered ? entryProblem(renew, entered, tx) : null) : null;
  // a paper registered by its number only, waiting for its file (live: a company that just registered)
  const fileless = (p: { doc: string }) => LIVE && !st.docs[p.doc]?.file;
  const missing = LIVE ? papersFor(me.org.kind, me.org.country).filter((t) => !papers.some((p) => p.type === t)) : [];
  const isNew = !!renew && !papers.some((p) => p.type === renew && !fileless(p));
  const used = (doc: string) => st.shipments.filter((s) => s.checklist.some((i) => i.doc === doc)).length;
  return (
    <>
      <PageHeader title={me.ws === "broker" ? tx("Office papers", "أوراق المكتب") : tx("Company papers", "أوراق الشركة")}
        sub={me.ws === "broker" ? tx("Sila checks them to verify your office. You're notified before anything expires.", "تتحقق منها صلة لتوثيق مكتبك، ويصلك تنبيه قبل انتهاء أي منها.") : tx("Attached to every shipment file. You're notified before anything expires.", "تُرفق بكل ملف شحنة، ويصلك تنبيه قبل انتهاء أي منها.")} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader title={tx("Company papers", "أوراق الشركة")} count={papers.length}
            action={missing.length > 0 && <select aria-label={tx("Add a paper", "أضف ورقة")} value="" onChange={(e) => e.target.value && setRenew(e.target.value as DocType)} className={cx(btn.secondary, "px-3 py-1.5")}>
              <option value="">{tx("Add a paper", "أضف ورقة")}</option>
              {missing.map((t) => <option key={t} value={t}>{L(DOC[t].name)}</option>)}
            </select>} />
          {papers.length === 0 ? <Empty icon="archive" title={tx("No company papers", "لا أوراق للشركة")} sub={me.org.country === "KW" ? undefined : tx("Your company's verification and registration documents.", "توثيق شركتك ومستندات تسجيلها.")} /> : (
            <ul className="divide-y divide-line">
              {papers.map((p) => {
                const left = p.validUntil ? new Date(p.validUntil).getTime() - now : Infinity;
                const tone = left < 0 ? "bad" : left < 60 * DAY ? "warn" : "ok";
                return (
                  <li key={p.doc} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="text-[14px] font-semibold">{L(DOC[p.type].name)}</div>
                      <div className="mt-0.5 text-[12px] text-muted">{p.issuedBy.en ? <>{L(p.issuedBy)} · </> : null}<span className="ltr font-mono">{p.number}</span></div>
                      {fileless(p) && <div className="mt-0.5 text-[12px] text-warn">{tx("Upload the paper itself so Sila can verify it.", "ارفع الورقة نفسها لتتحقق منها صلة.")}</div>}
                      <div className="mt-0.5 text-[12px] text-faint">{tx(`Used on ${used(p.doc)} file${used(p.doc) === 1 ? "" : "s"}`, `مستخدمة في ${used(p.doc)} ملفات`)}</div>
                    </div>
                    {!fileless(p) && <Badge tone={tone}>{p.validUntil ? (left < 0 ? tx("Expired", "منتهية") : `${tx("Valid until", "سارية حتى")} ${fmtDate(p.validUntil, lang)}`) : tx("No expiry", "دون انتهاء")}</Badge>}
                    {p.validUntil && left < 60 * DAY && <span className="text-[12px] text-warn">{rel(p.validUntil, lang)}</span>}
                    <div className="flex gap-2">
                      {!fileless(p) && <button onClick={() => setView(p.doc)} aria-label={tx("View", "عرض")} title={tx("View", "عرض")} className={cx(btn.ghost, "px-2.5 py-1.5")}><Eye className="size-4" /></button>}
                      {fileless(p)
                        ? <button onClick={() => setRenew(p.type)} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{tx("Upload", "رفع")}</button>
                        : <button onClick={() => setRenew(p.type)} className={cx(btn.secondary, "px-3 py-1.5")}><RefreshCcw className="size-4" />{tx("Upload renewed", "رفع المجدّدة")}</button>}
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
              <ul className="divide-y divide-line">{mandates.map((m) => <li key={m.id} className="px-5 py-3 text-[13px]"><OrgLine org={st.orgs[m.broker]} /><div className="text-[12px] text-muted">{tx("until", "حتى")} {fmtDate(m.until, lang)}</div></li>)}</ul>
            </Card>
          )}
        </div>
      </div>
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
      <Modal open={!!renew && !sign} onClose={done} wide={!!file && LIVE} title={renew ? (isNew ? L(DOC[renew].name) : tx(`Renewed ${L(DOC[renew].name).toLowerCase()}`, `${L(DOC[renew].name)} المجدّدة`)) : ""}
        footer={<>{entryWrong && <span className="me-auto self-center text-[12px] text-muted">{entryWrong}</span>}<button onClick={done} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!file || (LIVE && (!entered || !!entryWrong))} onClick={() => setSign(true)} className={btn.primary}>{isNew ? tx("Sign and add", "وقّع وأضف") : tx("Sign and replace", "وقّع واستبدل")}</button></>}>
        <p className="text-[13px] text-muted">{isNew ? tx("Sila checks it with the issuer, then it is added to every file that needs it.", "تتحقق منها صلة لدى الجهة المصدرة، ثم تُضاف إلى كل ملف يحتاجها.") : tx("It replaces the current one on every open file and with your broker; the old one stays on the record.", "تحل محل الحالية في كل ملف مفتوح ولدى مخلّصك، وتبقى القديمة في السجل.")}</p>
        {file && LIVE && entered && renew ? (
          <div className="mt-4 space-y-3"><div className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px] font-medium">{file.name}</div><EntryFields type={renew} value={entered} onChange={setEntered} st={st} doubt={doubt ?? []} /></div>
        ) : file ? (
          <div className="mt-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]"><span className="font-medium">{file.name}</span><span className="block text-[12px] text-muted">{tx("Ready to sign.", "جاهز للتوقيع.")}</span></div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{tx("Choose the file", "اختر الملف")}</button>
            {!LIVE && <button onClick={() => renew && setFile({ name: tx(`${DOC[renew].name.en}, renewed`, `${DOC[renew].name.ar}، مجدّدة`) })} className={btn.secondary}><Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}</button>}
            {failed && <span role="alert" className="text-[12.5px] text-bad sm:col-span-2">{tx("That file couldn't be uploaded. Use a PDF or a photo under 25 MB.", "تعذّر رفع الملف. استخدم PDF أو صورة أقل من 25 ميغابايت.")}</span>}
            <input ref={input} type="file" className="hidden" accept=".pdf,image/*" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (!LIVE) { setFile({ name: f.name }); return; }
              setFailed(false);
              try {
                const up = await uploadFile(f);
                const cur = renew ? st.docs[st.papers.find((p) => p.org === me.org.id && p.type === renew)?.doc ?? ""] : undefined;
                const start: Entered = { number: cur && !cur.file ? cur.number : "", date: kwDay(Date.now()), holder: me.org.id, validUntil: "", issuingBody: cur?.issuingBody?.en ?? "" };
                const read = up.sha256 && renew ? withReading(start, await readForForm(up.sha256, renew), []) : null;
                setEntered(read?.entered ?? start); setDoubt(read ? read.doubt : null);
                setFile(up);
              } catch { setFailed(true); }
            }} />
          </div>
        )}
      </Modal>
      <SignDrawer open={!!renew && sign} onClose={() => setSign(false)} title={renew ? (isNew ? L(DOC[renew].name) : tx(`Renewed ${DOC[renew].name.en}`, `${DOC[renew].name.ar} المجدّدة`)) : ""}
        fields={renew ? [{ label: tx("Document", "المستند"), value: L(DOC[renew].name) }, { label: tx("File", "الملف"), value: file?.name ?? "" }, { label: tx("Company", "الشركة"), value: L(me.org.name) }] : []}
        onSigned={() => {
          if (renew && LIVE && file?.sha256 && entered) addPaper(me.actor, renew, { name: file.name, size: file.size ?? 0, sha256: file.sha256, mime: file.mime }, entryOut(entered));
          else if (renew && papers.some((p) => p.type === renew)) renewPaper(me.actor, renew);
          else if (renew) addPaper(me.actor, renew);
          done();
        }} />
    </>
  );
}
