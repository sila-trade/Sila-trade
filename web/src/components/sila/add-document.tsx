"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ChevronRight, FileUp, Sparkles } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { isOpen, partiesOf, cmpDate } from "@/lib/sila/engine";
import { extrasFor, type FileRole, GENERAL, LIBRARY } from "@/lib/sila/library";
import type { Me } from "@/lib/sila/me";
import { addDocument } from "@/lib/sila/store";
import type { Doc, DocType, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, Modal } from "../ui";
import { ItemBadge, rel, submitOpen, submitWhy, useNow, useTx } from "./bits";
import { LIVE } from "@/lib/mode";
import { uploadChosen, uploadTrouble } from "@/lib/live/state";
import type { Entered } from "@/lib/sila/actions";
import type { DocFile } from "@/lib/sila/types";
import { AutofillForm, autofillWidth, useAutofill } from "./autofill";
import { entryOut, entryProblem, fileCodes, lawMissing, startEntry } from "./entry";
import { lawRequires } from "@/lib/sila/agency";
import { sharedWith } from "./release";
import { lowerFirst } from "@/lib/i18n";

/** The role the signed-in company plays on this file, if it adds documents to it. */
function roleOn(s: Shipment, me: Me): FileRole | undefined {
  if (me.ws === "broker") return "broker";
  if (s.importer === me.org.id) return "importer";
  if (s.exporter === me.org.id) return "exporter";
  if (s.forwarder === me.org.id) return "forwarder";
  return undefined;
}

/**
 * Add a document to a shipment file, starting from what the company owes on it: its open checklist items (submitted
 * through their own step), then the documents its role adds itself for this transport, goods, terms and stage, then a
 * covering letter, note, verified copy or anything else. Title documents arrive by transfer, so none is offered here.
 */
/** `replace`: a document the company added before, to send a new version of (it opens straight on its type). `send`: a
 * document of one type that goes by its own command (a bank's advice), opened straight on that type. */
