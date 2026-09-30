"use client";
import { useMemo, useState } from "react";
import { ChevronRight, Eye } from "lucide-react";
import type { Doc, DocClass } from "@/lib/mock";
import { DOC_CLASS } from "@/lib/labels";
import { useT } from "./i18n-provider";
import { DocViewer, type DocContext } from "./doc-viewer";
import { Badge, cx } from "./ui";

// DOC_FACTORY keys (ebl, inv, pl, awb…) and document codes (EBL, INV, PL, AWBC…) both count as a code.
const norm = (c: string) => {
  const u = c.trim().toUpperCase();
  return u === "AWB" ? "AWBC" : u;
};

const THUMB: Record<DocClass, string> = {
  full: "bg-mark-soft text-mark",
  partial: "bg-info-soft text-info",
  none: "bg-surface-2 text-muted",
};

function PaperThumb({ code, cls }: { code: string; cls: DocClass }) {
  return (
    <span aria-hidden className="relative h-12 w-[38px] shrink-0 overflow-hidden rounded-[3px] border border-line-strong bg-white shadow-[0_8px_16px_-10px_rgb(6_18_42/0.45)] transition group-hover:-translate-y-0.5">
      <span className="absolute end-0 top-0 size-2.5 bg-[linear-gradient(225deg,#e6eef9_50%,transparent_50%)]" />
      <span className="absolute inset-x-[6px] top-[7px] space-y-[3px]">
        <span className="block h-[2px] w-3/5 rounded bg-navy-800/35" />
        <span className="block h-[2px] w-full rounded bg-navy-800/12" />
        <span className="block h-[2px] w-4/5 rounded bg-navy-800/12" />
        <span className="block h-[2px] w-full rounded bg-navy-800/12" />
      </span>
      <span className={cx("ltr absolute inset-x-0 bottom-0 py-[2px] text-center font-mono text-[7.5px] font-bold tracking-wide", THUMB[cls])}>{code}</span>
    </span>
  );
}

/** Document rows; clicking a row opens the paper preview. `highlight` marks docs by code or number. */
export function DocList({ docs, context, highlight }: { docs: Doc[]; context?: DocContext; highlight?: string[] }) {
  const { L, lang } = useT();
  const [open, setOpen] = useState<Doc | null>(null);

  // A highlighted code marks the last document of that code (newly added documents are appended).
  const marked = useMemo(() => {
    const set = new Set<number>();
    for (const hRaw of highlight ?? []) {
      const byNumber = docs.findIndex((d) => d.number === hRaw);
      if (byNumber >= 0) { set.add(byNumber); continue; }
      const code = norm(hRaw);
      for (let i = docs.length - 1; i >= 0; i--) if (norm(docs[i].code) === code) { set.add(i); break; }
    }
    return set;
  }, [docs, highlight]);

  if (!docs.length) {
    return <p className="px-5 py-8 text-center text-[13px] text-muted">{lang === "ar" ? "لا توجد مستندات." : "No documents."}</p>;
  }

  return (
    <>
      <ul className="divide-y divide-line">
        {docs.map((d, i) => {
          const cls = DOC_CLASS[d.cls];
          const isNew = marked.has(i);
          return (
            <li key={`${d.number}-${i}`} className={cx(isNew && "bg-info-soft/60")}>
              <button type="button" onClick={() => setOpen(d)}
                className="group flex w-full items-center gap-3.5 px-5 py-3.5 text-start transition hover:bg-surface-2">
                <PaperThumb code={d.code} cls={d.cls} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[13.5px] font-semibold text-fg">{L(d.name)}</span>
                    {isNew && (
                      <span className="rounded-full bg-sea-500 px-2 py-px text-[10.5px] font-semibold text-white">
                        {lang === "ar" ? "جديد" : "New"}
                      </span>
                    )}
                  </div>
                  <div className="ltr mt-0.5 truncate text-start font-mono text-[11.5px] text-muted">{d.number} · {d.sizeKb} KB</div>
                  <span className="mt-1.5 block sm:hidden"><Badge tone={cls.tone}>{L(cls.label)}</Badge></span>
                </div>
                <span className="hidden shrink-0 sm:block"><Badge tone={cls.tone}>{L(cls.label)}</Badge></span>
                <span className="hidden items-center gap-1.5 text-[12px] font-semibold text-accent-text opacity-60 transition group-hover:opacity-100 md:inline-flex">
                  <Eye className="size-3.5" />{lang === "ar" ? "عرض" : "View"}
                </span>
                <ChevronRight className="size-4 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-fg rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
              </button>
            </li>
          );
        })}
      </ul>
      <DocViewer doc={open} open={open !== null} onClose={() => setOpen(null)} context={context} />
    </>
  );
}
