"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, CircleCheck, CircleDashed, CircleX, FileText, TriangleAlert } from "lucide-react";
import { fmtDate, fmtNum } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { CHECK_STATE, DOC } from "@/lib/sila/catalog";
import { docOf, stage } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { Check, CheckState, Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, cx } from "../ui";
import { OrgLine, StageBadge, useTx } from "./bits";
import { DocInline } from "./doc-inline";
import { postsOf } from "./customs";

const ICON: Record<CheckState, typeof CircleCheck> = { pass: CircleCheck, warn: TriangleAlert, fail: CircleX, pending: CircleDashed };
const TONE: Record<CheckState, string> = { pass: "text-ok", warn: "text-warn", fail: "text-bad", pending: "text-faint" };
const b = (en: string, ar: string): Bi => ({ en, ar });

/** For each check: what Sila compared, why a mismatch matters, and what happens when it fails. */
const INFO: Record<string, { compares: Bi; why: Bi; next: Bi }> = {
  weights: {
    compares: b("Gross weight and number of packages on the invoice, the packing list and the transport document. Weights may differ by up to 0.5%; package counts must match.", "الوزن الإجمالي وعدد الطرود في الفاتورة وقائمة التعبئة ومستند النقل. يُقبل فرق في الوزن حتى 0.5%، ويجب أن يتطابق عدد الطرود."),
    why: b("Different weights or package counts can mean goods missing, added or misdescribed, and the manifest will not match the declaration at the post.", "اختلاف الأوزان أو عدد الطرود قد يعني بضاعة ناقصة أو زائدة أو موصوفة خطأً، ولن يطابق بيان الحمولة البيانَ الجمركي في المنفذ."),
    next: b("The document that disagrees goes back to whoever submitted it, to correct and resubmit. The first version stays on the record.", "يعود المستند المختلف إلى من قدّمه ليصحّحه ويعيد تقديمه، وتبقى النسخة الأولى في السجل."),
  },
  hs: {
    compares: b("That every line on the invoice carries a 12-digit GCC tariff code, as Kuwait requires.", "أن يحمل كل بند في الفاتورة رمزاً جمركياً خليجياً من 12 رقماً كما تشترط الكويت."),
    why: b("Duty, restrictions and the approving agency all follow the 12-digit code, and a shorter code cannot be keyed into MicroClear.", "الرسوم والقيود والجهة المعتمدة كلها تتبع الرمز المكوّن من 12 رقماً، ولا يمكن إدخال رمز أقصر في مايكروكلير."),
    next: b("The invoice goes back to the exporter to complete the codes. The broker can suggest the codes used for this client before.", "تعود الفاتورة إلى المصدّر لإكمال الرموز، ويستطيع المخلّص اقتراح الرموز المستخدمة لهذا العميل سابقاً."),
  },
  math: {
    compares: b("Quantity × unit price on every line, and the lines against the invoice total.", "الكمية × سعر الوحدة في كل بند، ومجموع البنود مقابل إجمالي الفاتورة."),
    why: b("The customs value comes from the invoice. A total that does not add up is one of the most common reasons a declaration is queried.", "القيمة الجمركية مأخوذة من الفاتورة، والإجمالي غير المتطابق من أكثر أسباب الاستفسار عن البيان شيوعاً."),
    next: b("The invoice goes back to the exporter to correct.", "تعود الفاتورة إلى المصدّر لتصحيحها."),
  },
  consignee: {
    compares: b("The consignee on the transport document against the holder of the Kuwaiti import licence, and the licence's expiry against the arrival date.", "المرسل إليه في مستند النقل مقابل صاحب رخصة الاستيراد الكويتية، وتاريخ انتهاء الرخصة مقابل تاريخ الوصول."),
    why: b("Only the licence holder named as consignee can clear the goods; otherwise the shipping agent cannot release them to the importer.", "لا يُخلّص البضاعة إلا صاحب الرخصة المذكور مرسلاً إليه، وإلا لا يستطيع الوكيل الملاحي تسليمها للمستورد."),
    next: b("The transport document goes back to the forwarder or carrier to amend the consignee, or the importer renews the licence.", "يعود مستند النقل إلى وكيل الشحن أو الناقل لتعديل المرسل إليه، أو يجدد المستورد رخصته."),
  },
  duplicate: {
    compares: b("This invoice's number against every invoice already submitted to Sila, on any file.", "رقم هذه الفاتورة مقابل كل فاتورة سبق تقديمها إلى صلة، في أي ملف."),
    why: b("One invoice should cover one shipment. The same invoice on two files can mean the goods are declared twice, the invoice was copied, or the same sale is being financed twice.", "الفاتورة الواحدة تغطي شحنة واحدة، وظهورها في ملفين قد يعني أن البضاعة صُرّح بها مرتين، أو أن الفاتورة منسوخة، أو أن البيع نفسه يُموَّل مرتين."),
    next: b("The invoice goes back to the exporter. If this is a second delivery under the same sale, the exporter issues a new invoice for it that refers to the first. The broker cannot prepare the declaration until it is resolved.", "تعود الفاتورة إلى المصدّر. فإن كانت هذه دفعة ثانية من البيع نفسه، يُصدر المصدّر لها فاتورة جديدة تشير إلى الأولى. ولا يستطيع المخلّص إعداد البيان حتى تُحل المسألة."),
  },
  issuer: {
    compares: b("Who submitted each document, whether Sila has verified that company, and that each document still matches the fingerprint taken when it was signed.", "من قدّم كل مستند، وهل وثّقت صلة شركته، وأن كل مستند ما زال يطابق البصمة الرقمية المأخوذة عند توقيعه."),
    why: b("A document from a company still being verified is signed, but Sila has not yet confirmed who that company is.", "المستند المقدَّم من شركة قيد التوثيق موقّع، لكن صلة لم تتأكد بعد من هوية الشركة."),
    next: b("Nothing is sent back. Until verification completes, the document stays flagged for everyone on the file.", "لا يُعاد شيء، وحتى يكتمل التوثيق يبقى المستند مُعلَّماً لكل أطراف الملف."),
  },
};

