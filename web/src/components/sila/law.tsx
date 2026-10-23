"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { cx, Modal } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { articleName, BODY, bodyName, type Cite, citeText, INSTRUMENT, lawFile, type LawText } from "@/lib/sila/law";

// Citations on the screens that show a rule: the instrument and its articles in words, and on a press, the articles
// themselves as the corpus holds them (web/public/law/<id>.json), with where and when the text was read.

const texts = new Map<string, Promise<LawText | null>>();
/** One instrument's text, read once per page load. */
export function loadLaw(id: string): Promise<LawText | null> {
  const f = lawFile(id);
  if (!f) return Promise.resolve(null);
  if (!texts.has(id)) texts.set(id, fetch(f).then((r) => (r.ok ? (r.json() as Promise<LawText>) : null)).catch(() => null));
  return texts.get(id)!;
}

export function useLaw(id: string | undefined) {
  const [t, setT] = useState<LawText | null | undefined>(undefined);
  useEffect(() => {
    let on = true;
    if (id) loadLaw(id).then((x) => on && setT(x));
    return () => { on = false; };
  }, [id]);
  return t;
}

/** The citations in words, each instrument a link to its articles. */
export function Cites({ cs, className }: { cs?: Cite[]; className?: string }) {
  const { L, lang } = useT();
  const [open, setOpen] = useState<string | null>(null);
  if (!cs?.length) return null;
  const laws = [...new Set(cs.map((c) => c.law))];
  return (
    <span className={cx("text-[12px] text-faint", className)}>
      {laws.map((law, i) => (
        <span key={law}>
          {i > 0 && (lang === "ar" ? "؛ " : "; ")}
          <button type="button" onClick={() => setOpen(law)} className="text-start underline decoration-dotted underline-offset-2 hover:text-accent-text">
            {L(citeText(cs.filter((c) => c.law === law)))}
          </button>
        </span>
      ))}
      {/* the panel goes to the page's body: a citation can sit inside a paragraph */}
      {open && createPortal(<LawView law={open} cs={cs.filter((c) => c.law === open)} onClose={() => setOpen(null)} />, document.body)}
    </span>
  );
}

/** An instrument's cited articles, verbatim, in a panel. */
export function LawView({ law, cs, onClose }: { law: string; cs: Cite[]; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const inst = INSTRUMENT[law];
  const text = useLaw(inst && inst.text !== "reference" ? law : undefined);
  const arts = [...new Set(cs.map((c) => c.art).filter(Boolean) as string[])];
  const items = (art: string) => cs.filter((c) => c.art === art && c.item).map((c) => c.item!);
  // the cited articles; an instrument cited as a whole shows in full when short
  const provs = text ? (arts.length ? arts.map((a) => text.provisions.find((p) => p.id === a)).filter(Boolean) as LawText["provisions"] : text.provisions.length <= 8 ? text.provisions : []) : [];
  return (
    <Modal open onClose={onClose} wide title={inst ? L(inst.title) : law}>
      {!inst ? <p className="text-[13px] text-muted">{law}</p> : (
        <div className="space-y-4 text-[13px]">
          <p className="text-muted">{L(BODY[inst.body] ? bodyName(inst.body) : inst.title)}{inst.issued ? ` · ${fmtDate(inst.issued, lang)}` : ""}{inst.status === "superseded" ? ` · ${tx("superseded", "ملغاة")}` : ""}</p>
          {inst.text === "reference" ? (
            <p className="text-muted">{inst.via ? L(inst.via) : tx("Sila holds no copy of this text.", "لا تحتفظ صلة بنسخة من هذا النص.")}</p>
          ) : text === undefined ? <p className="text-muted">{tx("Loading…", "جارٍ التحميل…")}</p>
            : text === null ? <p className="text-muted">{tx("The text couldn't be loaded.", "تعذّر تحميل النص.")}</p> : (
              <ol className="space-y-4">
                {provs.map((p) => {
                  const own = p.text[lang], ar = p.text.ar, en = p.text.en;
                  const its = items(p.id);
                  return (
                    <li key={p.id} className="rounded-xl border border-line bg-surface-solid px-4 py-3">
                      <div className="font-semibold">{L(articleName(p.id, law))}{its.length ? <span className="font-normal text-muted"> · {tx(`item ${its.join(", ")}`, `البند ${its.join("، ")}`)}</span> : null}</div>
                      {p.chapter && <div className="text-[12px] text-faint">{p.chapter}</div>}
                      {p.blank ? <p className="mt-2 text-muted">{tx("The publisher prints this article's number with no text: repealed, or not published.", "ينشر الناشر رقم هذه المادة دون نص: ملغاة أو غير منشورة.")}</p>
                        : <div dir={own ? (lang === "ar" ? "rtl" : "ltr") : ar ? "rtl" : "ltr"} className="mt-2 whitespace-pre-line leading-relaxed text-fg">{own ?? ar ?? en}</div>}
                      {!p.blank && !own && ar && lang === "en" && <p className="mt-2 text-[12px] text-faint">Arabic text, as published. It is the authentic text.</p>}
                      {!p.blank && !own && !ar && lang === "ar" && <p className="mt-2 text-[12px] text-faint">النص بالإنجليزية كما نشره ناشره.</p>}
                    </li>
                  );
                })}
                {!provs.length && <li className="text-muted">{arts.length ? tx("The cited article isn't in the text Sila holds.", "المادة المذكورة ليست في النص الذي تحتفظ به صلة.") : tx(`Cited as a whole: ${text.provisions.length} articles.`, `مذكورة كاملة: ${text.provisions.length} مادة.`)}</li>}
              </ol>
            )}
          {inst.note && <p className="text-[12px] text-muted">{L(inst.note)}</p>}
          <p className="text-[12px] text-faint">
            <a href={inst.source} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-accent-text hover:underline">{tx("Source", "المصدر")} <ExternalLink className="size-3" /></a>
            {text?.source ? ` · ${tx("read", "قُرئ")} ${fmtDate(text.source.read, lang)}${text.source.official ? "" : tx(" · unofficial copy", " · نسخة غير رسمية")}` : ""}
            {inst.kuwaitOnly ? tx(" · answers only from Kuwait", " · لا يُفتح إلا من داخل الكويت") : ""}
          </p>
        </div>
      )}
    </Modal>
  );
}
