"use client";
import { clock } from "@/lib/sila/env";
import type { Bi } from "@/lib/i18n";
import { useRef, useState } from "react";
import { FileUp, Sparkles } from "lucide-react";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, field, label as labelCls, Modal, Select, Btn } from "../ui";
import { useSay, useTx } from "./bits";
import { AutofillForm, autofillWidth, useAutofill } from "./autofill";
import { entryOut, entryProblem } from "./entry";
import { LIVE } from "@/lib/mode";
import { uploadChosen, uploadTrouble } from "@/lib/live/state";
import { byLink, type Entered, type PaperDetails } from "@/lib/sila/actions";
import { DOC } from "@/lib/sila/catalog";
import { NAMES_SIGNERS, paperBasis, PAPER_ISSUER, paperIssuer, validBic, validCarrierCode, validLei } from "@/lib/sila/parties";
import { Cites } from "./law";
import type { Me } from "@/lib/sila/me";
import { addPaper, renewPaper, takePaperNumber, type Args } from "@/lib/sila/store";
import type { CarrierProvider, DocType } from "@/lib/sila/types";
import { newPaperWords, pagesWords } from "@/lib/sila/upload-words";
import { paperReplacesWords } from "@/lib/sila/account-words";
import { paperNumberDiffersWords } from "@/lib/sila/org-words";
import { paperNumberDiffers } from "@/lib/sila/review";
import { usesPaperNumber } from "@/lib/sila/policy";
import { T_PAPER_UPLOAD_UI } from "@/lib/sila/trade-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { SUBMIT_UI } from "@/lib/sila/doc-ui";
import { listIn } from "@/lib/i18n";
import { TEXT_MAX } from "@/lib/sila/types";

