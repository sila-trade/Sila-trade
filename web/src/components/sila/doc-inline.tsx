"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FileDown, ShieldCheck, X } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import type { State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx } from "../ui";
import { useTx } from "./bits";
import { Paper } from "./paper";

/**
 * Save documents as a PDF: they are laid out one per A4 page, alone (the page around them doesn't print), and the
 * browser's print dialog saves them. An optional cover page goes first.
 */
export function PrintDocs({ ids, st, cover, onDone }: { ids: string[]; st: State; cover?: React.ReactNode; onDone: () => void }) {
  const [ready, setReady] = useState(false);
  const finish = useRef(onDone);
  useEffect(() => { finish.current = onDone; });
  useEffect(() => {
    document.body.dataset.print = "docs";
    const done = () => { delete document.body.dataset.print; finish.current(); };
    window.addEventListener("afterprint", done, { once: true });
    // the pages mount, then print
    const t = setTimeout(() => { setReady(true); window.print(); }, 150);
    return () => { clearTimeout(t); window.removeEventListener("afterprint", done); delete document.body.dataset.print; };
  }, []);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="print-root" aria-hidden={!ready}>
      {cover && <section className="pkg-page bg-white">{cover}</section>}
      {ids.map((id) => st.docs[id] && <section key={id} className="pkg-page bg-white"><Paper doc={st.docs[id]} st={st} /></section>)}
    </div>,
    document.body,
  );
}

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
      <div className="max-h-[560px] overflow-y-auto px-2 py-4 sm:px-5"><div className={cx("origin-top")}><Paper doc={doc} st={st} /></div></div>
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
