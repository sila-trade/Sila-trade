"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, FileUp, Sparkles } from "lucide-react";
import { DOC } from "@/lib/sila/catalog";
import { FAMILIES, FAMILY, HANDLING, LIBRARY } from "@/lib/sila/library";
import type { Me } from "@/lib/sila/me";
import { addDocument } from "@/lib/sila/store";
import type { DocType, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { SignDrawer } from "../sign-drawer";
import { btn, field, label, Modal } from "../ui";
import { useTx } from "./bits";

/**
 * Add any document from the library to a shipment file, outside the checklist (research/08 §2.1).
 * Title documents arrive by transfer, and checklist documents through their checklist item, so neither is offered here.
 */
export function AddDocument({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const onChecklist = new Set<DocType>(s.checklist.map((i) => i.type));
  const options = LIBRARY.filter((e) => e.handling !== "title" && !e.later && !onChecklist.has(e.type));
  const [type, setType] = useState<DocType | "">("");
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [sign, setSign] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const entry = options.find((e) => e.type === type);
  const close = () => { setType(""); setFile(null); setReady(false); setSign(false); onClose(); };

  return (
    <>
      <Modal open={open && !sign} onClose={close} title={tx("Add a document", "إضافة مستند")}
        footer={<>
          <button onClick={close} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!type || !ready} onClick={() => setSign(true)} className={btn.primary}>{tx("Sign and add to the file", "وقّع وأضف إلى الملف")}</button>
        </>}>
        <div className="space-y-4">
          <p className="text-[13px] text-muted">{tx(`Anything else this shipment needs, signed by ${L(me.org.short)} and visible to everyone on the file. Documents on the checklist are submitted from their checklist item.`, `أي مستند آخر تحتاجه الشحنة، بتوقيع ${L(me.org.short)} ومرئي لكل أطراف الملف. مستندات القائمة تُقدَّم من بندها في القائمة.`)}</p>
          <div>
            <label className={label}>{tx("Document type", "نوع المستند")}</label>
            <select value={type} onChange={(e) => setType(e.target.value as DocType)} className={field}>
              <option value="">{tx("Choose a document type", "اختر نوع المستند")}</option>
              {FAMILIES.map((f) => {
                const list = options.filter((e) => e.family === f);
                return list.length ? <optgroup key={f} label={L(FAMILY[f].name)}>{list.map((e) => <option key={e.type} value={e.type}>{L(e.name)}</option>)}</optgroup> : null;
              })}
            </select>
            {entry && <p className="mt-2 text-[12.5px] text-muted">{L(entry.desc)} <span className="text-faint">{L(HANDLING[entry.handling].name)}.</span></p>}
          </div>
          {type && (
            ready ? (
              <div className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13px]">
                <span className="font-medium">{file?.name ?? tx(`Example ${L(DOC[type].name).toLowerCase()}`, `${L(DOC[type].name)} مثال`)}</span>
                <span className="block text-[12px] text-muted">{tx("Ready to sign. It is fingerprinted when you sign; nothing sent can be changed.", "جاهز للتوقيع. يُبصم عند التوقيع ولا يمكن تعديل ما يُرسل.")}</span>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <button onClick={() => input.current?.click()} className={btn.secondary}><FileUp className="size-4" />{tx("Choose the file", "اختر الملف")}</button>
                <button onClick={() => { setFile(null); setReady(true); }} className={btn.secondary}><Sparkles className="size-4" />{tx("Use an example document", "استخدم مستنداً مثالاً")}</button>
                <input ref={input} type="file" className="hidden" accept=".pdf,image/*,.xml,.json" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile({ name: f.name, size: f.size }); setReady(true); } }} />
              </div>
            )
          )}
          <Link href="/documents/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("All document types on Sila", "كل أنواع المستندات في صلة")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>
        </div>
      </Modal>
      {type && (
        <SignDrawer open={sign} onClose={() => setSign(false)} tone={me.ws === "broker" ? "broker" : "company"}
          title={tx(`${DOC[type].name.en} for ${s.id}`, `${DOC[type].name.ar} للملف ${s.id}`)}
          fields={[{ label: tx("Document", "المستند"), value: L(DOC[type].name) }, { label: tx("Shipment", "الشحنة"), value: s.id, mono: true }, { label: tx("Into the file of", "إلى ملف"), value: L(me.st.orgs[s.importer].short) }]}
          confirmLabel={tx("Sign and add", "وقّع وأضف")} signer={{ name: me.person.name, role: me.person.role, org: me.org.name }}
          onSigned={() => { addDocument(me.actor, s.id, type, file ?? undefined); close(); }} />
      )}
    </>
  );
}
