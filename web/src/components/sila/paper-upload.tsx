"use client";
import { useRef, useState } from "react";
import { FileUp, Sparkles } from "lucide-react";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, Modal } from "../ui";
import { useTx } from "./bits";
import { EntryFields, entryOut, entryProblem } from "./entry";
import { LIVE } from "@/lib/mode";
import { kwDay } from "@/lib/format";
import { uploadFile } from "@/lib/live/state";
import { readForForm, withReading } from "@/lib/live/reader";
import type { Entered } from "@/lib/sila/actions";
import { DOC } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { addPaper, renewPaper } from "@/lib/sila/store";
import type { DocType } from "@/lib/sila/types";

/** Who issues each of a company's papers in Kuwait, and how long it runs. */
export const ISSUER: Partial<Record<DocType, { en: string; ar: string; years?: number }>> = {
  CR: { en: "Ministry of Commerce and Industry", ar: "وزارة التجارة والصناعة" },
  IL: { en: "Ministry of Commerce and Industry", ar: "وزارة التجارة والصناعة", years: 1 },
  SIG: { en: "Kuwait Chamber of Commerce and Industry", ar: "غرفة تجارة وصناعة الكويت", years: 1 },
  KCCI: { en: "Kuwait Chamber of Commerce and Industry", ar: "غرفة تجارة وصناعة الكويت", years: 1 },
  CBL: { en: "General Administration of Customs", ar: "الإدارة العامة للجمارك", years: 1 },
};

/** The paper as the demo's example states it: the number the company registered with, its issuer and a year's validity. */
function example(me: Me, type: DocType): Entered {
  const ids = me.org.ids;
  const n = (len: number) => String(Math.abs([...`${me.org.id}${type}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 10 ** len).padStart(len, "0");
  const number = type === "CR" ? ids.cr || `CR ${n(6)}` : type === "IL" ? ids.importLicence || `IL-2026-${n(6)}` : type === "CBL" ? ids.brokerLicence || `CB-${n(4)}`
    : type === "SIG" ? `KCCI-SA-2026-${n(5)}` : type === "KCCI" ? `KCCI-M-${n(6)}` : `${type}-${n(5)}`;
  const years = ISSUER[type]?.years;
  return { number, date: new Date().toISOString(), holder: me.org.id, issuingBody: ISSUER[type]?.en, ...(years ? { validUntil: new Date(Date.now() + years * 365 * 864e5).toISOString() } : {}) };
}

/**
 * Giving one of the company's papers: its file (read into its fields in the real product, the sender confirming
 * them), then the company's signature. A paper given before is replaced, the old one kept on the record.
 */
export function PaperUpload({ me, type, onClose }: { me: Me; type: DocType; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st;
  const [file, setFile] = useState<{ name: string; size?: number; sha256?: string; mime?: string } | null>(null);
  const [entered, setEntered] = useState<Entered | null>(null);
  const [doubt, setDoubt] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [sign, setSign] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const cur = st.papers.find((p) => p.org === me.org.id && p.type === type);
  // a paper registered by its number only is waiting for the paper itself
  const isNew = !cur || !st.docs[cur.doc]?.file;
  const name = L(DOC[type].name);
  const entryWrong = LIVE && file ? (entered ? entryProblem(type, entered, tx) : null) : null;
  const title = isNew ? name : tx(`Renewed ${name.toLowerCase()}`, `${name} المجدّدة`);
  return (
    <>
      <Modal open={!sign} onClose={onClose} wide={!!file && LIVE} title={title}
        footer={<>{entryWrong && <span className="me-auto self-center text-[12px] text-muted">{entryWrong}</span>}<button onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!file || (LIVE && (!entered || !!entryWrong))} onClick={() => setSign(true)} className={btn.primary}>{isNew ? tx("Sign and add", "وقّع وأضف") : tx("Sign and replace", "وقّع واستبدل")}</button></>}>
        <p className="text-[13px] text-muted">{isNew ? tx("Sila checks it with the issuer. It stays on your company's account, and every shipment uses it from there.", "تتحقق منها صلة لدى الجهة المصدرة، وتبقى في حساب شركتك وتستخدمها كل شحنة من هناك.") : tx("It replaces the current one for your open shipments and your broker; the old one stays on the record.", "تحل محل الحالية لشحناتك المفتوحة ولدى مخلّصك، وتبقى القديمة في السجل.")}</p>
        {file && LIVE && entered ? (
          <div className="mt-4 space-y-3"><div className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px] font-medium">{file.name}</div><EntryFields type={type} value={entered} onChange={setEntered} st={st} doubt={doubt ?? []} /></div>
        ) : file ? (
          <div className="mt-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]"><span className="font-medium">{file.name}</span><span className="block text-[12px] text-muted">{tx("Ready to sign.", "جاهز للتوقيع.")}</span></div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{tx("Choose the file", "اختر الملف")}</button>
            {!LIVE && <button onClick={() => { setFile({ name: `${DOC[type].name.en}.pdf` }); setEntered(example(me, type)); }} className={btn.secondary}><Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}</button>}
            {failed && <span role="alert" className="text-[12.5px] text-bad sm:col-span-2">{tx("That file couldn't be uploaded. Use a PDF or a photo under 25 MB.", "تعذّر رفع الملف. استخدم PDF أو صورة أقل من 25 ميغابايت.")}</span>}
            <input ref={input} type="file" className="hidden" accept=".pdf,image/*" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (!LIVE) { setFile({ name: f.name }); setEntered(example(me, type)); return; }
              setFailed(false);
              try {
                const up = await uploadFile(f);
                const was = cur ? st.docs[cur.doc] : undefined;
                // the number it registered with (its registration, import licence or broker licence), or a paper's own
                const registered = type === "CR" ? me.org.ids.cr : type === "IL" ? me.org.ids.importLicence : type === "CBL" ? me.org.ids.brokerLicence : undefined;
                const start: Entered = { number: was && !was.file ? was.number : isNew ? registered ?? "" : "", date: kwDay(Date.now()), holder: me.org.id, validUntil: "", issuingBody: was?.issuingBody?.en ?? ISSUER[type]?.en ?? "" };
                const read = up.sha256 ? withReading(start, await readForForm(up.sha256, type), []) : null;
                setEntered(read?.entered ?? start); setDoubt(read ? read.doubt : null);
                setFile(up);
              } catch { setFailed(true); }
            }} />
          </div>
        )}
      </Modal>
      <SignDrawer open={sign} onClose={() => setSign(false)} title={title}
        fields={[{ label: tx("Document", "المستند"), value: name }, { label: tx("File", "الملف"), value: file?.name ?? "" }, ...(entered?.number ? [{ label: tx("Number", "الرقم"), value: entered.number }] : []), { label: tx("Company", "الشركة"), value: L(me.org.name) }]}
        onSigned={async () => {
          const out = entered ? entryOut(entered) : undefined;
          if (LIVE && file?.sha256 && out) await addPaper(me.actor, type, { name: file.name, size: file.size ?? 0, sha256: file.sha256, mime: file.mime }, out);
          // the demo's paper: its file's name, kept with it (the demo holds no bytes)
          else if (!LIVE && !isNew) await renewPaper(me.actor, type, file ? { name: file.name, size: file.size ?? 48_000 } : undefined, out);
          else if (!LIVE) await addPaper(me.actor, type, file ? { name: file.name, size: file.size ?? 48_000 } : undefined, out);
          onClose();
        }} />
    </>
  );
}
