"use client";
import { DOC, GOODS, MILESTONE, MODE, PROFILE } from "@/lib/sila/catalog";
import type { Rule } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Row } from "./shell";

/**
 * Public wording for Kuwait's document rules (catalog.ts RULES): when a rule applies, who provides the document, by
 * when, and the published source, without internal research references.
 */
export function useRuleText() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const when = (r: Rule) =>
    r.when.goods?.length ? r.when.goods.map((g) => L(GOODS[g].name)).join(lang === "ar" ? "، " : ", ")
      : r.when.modes?.length ? r.when.modes.map((m) => L(MODE[m])).join(lang === "ar" ? " أو " : " or ")
        : r.when.origin === "gcc" ? tx("GCC origin", "منشأ خليجي") : r.when.origin === "non_gcc" ? tx("Non-GCC origin", "منشأ غير خليجي") : tx("Every import", "كل شحنة مستوردة");
  const owner = (r: Rule) => (r.owner === "broker" ? tx("Customs broker", "المخلّص الجمركي") : L(PROFILE[r.owner]));
  const source = (r: Rule) =>
    L(r.source)
      .replace(/\s*\((note|ملاحظة|ملاح)[^)]*\)?/g, "")
      .replace(/\bKGAC\b/g, "Kuwait Customs")
      .trim();
  return { when, owner, due: (r: Rule) => L(MILESTONE[r.due].label), source, name: (r: Rule) => L(DOC[r.type].name), note: (r: Rule) => L(r.note) };
}

/** Rule rows for a Panel: the document and its note, with who provides it and by when. */
export function RuleRows({ rules, showWhen = false, showSource = false }: { rules: Rule[]; showWhen?: boolean; showSource?: boolean }) {
  const t = useRuleText();
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <ul className="divide-y divide-line">
      {rules.map((r) => (
        <Row key={r.id} title={t.name(r)}
          desc={<>{t.note(r)}{showSource && <span className="mt-1 block text-faint">{tx("Source: ", "المصدر: ")}{t.source(r)}</span>}</>}
          aside={<>{showWhen && <span className="block text-muted">{t.when(r)}</span>}<span className="block">{t.owner(r)} · {t.due(r).toLowerCase()}</span></>} />
      ))}
    </ul>
  );
}
