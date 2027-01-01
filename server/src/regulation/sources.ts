import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Bi } from "../../../web/src/lib/i18n";
import { BODY, INSTRUMENT, INSTRUMENTS } from "@core/law";
import { REQUIREMENTS } from "@core/regulation";

// The government sources Sila's document rules rest on, that the regulation watcher reads (ADR 0016). Each says who
// publishes it, where, which rules cite it, and where on the page its content runs: the watcher compares that part,
// line by line, with what it read last time, so a site's menus, banners and visitor counters don't count as a change.
// A page whose markers aren't found any more has changed its layout: the watcher reports it, and this list is updated.
//
// Kuwait's tariff itself (the agencies, duty and restrictions on each line, which most goods rules read) and PAI's
// conformity list are data, refreshed with `npm run ref:tariff` and imported as a new tariff version.

export type Source = {
  id: string;
  publisher: Bi;
  title: Bi;
  url: string;
  /** the rules whose `source` this is */
  rules: string[];
  /** a page read as text (the default), a document compared by its bytes, or an act's link checked only for answering (the
   * acts cited whose text the corpus doesn't hold: a link that stops answering is shown with its error) */
  kind?: "page" | "file" | "link";
  /** the page's content starts after the first line matching `from`, and stops at the first after it matching `until` */
  from?: RegExp;
  until?: RegExp;
  /** lines that change without the rules changing (a date stamp the page prints) */
  ignore?: RegExp[];
  /** the publisher's site answers only from Kuwait: read once Sila runs there (or through a mirror) */
  kuwaitOnly?: boolean;
};

const BASE: Source[] = [
  {
    id: "kgac-circulars",
    publisher: { en: "General Administration of Customs", ar: "الإدارة العامة للجمارك" },
    title: { en: "Customs circulars and instructions", ar: "التعاميم والتعليمات الجمركية" },
    url: "https://www.customs.gov.kw/CustomAnnouncement",
    rules: ["M-DO", "M-AWB", "M-CMR"],
    // (read wherever Sila runs: customs' list answered from abroad on 21 December 2026; a refusal is an error shown with
    // its day and tried again, never a source left unread; final audit FA-06)
    // the table of circulars: its column headings end with the number; the page's side links follow it
    from: /^موضوع المستند الجمركي · النوع · التاريخ · الرقم$/,
    until: /^النظام الجمركي$/,
  },
  {
    id: "kpa-shipping-agents",
    publisher: { en: "Kuwait Ports Authority", ar: "مؤسسة الموانئ الكويتية" },
    title: { en: "Shipping agent process and approved agents", ar: "إجراءات الوكيل الملاحي والوكلاء المعتمدون" },
    url: "https://www.kpa.gov.kw/en/services/shipping-agent-process/",
    rules: ["M-DO"],
    from: /^Shipping Agent Process$/,
    until: /^The Official Kuwait Ports Authority App$/,
  },
  {
    id: "pafn-procedures",
    publisher: { en: "Public Authority for Food and Nutrition", ar: "الهيئة العامة للغذاء والتغذية" },
    title: { en: "Procedures manual: what imported food needs", ar: "دليل الإجراءات: ما تحتاجه الأغذية المستوردة" },
    url: "https://www.pafn.gov.kw/AR/ProceduresManual",
    rules: ["G-HALAL", "G-HALAL-ANIMAL"],
    from: /^دليل الإجراءات$/,
    // the footer's social media heading, spelt either way
    until: /^(Social Media|التواصل الاجتماع[يى])$/,
  },
  {
    id: "pafn-news",
    publisher: { en: "Public Authority for Food and Nutrition", ar: "الهيئة العامة للغذاء والتغذية" },
    title: { en: "News: food warnings, precautionary recalls and bans", ar: "الأخبار: التحذيرات الغذائية والسحب الاحترازي والحظر" },
    url: "https://www.pafn.gov.kw/AR/News",
    rules: ["G-HEALTH"],
    // the list runs from the search box's clear button to the footer's social media heading
    from: /^مسح$/,
    until: /^التواصل الاجتماع[يى]$/,
  },
  {
    // the decisions banning and lifting food imports (MOCI's administrative decisions on PAFN's letter), newest first:
    // a new decision shows at the top of the list
    id: "pafn-bans",
    publisher: { en: "Public Authority for Food and Nutrition", ar: "الهيئة العامة للغذاء والتغذية" },
    title: { en: "Ban and lift decisions on imported food", ar: "قرارات الحظر ورفع الحظر" },
    url: "https://www.pafn.gov.kw/AR/Form?PageID=55",
    rules: ["G-HEALTH"],
    // the list runs from the search form's last field to the footer's social media heading
    from: /^تاريخ إل[يى] :$/,
    until: /^التواصل الاجتماع[يى]$/,
  },
  {
    // the GCC-wide anti-dumping, countervailing and safeguard measures, ongoing, in force and expired, as Saudi Arabia's
    // General Authority for Foreign Trade lists them from the GCC technical secretariat's gazettes: a new or ended
    // measure is reviewed against the gazette (regulation/antidumping.ts); the GCC secretariat's own list needs a browser
    id: "gaft-gcc-remedies",
    publisher: { en: "General Authority for Foreign Trade (Saudi Arabia)", ar: "الهيئة العامة للتجارة الخارجية (السعودية)" },
    title: { en: "GCC-wide trade remedies: investigations, measures in force and expired", ar: "المعالجات التجارية الخليجية: التحقيقات والتدابير السارية والمنتهية" },
    url: "https://gaft.gov.sa/en/trade-remedies/follow-up-trade-remedies-investigations/",
    rules: ["O-COO"],
    from: /^Second: Investigations according to the GCC Common Law/,
    until: /^Last modified date:$/,
  },
  {
    id: "ita-kuwait-import",
    publisher: { en: "US International Trade Administration", ar: "إدارة التجارة الدولية الأمريكية" },
    title: { en: "Kuwait: import requirements and documentation", ar: "الكويت: متطلبات الاستيراد ومستنداته" },
    url: "https://www.trade.gov/country-commercial-guides/kuwait-import-requirements-and-documentation",
    rules: ["B-INV", "B-PL", "B-MANDATE", "O-COO", "M-BL"],
    from: /^Select Country Guide$/,
    until: /^Global Business Navigator Chatbot/,
  },
];

