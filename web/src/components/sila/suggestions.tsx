"use client";
import { useState } from "react";
import { Lightbulb, X } from "lucide-react";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { useT } from "../i18n-provider";
import { btn, cx, field } from "../ui";
import { useTx } from "./bits";

// Suggestions (the owner's ask, 29 October): a small button in the corner of every working screen, a person's seat or a
// company's request link. What is wrong, unclear or missing goes to Sila's admin with the page it was sent from
// (routes/suggestions.ts), instead of an e-mail or a message elsewhere.

export function Suggestions() {
  const tx = useTx();
  const { lang } = useT();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [state, setState] = useState<"" | "sending" | "sent" | "failed">("");
  if (!LIVE) return null;
  const send = async () => {
    const t = text.trim();
    if (!t) return;
    setState("sending");
    try {
      await api("POST", "/api/suggestions", { text: t, page: `${window.location.pathname}${window.location.search}${window.location.hash}`, lang });
      setText(""); setState("sent");
    } catch { setState("failed"); }
  };
  const close = () => { setOpen(false); if (state !== "sending") setState(""); };
  return (
    <div className="fixed bottom-4 end-4 z-40 flex flex-col items-end gap-2 print:hidden">
      {open && (
        <div role="dialog" aria-labelledby="suggest-title" className="rise w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface-solid p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <h2 id="suggest-title" className="text-[14px] font-semibold text-fg">{tx("Suggestions", "اقتراحات")}</h2>
            <button onClick={close} className="-me-1 -mt-1 rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("Close", "إغلاق")}><X className="size-4" /></button>
          </div>
          {state === "sent" ? (
            <div className="mt-2 text-[13px]">
              <p className="text-fg">{tx("Sent to Sila's team. Thank you.", "أُرسل إلى فريق صلة. شكراً لكم.")}</p>
              <button onClick={() => setState("")} className="mt-2 font-medium text-accent-text">{tx("Write another", "اكتبوا اقتراحاً آخر")}</button>
            </div>
          ) : (
            <>
              <p className="mt-1 text-[12.5px] text-muted">{tx("Something wrong, unclear or missing? Tell Sila's team. The page you are on goes with it.", "هل من خطأ أو غموض أو نقص؟ أخبروا فريق صلة، وتُرسل معه الصفحة التي أنتم فيها.")}</p>
              <textarea aria-label={tx("Your suggestion", "اقتراحكم")} rows={4} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} dir={lang === "ar" ? "rtl" : "ltr"} className={cx(field, "mt-3 resize-y")} />
              {state === "failed" && <p className="mt-1 text-[12.5px] text-bad">{tx("It didn't go. Try again.", "لم يُرسل. حاولوا مجدداً.")}</p>}
              <div className="mt-3 flex justify-end">
                <button disabled={!text.trim() || state === "sending"} onClick={send} className={cx(btn.primary, "px-3 py-1.5")}>{tx("Send", "أرسلوا")}</button>
              </div>
            </>
          )}
        </div>
      )}
      <button onClick={() => (open ? close() : setOpen(true))} aria-expanded={open} aria-label={tx("Suggestions", "اقتراحات")}
        className="flex items-center gap-2 rounded-full border border-line bg-surface-solid px-3 py-2 text-[13px] font-medium text-fg shadow-[0_1px_2px_rgb(6_18_42/0.08),0_8px_24px_-12px_rgb(6_18_42/0.35)] hover:bg-surface-2">
        <Lightbulb className="size-4 text-accent-text" /><span className="hidden sm:inline">{tx("Suggestions", "اقتراحات")}</span>
      </button>
    </div>
  );
}
