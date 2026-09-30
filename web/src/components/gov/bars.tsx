"use client";
import { useT } from "@/components/i18n-provider";

export function DailyBars({ data }: { data: number[] }) {
  const { lang } = useT();
  const max = Math.max(...data);
  return (
    <div>
      <div className="flex h-40 items-end gap-1.5">
        {data.map((v, i) => (
          <div key={i} className="group relative flex-1">
            <div className="rounded-t bg-gov-500/85 transition group-hover:bg-gov-600" style={{ height: `${(v / max) * 150}px` }} />
            <span className="pointer-events-none absolute -top-6 start-1/2 hidden -translate-x-1/2 rounded bg-gov-900 px-1.5 py-0.5 text-[10px] text-white group-hover:block rtl:translate-x-1/2">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-muted"><span>{lang === "ar" ? "قبل 14 يوماً" : "14 days ago"}</span><span>{lang === "ar" ? "اليوم" : "Today"}</span></div>
    </div>
  );
}

export function ShareRows({ rows }: { rows: { label: string; share: number }[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between text-sm"><span>{r.label}</span><span className="tabular-nums text-muted">{r.share}%</span></div>
          <div className="h-2 rounded-full bg-gov-50"><div className="h-2 rounded-full bg-gov-500" style={{ width: `${r.share}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