/** Where the corpus's texts are, as the server runs: the web export it serves (WEB_ROOT/law), or the repository's web/public/law. */
function lawDir(): string | undefined {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return [process.env.WEB_ROOT && path.join(process.env.WEB_ROOT, "law"), path.resolve(here, "../../../web/public/law"), path.resolve(here, "../../web/public/law")]
    .find((p): p is string => !!p && fs.existsSync(p));
}

/** The law publishers whose pages the corpus reads, and where on each the instrument's text runs. */
const LAW_PAGES: Record<string, { from: RegExp; until: RegExp }> = {
  "naserlawyer.com": { from: /^Facebook X Email LinkedIn WhatsApp$/, until: /^Facebook X Email LinkedIn WhatsApp$/ },
  // the law office of Mesfer Ayedh: from its "Download PDF" link to the note that its site works through its app
  "mesferlaw.com": { from: /^Download PDF$/, until: /^الموقع متاح حاليا خلال التطبيق فقط$/ },
};

/**
 * Every instrument whose text the corpus holds (docs/adr/0025), watched where the corpus read it: a law publisher's page
 * where its text runs (LAW_PAGES: the lines scripts/law/build.py reads its articles from), anything else by its bytes. A change goes
 * to the reviewer with the requirements that cite the instrument; the corpus is then rebuilt and the rules reviewed.
 */
export function corpusSources(dir = lawDir()): Source[] {
  const out: Source[] = [];
  for (const f of (dir ? fs.readdirSync(dir) : []).filter((x) => x.endsWith(".json")).sort()) {
    const t = JSON.parse(fs.readFileSync(path.join(dir!, f), "utf8")) as { id: string; source: { url: string }; translations?: { url: string }[] };
    const inst = INSTRUMENT[t.id];
    if (!inst) continue;
    const publisher = BODY[inst.body]?.name ?? inst.short;
    const rules = REQUIREMENTS.filter((r) => r.cite.some((c) => c.law === t.id)).map((r) => r.id);
    for (const [i, u] of [t.source.url, ...(t.translations ?? []).map((x) => x.url)].entries()) {
      const marks = !/\.pdf($|\?)/i.test(u) ? LAW_PAGES[new URL(u).host] : undefined;
      out.push({ id: `law:${t.id}${i ? `:${i}` : ""}`, publisher, title: inst.title, url: u, rules, ...(marks ?? { kind: "file" as const }) });
    }
  }
  // every other act cited, by its own link, checked on the watcher's round that it still answers: a source current and
  // citeable is checked periodically, not at a release (audit run 2, t6-12); read wherever Sila runs, a refusal shown with
  // its day like any source's (final audit FA-06)
  const seen = new Set(out.map((x) => x.url));
  for (const inst of INSTRUMENTS) {
    if (seen.has(inst.source) || !/^https?:\/\//.test(inst.source)) continue;
    seen.add(inst.source);
    const rules = REQUIREMENTS.filter((r) => r.cite.some((c) => c.law === inst.id)).map((r) => r.id);
    out.push({ id: `link:${inst.id}`, publisher: BODY[inst.body]?.name ?? inst.short, title: inst.title, url: inst.source, rules, kind: "link" });
  }
  return out;
}

export const SOURCES: Source[] = [...BASE, ...corpusSources().filter((x) => x.kind !== "link" || !BASE.some((y) => y.url === x.url))];
