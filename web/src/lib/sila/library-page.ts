import { dotted as dottedLine, msg, renderBi, fragment } from "./msg";
import { type Bi, listBi } from "../i18n";
import { COUNTRY, DOC } from "./catalog";
import type { Circular, Circulars, LineReference } from "./kb";
import { BODY, bodyName } from "./law";
import { measureSaid } from "./regulation/words";
import { citesOf, triggerText, type Requirement } from "./regulation";
import { codeName, customsSettles, dotted, lineName, postponedSaid } from "./tariff";
import { specificDutyWords } from "./watch-words";

// The library's pages (components/sila/kb.tsx), as data: one tariff line with everything Sila applies to it, and a
// customs circular's row. The screens lay them out with the search and the tariff's categories, and decide nothing.

const b = (en: string, ar: string): Bi => ({ en, ar });

const STAGE: Record<Requirement["stage"], Bi> = {
  "before-import": b("before importing", "قبل الاستيراد"), "before-shipment": b("before shipping", "قبل الشحن"), "with-documents": b("with the documents", "مع المستندات"),
  "on-arrival": b("on arrival", "عند الوصول"), "before-release": b("before release", "قبل الإفراج"),
};
const bodyOf = (body: string): Bi => (BODY[body as keyof typeof BODY] ? bodyName(body as never) : b(body, body));

/** One requirement on the line: what, who, when, where it applies, what follows if unmet, and its document. */
const requirementRow = (x: Requirement, conditional: boolean) => {
  const body = bodyOf(x.body), by = dottedLine([body, STAGE[x.stage]]);
  const where = conditional ? triggerText(x.when) : undefined, unmet = x.unmet?.what;
  return {
    // (the articles of its "otherwise" too: the sub says each row's articles, r2 FG-115)
    data: { id: x.id, cite: citesOf(x) },
    what: x.what,
    line: fragment(msg("libraryPage.requirementRow.1", { by: { text: by }, where: { text: where ?? { en: "", ar: "" } }, unmet: { text: unmet ?? { en: "", ar: "" } }, where2: { key: where ? "yes" : "no" }, unmet2: { key: unmet ? "yes" : "no" } })),
    doc: x.doc && DOC[x.doc] ? (() => { const d = x.ask?.label ?? DOC[x.doc].name; return renderBi(msg("libraryPage.requirementRow.2", { d: { name: d } })); })() : undefined,
    list: x.onList ? renderBi(msg("libraryPage.requirementRow.3", { onList: { text: x.onList } })) : undefined,
  };
};

/** A tariff line as the library shows it (kb.tsx Line). */
export function lineCard(r: LineReference) {
  const { line } = r;
  // the heading, then the subheading where the tariff words it apart (its Arabic is the heading's)
  const heading = codeName(line.code.slice(0, 4)), sub = codeName(line.code.slice(0, 6));
  // (the heading's first clause: its exclusions and the goods of its other subheadings are the tariff's, not this line's)
  const clause = (x: string) => x.split(/[;؛]/)[0].replace(/[.,،:]\s*$/, "").trim();
  // (the subheading in English only, where its words differ: its Arabic is the heading's)
  const where = renderBi(msg("library.lineWhere", { has: { key: heading ? "yes" : "no" }, hcode: { code: dotted(line.code.slice(0, 4)) }, heading: { text: heading ? { en: clause(heading.en), ar: clause(heading.ar) } : { en: "", ar: "" } },
    sub: { key: sub && sub.en !== heading?.en ? "yes" : "no" }, scode: { code: dotted(line.code.slice(0, 6)) }, subname: { text: { en: sub?.en ?? "", ar: "" } } }));
  const country = (c: string) => COUNTRY[c] ?? b(c, c);
  const reqs = [...r.always.map((x) => requirementRow(x, false)), ...r.depends.map((x) => requirementRow(x, true))];
  return {
    data: { code: line.code },
    name: lineName(line),
    where,
    duty: {
      label: b("Customs duty", "الرسوم الجمركية"),
      value: line.rate === null ? specificDutyWords(line.note) : fragment(msg("libraryPage.lineCard.1", { rate: { code: `${line.rate}` } })),
      postponed: r.postponed ? postponedSaid(r.postponed, line.rate) : undefined,
      settles: customsSettles(line.code),
      note: b("None on goods of GCC origin, nor on goods of Arab origin with their certificate (GAFTA).", "لا رسوم على البضائع ذات المنشأ الخليجي، ولا على ذات المنشأ العربي بشهادتها (منطقة التجارة الحرة العربية الكبرى)."),
    },
    released: { label: b("Released by", "تُفرج عنه"), value: r.agencies.length ? listBi(r.agencies, { and: false }) : b("Customs alone", "الجمارك وحدها"), conformity: r.conformity },
    unit: { label: b("Unit", "الوحدة"), value: line.unit },
    bans: r.bans.length ? { label: b("Import prohibited by", "الاستيراد ممنوع من"), value: listBi(r.bans, { and: false }) } : undefined,
    antiDumping: r.antiDumping.map((m) => ({
      data: { law: m.law },
      title: b("Anti-dumping duty", "رسم مكافحة الإغراق"),
      sub: m.only ? fragment(msg("libraryPage.lineCard.2", { fmtDate: { text: measureSaid(m) }, only: { text: m.only } })) : measureSaid(m),
      origins: Object.entries(m.origins).map(([c, o]) => ({
        data: { country: c, named: o.named },
        name: country(c),
        annex: o.annex !== undefined ? { line: b("The cooperating companies the instruction's annex lists", "الشركات المتعاونة المذكورة في ملحق التعليمات"), rate: o.annex } : undefined,
        others: { line: b("Every other producer or exporter", "سائر المنتجين والمصدرين"), rate: o.others },
      })),
    })),
    requirements: {
      title: b("What the bodies require", "ما تتطلبه الجهات"), count: reqs.length,
      sub: b("On this line, with the articles each rests on.", "على هذا البند، مع المواد التي يستند إليها كل متطلب."),
      empty: reqs.length ? undefined : b("Nothing beyond what every import needs: the invoice, the transport document and the declaration.", "لا شيء غير ما يحتاجه كل استيراد: الفاتورة ومستند النقل والبيان."),
      rows: reqs,
    },
    tests: r.groups.length ? {
      title: b("Tests and certificates", "الفحوص والشهادات"), count: r.groups.length,
      rows: r.groups.map(({ group: g, accepts }) => ({
        data: { id: g.id, tests: g.tests },
        goods: g.goods, body: bodyOf(g.agency),
        // (in English by semicolons: a proof's own name may hold a comma)
        accepts: accepts.length ? renderBi(msg("library.accepts", { docs: { list: accepts.map((x) => ({ text: x })), join: "semi" } })) : undefined,
        note: g.note,
      })),
    } : undefined,
  };
}
export type LineCard = ReturnType<typeof lineCard>;

/** A circular's row (kb.tsx CircularRows): its kind, number, year and date, and its subject unless the list is the
 * subject's own (`titled`). */
export function circularRow(c: Circular, subjects: Circulars["subjects"], titled: boolean) {
  const subject = titled ? undefined : subjects[c.subject];
  const n = `${c.number}/${c.date.slice(0, 4)}`;
  return {
    data: { url: c.url, law: c.law },
    line: fragment(msg("libraryPage.circularRow.1", { kind: { key: c.kind === "instruction" || c.kind === "circular" ? c.kind : "other" }, n: { code: `${n}` }, date: { date: c.date }, subject: { text: subject ?? { en: "", ar: "" } }, subject2: { key: subject ? "yes" : "no" } })),
    title: c.title,
  };
}