/** The paper as the demo's example states it: the number the company registered with, its issuer and a year's validity. */
function example(me: Me, type: DocType): Entered {
  const ids = me.org.ids;
  const n = (len: number) => String(Math.abs([...`${me.org.id}${type}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 10 ** len).padStart(len, "0");
  const number = type === "CR" ? ids.cr || `CR ${n(6)}` : type === "IL" ? ids.importLicence || `IL-2026-${n(6)}` : type === "CBL" ? ids.brokerLicence || `CB-${n(4)}`
    : type === "SIG" ? `SA-2026-${n(5)}` : type === "KCCI" ? `KCCI-M-${n(6)}` : `${type}-${n(5)}`;
  const years = PAPER_ISSUER[type]?.years;
  return { number, date: new Date(clock()).toISOString(), holder: me.org.id, issuingBody: paperIssuer(type)?.en, ...(years ? { validUntil: new Date(clock() + years * 365 * 864e5).toISOString() } : {}) };
}

/**
 * Giving one of the company's papers: its file (read into its fields in the real product, the sender confirming
 * them), then the company's signature. A paper given before is replaced, the old one kept on the record.
 */
export function PaperUpload({ me, type, onClose }: { me: Me; type: DocType; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const st = me.st;
  const [file, setFile] = useState<{ name: string; size?: number; sha256?: string; mime?: string } | null>(null);
  const [entered, setEntered] = useState<Entered | null>(null);
  const auto = useAutofill();
  const [failed, setFailed] = useState<Bi | null>(null);
  const [sign, setSign] = useState(false);
  // a commercial registration states the company's legal name and address: given with it, as it states them
  const [det, setDet] = useState<PaperDetails>({ name: me.org.name.en, address: me.org.city.en });
  // a bank's licence comes with its BIC and LEI, a carrier's terms with its carrier code
  const [ids, setIds] = useState({ bic: me.org.ids.bic ?? "", lei: me.org.ids.lei ?? "", code: me.org.carrier?.code ?? "", provider: me.org.carrier?.provider ?? "SMDG" as CarrierProvider });
  // a company that works from request links names who signs for it: its signer on a link picks one of them
  const asksNames = NAMES_SIGNERS.includes(type) && byLink(st, me.org.id);
  const [signers, setSigners] = useState((me.org.signatories ?? []).join("\n"));
  const names = [...new Set(signers.split("\n").map((n) => n.trim().replace(/\s+/g, " ")).filter(Boolean))];
  const namesWrong = asksNames && (!names.length || names.some((n) => n.length < 3));
  const changed: PaperDetails = asksNames ? { signatories: names } : type === "CR" ? { ...(det.name?.trim() && det.name.trim() !== me.org.name.en ? { name: det.name.trim() } : {}), ...(det.address?.trim() && det.address.trim() !== me.org.city.en ? { address: det.address.trim() } : {}) }
    : type === "BANKLIC" ? { bic: ids.bic.trim().toUpperCase(), ...(ids.lei.trim() ? { lei: ids.lei.trim().toUpperCase() } : {}) }
    : type === "CARRIAGE" ? { code: ids.code.trim().toUpperCase(), provider: ids.provider } : {};
  const idsWrong = type === "BANKLIC" ? !validBic(ids.bic) || (!!ids.lei.trim() && !validLei(ids.lei)) : type === "CARRIAGE" ? !validCarrierCode(ids.code, ids.provider) : false;
  const input = useRef<HTMLInputElement>(null);
  const cur = st.papers.find((p) => p.org === me.org.id && p.type === type);
  // a paper registered by its number only is waiting for the paper itself
  const isNew = !cur || !st.docs[cur.doc]?.file;
  // live: the paper as it is signed and sent, with its uploaded file and what was read of it
  const out = entered ? entryOut(entered) : undefined;
  const sending: Args<"addPaper"> | undefined = LIVE && file?.sha256 && out ? (Object.keys(changed).length ? [type, { name: file.name, size: file.size ?? 0, sha256: file.sha256, mime: file.mime }, out, changed] : [type, { name: file.name, size: file.size ?? 0, sha256: file.sha256, mime: file.mime }, out]) : undefined;
  const name = L(DOC[type].name);
  const entryWrong = LIVE && file ? (entered ? entryProblem(type, entered, tx) : null) : null;
  // (the number typed or read against the one registered: said before it is added, the reviewer's same check; t1-02)
  const differs = file && entered?.number ? paperNumberDiffers(me.org, type, entered.number) : undefined;
  const title = isNew ? name : say(newPaperWords(type));
  return (
    <>
      <Modal open={!sign} onClose={onClose} wide={file && LIVE ? autofillWidth(auto) : false} title={title}
        footer={<><button onClick={onClose} className={btn.ghost}>{say(UI.cancel)}</button><Btn wait={(entryWrong || (file && (idsWrong || namesWrong))) ? entryWrong ?? (namesWrong ? say(T_PAPER_UPLOAD_UI.nameWhoItAuthorisesTo) : type === "BANKLIC" ? say(T_PAPER_UPLOAD_UI.giveTheBankSBic) : say(T_PAPER_UPLOAD_UI.giveTheCarrierCode)) : needOf([[!file, SUBMIT_UI.chooseTheFileFirst, "said"]])} busy={!!file && LIVE && !entered} onClick={() => setSign(true)} className={btn.primary}>{isNew ? say(T_PAPER_UPLOAD_UI.signAndAdd) : say(T_PAPER_UPLOAD_UI.signAndReplace)}</Btn></>}>
        {paperBasis(type, me.org) && <p className="mb-2 text-[12px] text-muted">{say(T_PAPER_UPLOAD_UI.askedUnder)} <Cites cs={paperBasis(type, me.org)!} /></p>}
        <p className="text-[13px] text-muted">{isNew ? say(T_PAPER_UPLOAD_UI.silaSReviewerChecksIt) : L(paperReplacesWords(me.org.kind))}</p>
        {file && LIVE && entered ? (
          <div className="mt-4"><AutofillForm a={auto} type={type} value={entered} onChange={(read) => {
            // a banking licence's BIC, read by Autofill, goes to the bank's code below
            const { bic, ...e } = read as Entered & { bic?: string };
            if (type === "BANKLIC" && bic && !ids.bic.trim()) setIds((x) => ({ ...x, bic }));
            setEntered(e);
          }} st={st} parties={[]} />
          {differs && <div role="status" className="mt-2 text-[12.5px] text-warn"><p>{say(paperNumberDiffersWords(entered.number!, differs))}</p>
            {/* (the owner's decision 9: one press takes the paper's number, before Sila verifies the company; FC-01) */}
            {usesPaperNumber(me.st, me.actor) && (type === "CR" || type === "IL" || type === "CBL") && <button onClick={() => takePaperNumber(me.actor, type, entered.number!)} className={cx(btn.secondary, "mt-1.5 px-3 py-1.5")}>{say(T_PAPER_UPLOAD_UI.useThePaperSNumber)}</button>}</div>}</div>
        ) : file ? (
          <div className="mt-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]"><span className="font-medium">{file.name}</span><span className="block text-[12px] text-muted">{say(T_PAPER_UPLOAD_UI.readyToSign)}</span></div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{say(T_PAPER_UPLOAD_UI.chooseTheFile)}</button>
            {!LIVE && <button onClick={() => { setFile({ name: `${DOC[type].name.en}.pdf` }); setEntered(example(me, type)); }} className={btn.secondary}><Sparkles className="size-4" />{say(T_PAPER_UPLOAD_UI.useAnExampleDocument)}</button>}
            {failed && <span role="alert" className="text-[12.5px] text-bad sm:col-span-2">{say(failed)}</span>}
            <input ref={input} type="file" multiple className="hidden" accept=".pdf,image/*" onChange={async (e) => {
              const fs = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (!fs.length) return;
              if (!LIVE) { setFile({ name: fs.length > 1 ? say(pagesWords(fs.length)) : fs[0].name }); setEntered(example(me, type)); return; }
              setFailed(null);
              try {
                const { file: f, up } = await uploadChosen(fs);
                // the paper's fields start empty: only what the paper states goes in, typed or read by Autofill (what the
                // company registered is compared with it afterwards, never put in its place)
                const start: Entered = { number: "", date: "", holder: me.org.id, validUntil: "", issuingBody: "" };
                auto.begin(f, up.sha256, type);
                setEntered(start); setFile(up);
              } catch (e) { setFailed(uploadTrouble(fs, e)); }
            }} />
          </div>
        )}
        {file && type === "CR" && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label htmlFor="p-name" className={labelCls}>{say(T_PAPER_UPLOAD_UI.legalNameAsOnIt)}</label><input maxLength={TEXT_MAX.name} id="p-name" value={det.name ?? ""} onChange={(e) => setDet({ ...det, name: e.target.value })} className={field} /></div>
            <div className="sm:col-span-2"><label htmlFor="p-address" className={labelCls}>{say(T_PAPER_UPLOAD_UI.registeredAddressAsOnIt)}</label><input maxLength={TEXT_MAX.name} id="p-address" value={det.address ?? ""} onChange={(e) => setDet({ ...det, address: e.target.value })} className={field} /></div>
          </div>
        )}
        {file && asksNames && (
          <div className="mt-4">
            <label htmlFor="p-signatories" className={labelCls}>{say(T_PAPER_UPLOAD_UI.whoItAuthorisesToSign)}</label>
            <textarea maxLength={TEXT_MAX.text} id="p-signatories" rows={3} value={signers} onChange={(e) => setSigners(e.target.value)} className={field} />
            <span className="mt-1 block text-[12px] text-muted">{say(T_PAPER_UPLOAD_UI.onYourLinksThePerson)}</span>
          </div>
        )}
        {file && type === "BANKLIC" && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="p-bic" className={labelCls}>{say(T_PAPER_UPLOAD_UI.bicSwiftCode)}</label><input id="p-bic" value={ids.bic} onChange={(e) => setIds({ ...ids, bic: e.target.value })} className={`${field} ltr`} maxLength={TEXT_MAX.bic} />
              {!!ids.bic.trim() && !validBic(ids.bic) && <span className="mt-1 block text-[12px] text-bad">{say(T_PAPER_UPLOAD_UI.asOnTheLicence4)}</span>}</div>
            <div><label htmlFor="p-lei" className={labelCls}>{say(T_PAPER_UPLOAD_UI.leiIfItHasOne)}</label><input id="p-lei" value={ids.lei} onChange={(e) => setIds({ ...ids, lei: e.target.value })} className={`${field} ltr`} maxLength={TEXT_MAX.code} />
              {!!ids.lei.trim() && !validLei(ids.lei) && <span className="mt-1 block text-[12px] text-bad">{say(T_PAPER_UPLOAD_UI.notAValidLei)}</span>}</div>
          </div>
        )}
        {file && type === "CARRIAGE" && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="p-prov" className={labelCls}>{say(T_PAPER_UPLOAD_UI.youCarryAs)}</label>
              <Select id="p-prov" value={ids.provider} onChange={(e) => setIds({ ...ids, provider: e.target.value as CarrierProvider })} className={field}>
                <option value="SMDG">{say(T_PAPER_UPLOAD_UI.aShippingLineSmdgCode)}</option>
                <option value="NMFTA">{say(T_PAPER_UPLOAD_UI.aCarrierWithoutItsOwn)}</option>
                <option value="IATA">{say(T_PAPER_UPLOAD_UI.anAirlineIataCode)}</option>
              </Select></div>
            <div><label htmlFor="p-code" className={labelCls}>{say(T_PAPER_UPLOAD_UI.carrierCode)}</label><input id="p-code" value={ids.code} onChange={(e) => setIds({ ...ids, code: e.target.value })} className={`${field} ltr`} maxLength={TEXT_MAX.carrierCode} />
              {!!ids.code.trim() && !validCarrierCode(ids.code, ids.provider) && <span className="mt-1 block text-[12px] text-bad">{say(T_PAPER_UPLOAD_UI.n2To4Letters)}</span>}</div>
          </div>
        )}
      </Modal>
      <SignDrawer open={sign} onClose={() => setSign(false)} title={title} act={{ name: "addPaper", args: sending ?? [type, undefined, out] }}
        fields={[{ label: say(T_PAPER_UPLOAD_UI.document), value: name }, { label: say(T_PAPER_UPLOAD_UI.file), value: file?.name ?? "" }, ...(entered?.number ? [{ label: say(T_PAPER_UPLOAD_UI.number), value: entered.number }] : []), ...(changed.name ? [{ label: say(T_PAPER_UPLOAD_UI.legalName), value: changed.name }] : []), ...(changed.address ? [{ label: say(T_PAPER_UPLOAD_UI.registeredAddress), value: changed.address }] : []), ...(changed.bic ? [{ label: "BIC", value: changed.bic, mono: true }] : []), ...(changed.lei ? [{ label: "LEI", value: changed.lei, mono: true }] : []), ...(changed.code ? [{ label: say(T_PAPER_UPLOAD_UI.carrierCode), value: changed.code, mono: true }] : []), ...(changed.signatories?.length ? [{ label: say(T_PAPER_UPLOAD_UI.authorisedToSign), value: listIn(changed.signatories, "en", { and: false }) }] : []), { label: say(UI.company), value: L(me.org.name) }]}
        onSigned={async (a) => {
          // (closed only once Sila took it: a refusal keeps the paper and what was read of it; audit DEF-007)
          const ok = LIVE && sending ? await addPaper(me.actor, ...a)
            // the demo's paper: its file's name, kept with it (the demo holds no bytes)
            : !LIVE && !isNew ? await renewPaper(me.actor, type, file ? { name: file.name, size: file.size ?? 48_000 } : undefined, out, ...(Object.keys(changed).length ? [changed] : []))
            : !LIVE ? await addPaper(me.actor, type, file ? { name: file.name, size: file.size ?? 48_000 } : undefined, out, ...(Object.keys(changed).length ? [changed] : [])) : true;
          if (ok) onClose();
        }} />
    </>
  );
}
