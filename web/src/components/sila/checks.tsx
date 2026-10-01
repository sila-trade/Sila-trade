"use client";
import { CircleCheck, CircleDashed, CircleX, TriangleAlert } from "lucide-react";
import { CHECK_STATE, DOC } from "@/lib/sila/catalog";
import type { CheckState, Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, cx } from "../ui";
import { useTx } from "./bits";

const ICON: Record<CheckState, typeof CircleCheck> = { pass: CircleCheck, warn: TriangleAlert, fail: CircleX, pending: CircleDashed };
const TONE: Record<CheckState, string> = { pass: "text-ok", warn: "text-warn", fail: "text-bad", pending: "text-faint" };

/** Sila's checks across the documents (07 §5.3): advice only, each showing what it compared. */
export function Checks({ s, st, onView }: { s: Shipment; st?: State; onView?: (docId: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  const fails = s.checks.filter((c) => c.state === "fail").length;
  return (
    <Card>
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="text-[15px] font-semibold">{tx("Checks", "التحققات")}</h2>
        <p className="mt-0.5 text-[12.5px] text-muted">
          <span className={cx("font-medium", fails ? "text-bad" : "text-fg")}>{fails ? tx(`${fails} problem${fails > 1 ? "s" : ""} found`, `${fails} مشكلات`) : tx("Nothing wrong so far", "لا مشكلات حتى الآن")}</span>
          {" · "}{tx("Run on every document as it arrives. Advice only; the decision stays with customs in MicroClear.", "تُشغَّل على كل مستند فور وصوله. للاسترشاد فقط؛ القرار للجمارك في المايكروكلير.")}
        </p>
      </div>
      <ul className="divide-y divide-line">
        {s.checks.map((c) => {
          const Icon = ICON[c.state];
          return (
            <li key={c.key} className="flex items-start gap-3 px-5 py-3">
              <Icon className={cx("mt-0.5 size-[18px] shrink-0", TONE[c.state])} strokeWidth={1.8} />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-medium"><span className="sr-only">{L(CHECK_STATE[c.state].label)}: </span>{L(c.label)}</div>
                <p className={cx("mt-0.5 text-[12.5px] leading-relaxed", c.state === "fail" ? "text-bad" : "text-muted")}>{L(c.detail)}</p>
                {onView && c.state === "fail" && c.docs.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.docs.slice(0, 3).map((d) => (
                      <button key={d} onClick={() => onView(d)} className="rounded-md border border-line px-2 py-0.5 text-[11px] text-muted hover:border-line-strong hover:text-fg">{tx("Open", "فتح")} {st?.docs[d] ? L(DOC[st.docs[d].type].short) : ""}</button>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