/** Sila's checks across the documents (07 §5.3): advice only, each showing what it compared and, when it fails, what it means. */
export function Checks({ s, st, me }: { s: Shipment; st?: State; me?: Me; onView?: (docId: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  const fails = s.checks.filter((c) => c.state === "fail").length;
  // the documents a check compared open in place, under it
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Card>
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="text-[15px] font-semibold">{tx("Checks", "الفحوصات")}</h2>
        <p className="mt-0.5 text-[12.5px] text-muted">
          <span className={cx("font-medium", fails ? "text-bad" : "text-fg")}>{fails ? tx(`${fails} problem${fails > 1 ? "s" : ""} found`, fails === 1 ? "مشكلة واحدة" : `${fails} مشكلات`) : tx("Nothing wrong so far", "لا مشكلات حتى الآن")}</span>
          {" · "}{tx("Run on every document as it is submitted. Advice only; the decision stays with customs in MicroClear.", "تُشغَّل على كل مستند فور تقديمه. للاسترشاد فقط؛ القرار للجمارك في مايكروكلير.")}
        </p>
      </div>
      <ul className="divide-y divide-line">
        {s.checks.map((c) => {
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
                        <FileText className="size-3.5" />{L(DOC[st.docs[d].type].short)}
                      </button>
                    ))}
                  </div>
                )}
                {st && c.docs.map((d) => open === `${c.key}:${d}` && <DocInline key={d} id={d} st={st} onClose={() => setOpen(null)} />)}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** The explanation under a failed or flagged check: the other file (for a reused invoice), why it matters, who acts next. */
function Explain({ c, s, st, me }: { c: Check; s: Shipment; st: State; me?: Me }) {
  const { L } = useT();
  const tx = useTx();
  const info = INFO[c.key];
  // who has to act: the checklist items this check sent back
  const owners = [...new Set(s.checklist.filter((i) => i.state === "needs_correction" && i.reason?.en === c.detail.en).map((i) => i.owner))];
  const other = c.key === "duplicate" ? otherFile(st, s) : undefined;
  return (
    <div className={cx("mt-3 overflow-hidden rounded-xl border text-[12.5px]", c.state === "fail" ? "border-bad/20" : "border-warn/25")}>
      {other && <OtherFile s={s} other={other} st={st} me={me} />}
      <dl className="divide-y divide-line bg-white/70">
        {info && <Fact k={tx("What Sila compared", "ما قارنته صلة")}>{L(info.compares)}</Fact>}
        {info && <Fact k={tx("Why it matters", "لماذا يهم")}>{L(info.why)}</Fact>}
        {info && (
          <Fact k={tx("What happens next", "ما الذي يحدث بعد ذلك")}>
            {L(info.next)}
            {owners.length > 0 && c.state === "fail" && (
              <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-fg">
                {tx("Sent back to", "أُعيد إلى")} {owners.map((o, i) => <span key={o} className="inline-flex items-center gap-1">{i > 0 && <span className="text-faint">·</span>}<OrgLine org={st.orgs[o]} className="font-medium" /></span>)}
              </span>
            )}
            {me?.ws === "customs" && <span className="mt-1.5 block text-muted">{tx("The decision stays with you in MicroClear. You can ask the broker about it inside this file.", "يبقى القرار لك في مايكروكلير، ويمكنك سؤال المخلّص عنه داخل هذا الملف.")}</span>}
          </Fact>
        )}
      </dl>
    </div>
  );
}

function Fact({ k, children }: { k: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-3.5 py-2.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-4">
      <dt className="font-semibold text-fg">{k}</dt>
      <dd className="leading-relaxed text-muted">{children}</dd>
    </div>
  );
}

/** The earlier file that carries the same invoice number. */
function otherFile(st: State, s: Shipment) {
  const inv = docOf(st, s, "INV");
  if (!inv) return undefined;
  return st.shipments.find((o) => o.id !== s.id && o.checklist.some((i) => i.type === "INV" && i.doc && st.docs[i.doc]?.number === inv.number));
}

/** Where the viewer could open a file, if they may see it at all (need to know: a party to it, or customs at a post it was shared with). */
function hrefFor(o: Shipment, me?: Me) {
  if (!me) return undefined;
  if (me.ws === "customs") return o.customs.shared && postsOf(me).includes(o.post) ? `/customs/pack/?id=${o.id}` : undefined;
  if (me.ws === "broker") return o.broker === me.org.id ? `/broker/file/?id=${o.id}` : undefined;
  if (me.ws === "trade") return [o.importer, o.exporter, o.forwarder].includes(me.org.id) ? `/trade/shipment/?id=${o.id}` : undefined;
  return undefined;
}

/** The other file, side by side with this one: what it carried, who was on it, where it stands, and the invoice totals. */
function OtherFile({ s, other, st, me }: { s: Shipment; other: Shipment; st: State; me?: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const href = hrefFor(other, me);
  if (!href) {
    return <p className="border-b border-line bg-bad-soft/40 px-3.5 py-2.5 text-bad">{tx(`The other file, ${other.id}, belongs to parties outside this shipment, so its details are not shown.`, `الملف الآخر ${other.id} يعود لأطراف خارج هذه الشحنة، لذلك لا تظهر تفاصيله.`)}</p>;
  }
  const a = docOf(st, s, "INV"), o = docOf(st, other, "INV");
  const sameParties = other.importer === s.importer && other.exporter === s.exporter;
  const rows: [React.ReactNode, React.ReactNode, React.ReactNode][] = [
    [tx("File", "الملف"), <span key="a" className="ltr font-mono">{s.id}</span>, <Link key="b" href={href} className="ltr inline-flex items-center gap-1 font-mono font-medium text-accent-text hover:underline">{other.id}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>],
    [tx("Goods", "البضاعة"), L(s.goods), L(other.goods)],
    [tx("Exporter", "المصدّر"), <OrgLine key="a" org={st.orgs[s.exporter]} />, <OrgLine key="b" org={st.orgs[other.exporter]} />],
    [tx("Importer", "المستورد"), <OrgLine key="a" org={st.orgs[s.importer]} />, <OrgLine key="b" org={st.orgs[other.importer]} />],
    [tx("Invoice total", "إجمالي الفاتورة"), a ? `${a.currency ?? ""} ${fmtNum(a.total ?? 0, lang)}` : "—", o ? `${o.currency ?? ""} ${fmtNum(o.total ?? 0, lang)}` : "—"],
    [tx("Invoice submitted", "تقديم الفاتورة"), a ? fmtDate(a.at, lang) : "—", o ? fmtDate(o.at, lang) : "—"],
    [tx("Stage", "المرحلة"), <StageBadge key="a" s={s} />, <StageBadge key="b" s={other} />],
  ];
  const sameTotal = a && o && a.total === o.total && a.currency === o.currency;
  return (
    <div className="border-b border-line bg-bad-soft/30 px-3.5 py-3">
      <div className="font-semibold text-fg">{tx("The same invoice on two files", "الفاتورة نفسها في ملفين")}</div>
      <p className="mt-0.5 text-muted">
        {sameParties ? tx("Same exporter and importer", "المصدّر والمستورد أنفسهم") : tx("Different parties", "أطراف مختلفة")}
        {" · "}{sameTotal ? tx("same invoice total", "إجمالي الفاتورة نفسه") : tx("different invoice totals", "إجمالي فاتورة مختلف")}
        {stage(other) === "released" && <> · {tx(`${other.id} has already been released`, `أُفرج عن ${other.id} بالفعل`)}</>}
      </p>
      <div className="mt-2.5 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-start">
          <thead><tr className="text-faint"><th className="py-1 pe-3 text-start font-medium" /><th className="py-1 pe-3 text-start font-medium">{tx("This file", "هذا الملف")}</th><th className="py-1 text-start font-medium">{tx("Earlier file", "الملف السابق")}</th></tr></thead>
          <tbody>
            {rows.map(([k, x, y], i) => (
              <tr key={i} className="border-t border-line/70 align-top">
                <td className="py-1.5 pe-3 font-medium text-muted">{k}</td>
                <td className="py-1.5 pe-3 text-fg">{x}</td>
                <td className="py-1.5 text-fg">{y}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
