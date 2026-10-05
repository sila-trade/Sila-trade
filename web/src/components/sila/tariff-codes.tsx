"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Plus, Search, X } from "lucide-react";
import { agencyName, conformityOf, lineName, lineOf, loadTariff, searchTariff, subscribeTariff, tariffReady, tariffVersion, type KwLine } from "@/lib/sila/tariff";
import { useT } from "../i18n-provider";
import { cx, field, label } from "../ui";
import { useTx } from "./bits";

/** Kuwait's tariff, loading once in the background. True once the whole tariff is in. */
export function useTariff() {
  useEffect(() => { loadTariff(); }, []);
  useSyncExternalStore(subscribeTariff, tariffVersion, () => 0);
  return tariffReady();
}

/** A code written the way the tariff prints it: 0804.10.29.00.00. */
export const dotted = (hs: string) => hs.replace(/\D/g, "").replace(/^(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?$/, (_, ...g) => g.slice(0, 5).filter(Boolean).join("."));

/** One line's duty and releases, in a sentence. */
export function useLineFacts() {
  const { L } = useT();
  const tx = useTx();
  return (l: KwLine) => [
    l.rate === null ? tx("specific duty", "رسوم نوعية") : l.rate === 0 ? tx("free of duty", "معفاة من الرسوم") : tx(`${l.rate}% duty`, `رسوم ${l.rate}%`),
    l.agencies.length ? `${tx("released by", "تُفرج عنه")} ${l.agencies.map((a) => L(agencyName(a))).join(tx(", ", "، "))}` : "",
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
  const add = (code: string) => { if (!codes.includes(code)) onChange([...codes, code]); setQ(""); };
  const found = ready && q.trim().length > 1 ? searchTariff(q, 10) : [];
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
                  {l && <span className="block text-[12px] text-muted">{facts(l)}</span>}
                  {l && banned(l) && <span className="block text-[12px] font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")} ({l.prohibited.map((a) => L(agencyName(a))).join(tx(", ", "، "))})</span>}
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
          {found.map((x) => (
            <li key={x.code}>
              <button type="button" disabled={banned(x) || codes.includes(x.code)} onClick={() => add(x.code)} className="flex w-full items-start gap-2.5 px-3 py-2 text-start enabled:hover:bg-ice-100/60 disabled:opacity-70">
                <Plus className="mt-0.5 size-4 shrink-0 text-sea-600" />
                <span className="min-w-0"><span className="ltr font-mono text-[12.5px] text-fg">{dotted(x.code)}</span> <span>{L(lineName(x))}</span>
                  <span className="block text-[12px] text-muted">{facts(x)}</span>
                  {banned(x) && <span className="block text-[12px] font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")}</span>}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {found.length === 10 && <p className="mt-1 text-[12px] text-faint">{tx("The first 10 lines. More words or digits narrow it.", "أول 10 بنود. كلمات أو أرقام أكثر تضيّق البحث.")}</p>}
      {ready && q.trim().length > 1 && !found.length && <p className="mt-1 text-[12px] text-faint">{tx("No line of Kuwait's tariff matches that.", "لا يطابق ذلك أي بند في التعرفة الكويتية.")}</p>}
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
      {L(lineName(l))} · {facts(l)}
      {l.prohibited.length > 0 && <span className="block font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")} ({l.prohibited.map((a) => L(agencyName(a))).join(tx(", ", "، "))})</span>}
    </span>
  );
}
