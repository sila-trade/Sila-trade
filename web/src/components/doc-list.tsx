"use client";
import { Download, FileText } from "lucide-react";
import type { Doc } from "@/lib/mock";
import { DOC_CLASS } from "@/lib/labels";
import { useT } from "./i18n-provider";
import { Badge } from "./ui";

export function DocList({ docs }: { docs: Doc[] }) {
  const { t, L } = useT();
  return (
    <ul className="divide-y divide-line">
      {docs.map((d) => (
        <li key={d.number} className="flex items-center gap-3 px-5 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-muted"><FileText className="size-4" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
              {L(d.name)} <span className="ltr rounded bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-600">{d.code}</span>
            </div>
            <div className="ltr truncate text-start text-xs text-muted">{d.number} · {d.sizeKb} KB</div>
          </div>
          <Badge tone={DOC_CLASS[d.cls].tone}>{L(DOC_CLASS[d.cls].label)}</Badge>
          <button className="hidden rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-ink sm:block" aria-label={t("download")}><Download className="size-4" /></button>
        </li>
      ))}
    </ul>
  );
}
