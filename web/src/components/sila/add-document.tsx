"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ChevronRight, FileUp, Sparkles } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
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
import { uploadFile } from "@/lib/live/state";
import type { Entered } from "@/lib/sila/actions";
import type { DocFile } from "@/lib/sila/types";
import { EntryFields, entryOut, entryProblem, startEntry } from "./entry";
import { readForForm, withReading } from "@/lib/live/reader";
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
/** `replace`: a document the company added before, to send a new version of (it opens straight on its type). */
export function AddDocument({ s, me, open, onClose, onSubmit, replace }: { s: Shipment; me: Me; open: boolean; onClose: () => void; onSubmit?: (key: string) => void; replace?: Doc }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const role = roleOn(s, me);
  const owed = s.checklist.filter((i) => i.owner === me.org.id && isOpen(i)).sort((a, c) => cmpDate(a.dueAt, c.dueAt));
  const extras = role ? extrasFor(s, role, now) : [];
  const general = LIBRARY.filter((e) => GENERAL.includes(e.type));
  const [type, setType] = useState<DocType | "">(replace?.type ?? "");
  const [file, setFile] = useState<DocFile | null>(null);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState<Entered | null>(null);
  const [doubt, setDoubt] = useState<string[] | null>(null);
  const [uploading, setUploading] = useState<"no" | "yes" | "failed">("no");
  const [sign, setSign] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const entry = LIBRARY.find((e) => e.type === type);
  const reset = () => { setType(replace?.type ?? ""); setFile(null); setReady(false); setEntered(null); setUploading("no"); };
  const close = () => { reset(); setSign(false); onClose(); };
  // a new version has no list to go back to
  const back = replace ? close : reset;
  const heading = "text-[13px] font-semibold text-fg";
  const entryWrong = LIVE && entry && ready ? (entered ? entryProblem(entry.type, entered, tx) : null) : null;

  return (
    <>
      <Modal open={open && !sign} onClose={close} wide={LIVE && ready} title={replace ? tx(`New version · ${DOC[replace.type].name.en}`, `إصدار جديد · ${DOC[replace.type].name.ar}`) : tx("Add a document", "إضافة مستند")}
        footer={entry ? <>
          {entryWrong && <span className="me-auto self-center text-[12px] text-muted">{entryWrong}</span>}
          <button onClick={back} className={btn.ghost}>{tx("Back", "رجوع")}</button>
          <button disabled={!ready || (LIVE && (!entered || !!entryWrong))} onClick={() => setSign(true)} className={btn.primary}>{tx("Sign and add to the file", "وقّع وأضف إلى الملف")}</button>
        </> : <button onClick={close} className={btn.ghost}>{tx("Close", "إغلاق")}</button>}>
        {!entry ? (
          <div className="space-y-6">
            {onSubmit && (
              <section>
                <h3 className={heading}>{tx("Still needed from you", "ما زال مطلوباً منك")}<span className="ms-1.5 font-normal tabular-nums text-faint">{owed.length}</span></h3>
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
                              {it.state === "needs_correction" ? tx("Send a correction", "أرسل التصحيح") : tx("Submit", "قدّم")}
                            </button>
                            {/* what it usually waits for: sending it now is the sender's call */}
                            {submitOpen(me.st, s, me.actor, it)[0] && <span className="basis-full text-[12px] text-muted">{L(submitOpen(me.st, s, me.actor, it)[0].reason)}</span>}
                          </>}
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-1 text-[12.5px] text-muted">{tx("Nothing on the checklist is waiting on you.", "لا شيء في القائمة بانتظارك.")}</p>}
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
            {!replace && <button onClick={back} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text"><ArrowLeft className="size-3.5 rtl:-scale-x-100" />{tx("All documents", "كل المستندات")}</button>}
            <div>
              <h3 className="text-[15px] font-semibold">{L(entry.name)}</h3>
              <p className="mt-1 text-[12.5px] text-muted">{replace ? tx(`Replaces ${replace.number} (version ${replace.version}). Whoever had it gets the new one.`, `يحلّ محل ${replace.number} (الإصدار ${replace.version}). يصل الجديد إلى من كان لديه السابق.`) : L(entry.desc)}</p>
              {entry.kuwait && <p className="mt-1 text-[12.5px] text-muted">{L(entry.kuwait)}</p>}
            </div>
            {ready && LIVE && entered ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px] font-medium">{file?.name}</div>
                {doubt && <p className="mb-2 text-[12px] text-muted">{tx("Sila read it: check every field against the document.", "قرأته صلة: راجع كل حقل مقابل المستند.")}</p>}
                <EntryFields type={entry.type} value={entered} onChange={setEntered} s={s} st={me.st} doubt={doubt ?? []} />
              </div>
            ) : ready ? (
              <div className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]">
                <span className="font-medium">{file?.name ?? tx(`Example ${lowerFirst(L(DOC[entry.type].name))}`, `${L(DOC[entry.type].name)} (مثال)`)}</span>
                <span className="block text-[12px] text-muted">{tx("Ready to sign.", "جاهز للتوقيع.")}</span>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{tx("Choose the file", "اختر الملف")}</button>
                {!LIVE && <button onClick={() => { setFile(null); setReady(true); }} className={btn.secondary}><Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}</button>}
                {uploading === "yes" && <span className="self-center text-[12.5px] text-muted">{tx("Uploading…", "جارٍ الرفع…")}</span>}
                {uploading === "failed" && <span role="alert" className="text-[12.5px] text-bad sm:col-span-2">{tx("That file couldn't be uploaded. Use a PDF or a photo under 25 MB.", "تعذّر رفع الملف. استخدم PDF أو صورة أقل من 25 ميغابايت.")}</span>}
                <input ref={input} type="file" className="hidden" accept={LIVE ? ".pdf,image/*" : ".pdf,image/*,.xml,.json"} onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (!LIVE) { setFile({ name: f.name, size: f.size }); setReady(true); return; }
                  setUploading("yes");
                  try {
                    const up = await uploadFile(f), start = startEntry(entry.type, s, me.st, me.org.id);
                    const read = up.sha256 ? withReading(start, await readForForm(up.sha256, entry.type), partiesOf(s).map((id) => ({ id, name: me.st.orgs[id]?.name.en ?? "" }))) : null;
                    setFile(up); setEntered(read?.entered ?? start); setDoubt(read ? read.doubt : null);
                    setReady(true); setUploading("no");
                  } catch { setUploading("failed"); }
                }} />
              </div>
            )}
          </div>
        )}
      </Modal>
      {entry && (
        <SignDrawer open={sign} onClose={() => setSign(false)} tone={me.ws === "broker" ? "broker" : "company"}
          title={tx(`${DOC[entry.type].name.en} for ${s.id}`, `${DOC[entry.type].name.ar} للملف ${s.id}`)}
          fields={[{ label: tx("Document", "المستند"), value: L(DOC[entry.type].name) }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Into the file of", "إلى ملف"), value: L(me.st.orgs[s.importer].short) }, ...sharedWith(me, s, entry.type, L, tx)]}
          confirmLabel={tx("Sign and add", "وقّع وأضف")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name, unnamed: me.person.unnamed }}
          onSigned={() => { addDocument(me.actor, s.id, entry.type, file ?? undefined, LIVE && entered ? entryOut(entered) : undefined, replace?.id); close(); }} />
      )}
    </>
  );
}
