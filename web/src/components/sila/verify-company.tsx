"use client";
import { useRef, useState } from "react";
import { CircleAlert, FileUp, ShieldCheck, Sparkles } from "lucide-react";
import { kwDay } from "@/lib/format";
import { LIVE } from "@/lib/mode";
import { uploadChosen } from "@/lib/live/state";
import { COUNTRY } from "@/lib/sila/catalog";
import { verifyAsk } from "@/lib/sila/engine";
import { KYB_KEYS, verifyOfferWords } from "@/lib/sila/kyb";
import type { Me } from "@/lib/sila/me";
import { giveKyb } from "@/lib/sila/store";
import { verifiedAsSupplier } from "@/lib/sila/policy";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, Card, CardHeader, cx, field, label, Modal } from "../ui";
import { useNow, useSay, useTx } from "./bits";
import { KybChecks } from "./kyb";
import { extractFromWords, givenOnWords, registryOfWords } from "@/lib/sila/screening-words";
import { pagesWords } from "@/lib/sila/upload-words";

type File = { name: string; size?: number; sha256?: string; mime?: string };

/** Whether a supplier is asked to verify its company: a file requires it, or it gave something or was refused (engine.ts verifyAsk). */
export const asksVerify = (st: Me["st"], o: Me["org"]) => verifyAsk(st, o) === "needed";

/**
 * A foreign supplier verifies its company once, when a file requires it, from its link or its workspace: its registry extract, who signs for
 * it and the account its invoices are paid to, with its bank's letter. Sila's fixed rules check it at once (actions.ts
 * kybByRules), each check saying where it was made, or what would settle it; Sila's reviewer decides the application.
 * Its buyers see its documents as from a verified company once the reviewer verifies it.
 */
