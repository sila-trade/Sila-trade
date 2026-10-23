"use client";
import { govChecks } from "@/lib/sila/filing";
import { atCustoms } from "@/lib/sila/policy";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, CircleCheck, CircleDashed, CircleX, FileText, MessageSquareText, TriangleAlert, ChevronDown } from "lucide-react";
import { fmtDate, fmtNum } from "@/lib/format";
import { type Bi, lowerFirst } from "@/lib/i18n";
import { CHECK_STATE, docOn, STAGE, stageName } from "@/lib/sila/catalog";
import { docOf, reusedOn, stage } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { askDocuments } from "@/lib/sila/store";
import type { Check, CheckState, Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, cx, Flag } from "../ui";
import { AnswerBy, byOf, OrgLine, useTx } from "./bits";
import { DocInline } from "./doc-inline";

const ICON: Record<CheckState, typeof CircleCheck> = { pass: CircleCheck, warn: TriangleAlert, fail: CircleX, pending: CircleDashed };
const TONE: Record<CheckState, string> = { pass: "text-ok", warn: "text-warn", fail: "text-bad", pending: "text-faint" };
const b = (en: string, ar: string): Bi => ({ en, ar });

/** The rule each check applies, in one line. */
const RULE: Record<string, Bi> = {
  weights: b("Packages equal, and gross weights under 1 kg apart, on the invoice, packing list and transport document.", "عدد الطرود متطابق، والفرق في الوزن القائم أقل من كيلوغرام واحد، في الفاتورة وقائمة التعبئة ومستند النقل."),
  hs: b("A 12-digit line of Kuwait's tariff on every invoice line, for goods that are not prohibited.", "بند من 12 رقماً في التعرفة الكويتية لكل بند في الفاتورة، لبضائع غير ممنوعة."),
  math: b("Quantity × unit price on every line, and the lines add up to the total.", "الكمية × سعر الوحدة في كل بند، ومجموع البنود يساوي الإجمالي."),
  "vehicle-age": b("Each vehicle no more than ten years past its year of manufacture, counted to the year it arrives, unless the Ministry of Commerce and Industry exempts it.", "ألا يمضي على سنة صنع المركبة أكثر من عشر سنوات حتى سنة وصولها، ما لم تستثنها وزارة التجارة والصناعة."),
  measures: b("No ban the deciding body put on the goods, in its own system or its circular, covers them from where they come.", "لا يشمل البضاعة من منشئها حظر أصدرته الجهة المختصة في نظامها أو تعميمها."),
  conditions: b("The bars the law sets on these goods that turn on what the file doesn't show; the body that applies each one decides.", "أوجه الحظر التي يفرضها القانون على هذه البضاعة ويتوقف تطبيقها على ما لا يظهر في الملف؛ وتقرر كل جهة فيما يخصها."),
  consignee: b("The consignee holds a Kuwaiti import licence valid on arrival.", "المرسل إليه يحمل رخصة استيراد كويتية سارية عند الوصول."),
  duplicate: b("Each consignment's own invoice, packing list, transport document and certificates, on no other file.", "لكل شحنة فاتورتها وقائمة تعبئتها ومستند نقلها وشهاداتها، ولا تُستخدم في ملف آخر."),
  issuer: b("Each document sent in Sila by its sender and unchanged since; the importer and its broker verified.", "كل مستند أرسله مرسله في صلة ولم يتغير منذ ذلك، والمستورد ومخلّصه موثّقان."),
  export: b("The invoice against the export declaration: the same goods and quantities, and values in one currency on the same Incoterms basis.", "الفاتورة مقابل بيان التصدير: البضاعة والكميات نفسها، والقيم بعملة واحدة وعلى أساس إنكوترمز نفسه."),
};

