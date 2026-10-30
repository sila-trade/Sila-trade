"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, ExternalLink, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { Card, CardHeader, PageHeader, Tabs } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { COUNTRY, DOC } from "@/lib/sila/catalog";
import { findCirculars, lineReference, loadCirculars, type Circular, type Circulars } from "@/lib/sila/kb";
import { BODY, bodyName, cite, INSTRUMENT } from "@/lib/sila/law";
import { measureSaid } from "@/lib/sila/regulation/antidumping";
import { triggerText, type Requirement } from "@/lib/sila/regulation";
import { codeName, dotted, type KwLine, lineName, postponedSaid, searchTariff } from "@/lib/sila/tariff";
import type { Bi } from "@/lib/i18n";
import { Cites } from "./law";
import { LawCorpus } from "./law-corpus";
import { GroupBack, GroupList } from "./groups";
import { usePages } from "./pages";
import { sectionOf, TariffBrowser, TariffCrumbs, type TariffAt, useLineFacts, useTariff } from "./tariff-codes";

// The library (docs/build/LEGAL-LIBRARY-PLAN.md), for brokers, Kuwaiti importers and customs: the tariff's lines with
// everything Sila applies to each, the regulations (the requirements by body, the laws and instructions, the bodies),
// and customs' circulars and instructions. Arabic is the authentic text; English Sila translated says so.

const b = (en: string, ar: string): Bi => ({ en, ar });
type View = "goods" | "regulations" | "circulars";
const STAGE: Record<Requirement["stage"], Bi> = {
  "before-import": b("before importing", "قبل الاستيراد"), "before-shipment": b("before shipping", "قبل الشحن"), "with-documents": b("with the documents", "مع المستندات"),
  "on-arrival": b("on arrival", "عند الوصول"), "before-release": b("before release", "قبل الإفراج"),
};

export function Library() {
  const tx = useTx();
  const sp = useSearchParams();
  const router = useRouter();
  const view = (["goods", "regulations", "circulars"].includes(sp.get("v") ?? "") ? sp.get("v") : "goods") as View;
  const go = (v: View) => router.replace(`?v=${v}`, { scroll: false });
  return (
    <>
      <PageHeader title={tx("Library", "المكتبة")}
        sub={tx("Kuwait's tariff, the requirements of each body, and the laws and customs instructions Sila applies, with their sources.", "التعرفة الكويتية، ومتطلبات كل جهة، والقوانين والتعليمات الجمركية التي تطبقها صلة، مع مصادرها.")} />
      <div className="mb-5">
        <Tabs value={view} onChange={go} label={tx("Library", "المكتبة")} items={[
          { value: "goods", label: tx("Goods codes", "رموز البضائع") },
          { value: "regulations", label: tx("Regulations", "الأنظمة") },
          { value: "circulars", label: tx("Customs circulars", "التعاميم الجمركية") },
        ]} />
      </div>
      {view === "goods" && <Goods />}
      {view === "regulations" && <LawCorpus />}
      {view === "circulars" && <CircularList />}
    </>
  );
}

// ------------------------------------------------------------------ goods codes

