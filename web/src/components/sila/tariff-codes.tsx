"use client";
import { agenciesOn } from "@/lib/sila/env";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronRight, Plus, Search, X } from "lucide-react";
import { agencyNames, barredBy, conformityOf, dotted, headingsIn, lineName, lineOf, linesUnder, loadTariff, namesOf, searchTariff, subscribeTariff, tariffReady, tariffVersion, type KwLine } from "@/lib/sila/tariff";
import { HS_CHAPTERS, HS_SECTIONS } from "@/lib/sila/hs-chapters";
import type { Bi } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { cx, field, label } from "../ui";
import { useTx } from "./bits";

/** Kuwait's tariff, loading once in the background. True once the whole tariff is in. */
export function useTariff() {
  useEffect(() => { loadTariff(); }, []);
  useSyncExternalStore(subscribeTariff, tariffVersion, () => 0);
  return tariffReady();
}

export { dotted };

/** Each body once: an authority isn't named again beside its own department ("…, Plant Resources Sector"). */

/** One line's duty and releases, in a sentence. */
export function useLineFacts() {
  const { L } = useT();
  const tx = useTx();
  return (l: KwLine) => [
    l.rate === null ? tx("specific duty", "رسوم نوعية") : l.rate === 0 ? tx("free of duty", "معفاة من الرسوم") : tx(`${l.rate}% duty`, `رسوم ${l.rate}%`),
    // (which agencies release the goods: not in the MVP, with no agency on Sila)
    agenciesOn() && l.agencies.length ? `${tx("released by", "تُفرج عنه")} ${agencyNames(l.agencies).map(L).join(tx("; ", "؛ "))}` : "",
    conformityOf(l) ? L(conformityOf(l)!) : "",
  ].filter(Boolean).join(" · ");
}

/**
 * The goods, as lines of Kuwait's customs tariff: found by their name (English or Arabic) or their code, and added one
 * by one. Each line shows its duty and the authorities that release it, so what the file needs follows from what is
 * picked; a line Kuwait prohibits can't be picked.
 */