/** The checks run on every document of the file, each with its rule, the evidence and, when it fails, where it stands. */
export function Checks({ s: file, st, me }: { s: Shipment; st?: State; me?: Me; onView?: (docId: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  // customs and the agencies don't see Sila's comparison with the credit: that is the parties' and the banks' business
  const s = me && (me.ws === "customs" || me.ws === "agency") ? { ...file, checks: govChecks(file) } : file;
  const fails = s.checks.filter((c) => c.state === "fail").length;
  const warns = s.checks.filter((c) => c.state === "warn").length;
  const waiting = s.checks.filter((c) => c.state === "pending").length;
  const passed = s.checks.filter((c) => c.state === "pass").length;
  // the documents a check compared open in place, under it
  const [open, setOpen] = useState<string | null>(null);
  // only what needs attention is listed (failed, to note); the checks that passed or wait for documents open on demand,
  // their count already in the line under the title
  const [showAll, setShowAll] = useState(false);
  const RANK = { fail: 0, warn: 1, pending: 2, pass: 3 } as const;
  const ordered = [...s.checks].sort((a, b) => RANK[a.state] - RANK[b.state]);
  const issues = fails + warns, rest = s.checks.length - issues;
  const shown = showAll ? ordered : ordered.slice(0, issues);
  return (
    <Card>
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="text-[15px] font-semibold">{tx("Checks", "الفحوصات")}<span className="ms-2 font-normal tabular-nums text-faint">{s.checks.length}</span></h2>
        <p className={cx("mt-0.5 text-[12.5px] font-medium", fails ? "text-bad" : warns ? "text-warn" : waiting ? "text-muted" : "text-ok")}>
          {fails ? tx(`${fails} failed`, `${fails} لم تجتز`) : warns ? tx(`${warns} to note`, `${warns} للملاحظة`) : waiting ? tx(`${passed} passed`, `${passed} اجتازت`) : tx("All passed", "اجتازت كلها")}
          {fails > 0 && warns > 0 ? tx(` · ${warns} to note`, ` · ${warns} للملاحظة`) : ""}
          {waiting > 0 ? tx(` · ${waiting} waiting for documents`, ` · ${waiting} بانتظار المستندات`) : ""}
        </p>
      </div>
      <ul className="divide-y divide-line">
        {shown.map((c) => {
          const Icon = ICON[c.state];
          const flagged = c.state === "fail" || c.state === "warn";
          return (
            <li key={c.key} className="flex items-start gap-3 px-5 py-3.5">
              <Icon className={cx("mt-0.5 size-[18px] shrink-0", TONE[c.state])} strokeWidth={1.8} />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-medium"><span className="sr-only">{L(CHECK_STATE[c.state].label)}: </span>{L(c.label)}</div>
                <p className={cx("mt-0.5 text-[12.5px] leading-relaxed", c.state === "fail" ? "text-bad" : c.state === "warn" ? "text-warn" : "text-muted")}>{L(c.detail)}</p>
                {flagged && st && <Explain c={c} s={s} st={st} me={me} />}
                {st && c.docs.some((d) => st.docs[d]) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.docs.filter((d) => st.docs[d]).map((d) => (
                      <button key={d} onClick={() => setOpen(open === `${c.key}:${d}` ? null : `${c.key}:${d}`)} aria-expanded={open === `${c.key}:${d}`}
                        className={cx("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[12px] font-medium transition", open === `${c.key}:${d}` ? "border-sea-300 bg-ice-100 text-fg" : "border-line bg-surface text-muted hover:text-fg")}>
                        <FileText className="size-3.5" />{L(docOn(s, st.docs[d].type, "short"))}
                      </button>
                    ))}
                  </div>
                )}
                {st && c.docs.map((d) => open === `${c.key}:${d}` && <DocInline key={d} id={d} st={st} onClose={() => setOpen(null)} />)}
              </div>
            </li>
          );
        })}
        {rest > 0 && (
          <li>
            <button onClick={() => setShowAll(!showAll)} aria-expanded={showAll} className="flex w-full items-center gap-2 px-5 py-3 text-start text-[12.5px] font-medium text-accent-text hover:bg-surface-2">
              <ChevronDown className={cx("size-4 transition", showAll && "rotate-180")} />
              {showAll ? tx("Hide the other checks", "أخفوا الفحوصات الأخرى")
                : issues ? tx(`Show the other ${rest}`, `اعرضوا الفحوصات الأخرى (${rest})`) : tx(`Show the ${rest} checks`, `اعرضوا الفحوصات (${rest})`)}
            </button>
          </li>
        )}
      </ul>
    </Card>
  );
}

/** Under a failed or flagged check: the rule, the evidence (for reused papers, the two files), where it stands, and what to do. */
function Explain({ c, s, st, me }: { c: Check; s: Shipment; st: State; me?: Me }) {
  const { L } = useT();
  const tx = useTx();
  // who has to act: the checklist items this check sent back
  const owners = [...new Set(s.checklist.filter((i) => i.state === "needs_correction" && (i.reason?.en === c.detail.en || (!!i.doc && c.why?.[i.doc]?.en === i.reason?.en))).map((i) => i.owner))];
  const other = c.key === "duplicate" ? reusedOn(st, s)[0]?.other : undefined;
  const returned = c.state === "fail" && owners.length > 0;
  const [by, setBy] = useState("");
  // the documents the check is on: customs asks for a corrected one, which the importer sends or passes on
  const askable = c.state === "fail" ? [...new Set(c.docs.map((d) => st.docs[d]?.type).filter((t): t is NonNullable<typeof t> => !!t))]
    .filter((t) => !s.checklist.some((i) => i.question && i.type === t && i.state !== "checked" && !i.doc)) : [];
  return (
    <div className={cx("mt-3 overflow-hidden rounded-xl border bg-white/70 text-[12.5px]", c.state === "fail" ? "border-bad/20" : "border-warn/25")}>
      {other && <OtherFile s={s} other={other} st={st} me={me} />}
      <dl className="divide-y divide-line">
        {RULE[c.key] && <Fact k={tx("Rule", "القاعدة")}>{L(RULE[c.key])}</Fact>}
        {(returned || c.key === "issuer") && (
          <Fact k={tx("Status", "الحالة")}>
            {returned
              ? <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 text-fg">{tx("Returned for correction to", "أُعيد للتصحيح إلى")} {owners.map((o, i) => <span key={o} className="inline-flex items-center gap-1">{i > 0 && <span className="text-faint">·</span>}<OrgLine org={st.orgs[o]} className="font-medium" /></span>)}</span>
              : <span className="text-fg">{tx("Sender verification in progress", "توثيق المرسل جارٍ")}</span>}
          </Fact>
        )}
      </dl>
      {me?.ws === "customs" && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line px-3.5 py-2.5">
          {askable.map((t) => <button key={t} onClick={() => askDocuments(me.actor, s.id, [{ type: t, text: c.detail }], byOf(by))} className="inline-flex items-center gap-1.5 font-medium text-accent-text hover:underline"><FileText className="size-3.5" />{tx(`Ask for a corrected ${lowerFirst(L(docOn(s, t)))}`, `اطلبوا ${L(docOn(s, t))} مصحّحة`)}</button>)}
          <a href="#questions" className="inline-flex items-center gap-1.5 font-medium text-accent-text hover:underline"><MessageSquareText className="size-3.5" />{tx("Ask the broker", "اسألوا المخلّص")}</a>
          {askable.length > 0 && <AnswerBy id={`by-${c.key}`} value={by} onChange={setBy} />}
        </div>
      )}
    </div>
  );
}