export function VerifyCompany({ me, className, onLink, footer }: { me: Me; className?: string; onLink?: boolean; footer?: React.ReactNode }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const now = useNow();
  // a link's party is a company, addressed as one; in its workspace, the person
  const ta = (en: string, plural: string, one: string) => tx(en, onLink ? plural : one);
  const o = me.org;
  const k = o.kyb;
  const [open, setOpen] = useState(false);
  const [sign, setSign] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [letter, setLetter] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);
  const [f, setF] = useState({ registryNo: "", authority: "", issued: "", signatory: "", title: "", iban: "", bank: "" });
  const input = useRef<HTMLInputElement>(null);
  const letterInput = useRef<HTMLInputElement>(null);
  // asked where a file requires it; otherwise offered, for the supplier to give of its own accord (engine.ts verifyAsk)
  const ask = verifyAsk(me.st, o);
  if (!verifiedAsSupplier(me.st, me.actor) || !k || !ask) return null;
  const set = (x: Partial<typeof f>) => setF((v) => ({ ...v, ...x }));
  const given = k.given;
  const needsFile = !file && !given?.extract;
  const ready = !needsFile && f.registryNo.trim() && f.authority.trim() && f.signatory.trim() && f.iban.trim();
  const country = L(COUNTRY[o.country] ?? { en: o.country, ar: o.country });
  // a check the rules couldn't make from what was given says what to give instead
  const asked = !!given && KYB_KEYS.some((x) => k.checks[x].state === "missing");
  const start = () => {
    setF({ registryNo: given?.registryNo ?? "", authority: given?.authority ?? "", issued: given?.issued?.slice(0, 10) ?? "", signatory: given?.signatory ?? "", title: given?.title ?? "", iban: given?.iban ?? "", bank: given?.bank ?? "" });
    setFile(null); setLetter(null); setOpen(true);
  };
  // given again since the reviewer rejected it: under review again
  const again = !!k.refused && !!given && given.at > k.refused.at;
  const sub = k.refused && !again ? ta("Sila couldn't verify your company. Correct what is below and give it again.", "تعذّر على صلة توثيق شركتكم. صحّحوا ما يلي وقدّموه مجدداً.", "تعذّر على صلة توثيق شركتكم. صحّح ما يلي وقدّمه مجدداً.")
    : given ? say(givenOnWords(given.at))
      : tx(`An electronic bill of lading passes only between verified companies: your registry extract, who signs for the company and the account your invoices are paid to.`, `لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة: مستخرج سجلكم التجاري والمفوض بالتوقيع والحساب الذي تُدفع إليه فواتيركم.`);
  // offered, never asked: one quiet line under the party's own work, not a card with a call to act (the owner: a GCC
  // producer, or any supplier nothing requires it of, is asked for its documents, not its company's details)
  const offer = ask === "offered" && !given;
  return (
    <>
      {offer ? (
        <p className={cx(className, "rounded-lg bg-ice-50 px-4 py-3 text-[12.5px]")}>
          <span className="text-muted">{L(verifyOfferWords)}</span>{" "}
          <button onClick={start} className="font-medium text-accent-text">{ta("Verify your company", "وثّقوا شركتكم", "وثّق شركتكم")}</button>
        </p>
      ) : <Card className={cx(className, k.refused && !again && "border-bad/40")}>
        <CardHeader title={ta("Verify your company", "وثّقوا شركتكم", "وثّق شركتكم")} sub={sub}
          action={(!given || (k.refused && !again) || asked) && <button onClick={start} className={cx(btn.primary, "shrink-0 px-3 py-1.5 text-[12.5px]")}><ShieldCheck className="size-4" />{given ? ta("Give it again", "قدّموه مجدداً", "قدّمه مجدداً") : ta("Give the details", "قدّموا البيانات", "قدّم البيانات")}</button>} />
        {k.refused && !again && (
          <ul className="space-y-1.5 px-5 py-3 text-[12.5px] text-bad">
            {k.refused.reasons.map((r, i) => <li key={i} className="flex items-start gap-2"><CircleAlert className="mt-0.5 size-4 shrink-0" />{L(r)}</li>)}
          </ul>
        )}
        {given && (!k.refused || again) && <div className="py-1.5"><KybChecks o={o} /></div>}
        {footer && <div className="border-t border-line px-5 py-4">{footer}</div>}
      </Card>}
      <Modal open={open && !sign} onClose={() => setOpen(false)} wide title={ta("Verify your company", "وثّقوا شركتكم", "وثّق شركتكم")}
        footer={<><button onClick={() => setOpen(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!ready} onClick={() => setSign(true)} className={btn.primary}>{ta("Review and sign", "راجعوا ووقّعوا", "راجعوا ووقّعوا")}</button></>}>
        <div className="space-y-5 text-[13px]">
          <fieldset>
            <legend className="mb-2 font-medium">{tx("Your registry extract", "مستخرج السجل التجاري")}</legend>
            <p className="mb-2 text-[12px] text-muted">{say(extractFromWords(country))}</p>
            {file || given?.extract ? (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 px-4 py-2.5"><span className="font-medium">{file?.name ?? ta("The extract you gave", "المستخرج الذي قدّمتموه", "المستخرج الذي قدّمته")}</span><button onClick={() => input.current?.click()} className="text-[12.5px] font-medium text-accent-text">{tx("Another file", "ملف آخر")}</button></div>
            ) : (
              <div className="mb-3 flex flex-wrap gap-2">
                <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{ta("Choose the file", "اختاروا الملف", "اختاروا الملف")}</button>
                {!LIVE && <button onClick={() => { setFile({ name: "Registry extract.pdf" }); set({ registryNo: f.registryNo || "1010" + o.id.length + "48821", authority: f.authority || say(registryOfWords(country)), issued: kwDay(Date.now()) }); }} className={btn.secondary}><Sparkles className="size-4" />{ta("Use an example document", "استخدموا مستنداً مثالاً", "استخدموا مستنداً مثالاً")}</button>}
              </div>
            )}
            {failed && <p role="alert" className="mb-2 text-[12.5px] text-bad">{ta("That couldn't be uploaded. Use one PDF, or photos of its pages, under 25 MB.", "تعذّر الرفع. استخدموا ملف PDF واحداً أو صور صفحاته، بحجم أقل من 25 ميغابايت.", "تعذّر الرفع. استخدم ملف PDF واحداً أو صور صفحاته، بحجم أقل من 25 ميغابايت.")}</p>}
            <input ref={input} type="file" multiple className="hidden" accept=".pdf,image/*" onChange={async (e) => {
              const xs = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (!xs.length) return;
              if (!LIVE) { setFile({ name: xs.length > 1 ? say(pagesWords(xs.length)) : xs[0].name }); return; }
              setFailed(false);
              try { setFile((await uploadChosen(xs)).up); } catch { setFailed(true); }
            }} />
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label htmlFor="vc-no" className={label}>{tx("Registration number", "رقم التسجيل")}</label><input id="vc-no" value={f.registryNo} onChange={(e) => set({ registryNo: e.target.value })} className={cx(field, "ltr")} /></div>
              <div><label htmlFor="vc-auth" className={label}>{tx("Registry that keeps it", "الجهة التي تحفظ السجل")}</label><input id="vc-auth" value={f.authority} onChange={(e) => set({ authority: e.target.value })} className={field} /></div>
              <div><label htmlFor="vc-issued" className={label}>{tx("Issued on", "تاريخ الإصدار")}</label><input id="vc-issued" type="date" value={f.issued} onChange={(e) => set({ issued: e.target.value })} className={field} /></div>
            </div>
            {/* older than six months, as Sila's review counts it (183 days): said here, where a recent one can still be given */}
            {f.issued && now - Date.parse(f.issued) > 183 * 86_400_000 && <p role="status" className="mt-2 text-[12.5px] text-warn">{ta("This extract was issued more than six months ago: give a recent one.", "صدر هذا المستخرج قبل أكثر من ستة أشهر: قدّموا مستخرجاً حديثاً.", "صدر هذا المستخرج قبل أكثر من ستة أشهر: قدّم مستخرجاً حديثاً.")}</p>}
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-medium">{tx("Who signs for the company", "المفوض بالتوقيع عن الشركة")}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label htmlFor="vc-sig" className={label}>{tx("Name, as on the extract", "الاسم كما في المستخرج")}</label><input id="vc-sig" value={f.signatory} onChange={(e) => set({ signatory: e.target.value })} className={field} /></div>
              <div><label htmlFor="vc-title" className={label}>{tx("Title", "المنصب")}</label><input id="vc-title" value={f.title} onChange={(e) => set({ title: e.target.value })} className={field} /></div>
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-medium">{ta("The account your invoices are paid to", "الحساب الذي تُدفع إليه فواتيركم", "الحساب الذي تُدفع إليه فواتيركم")}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label htmlFor="vc-iban" className={label}>{tx("IBAN or account number", "رقم الآيبان أو رقم الحساب")}</label><input id="vc-iban" value={f.iban} onChange={(e) => set({ iban: e.target.value })} className={cx(field, "ltr")} /></div>
              <div><label htmlFor="vc-bank" className={label}>{tx("Bank and SWIFT code", "البنك ورمز السويفت")}</label><input id="vc-bank" value={f.bank} onChange={(e) => set({ bank: e.target.value })} className={field} /></div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 px-4 py-2.5">
              <span><span className="font-medium">{letter?.name ?? (given?.letter ? ta("The bank's letter you gave", "خطاب البنك الذي قدّمتموه", "خطاب البنك الذي قدّمته") : tx("Letter from your bank", "خطاب من بنككم"))}</span>
                {!letter && !given?.letter && <span className="block text-[12px] text-muted">{tx("Confirming the account is in the company's name", "يؤكد أن الحساب باسم الشركة")}</span>}</span>
              <button onClick={() => letterInput.current?.click()} className="shrink-0 text-[12.5px] font-medium text-accent-text">{letter || given?.letter ? tx("Another file", "ملف آخر") : ta("Choose the file", "اختاروا الملف", "اختاروا الملف")}</button>
            </div>
            <input ref={letterInput} type="file" multiple className="hidden" accept=".pdf,image/*" onChange={async (e) => {
              const xs = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (!xs.length) return;
              if (!LIVE) { setLetter({ name: xs.length > 1 ? say(pagesWords(xs.length)) : xs[0].name }); return; }
              setFailed(false);
              try { setLetter((await uploadChosen(xs)).up); } catch { setFailed(true); }
            }} />
          </fieldset>
        </div>
      </Modal>
      <SignDrawer open={sign} onClose={() => setSign(false)} act={{ name: "giveKyb" }} title={ta("Verify your company", "وثّقوا شركتكم", "وثّق شركتكم")}
        fields={[
          { label: tx("Company", "الشركة"), value: L(o.name) },
          { label: tx("Registry", "السجل"), value: `${f.authority} · ${f.registryNo}` },
          { label: tx("Signs for it", "المفوض بالتوقيع"), value: f.title ? `${f.signatory}, ${f.title}` : f.signatory },
          { label: tx("Account", "الحساب"), value: f.bank ? `${f.iban} · ${f.bank}` : f.iban },
        ]}
        onSigned={async () => {
          const asDoc = (x: File | null) => (x ? { name: x.name, size: x.size ?? 48_000, ...(x.sha256 ? { sha256: x.sha256, mime: x.mime } : {}) } : undefined);
          await giveKyb(me.actor, { registryNo: f.registryNo.trim(), authority: f.authority.trim(), issued: f.issued ? new Date(f.issued).toISOString() : undefined, signatory: f.signatory.trim(), title: f.title.trim() || undefined, iban: f.iban.trim(), bank: f.bank.trim() || undefined }, asDoc(file), asDoc(letter));
          setSign(false); setOpen(false);
        }} />
    </>
  );
}