function Goods() {
  const { L } = useT();
  const tx = useTx();
  const sp = useSearchParams();
  const router = useRouter();
  const ready = useTariff();
  const facts = useLineFacts();
  const code = sp.get("code") ?? "";
  const [q, setQ] = useState(code ? "" : sp.get("q") ?? "");
  const found = useMemo(() => (ready && q.trim() ? searchTariff(q, 30) : []), [ready, q]);
  // where one is in the tariff's categories, in the address so the way back is the browser's too
  const at: TariffAt = { sec: sp.get("sec") ?? undefined, ch: sp.get("ch") ?? undefined, h: sp.get("h") ?? undefined };
  const to = (x: TariffAt & { code?: string }) => router.replace(`?${new URLSearchParams(Object.entries({ v: "goods", ...x }).filter((e): e is [string, string] => !!e[1]))}`, { scroll: false });
  // a line opened, from the categories or a search, sits where the tariff puts it
  const open = (c: string) => { to({ sec: sectionOf(c.slice(0, 2)), ch: c.slice(0, 2), h: c.slice(0, 4), code: c }); setQ(""); };
  const line = (l: KwLine, name: Bi) => (
    <button type="button" onClick={() => open(l.code)} className="flex w-full items-start gap-2.5 px-3 py-2.5 text-start text-[13px] hover:bg-ice-100/60">
      <span className="min-w-0 flex-1"><span className="ltr font-mono text-[12.5px] text-fg">{dotted(l.code)}</span> <bdi>{L(name)}</bdi>
        <span className="block text-[12px] text-muted">{l.prohibited.length ? tx("Import prohibited", "الاستيراد ممنوع") : facts(l)}</span></span>
      <ChevronRight className="mt-0.5 size-4 shrink-0 text-faint rtl:-scale-x-100" />
    </button>
  );
  return (
    <div className="space-y-5">
      <Card className="p-5">
        <form onSubmit={(e) => e.preventDefault()} className="relative">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Code or goods", "الرمز أو البضاعة")}
            placeholder={tx("A code (8517 or 851713000000) or goods (LED lamps, basmati rice)", "رمز (8517 أو 851713000000) أو بضاعة (مصابيح LED، أرز بسمتي)")}
            className="w-full rounded-xl border border-line bg-surface-solid/80 py-3 pe-3 ps-10 text-[14px] outline-none focus:border-accent" />
        </form>
        {!ready && <p className="mt-3 text-[12.5px] text-muted">{tx("Loading Kuwait's tariff…", "جارٍ تحميل التعرفة الكويتية…")}</p>}
        {ready && q.trim() && !found.length && <p className="mt-3 text-[12.5px] text-muted">{tx("No line of the tariff matches.", "لا يطابق أي بند في التعرفة.")}</p>}
        {found.length > 0 && (
          <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
            {found.map((l) => <li key={l.code}>{line(l, lineName(l))}</li>)}
          </ul>
        )}
      </Card>
      {ready && !q.trim() && !code && <TariffBrowser at={at} onAt={to} tall row={line} />}
      {ready && !q.trim() && code && (
        <>
          <Card><TariffCrumbs at={{ sec: sectionOf(code.slice(0, 2)), ch: code.slice(0, 2), h: code.slice(0, 4) }} onAt={to} line={code} /></Card>
          <Line code={code} />
        </>
      )}
    </div>
  );
}