function Fact({ k, children }: { k: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 px-3.5 py-2.5">
      <dt className="text-muted">{k}</dt>
      <dd className="leading-relaxed text-fg">{children}</dd>
    </div>
  );
}

/** Where the viewer could open a file, if they may see it at all (need to know: a party to it, or customs once it's sent in). */
function hrefFor(o: Shipment, me?: Me) {
  if (!me) return undefined;
  if (me.ws === "customs") return atCustoms(o) ? `/customs/pack/?id=${o.id}` : undefined;
  if (me.ws === "broker") return o.broker === me.org.id ? `/broker/file/?id=${o.id}` : undefined;
  if (me.ws === "trade") return [o.importer, o.exporter, o.forwarder].includes(me.org.id) ? `/trade/shipment/?id=${o.id}` : undefined;
  return undefined;
}

/** The earlier file that carries the same papers, side by side with this one. */
function OtherFile({ s, other, st, me }: { s: Shipment; other: Shipment; st: State; me?: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const href = hrefFor(other, me);
  if (!href) return <p className="border-b border-line bg-bad-soft/40 px-3.5 py-2.5 text-fg">{tx("Also on file", "موجودة أيضاً في الملف")} <span className="ltr font-mono font-medium">{other.id}</span> <span className="text-muted">· {tx("not sent to you", "غير مرسل إليكم")}</span></p>;
  const a = docOf(st, s, "INV"), o = docOf(st, other, "INV");
  // narrow columns: names and stages wrap instead of running into each other
  const stageText = (x: Shipment) => { const k = STAGE[stage(x)]; return <span className={cx("font-medium", k.tone === "bad" ? "text-bad" : k.tone === "ok" ? "text-ok" : k.tone === "warn" ? "text-warn" : k.tone === "mark" ? "text-mark" : k.tone === "info" ? "text-info" : "text-muted")}>{L(stageName(x, stage(x)))}</span>; };
  const org = (id: string) => { const x = st.orgs[id]; return x ? <span className="inline-flex items-start gap-1.5"><Flag cc={x.country} /><span>{L(x.short)}</span></span> : "—"; };
  const rows: [React.ReactNode, React.ReactNode, React.ReactNode][] = [
    [tx("Goods", "البضاعة"), L(s.goods), L(other.goods)],
    [tx("Exporter", "المصدّر"), org(s.exporter), org(other.exporter)],
    [tx("Importer", "المستورد"), org(s.importer), org(other.importer)],
    [tx("Invoice total", "إجمالي الفاتورة"), a ? `${a.currency ?? ""} ${fmtNum(a.total ?? 0, lang)}` : "—", o ? `${o.currency ?? ""} ${fmtNum(o.total ?? 0, lang)}` : "—"],
    [tx("Submitted", "قُدّمت"), a ? fmtDate(a.at, lang) : "—", o ? fmtDate(o.at, lang) : "—"],
    [tx("Stage", "المرحلة"), stageText(s), stageText(other)],
  ];
  return (
    <div className="border-b border-line bg-bad-soft/30 px-3.5 py-3">
      <div className="font-semibold text-fg">{tx("Also on file", "موجودة أيضاً في الملف")} <Link href={href} className="ltr inline-flex items-center gap-1 font-mono text-accent-text hover:underline">{other.id}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link></div>
      <table className="mt-2 w-full table-fixed text-start">
        <thead><tr className="text-faint"><th className="w-[30%] py-1 pe-2 text-start font-medium" /><th className="ltr py-1 pe-2 text-start font-mono font-medium">{s.id}</th><th className="ltr py-1 text-start font-mono font-medium">{other.id}</th></tr></thead>
        <tbody>
          {rows.map(([k, x, y], i) => (
            <tr key={i} className="border-t border-line/70 align-top">
              <td className="py-1.5 pe-2 text-muted">{k}</td>
              <td className="min-w-0 break-words py-1.5 pe-2 text-fg">{x}</td>
              <td className="min-w-0 break-words py-1.5 text-fg">{y}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
