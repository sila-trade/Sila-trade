"use client";
import Link from "@/components/site/site-link";
import { Fragment } from "react";
import { useT } from "@/components/i18n-provider";
import { DIRECTION_MARKS, LEGAL_PARTS, type LegalBlock, type LegalDoc, versionDay } from "@/lib/legal";
import { GTC_EARLIER } from "@/lib/sila/gtc";
import { CONTACT_EMAIL } from "@/lib/site";
import { tap } from "../ui";
import { PageHero, Section, SitePage, useTx } from "./shell";

const link = "font-medium text-accent-text hover:text-navy-800";

/** Legal text with its links: [label](href) and {email}, found whatever direction marks surround them (lib/legal.ts). */
function Rich({ text }: { text: string }) {
  const parts = text.split(LEGAL_PARTS);
  return <>{parts.map((s, i) => {
    if (s.replace(DIRECTION_MARKS, "") === "{email}") return <a key={i} href={`mailto:${CONTACT_EMAIL}`} className={`ltr ${link}`}>{CONTACT_EMAIL}</a>;
    const m = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return <Fragment key={i}>{s}</Fragment>;
    m[2] = m[2].replace(DIRECTION_MARKS, "");
    return m[2].startsWith("/") ? <Link key={i} href={m[2]} className={link}>{m[1]}</Link> : <a key={i} href={m[2]} target="_blank" rel="noreferrer" className={link}>{m[1]}</a>;
  })}</>;
}

/** A section's blocks, numbered: each paragraph as a clause (n.k) when the document has clauses, else each sub-heading. */
function Blocks({ n, blocks, clauses }: { n: number; blocks: LegalBlock[]; clauses: boolean }) {
  const { L } = useT();
  let k = 0;
  return (
    <div className="mt-3 space-y-3 text-body text-muted">
      {blocks.map((bl, i) => {
        if ("h" in bl) return <h3 key={i} className="pt-2 text-[15px] font-semibold text-fg"><span className="tabular-nums">{n}.{++k}</span> {L(bl.h)}</h3>;
        if ("ul" in bl) return <ul key={i} className={`list-disc space-y-1 ps-5 ${clauses ? "ms-10" : ""}`}>{bl.ul.map((x, j) => <li key={j}><Rich text={L(x)} /></li>)}</ul>;
        if ("dl" in bl) return (
          <dl key={i} className="divide-y divide-line rounded-xl border border-line">
            {bl.dl.map(([term, def], j) => <div key={j} className="grid gap-1 px-4 py-3 sm:grid-cols-[13rem_1fr] sm:gap-4"><dt className="font-semibold text-fg">{L(term)}</dt><dd><Rich text={L(def)} /></dd></div>)}
          </dl>
        );
        return clauses
          ? <p key={i} className="flex gap-3"><span className="w-7 shrink-0 tabular-nums text-faint">{n}.{++k}</span><span className="min-w-0"><Rich text={L(bl.p)} /></span></p>
          : <p key={i}><Rich text={L(bl.p)} /></p>;
      })}
    </div>
  );
}

/** A legal page (privacy policy, terms): its effective date, a list of contents, then the numbered sections. */
/**
 * A legal text. The GT&C and privacy policy (`home`): the version in force, or an `earlier` one kept as it was published, with the way to the other
 * (sila/gtc.ts; audit 228 KBS-12).
 */
export function LegalPage({ doc, home, earlier }: { doc: LegalDoc; home?: string; earlier?: string }) {
  const { L, site } = useT();
  const tx = useTx();
  // (the legal texts are published in English and Arabic: in Russian the page says so, and gives the English text)
  return (
    <SitePage>
      {/* (marked English only where the page gives the English text, the Russian site: audit CR10-011) */}
      <PageHero title={<span lang={site === "ru" ? "en" : undefined}>{L(doc.title)}</span>} crumb={L(doc.title)}
        sub={<><span lang={site === "ru" ? "en" : undefined}>{L(doc.effective)}</span>{site === "ru" && <span className="mt-2 block">Документ опубликован на английском и арабском языках; ниже приведён английский текст.</span>}</>} />
      <div lang={site === "ru" ? "en" : undefined}><Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
          <nav aria-label={tx("Contents", "المحتويات")} className="lg:sticky lg:top-24 lg:self-start">
            <div className="text-small font-semibold text-fg">{tx("Contents", "المحتويات")}</div>
            <ol className="mt-3 space-y-1.5 text-small">
              {doc.sections.map((s, i) => <li key={i} className="flex gap-2"><span className="w-5 shrink-0 tabular-nums text-faint">{i + 1}.</span><a href={`#s${i + 1}`} className={`text-muted hover:text-fg ${tap}`}>{L(s.title)}</a></li>)}
            </ol>
          </nav>
          <div className="max-w-[52rem] space-y-10">
            {earlier && home && (
              <p className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-small text-muted">
                {tx("An earlier version, kept as it was published. ", "نسخة سابقة محفوظة كما نُشرت. ")}
                <Link href={home} className="font-medium text-accent-text">{tx("The version in force", "النسخة السارية")}</Link>
              </p>
            )}
            {doc.sections.map((s, i) => (
              <section key={i} id={`s${i + 1}`} className="scroll-mt-24">
                <h2 className="text-title font-semibold text-fg"><span className="tabular-nums">{i + 1}.</span> {L(s.title)}</h2>
                <Blocks n={i + 1} blocks={s.blocks} clauses={doc.clauses} />
              </section>
            ))}
            {home && !earlier && GTC_EARLIER.length > 0 && (
              <section className="border-t border-line pt-6 text-small text-muted">
                <h2 className="font-semibold text-fg">{tx("Earlier versions", "النسخ السابقة")}</h2>
                <ul className="mt-2 space-y-1">
                  {GTC_EARLIER.map((v) => <li key={v}><Link href={`${home}${v}/`} className="text-accent-text">{L(versionDay(v))}</Link></li>)}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Section></div>
    </SitePage>
  );
}
