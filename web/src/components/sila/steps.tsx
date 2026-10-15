"use client";
import { Check, Minus } from "lucide-react";
import { Card, CardHeader, cx } from "../ui";

/**
 * A job as a list of steps, the way people work through it: one line on where it stands, each finished step as one
 * line (who, when, the reference), the step in hand open with its action, and the later ones saying what they involve.
 */
export type Step = {
  /** the step's name while it's ahead or in hand ("Approve"), and once done ("Approved") */
  name: string;
  done?: string;
  state: "done" | "current" | "later" | "skipped";
  /** a finished step's one line; a later step's one-line description */
  meta?: React.ReactNode;
  hint?: React.ReactNode;
  /** the step in hand: what to do, and the button or form */
  body?: React.ReactNode;
};

export function StepList({ title, status, steps, className, action }: { title: React.ReactNode; status: React.ReactNode; steps: Step[]; className?: string; action?: React.ReactNode }) {
  return (
    <Card className={className}>
      <CardHeader title={title} sub={status} action={action} />
      <ol className="divide-y divide-line text-[12.5px]">
        {steps.map((x, i) => {
          const done = x.state === "done", current = x.state === "current", skipped = x.state === "skipped";
          return (
            <li key={i} aria-current={current ? "step" : undefined} className={cx("px-5 py-3", current && "bg-ice-50")}>
              <div className="flex items-start gap-3">
                {done ? <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-ok-soft"><Check className="size-3.5 text-ok" /></span>
                  : current ? <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-sea-500"><span className="size-2 rounded-full bg-sea-500" /></span>
                  : skipped ? <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full border border-line-strong"><Minus className="size-3 text-faint" /></span>
                  : <span className="mt-px size-5 shrink-0 rounded-full border border-line-strong" />}
                <div className="min-w-0 flex-1">
                  <div className={cx("text-[13.5px] font-semibold", done || current ? "text-fg" : "text-muted")}>{done ? x.done ?? x.name : x.name}</div>
                  {(done || skipped) && x.meta && <div className="mt-0.5 text-muted">{x.meta}</div>}
                  {x.state === "later" && x.hint && <div className="mt-0.5 text-faint">{x.hint}</div>}
                  {current && <div className="mt-2 space-y-3">{x.body}</div>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