export function GoodsPicker({ codes, onChange, label: lab }: { codes: string[]; onChange: (codes: string[]) => void; label: string }) {
  const { L } = useT();
  const tx = useTx();
  const ready = useTariff();
  const facts = useLineFacts();
  const [q, setQ] = useState("");
  // the tariff's categories, always there under the search: its sections, a section's chapters, a chapter's headings,
  // a heading's lines
  const [browse, setBrowse] = useState<TariffAt>({});
  // with goods picked already, the categories open on request (or stay open while browsing in them)
  const [opened, setOpened] = useState(false);
  const browsing = !codes.length || opened || !!browse.sec;
  const add = (code: string) => { if (!codes.includes(code)) onChange([...codes, code]); setQ(""); };
  const found = ready && q.trim().length > 1 ? searchTariff(q, 10) : [];
  const foundNames = namesOf(found);
  const banned = (l: KwLine) => l.prohibited.length > 0;
  return (
    <div className="min-w-0">
      {codes.length > 0 && (
        <ul className="mb-3 divide-y divide-line rounded-xl border border-line bg-white" aria-label={tx("The goods", "البضاعة")}>
          {codes.map((c) => {
            const l = lineOf(c);
            return (
              <li key={c} className="flex items-start gap-3 px-4 py-2.5 text-[13px]">
                <span className="min-w-0 flex-1">
                  <span className="ltr font-mono text-[12.5px] text-fg">{dotted(c)}</span> <span className="font-medium">{l ? L(lineName(l)) : ready ? tx("not in Kuwait's tariff", "غير موجود في التعرفة الكويتية") : ""}</span>
                  {l && !banned(l) && <span className="block text-[12px] text-muted">{facts(l)}</span>}
                  {l && banned(l) && <span className="block text-[12px] font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")} ({barredBy(l).map(L).join(tx(", ", "، "))})</span>}
                </span>
                <button type="button" onClick={() => onChange(codes.filter((x) => x !== c))} className="rounded-lg p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx(`Remove ${dotted(c)}`, `إزالة ${dotted(c)}`)}><X className="size-4" /></button>
              </li>
            );
          })}
        </ul>
      )}
      <label className={label} htmlFor="goods-search">{lab}</label>
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
        <input id="goods-search" value={q} onChange={(e) => setQ(e.target.value)} disabled={!ready} autoComplete="off" className={cx(field, "ps-9")}
          placeholder={ready ? tx("By name or code, e.g. basmati rice, or 1006", "بالاسم أو الرمز، مثل: أرز بسمتي، أو 1006") : tx("Loading Kuwait's tariff…", "جارٍ تحميل التعرفة الكويتية…")} />
      </div>
      {found.length > 0 && (
        <ul className="mt-1 max-h-80 divide-y divide-line overflow-y-auto rounded-xl border border-line bg-white text-[13px]" aria-label={tx("Lines in Kuwait's tariff", "بنود في التعرفة الكويتية")}>
          {found.map((x, i) => (
            <li key={x.code}>
              <button type="button" disabled={banned(x) || codes.includes(x.code)} onClick={() => add(x.code)} className="flex w-full items-start gap-2.5 px-3 py-2 text-start enabled:hover:bg-ice-100/60 disabled:opacity-70">
                <Plus className="mt-0.5 size-4 shrink-0 text-sea-600" />
                <span className="min-w-0"><span className="ltr font-mono text-[12.5px] text-fg">{dotted(x.code)}</span> <span>{L(foundNames[i])}</span>
                  {!banned(x) && <span className="block text-[12px] text-muted">{facts(x)}</span>}
                  {banned(x) && <span className="block text-[12px] font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")}</span>}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {found.length === 10 && <p className="mt-1 text-[12px] text-faint">{tx("The first 10 lines. More words or digits narrow it.", "أول 10 بنود. كلمات أو أرقام أكثر تضيّق البحث.")}</p>}
      {ready && q.trim().length > 1 && !found.length && <p className="mt-1 text-[12px] text-faint">{tx("No line of Kuwait's tariff matches that. Try other words, or clear the search and pick from the categories.", "لا يطابق ذلك أي بند في التعرفة الكويتية. جرّبوا كلمات أخرى، أو امسحوا البحث واختاروا من الفئات.")}</p>}
      {ready && !q.trim() && !browsing && (
        <button type="button" onClick={() => setOpened(true)} className="mt-2 text-[12.5px] font-medium text-accent-text hover:underline">{tx("Or browse the tariff by category", "أو تصفّح التعرفة حسب الفئة")}</button>
      )}
      {ready && !q.trim() && browsing && (
        <TariffBrowser at={browse} onAt={setBrowse} className="mt-2" row={(x, name) => (
          <button type="button" disabled={banned(x) || codes.includes(x.code)} onClick={() => add(x.code)} className="flex w-full items-start gap-2.5 px-3 py-2 text-start enabled:hover:bg-ice-100/60 disabled:opacity-70">
            <Plus className="mt-0.5 size-4 shrink-0 text-sea-600" />
            <span className="min-w-0"><span className="ltr font-mono text-[12.5px] text-fg">{dotted(x.code)}</span> <span>{L(name)}</span>
              {!banned(x) && <span className="block text-[12px] text-muted">{facts(x)}</span>}
              {banned(x) && <span className="block text-[12px] font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")}</span>}
              {codes.includes(x.code) && <span className="block text-[12px] text-ok">{tx("Added", "أُضيف")}</span>}</span>
          </button>
        )} />
      )}
    </div>
  );
}

/** Where one is in the tariff's categories: a section, a chapter, a heading. */
export type TariffAt = { sec?: string; ch?: string; h?: string };
/** The section a chapter is in. */
export const sectionOf = (ch: string) => HS_SECTIONS.find((s) => s.chapters.includes(ch))?.id;
const step = "flex w-full items-start gap-2.5 px-3 py-2.5 text-start text-[13px] hover:bg-ice-100/60";

/** The way back up the tariff's categories from where one is, each level a step; `line`: an open line, last. */
export function TariffCrumbs({ at, onAt, line }: { at: TariffAt; onAt: (at: TariffAt) => void; line?: string }) {
  const { L } = useT();
  const tx = useTx();
  const sec = HS_SECTIONS.find((s) => s.id === at.sec);
  const crumb = (here: boolean, label: React.ReactNode, to: TariffAt) => (
    <><ChevronRight className="size-3.5 text-faint rtl:-scale-x-100" />{here ? <span className="font-medium text-fg">{label}</span> : <button type="button" onClick={() => onAt(to)} className="text-accent-text hover:underline">{label}</button>}</>
  );
  return (
    <nav aria-label={tx("Where you are in the tariff", "موقعكم في التعرفة")} className="flex flex-wrap items-center gap-1 px-3 py-2 text-[12.5px]">
      {at.sec ? <button type="button" onClick={() => onAt({})} className="text-accent-text hover:underline">{tx("All categories", "كل الفئات")}</button> : <span className="font-medium text-fg">{tx("All categories", "كل الفئات")}</span>}
      {sec && crumb(!at.ch, L(sec.name), { sec: sec.id })}
      {at.ch && crumb(!at.h, <><span className="ltr">{at.ch}</span> · {L(HS_CHAPTERS[at.ch])}</>, { sec: at.sec, ch: at.ch })}
      {at.h && crumb(!line, <span className="ltr">{dotted(at.h)}</span>, at)}
      {line && crumb(true, <span className="ltr">{dotted(line)}</span>, at)}
    </nav>
  );
}

