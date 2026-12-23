"use client";
import { needOf } from "@/lib/sila/ui-words";
import { useState } from "react";
import { Lightbulb, X } from "lucide-react";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { useT } from "../i18n-provider";
import { btn, cx, field, Btn, iconTap, tap, onePress, useEscape } from "../ui";
import { L_SUGGESTIONS_UI } from "@/lib/sila/library-ui";
import { useSay } from "@/components/sila/bits";
import { TEXT_MAX } from "@/lib/sila/types";

// Suggestions (the owner's ask, 29 October): a small button in the corner of every working screen, a person's seat or a
// company's request link. What is wrong, unclear or missing goes to Sila's admin with the page it was sent from
// (routes/suggestions.ts), instead of an e-mail or a message elsewhere.

export function Suggestions() {
  const say = useSay();
  const { lang } = useT();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [state, setState] = useState<"" | "sending" | "sent" | "failed">("");
  const close = () => { setOpen(false); if (state !== "sending") setState(""); };
  useEscape(open, close);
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
  return (
    // (in the header, seen while working and never over the page's content: owner V1, audit W1-012, OD-70)
    <div className="relative print:hidden">
      {open && (
        <div role="dialog" aria-labelledby="suggest-title" className="rise absolute end-0 top-full z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface-solid p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <h2 id="suggest-title" className="flex items-center gap-2 text-[14.5px] font-semibold text-fg"><span className="grid size-7 place-items-center rounded-full bg-accent-soft"><Lightbulb className="size-4 text-accent-text" /></span>{say(L_SUGGESTIONS_UI.suggestions)}</h2>
            <button onClick={close} className={cx(iconTap, "-me-1 -mt-1 grid place-items-center rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg")} aria-label={say(L_SUGGESTIONS_UI.close)}><X className="size-4" /></button>
          </div>
          {state === "sent" ? (
            <div className="mt-2 text-[13px]">
              <p className="text-fg">{say(L_SUGGESTIONS_UI.sentToSilaSTeam)}</p>
              <button onClick={() => setState("")} className={cx(tap, "mt-2 font-medium text-accent-text")}>{say(L_SUGGESTIONS_UI.writeAnother)}</button>
            </div>
          ) : (
            <>
              <p className="mt-1 text-[12.5px] text-muted">{say(L_SUGGESTIONS_UI.somethingWrongUnclearOrMissing)}</p>
              <textarea aria-label={say(L_SUGGESTIONS_UI.yourSuggestion)} rows={4} maxLength={TEXT_MAX.text} value={text} onChange={(e) => setText(e.target.value)} dir={lang === "ar" ? "rtl" : "ltr"} className={cx(field, "mt-3 resize-y")} />
              {state === "failed" && <p className="mt-1 text-[12.5px] text-bad">{say(L_SUGGESTIONS_UI.itDidnTGoTry)}</p>}
              <div className="mt-3 flex justify-end">
                <Btn wait={needOf([[!text.trim(), L_SUGGESTIONS_UI.yourSuggestion]])} ask busy={state === "sending"} onClick={send} className={cx(btn.primary, "px-3 py-1.5")}>{say(L_SUGGESTIONS_UI.send)}</Btn>
              </div>
            </>
          )}
        </div>
      )}
      {/* a quiet link beside the bell: never louder than the page's one act (the owner's Phase D; audit FC-23) */}
      <button onClick={onePress(() => (open ? close() : setOpen(true)))} aria-expanded={open} aria-label={say(L_SUGGESTIONS_UI.suggestions)}
        className={cx("flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-muted transition hover:bg-surface-2 hover:text-fg", iconTap)}>
        <Lightbulb className="size-4" strokeWidth={1.75} />
        <span className="hidden sm:inline">{say(L_SUGGESTIONS_UI.suggestions)}</span>
      </button>
    </div>
  );
}
