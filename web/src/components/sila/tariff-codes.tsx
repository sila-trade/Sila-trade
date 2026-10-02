"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Plus, Search } from "lucide-react";
import { agencyName, conformityOf, lineName, lineOf, linesUnder, loadTariff, searchTariff, subscribeTariff, tariffReady, tariffVersion, type KwLine } from "@/lib/sila/tariff";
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
 * HS codes against Kuwait's tariff: each code the user writes is checked line by line (the 12-digit line, its duty
 * and the agencies that release it; or the lines to choose from under a shorter code), and a search finds a line by
 * its words.
 */
export function TariffCodes({ value, onChange, hint }: { value: string; onChange: (v: string) => void; hint: string }) {
  const { L } = useT();
  const tx = useTx();
  const ready = useTariff();
  const facts = useLineFacts();
  const [q, setQ] = useState("");
  const codes = value.split(/[\s,;]+/).map((x) => x.replace(/\D/g, "")).filter(Boolean);
  const put = (from: string, to: string) => onChange(codes.map((c) => (c === from ? to : c)).join(" "));
  const add = (code: string) => { if (!codes.includes(code)) onChange([...codes, code].join(" ")); setQ(""); };
  const found = ready && q.trim().length > 1 ? searchTariff(q, 6) : [];
  return (
    <div className="min-w-0">
      <label className={label}>{tx("HS codes, if you know them", "رموز النظام المنسق، إن كنت تعرفها")}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className={cx(field, "ltr font-mono")} placeholder="0804 10 29 00 00" aria-label={tx("HS codes", "رموز النظام المنسق")} />
      {codes.length === 0 && <p className="mt-1 text-[12px] text-faint">{hint}</p>}
      {codes.length > 0 && (
        <ul className="mt-1.5 space-y-1.5 text-[12px]">
          {codes.map((c) => {
            const l = lineOf(c);
            if (l) return (
              <li key={c} className="text-muted">
                <span className="ltr font-mono text-fg">{dotted(c)}</span> · {L(lineName(l))}
                <span className="block text-faint">{facts(l)}</span>
                {l.prohibited.length > 0 && <span className="block font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")} ({l.prohibited.map((a) => L(agencyName(a))).join(tx(", ", "، "))})</span>}
              </li>
            );
            if (!ready) return <li key={c} className="text-faint"><span className="ltr font-mono">{dotted(c)}</span> · {tx("checking Kuwait's tariff", "جارٍ التحقق من التعرفة الكويتية")}</li>;
            const under = c.length < 12 ? linesUnder(c, 40) : [];
            if (!under.length) return <li key={c} className="text-bad"><span className="ltr font-mono">{dotted(c)}</span> · {tx("not in Kuwait's tariff", "غير موجود في التعرفة الكويتية")}</li>;
            return (
              <li key={c} className="text-warn">
                <span className="ltr font-mono">{dotted(c)}</span> · {tx(`${under.length === 40 ? "40 or more" : under.length} line${under.length === 1 ? "" : "s"} under it in Kuwait's tariff; pick the 12-digit one`, `${under.length === 40 ? "40 أو أكثر من" : under.length} بند تحته في التعرفة الكويتية؛ اختر البند ذا 12 رقماً`)}
                <span className="mt-1 flex max-h-52 flex-col overflow-y-auto rounded-lg border border-line bg-surface">
                  {[...new Set(under.map((x) => x.code.slice(0, 4)))].map((h) => (
                    <span key={h} className="contents">
                      <span className="border-b border-line bg-surface-2 px-2.5 py-1.5 text-faint"><span className="ltr font-mono">{dotted(h)}</span> · {L(under.find((x) => x.code.startsWith(h))!.heading)}</span>
                      {under.filter((x) => x.code.startsWith(h)).map((x) => (
                        <button key={x.code} type="button" onClick={() => put(c, x.code)} className="flex items-baseline gap-2 border-b border-line px-2.5 py-1.5 text-start text-muted last:border-0 hover:bg-ice-100/60">
                          <span className="ltr shrink-0 font-mono text-fg">{dotted(x.code)}</span><span className="min-w-0 truncate">{L(lineName(x, true))}</span>
                        </button>
                      ))}
                    </span>
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="relative mt-2">
        <Search className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} disabled={!ready} className={cx(field, "ps-8 text-[12.5px]")} placeholder={ready ? tx("Find a code by its goods, e.g. dates", "ابحث عن رمز بالبضاعة، مثل: تمور") : tx("Loading Kuwait's tariff…", "جارٍ تحميل التعرفة الكويتية…")} aria-label={tx("Find a code in Kuwait's tariff", "ابحث عن رمز في التعرفة الكويتية")} />
      </div>
      {found.length > 0 && (
        <ul className="mt-1 divide-y divide-line rounded-lg border border-line bg-surface text-[12px]">
          {found.map((x) => (
            <li key={x.code}>
              <button type="button" onClick={() => add(x.code)} className="flex w-full items-start gap-2 px-2.5 py-1.5 text-start hover:bg-ice-100/60">
                <Plus className="mt-0.5 size-3.5 shrink-0 text-sea-600" />
                <span className="min-w-0"><span className="ltr font-mono text-fg">{dotted(x.code)}</span> <span className="text-muted">{L(lineName(x))}</span><span className="block text-faint">{facts(x)}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {ready && q.trim().length > 1 && !found.length && <p className="mt-1 text-[12px] text-faint">{tx("No line matches those words.", "لا يوجد بند يطابق هذه الكلمات.")}</p>}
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
    ? <span className="block text-[11.5px] text-bad">{hs.replace(/\D/g, "").length !== 12 ? tx(`Needs all 12 digits of Kuwait's tariff`, "يحتاج 12 رقماً كما في التعرفة الكويتية") : tx("Not a line of Kuwait's tariff", "ليس بنداً في التعرفة الكويتية")}</span>
    : null;
  return (
    <span className="block text-[11.5px] text-faint">
      {L(lineName(l))} · {facts(l)}
      {l.prohibited.length > 0 && <span className="block font-medium text-bad">{tx("Import prohibited", "الاستيراد ممنوع")} ({l.prohibited.map((a) => L(agencyName(a))).join(tx(", ", "، "))})</span>}
    </span>
  );
}