/**
 * Kuwait's tariff by its categories, one level at a time: its sections, a section's chapters, a chapter's headings, a
 * heading's lines. `row`: what a line shows, and does when picked; `tall`: the whole list on the page rather than in a
 * box of its own.
 */
export function TariffBrowser({ at, onAt, row, tall, className }: { at: TariffAt; onAt: (at: TariffAt) => void; row: (l: KwLine, name: Bi) => React.ReactNode; tall?: boolean; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const sec = HS_SECTIONS.find((s) => s.id === at.sec);
  const lines = at.h ? linesUnder(at.h, 400) : [];
  const names = namesOf(lines, true);
  const chev = <ChevronRight className="mt-0.5 size-4 shrink-0 text-faint rtl:-scale-x-100" />;
  return (
    <div className={cx("rounded-xl border border-line bg-white", className)}>
      <div className="border-b border-line"><TariffCrumbs at={at} onAt={onAt} /></div>
      <div className={cx(!tall && "max-h-96 overflow-y-auto")}>
        <ul className="divide-y divide-line" aria-label={at.h ? tx("Lines in Kuwait's tariff", "بنود في التعرفة الكويتية") : undefined}>
          {!sec && HS_SECTIONS.map((s) => (
            <li key={s.id}><button type="button" onClick={() => onAt({ sec: s.id })} className={step}>
              <span className="min-w-0 flex-1">{L(s.name)}<span className="block text-[12px] text-faint">{s.chapters.length > 1 ? tx("Chapters", "الفصول") : tx("Chapter", "الفصل")} <span className="ltr">{s.chapters[0]}{s.chapters.length > 1 ? `–${s.chapters[s.chapters.length - 1]}` : ""}</span></span></span>{chev}
            </button></li>
          ))}
          {sec && !at.ch && sec.chapters.map((ch) => (
            <li key={ch}><button type="button" onClick={() => onAt({ sec: sec.id, ch })} className={step}>
              <span className="ltr w-6 shrink-0 font-mono text-[12.5px] text-faint">{ch}</span><span className="min-w-0 flex-1">{L(HS_CHAPTERS[ch])}</span>{chev}
            </button></li>
          ))}
          {at.ch && !at.h && headingsIn(at.ch).map((h) => (
            <li key={h.code}><button type="button" onClick={() => onAt({ sec: at.sec, ch: at.ch, h: h.code })} className={step}>
              <span className="ltr shrink-0 font-mono text-[12.5px] text-faint">{dotted(h.code)}</span><span className="min-w-0 flex-1">{L(h.name)}</span><span className="shrink-0 text-[12px] text-faint">{h.lines}</span>{chev}
            </button></li>
          ))}
          {at.h && lines.map((x, i) => <li key={x.code}>{row(x, names[i])}</li>)}
        </ul>
      </div>
    </div>
  );
}

/** What Kuwait's tariff says about a code, in one line under it: the line, its duty and releases; or why it fails. */
export function TariffNote({ hs }: { hs: string }) {
  const { L } = useT();
  const tx = useTx();
  const ready = useTariff();
  const facts = useLineFacts();
  const l = lineOf(hs);
  if (!l) return ready || hs.replace(/\D/g, "").length !== 12
    ? <span className="block text-[12px] text-bad">{hs.replace(/\D/g, "").length !== 12 ? tx(`Needs all 12 digits of Kuwait's tariff`, "يحتاج 12 رقماً كما في التعرفة الكويتية") : tx("Not a line of Kuwait's tariff", "ليس بنداً في التعرفة الكويتية")}</span>
    : null;
  return (
    <span className="block text-[12px] text-faint">
      {L(lineName(l))}{l.prohibited.length ? "" : <> · {facts(l)}</>}
      {l.prohibited.length > 0 && <span className="block font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")} ({barredBy(l).map(L).join(tx(", ", "، "))})</span>}
    </span>
  );
}