export type SendAs = { type: DocType; act: string; title: string; /** the document as this file names it, and what it is, where the type's own words don't fit */ name?: string; about?: string; fields: { label: string; value: string; mono?: boolean }[]; run: (file?: DocFile, entered?: Entered) => void };
export function AddDocument({ s, me, open, onClose, onSubmit, replace, send }: { s: Shipment; me: Me; open: boolean; onClose: () => void; onSubmit?: (key: string) => void; replace?: Doc; send?: SendAs }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const role = roleOn(s, me);
  const owed = s.checklist.filter((i) => i.owner === me.org.id && isOpen(i)).sort((a, c) => cmpDate(a.dueAt, c.dueAt));
  const extras = role ? extrasFor(s, role, now) : [];
  const general = LIBRARY.filter((e) => GENERAL.includes(e.type));
  const [type, setType] = useState<DocType | "">(replace?.type ?? send?.type ?? "");
  const [file, setFile] = useState<DocFile | null>(null);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState<Entered | null>(null);
  const auto = useAutofill();
  const [uploading, setUploading] = useState<"no" | "yes" | "failed">("no");
  const [trouble, setTrouble] = useState("");
  const [sign, setSign] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const entry = LIBRARY.find((e) => e.type === type);
  const reset = () => { setType(replace?.type ?? send?.type ?? ""); setFile(null); setReady(false); setEntered(null); setUploading("no"); };
  const close = () => { reset(); setSign(false); onClose(); };
  // a new version, or a document of one type, has no list to go back to
  const back = replace || send ? close : reset;
  const heading = "text-[13px] font-semibold text-fg";
  // what the law asks this document to state on this file: the form stars it, and won't sign while it's empty
  const law = LIVE && entry && entered ? lawRequires(me.st, s, entry.type, entered) : [];
  const entryWrong = LIVE && entry && ready ? (entered ? entryProblem(entry.type, entered, tx, fileCodes(s), me.org.id === s.exporter, s.payment) ?? (lawMissing(entered, law).length ? tx("Fill the fields marked red.", "املؤوا الحقول المعلّمة بالأحمر.") : null) : null) : null;

  return (
    <>
      <Modal open={open && !sign} onClose={close} wide={LIVE && ready ? autofillWidth(auto) : false} title={send ? send.title : replace ? tx(`New version · ${docOn(s, replace.type).en}`, `إصدار جديد · ${docOn(s, replace.type).ar}`) : tx("Add a document", "إضافة مستند")}
        footer={entry ? <>
          {entryWrong && <span className="me-auto self-center text-[12px] text-muted">{entryWrong}</span>}
          <button onClick={back} className={btn.ghost}>{send ? tx("Cancel", "إلغاء") : tx("Back", "رجوع")}</button>
          <button disabled={!ready || (LIVE && (!entered || !!entryWrong))} onClick={() => setSign(true)} className={btn.primary}>{send ? tx("Review and sign", "راجعوا ووقّعوا") : tx("Sign and add to the file", "وقّعوا وأضيفوا إلى الملف")}</button>
        </> : <button onClick={close} className={btn.ghost}>{tx("Close", "إغلاق")}</button>}>
        {!entry ? (
          <div className="space-y-6">
            {onSubmit && (
              <section>
                <h3 className={heading}>{tx("Still needed from you", "ما زال مطلوباً منكم")}<span className="ms-1.5 font-normal tabular-nums text-faint">{owed.length}</span></h3>
                {owed.length ? (
                  <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
                    {owed.map((it) => (
                      <li key={it.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5">
                        <span className="min-w-0 flex-1 basis-44">
                          <span className="block text-[13px] font-medium">{L(it.label)}</span>
                          <span className="block text-[12px] text-muted">{tx("Due", "الموعد")} {fmtDate(it.dueAt, lang)} · {rel(it.dueAt, lang)}</span>
                        </span>
                        <ItemBadge it={it} />
                        {submitWhy(me.st, s, me.actor, it)
                          ? <span className="basis-full text-[12px] text-muted">{L(submitWhy(me.st, s, me.actor, it)!)}</span>
                          : <>
                            <button onClick={() => { close(); onSubmit(it.key); }} className={cx(submitOpen(me.st, s, me.actor, it).length ? btn.secondary : btn.primary, "px-3 py-1.5 text-[12.5px]")}>
                              {it.state === "needs_correction" ? tx("Send a correction", "أرسلوا التصحيح") : tx("Submit", "قدّموا")}
                            </button>
                            {/* what it usually waits for: sending it now is the sender's call */}
                            {submitOpen(me.st, s, me.actor, it)[0] && <span className="basis-full text-[12px] text-muted">{L(submitOpen(me.st, s, me.actor, it)[0].reason)}</span>}
                          </>}
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-1 text-[12.5px] text-muted">{tx("Nothing on the checklist is waiting on you.", "لا شيء في القائمة بانتظاركم.")}</p>}
              </section>
            )}
            {extras.length > 0 && (
              <section>
                <h3 className={heading}>{tx("Also for this shipment", "أيضاً لهذه الشحنة")}</h3>
                <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
                  {extras.map((e) => (
                    <li key={e.type}>
                      <button onClick={() => setType(e.type)} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-start hover:bg-surface-2">
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium">{L(e.name)}</span>
                          <span className="line-clamp-1 block text-[12px] text-muted">{L(e.desc)}</span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-faint rtl:-scale-x-100" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h3 className={heading}>{tx("Something else", "مستند آخر")}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {general.map((e) => <button key={e.type} onClick={() => setType(e.type)} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{L(e.name)}</button>)}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-4">
            {!replace && !send && <button onClick={back} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text"><ArrowLeft className="size-3.5 rtl:-scale-x-100" />{tx("All documents", "كل المستندات")}</button>}
            <div>
              <h3 className="text-[15px] font-semibold">{send?.name ?? L(entry.name)}</h3>
              <p className="mt-1 text-[12.5px] text-muted">{replace ? tx(`Replaces ${replace.number} (version ${replace.version}). Whoever had it gets the new one.`, `يحلّ محل ${replace.number} (الإصدار ${replace.version}). يصل الجديد إلى من كان لديه السابق.`) : send?.about ?? L(entry.desc)}</p>
              {entry.kuwait && <p className="mt-1 text-[12.5px] text-muted">{L(entry.kuwait)}</p>}
            </div>
            {ready && LIVE && entered ? (
              <AutofillForm a={auto} type={entry.type} value={entered} onChange={setEntered} s={s} st={me.st} law={law} by={me.org.id} parties={partiesOf(s).map((id) => ({ id, name: me.st.orgs[id]?.name.en ?? "" }))} />
            ) : ready ? (
              <div className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]">
                <span className="font-medium">{file?.name ?? tx(`Example ${lowerFirst(L(docOn(s, entry.type)))}`, `${L(docOn(s, entry.type))} (مثال)`)}</span>
                <span className="block text-[12px] text-muted">{tx("Ready to sign.", "جاهز للتوقيع.")}</span>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{tx("Choose the file", "اختاروا الملف")}</button>
                {!LIVE && <button onClick={() => { setFile(null); setReady(true); }} className={btn.secondary}><Sparkles className="size-4" />{tx("Use an example document", "استخدموا مستنداً مثالاً")}</button>}
                {uploading === "yes" && <span className="self-center text-[12.5px] text-muted">{tx("Uploading…", "جارٍ الرفع…")}</span>}
                {uploading === "failed" && <span role="alert" className="text-[12.5px] text-bad sm:col-span-2">{trouble}</span>}
                <input ref={input} type="file" multiple className="hidden" accept={LIVE ? ".pdf,image/*" : ".pdf,image/*,.xml,.json"} onChange={async (e) => {
                  const fs = Array.from(e.target.files ?? []);
                  e.target.value = "";
                  if (!fs.length) return;
                  if (!LIVE) { setFile({ name: fs.length > 1 ? tx(`${fs.length} pages`, `${fs.length} صفحات`) : fs[0].name, size: fs.reduce((n, f) => n + f.size, 0) }); setReady(true); return; }
                  setUploading("yes"); setTrouble("");
                  try {
                    const { file: f, up } = await uploadChosen(fs), start = startEntry(entry.type, s, me.st, me.org.id);
                    auto.begin(f, up.sha256, entry.type);
                    setFile(up); setEntered(start);
                    setReady(true); setUploading("no");
                  } catch (e) { setTrouble(uploadTrouble(fs, tx, e)); setUploading("failed"); }
                }} />
              </div>
            )}
          </div>
        )}
      </Modal>
      {entry && (
        <SignDrawer open={sign} onClose={() => setSign(false)} tone="company" act={{ name: send?.act ?? "addDocument", subject: s.id }} certify
          title={send?.title ?? tx(`${docOn(s, entry.type).en} for ${s.id}`, `${docOn(s, entry.type).ar} للملف ${s.id}`)}
          fields={send ? [...send.fields, ...(LIVE && entered?.number ? [{ label: tx("Its number", "رقمه"), value: entered.number, mono: true }] : []),
            // a bank's request: what it asks, and by when, as signed
            ...(LIVE && entry.type === "BANKADV" && entered?.total && entered.currency ? [{ label: tx("Amount", "المبلغ"), value: `${entered.currency} ${Number(entered.total).toLocaleString("en-GB", { maximumFractionDigits: 3 })}`, mono: true }] : []),
            ...(LIVE && entry.type === "BANKADV" && entered?.validUntil ? [{ label: tx("By", "بحلول"), value: fmtDate(entered.validUntil, lang) }] : [])]
            : [{ label: tx("Document", "المستند"), value: L(docOn(s, entry.type)) }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Into the file of", "إلى ملف"), value: L(me.st.orgs[s.importer].short) }, ...sharedWith(me, s, entry.type, L, tx)]}
          confirmLabel={send ? tx("Sign and send", "وقّعوا وأرسلوا") : tx("Sign and add", "وقّعوا وأضيفوا")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }}
          onSigned={() => { const out = LIVE && entered ? entryOut(entered, entry.type, s.payment) : undefined; if (send) send.run(file ?? undefined, out); else addDocument(me.actor, s.id, entry.type, file ?? undefined, out, replace?.id); close(); }} />
      )}
    </>
  );
}
