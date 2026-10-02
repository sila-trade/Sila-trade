"use client";
import { useState } from "react";
import Link from "next/link";
import { FileDown, ShieldCheck, X } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import type { State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx } from "../ui";
import { useTx } from "./bits";
import { Paper, PrintDocs } from "./paper";

/**
 * A document shown where it is discussed: embedded under the line that reads it, with who sent it, a download, and
 * the public check of its fingerprint.
 */
export function DocInline({ id, st, onClose }: { id: string; st: State; onClose?: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  // a counter, so every tap prints again even where the browser never says the last print finished
  const [printing, setPrinting] = useState(0);
  const doc = st.docs[id];
  if (!doc) return null;
  return (
    <div className="mt-2.5 overflow-hidden rounded-xl border border-line bg-[linear-gradient(180deg,#f3f7fc,#e8eff8)]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line bg-white/80 px-3.5 py-2 text-[12px]">
        <span className="min-w-0 flex-1 text-muted"><span className="font-medium text-fg">{L(DOC[doc.type].name)}</span> · {L(st.orgs[doc.submittedBy]?.short ?? { en: "", ar: "" })} · {fmtDate(doc.at, lang)}{doc.version > 1 ? ` · v${doc.version}` : ""}</span>
        <button onClick={() => setPrinting((n) => n + 1)} className="inline-flex items-center gap-1 font-medium text-fg hover:text-accent-text"><FileDown className="size-3.5" />{tx("Download", "تنزيل")}</button>
        <Link href={`/verify/?fp=${doc.fingerprint}`} className="inline-flex items-center gap-1 font-medium text-fg hover:text-accent-text"><ShieldCheck className="size-3.5" />{tx("Verify", "تحقق")}</Link>
        {onClose && <button onClick={onClose} className="rounded p-0.5 text-faint hover:text-fg" aria-label={tx("Close", "إغلاق")}><X className="size-4" /></button>}
      </div>
      {/* in full on a phone (no box scrolling inside the page); a scrolling window on wider screens */}
      <div className="px-2 py-4 sm:max-h-[560px] sm:overflow-y-auto sm:px-5"><Paper doc={doc} st={st} /></div>
      {printing > 0 && <PrintDocs key={printing} ids={[id]} st={st} onDone={() => setPrinting(0)} />}
    </div>
  );
}

/** "Download all": every document in one PDF, after a cover page. */
export function DownloadAll({ ids, st, cover, label, className }: { ids: string[]; st: State; cover?: React.ReactNode; label?: string; className?: string }) {
  const tx = useTx();
  const [printing, setPrinting] = useState(0);
  if (!ids.length) return null;
  return (
    <>
      <button onClick={() => setPrinting((n) => n + 1)} className={cx(btn.secondary, className)}><FileDown className="size-4" />{label ?? tx(`Download all (${ids.length})`, `تنزيل الكل (${ids.length})`)}</button>
      {printing > 0 && <PrintDocs key={printing} ids={ids} st={st} cover={cover} onDone={() => setPrinting(0)} />}
    </>
  );
}
