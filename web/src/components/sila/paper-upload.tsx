"use client";
import { useRef, useState } from "react";
import { FileUp, Sparkles } from "lucide-react";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, field, label as labelCls, Modal } from "../ui";
import { useTx } from "./bits";
import { AutofillForm, autofillWidth, useAutofill } from "./autofill";
import { entryOut, entryProblem } from "./entry";
import { LIVE } from "@/lib/mode";
import { kwDay } from "@/lib/format";
import { uploadChosen, uploadTrouble } from "@/lib/live/state";
import { byLink, type Entered, type PaperDetails } from "@/lib/sila/actions";
import { DOC } from "@/lib/sila/catalog";
import { NAMES_SIGNERS, PAPER_BASIS, validBic, validCarrierCode, validLei } from "@/lib/sila/parties";
import { Cites } from "./law";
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
  const auto = useAutofill();
  const [failed, setFailed] = useState("");
  const [sign, setSign] = useState(false);
  // a commercial registration states the company's legal name and address: given with it, as it states them
  const [det, setDet] = useState<PaperDetails>({ name: me.org.name.en, address: me.org.city.en });
  // a bank's licence comes with its BIC and LEI, a carrier's terms with its carrier code
  const [ids, setIds] = useState({ bic: me.org.ids.bic ?? "", lei: me.org.ids.lei ?? "", code: me.org.carrier?.code ?? "", provider: me.org.carrier?.provider ?? "SMDG" as "SMDG" | "NMFTA" });
  // a company that works from request links names who signs for it: its signer on a link picks one of them
  const asksNames = NAMES_SIGNERS.includes(type) && byLink(st, me.org.id);
  const [signers, setSigners] = useState((me.org.signatories ?? []).join("\n"));
  const names = [...new Set(signers.split("\n").map((n) => n.trim().replace(/\s+/g, " ")).filter(Boolean))];
  const namesWrong = asksNames && (!names.length || names.some((n) => n.length < 3));
  const changed: PaperDetails = asksNames ? { signatories: names } : type === "CR" ? { ...(det.name?.trim() && det.name.trim() !== me.org.name.en ? { name: det.name.trim() } : {}), ...(det.address?.trim() && det.address.trim() !== me.org.city.en ? { address: det.address.trim() } : {}) }
    : type === "BANKLIC" ? { bic: ids.bic.trim().toUpperCase(), ...(ids.lei.trim() ? { lei: ids.lei.trim().toUpperCase() } : {}) }
    : type === "CARRIAGE" ? { code: ids.code.trim().toUpperCase(), provider: ids.provider } : {};
  const idsWrong = type === "BANKLIC" ? !validBic(ids.bic) || (!!ids.lei.trim() && !validLei(ids.lei)) : type === "CARRIAGE" ? !validCarrierCode(ids.code) : false;
  const input = useRef<HTMLInputElement>(null);
  const cur = st.papers.find((p) => p.org === me.org.id && p.type === type);
  // a paper registered by its number only is waiting for the paper itself
  const isNew = !cur || !st.docs[cur.doc]?.file;
  const name = L(DOC[type].name);
  const entryWrong = LIVE && file ? (entered ? entryProblem(type, entered, tx) : null) : null;
  const title = isNew ? name : tx(`New ${name.toLowerCase()}`, `${name} الجديدة`);
  return (
    <>
      <Modal open={!sign} onClose={onClose} wide={file && LIVE ? autofillWidth(auto) : false} title={title}
        footer={<>{(entryWrong || (file && (idsWrong || namesWrong))) && <span className="me-auto self-center text-[12px] text-muted">{entryWrong ?? (namesWrong ? tx("Name who it authorises to sign", "اذكروا من تفوّضونهم بالتوقيع") : type === "BANKLIC" ? tx("Give the bank's BIC, as on the licence", "أدخلوا رمز BIC للبنك كما في الترخيص") : tx("Give the carrier code", "أدخلوا رمز الناقل"))}</span>}<button onClick={onClose} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!file || idsWrong || namesWrong || (LIVE && (!entered || !!entryWrong))} onClick={() => setSign(true)} className={btn.primary}>{isNew ? tx("Sign and add", "وقّعوا وأضيفوا") : tx("Sign and replace", "وقّعوا واستبدلوا")}</button></>}>
        {PAPER_BASIS[type] && <p className="mb-2 text-[12px] text-muted">{tx("Asked under", "مطلوبة بموجب")} <Cites cs={PAPER_BASIS[type]!} /></p>}
        <p className="text-[13px] text-muted">{isNew ? tx("Sila's reviewer checks it. It stays on your company's account, and every shipment uses it from there.", "يراجعها مراجع صلة، وتبقى في حساب شركتكم وتستخدمها كل شحنة من هناك.") : tx("It replaces the current one for your open shipments and your broker; the old one stays on the record.", "تحل محل الحالية لشحناتكم المفتوحة ولدى مخلّصكم، وتبقى القديمة في السجل.")}</p>
        {file && LIVE && entered ? (
          <div className="mt-4"><AutofillForm a={auto} type={type} value={entered} onChange={(read) => {
            // a banking licence's BIC, read by Autofill, goes to the bank's code below
            const { bic, ...e } = read as Entered & { bic?: string };
            if (type === "BANKLIC" && bic && !ids.bic.trim()) setIds((x) => ({ ...x, bic }));
            setEntered(e);
          }} st={st} parties={[]} /></div>
        ) : file ? (
          <div className="mt-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]"><span className="font-medium">{file.name}</span><span className="block text-[12px] text-muted">{tx("Ready to sign.", "جاهز للتوقيع.")}</span></div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{tx("Choose the file", "اختاروا الملف")}</button>
            {!LIVE && <button onClick={() => { setFile({ name: `${DOC[type].name.en}.pdf` }); setEntered(example(me, type)); }} className={btn.secondary}><Sparkles className="size-4" />{tx("Use an example document", "استخدموا مستنداً مثالاً")}</button>}
            {failed && <span role="alert" className="text-[12.5px] text-bad sm:col-span-2">{failed}</span>}
            <input ref={input} type="file" multiple className="hidden" accept=".pdf,image/*" onChange={async (e) => {
              const fs = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (!fs.length) return;
              if (!LIVE) { setFile({ name: fs.length > 1 ? tx(`${fs.length} pages`, `${fs.length} صفحات`) : fs[0].name }); setEntered(example(me, type)); return; }
              setFailed("");
              try {
                const { file: f, up } = await uploadChosen(fs);
                // the paper's fields start empty: only what the paper states goes in, typed or read by Autofill (what the
                // company registered is compared with it afterwards, never put in its place)
                const start: Entered = { number: "", date: "", holder: me.org.id, validUntil: "", issuingBody: "" };
                auto.begin(f, up.sha256, type);
                setEntered(start); setFile(up);
              } catch (e) { setFailed(uploadTrouble(fs, tx, e)); }
            }} />
          </div>
        )}
        {file && type === "CR" && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label htmlFor="p-name" className={labelCls}>{tx("Legal name, as on it", "الاسم القانوني كما فيه")}</label><input id="p-name" value={det.name ?? ""} onChange={(e) => setDet({ ...det, name: e.target.value })} className={field} /></div>
            <div className="sm:col-span-2"><label htmlFor="p-address" className={labelCls}>{tx("Registered address, as on it", "العنوان المسجّل كما فيه")}</label><input id="p-address" value={det.address ?? ""} onChange={(e) => setDet({ ...det, address: e.target.value })} className={field} /></div>
          </div>
        )}
        {file && asksNames && (
          <div className="mt-4">
            <label htmlFor="p-signatories" className={labelCls}>{tx("Who it authorises to sign, one name per line", "من تفوّضهم بالتوقيع، اسماً في كل سطر")}</label>
            <textarea id="p-signatories" rows={3} value={signers} onChange={(e) => setSigners(e.target.value)} className={field} />
            <span className="mt-1 block text-[12px] text-muted">{tx("On your links, the person signing chooses their name from this list.", "على روابطكم، يختار الموقّع اسمه من هذه القائمة.")}</span>
          </div>
        )}
        {file && type === "BANKLIC" && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="p-bic" className={labelCls}>{tx("BIC (SWIFT code)", "رمز BIC (سويفت)")}</label><input id="p-bic" value={ids.bic} onChange={(e) => setIds({ ...ids, bic: e.target.value })} className={`${field} ltr`} maxLength={11} />
              {!!ids.bic.trim() && !validBic(ids.bic) && <span className="mt-1 block text-[12px] text-bad">{tx("As on the licence: 4 letters for the bank, KW, 2 for its city, and 3 more for a branch (SILAKWKW)", "كما في الترخيص: 4 أحرف للبنك ثم KW ثم حرفان للمدينة، و3 أخرى للفرع (SILAKWKW)")}</span>}</div>
            <div><label htmlFor="p-lei" className={labelCls}>{tx("LEI, if it has one", "معرّف LEI إن وُجد")}</label><input id="p-lei" value={ids.lei} onChange={(e) => setIds({ ...ids, lei: e.target.value })} className={`${field} ltr`} maxLength={20} />
              {!!ids.lei.trim() && !validLei(ids.lei) && <span className="mt-1 block text-[12px] text-bad">{tx("Not a valid LEI", "ليس معرّف LEI صحيحاً")}</span>}</div>
          </div>
        )}
        {file && type === "CARRIAGE" && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="p-prov" className={labelCls}>{tx("You carry as", "تنقلون بصفتكم")}</label>
              <select id="p-prov" value={ids.provider} onChange={(e) => setIds({ ...ids, provider: e.target.value as "SMDG" | "NMFTA" })} className={field}>
                <option value="SMDG">{tx("A shipping line (SMDG code)", "خط ملاحي (رمز SMDG)")}</option>
                <option value="NMFTA">{tx("A carrier without its own ships (SCAC)", "ناقل لا يملك سفناً (رمز SCAC)")}</option>
              </select></div>
            <div><label htmlFor="p-code" className={labelCls}>{tx("Carrier code", "رمز الناقل")}</label><input id="p-code" value={ids.code} onChange={(e) => setIds({ ...ids, code: e.target.value })} className={`${field} ltr`} maxLength={4} />
              {!!ids.code.trim() && !validCarrierCode(ids.code) && <span className="mt-1 block text-[12px] text-bad">{tx("2 to 4 letters", "من 2 إلى 4 أحرف")}</span>}</div>
          </div>
        )}
      </Modal>
      <SignDrawer open={sign} onClose={() => setSign(false)} title={title} act={{ name: "addPaper", subject: type }}
        fields={[{ label: tx("Document", "المستند"), value: name }, { label: tx("File", "الملف"), value: file?.name ?? "" }, ...(entered?.number ? [{ label: tx("Number", "الرقم"), value: entered.number }] : []), ...(changed.name ? [{ label: tx("Legal name", "الاسم القانوني"), value: changed.name }] : []), ...(changed.address ? [{ label: tx("Registered address", "العنوان المسجّل"), value: changed.address }] : []), ...(changed.bic ? [{ label: "BIC", value: changed.bic, mono: true }] : []), ...(changed.lei ? [{ label: "LEI", value: changed.lei, mono: true }] : []), ...(changed.code ? [{ label: tx("Carrier code", "رمز الناقل"), value: changed.code, mono: true }] : []), ...(changed.signatories?.length ? [{ label: tx("Authorised to sign", "المفوضون بالتوقيع"), value: changed.signatories.join(", ") }] : []), { label: tx("Company", "الشركة"), value: L(me.org.name) }]}
        onSigned={async () => {
          const out = entered ? entryOut(entered) : undefined;
          if (LIVE && file?.sha256 && out) await addPaper(me.actor, type, { name: file.name, size: file.size ?? 0, sha256: file.sha256, mime: file.mime }, out, ...(Object.keys(changed).length ? [changed] : []));
          // the demo's paper: its file's name, kept with it (the demo holds no bytes)
          else if (!LIVE && !isNew) await renewPaper(me.actor, type, file ? { name: file.name, size: file.size ?? 48_000 } : undefined, out, ...(Object.keys(changed).length ? [changed] : []));
          else if (!LIVE) await addPaper(me.actor, type, file ? { name: file.name, size: file.size ?? 48_000 } : undefined, out, ...(Object.keys(changed).length ? [changed] : []));
          onClose();
        }} />
    </>
  );
}
