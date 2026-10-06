"use client";
import Link from "next/link";
import { ChevronRight, CircleCheck } from "lucide-react";
import { btn, Card, CardHeader, cx } from "../ui";
import { useTx } from "./bits";

/** One thing to do: what, on which file, and where it is done. */
export type ToDoRow = { key: string; title: string; sub: React.ReactNode; href: string };

/**
 * "Needs you" for a desk that works across many files (customs, an agency): the files waiting on this desk, the most
 * pressing first, each with the one thing to do on it. The same rules as the desk's own counts decide what is here.
 */
export function ToDo({ rows, more }: { rows: ToDoRow[]; more?: { n: number; href: string } }) {
  const tx = useTx();
  return (
    <Card>
      <CardHeader title={tx("Needs you", "بانتظارك")} count={rows.length + Math.max(0, more?.n ?? 0) || undefined} />
      {rows.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-5 text-[13.5px] text-muted"><CircleCheck className="size-5 shrink-0 text-ok" />{tx("Nothing needs you right now. It shows here the moment something does.", "لا شيء بانتظارك الآن، وسيظهر هنا فور حدوثه.")}</div>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <Link href={r.href} className="group min-w-0 flex-1 basis-60">
                <span className="block text-[14px] font-semibold text-fg group-hover:underline">{r.title}</span>
                <span className="mt-0.5 block truncate text-[12.5px] text-muted">{r.sub}</span>
              </Link>
              <Link href={r.href} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Open", "افتح")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
            </li>
          ))}
          {more && more.n > 0 && <li><Link href={more.href} className="block px-5 py-2.5 text-[12.5px] font-medium text-accent-text hover:bg-surface-2">{tx(`${more.n} more`, `${more.n} أخرى`)}</Link></li>}
        </ul>
      )}
    </Card>
  );
}