function Line({ code }: { code: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const r = lineReference(code);
  if (!r) return <Card className="p-5"><p className="text-[13px] text-muted">{tx(`${dotted(code)} isn't a line of Kuwait's tariff.`, `${dotted(code)} ليس بنداً في التعرفة الكويتية.`)}</p></Card>;
  const { line } = r;
  // the heading, then the subheading where the tariff words it apart (its Arabic is the heading's)
  const heading = codeName(line.code.slice(0, 4)), sub = codeName(line.code.slice(0, 6));
  // (the heading's first clause: its exclusions and the goods of its other subheadings are the tariff's, not this line's)
  const clause = (x: string) => x.split(/[;؛]/)[0].replace(/[.,،:]\s*$/, "").trim();
  const where = [heading && `${dotted(line.code.slice(0, 4))} ${clause(L(heading))}`, lang === "en" && sub && sub.en !== heading?.en ? `${dotted(line.code.slice(0, 6))} ${sub.en}` : ""].filter(Boolean).join(" · ");
  const country = (c: string) => (COUNTRY[c] ? L(COUNTRY[c]) : c);
  const req = (x: Requirement, conditional: boolean) => (
    <li key={x.id} className="px-5 py-3 text-[12.5px]">
      <div className="text-fg">{L(x.what)}</div>
      <div className="mt-0.5 text-muted">
        {L(BODY[x.body] ? bodyName(x.body) : b(x.body, x.body))} · {L(STAGE[x.stage])}
        {conditional ? <> · {tx("where", "حيث")} {L(triggerText(x.when))}</> : null}
        {x.unmet ? <> · {tx("otherwise", "وإلا")}: {L(x.unmet.what)}</> : null}
      </div>
      {x.doc && DOC[x.doc] && <div className="text-muted">{tx("Document", "المستند")}: {L(x.ask?.label ?? DOC[x.doc].name)}</div>}
      {x.onList && <div className="text-muted">{tx("Applies where it is on", "ينطبق حيث يرد في")} {L(x.onList)}</div>}
      <Cites cs={x.cite} className="block" />
    </li>
  );
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title={<span><span className="ltr font-mono">{dotted(line.code)}</span> · <bdi>{L(lineName(line))}</bdi></span>}
          sub={where} />
        <dl className="grid gap-x-6 gap-y-3 px-5 pb-5 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="text-muted">{tx("Customs duty", "الرسوم الجمركية")}</dt>
            <dd className="text-fg">{line.rate === null ? tx(`Specific: ${line.note}`, `نوعية: ${line.note}`) : `${line.rate}%`}{line.rate !== null ? tx(" of the CIF value", " من القيمة (CIF)") : ""}</dd>
            {r.postponed && <dd className="mt-1 text-warn">{L(postponedSaid(r.postponed, line.rate))}</dd>}
            <dd className="mt-1 text-[12px] text-faint">{tx("None on goods of GCC origin, nor on goods of Arab origin with their certificate (GAFTA).", "لا رسوم على البضائع ذات المنشأ الخليجي، ولا على ذات المنشأ العربي بشهادتها (منطقة التجارة الحرة العربية الكبرى).")}</dd>
          </div>
          <div>
            <dt className="text-muted">{tx("Released by", "تُفرج عنه")}</dt>
            <dd className="text-fg">{r.agencies.length ? r.agencies.map(L).join(tx(", ", "، ")) : tx("Customs alone", "الجمارك وحدها")}</dd>
            {r.conformity && <dd className="mt-1 text-muted">{L(r.conformity)}</dd>}
          </div>
          <div>
            <dt className="text-muted">{tx("Unit", "الوحدة")}</dt>
            <dd className="text-fg">{L(line.unit)}</dd>
          </div>
          {r.bans.length > 0 && (
            <div>
              <dt className="text-muted">{tx("Import prohibited by", "الاستيراد ممنوع من")}</dt>
              <dd className="font-medium text-bad">{r.bans.map(L).join(tx(", ", "، "))}</dd>
            </div>
          )}
        </dl>
      </Card>

      {r.antiDumping.length > 0 && r.antiDumping.map((m) => (
        <Card key={m.law}>
          <CardHeader title={tx("Anti-dumping duty", "رسم مكافحة الإغراق")} sub={<>{L(measureSaid(m, fmtDate))}{m.only ? <>{tx("; ", "؛ ")}{L(m.only)}</> : null} · <Cites cs={cite(m.law)} /></>} />
          <div className="divide-y divide-line">
            {Object.entries(m.origins).map(([c, o]) => (
              <div key={c} className="px-5 py-3 text-[12.5px]">
                <div className="font-medium text-fg">{country(c)}</div>
                <ul className="mt-1 space-y-0.5 text-muted">
                  {o.named.map(([n, rate]) => <li key={n} className="flex justify-between gap-3"><bdi className="ltr">{n}</bdi><span className="tabular-nums">{rate}%</span></li>)}
                  {o.annex !== undefined && <li className="flex justify-between gap-3"><span>{tx("The cooperating companies the instruction's annex lists", "الشركات المتعاونة المذكورة في ملحق التعليمات")}</span><span className="tabular-nums">{o.annex}%</span></li>}
                  <li className="flex justify-between gap-3"><span>{tx("Every other producer or exporter", "سائر المنتجين والمصدرين")}</span><span className="tabular-nums">{o.others}%</span></li>
                </ul>
              </div>
            ))}
          </div>
        </Card>
      ))}

      <Card>
        <CardHeader title={tx("What the bodies require", "ما تتطلبه الجهات")} count={r.always.length + r.depends.length}
          sub={tx("On this line, with the articles each rests on.", "على هذا البند، مع المواد التي يستند إليها كل متطلب.")} />
        {r.always.length + r.depends.length === 0 ? <p className="px-5 pb-5 text-[12.5px] text-muted">{tx("Nothing beyond what every import needs: the invoice, the transport document and the declaration.", "لا شيء غير ما يحتاجه كل استيراد: الفاتورة ومستند النقل والبيان.")}</p> : (
          <ul className="divide-y divide-line">
            {r.always.map((x) => req(x, false))}
            {r.depends.map((x) => req(x, true))}
          </ul>
        )}
      </Card>

      {r.groups.length > 0 && (
        <Card>
          <CardHeader title={tx("Tests and certificates", "الفحوص والشهادات")} count={r.groups.length} />
          <ul className="divide-y divide-line">
            {r.groups.map(({ group: g, accepts }) => (
              <li key={g.id} className="px-5 py-3 text-[12.5px]">
                <div className="font-medium text-fg">{L(g.goods)} <span className="font-normal text-muted">· {L(BODY[g.agency as keyof typeof BODY] ? bodyName(g.agency as never) : b(g.agency, g.agency))}</span></div>
                {accepts.length ? <div className="mt-0.5 text-muted">{tx("Accepts", "تقبل")}: {accepts.map(L).join(tx("; ", "؛ "))}</div> : null}
                {g.tests.length > 0 && <ul className="mt-1 list-disc space-y-0.5 ps-5 text-muted">{g.tests.map((t, i) => <li key={i}>{L(t.what)}{t.cite?.length ? <> <Cites cs={t.cite} /></> : null}</li>)}</ul>}
                {g.note && <div className="mt-1 text-faint">{L(g.note)}</div>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ customs circulars

/** Customs' subjects, in the order a trader looks for them. */
const SUBJECTS = ["bans", "duty", "agencies", "documents", "transit", "exports", "zones", "narcotics", "permits", "admin", "other"];

function CircularList() {
  const { L, lang } = useT();
  const tx = useTx();
  const sp = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState<Circulars | null | undefined>(undefined);
  const [q, setQ] = useState("");
  // the subject open, in the address so the way back is the browser's too
  const subject = sp.get("s") ?? "";
  const openSubject = (s: string) => router.replace(s ? `?v=circulars&s=${s}` : "?v=circulars", { scroll: false });
  useEffect(() => { let on = true; void loadCirculars().then((d) => on && setData(d)); return () => { on = false; }; }, []);
  if (data === undefined) return <Card className="p-5"><p className="text-[13px] text-muted">{tx("Loading…", "جارٍ التحميل…")}</p></Card>;
  if (data === null) return <Card className="p-5"><p className="text-[13px] text-muted">{tx("The list couldn't be loaded.", "تعذّر تحميل القائمة.")}</p></Card>;
  const of = (k: string) => data.items.filter((c) => c.subject === k);
  const subjects = [...SUBJECTS, ...Object.keys(data.subjects).filter((k) => !SUBJECTS.includes(k))].filter((k) => of(k).length);
  const name = (k: string) => L(data.subjects[k] ?? b(k, k));
  // a search looks through them all, a subject's own list through its own
  const rows = q.trim() || subject ? findCirculars(data.items, q, subject || undefined) : [];
  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Search the circulars", "ابحثوا في التعاميم")} placeholder={tx("Words, a number (24/2024) or a year", "كلمات أو رقم (24/2024) أو سنة")}
            className="w-full rounded-xl border border-line bg-surface-solid/80 py-3 pe-3 ps-10 text-[14px] outline-none focus:border-accent" />
        </div>
        <p className="mt-3 text-[12px] text-faint">{L(data.source)}</p>
      </Card>
      {!q.trim() && !subject ? (
        <Card>
          <CardHeader title={tx("Circulars and instructions", "التعاميم والتعليمات")} count={data.items.length} />
          <GroupList label={tx("Subjects", "المواضيع")} onOpen={openSubject} groups={subjects.map((k) => {
            const newest = of(k).reduce((a, c) => (c.date > a ? c.date : a), "");
            return { key: k, name: name(k), count: of(k).length, sub: tx(`Latest ${fmtDate(newest, "en")}`, `آخرها ${fmtDate(newest, lang)}`) };
          })} />
        </Card>
      ) : (
        <CircularRows rows={rows} subjects={data.subjects} resetOn={`${q}|${subject}`} title={subject ? name(subject) : undefined}
          back={subject ? <GroupBack all={tx("All subjects", "كل المواضيع")} here={name(subject)} count={rows.length} onBack={() => openSubject("")} /> : undefined} />
      )}
    </div>
  );
}

/** The circulars found, in pages, newest first; under a subject's own title, without it on each. */
function CircularRows({ rows, subjects, resetOn, title, back }: { rows: Circular[]; subjects: Circulars["subjects"]; resetOn: string; title?: string; back?: React.ReactNode }) {
  const { L, lang } = useT();
  const tx = useTx();
  const { shown, top, pager } = usePages(rows, resetOn);
  const kind = (c: Circular) => c.kind === "instruction" ? tx("Customs instruction", "تعليمات جمركية") : c.kind === "circular" ? tx("Customs circular", "تعميم جمركي") : tx("Customs document", "مستند جمركي");
  return (
    <Card>
      {back}
      {!back && <CardHeader title={title ?? tx("Circulars and instructions", "التعاميم والتعليمات")} count={rows.length} />}
      {!rows.length ? <p className="px-5 pb-5 text-[12.5px] text-muted">{tx("None match.", "لا يوجد ما يطابق.")}</p> : (
        <div ref={top}>
          <ul className="divide-y divide-line">
            {shown.map((c) => (
              <li key={c.url} data-row className="px-5 py-3 text-[12.5px]">
                <div className="text-muted">{kind(c)} {c.number}/{c.date.slice(0, 4)} · {fmtDate(c.date, lang)}{title ? "" : ` · ${L(subjects[c.subject] ?? b("", ""))}`}</div>
                <div className="mt-0.5 text-fg" dir={lang === "ar" ? "rtl" : "ltr"}>{lang === "ar" ? c.title.ar : c.title.en}</div>
                {lang === "en" && <div className="mt-0.5 text-faint" dir="rtl">{c.title.ar}</div>}
                <div className="mt-1 flex flex-wrap gap-x-4">
                  <a href={c.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-[12px] text-accent-text hover:underline">{tx("Customs' PDF", "ملف الجمارك")} <ExternalLink className="size-3" /></a>
                  {c.law && INSTRUMENT[c.law] && <span className="text-[12px] text-muted">{tx("Sila applies it", "تطبقها صلة")}: <Cites cs={cite(c.law)} /></span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {pager}
    </Card>
  );
}
