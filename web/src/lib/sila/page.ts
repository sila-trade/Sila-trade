import type { Bi } from "../i18n";
import { DOC } from "./catalog";
import type { Shipment, State } from "./types";
import { leftToSay } from "./workflow/text-props";

// A page as data (the owner, 11 November: "why check screens instead of what produces the screens"): what a party's
// page shows, in order, each block marked shown or not, each step of a step list as the list lays it out (steps.tsx
// StepList: a finished step its done name and its one line; the step in hand its name and what it says; a later step
// its name and its hint). The page draws it; the walks read it at every step of every generated file, so what a page
// says twice, or a day said in a row's title and again on its line, fails there, wherever the case occurs.

/** A finished step's one line, who · when · reference as one builder lays it out (metaLine): who did it, what it ended
 * as where that isn't its name ("Returned unpaid"), its reference, its day, and what goes with it (the draft's maturity,
 * a note). */
export type Meta = { who?: Bi; status?: Bi; ref?: string; at?: string; extra?: Bi };

/** A finished step's line, in one language, as the screens show it (steps.tsx MetaLine): its parts joined by " · ". */
export function metaLine(m: Meta, lang: "en" | "ar", day: (iso: string) => string): string {
  return [m.who?.[lang], m.status?.[lang], m.ref, m.at ? day(m.at) : undefined, m.extra?.[lang]].filter(Boolean).join(" · ");
}
/** A step of a step list, as the list lays it out. */
export type PageStep = { key: string; name: Bi; done: Bi; state: "done" | "current" | "later" | "skipped"; meta?: Meta; hint?: Bi; text?: Bi[];
  /** a day shown beside its name whatever its state (the Guide's steps) */
  day?: string;
  /** who does it, one line under its name */
  by?: Bi;
  /** its text shown whatever its state (the Guide's line on where a step stands) */
  always?: boolean;
  /** what it lists open under it, each headed by its name, with its line (the Guide's documents of the step under way) */
  rows?: { heading: Bi; line?: Bi }[];
  /** it carries its act's own form (the originals recorded received, the request uploaded, the act recorded): the lead's
   * links to where that act is taken elsewhere stay off it, or the step offers its act twice ("Record them received"
   * over "Open the documents", run L5 on Test, 11 November; D449) */
  form?: true;
  /** the links it offers off the page (the lead's, where it leads the page and has no form of its own) */
  links?: string[];
  /** a warning under it, whatever its state (the goods now arrive after the day the agency planned) */
  warn?: Bi };
/** A block of a page: its heading, its line, its steps or rows, and what it says open. */
export type PageBlock = { id: string; shown: boolean; title?: Bi; line?: Bi; steps?: PageStep[]; text?: Bi[];
  /** it carries its own form or button (an upload, a release, a signature): it stays on the page when everything it
   * would say is said above it, and shows the form alone */
  act?: true;
  /** which of several blocks of one kind it is (a card for each company that sent documents: its company) */
  key?: string;
  /** a list it shows, each row headed by a thing's name, with its line (the documents a party is asked for); a row
   * that is a sentence (what is still open on the declaration sheet) is compared with the page like any line */
  rows?: { heading: Bi; line?: Bi; sentence?: true;
    /** what the row says under its line (a document's reason to correct it, a warning on it, an amendment asked) */
    more?: Bi[];
    /** who · when · reference, as one builder lays it out (metaLine): a record's row (the bank's acts on a set) */
    meta?: Meta;
    /** what the row is, for the screen to lay it out (its icon, its badge, the button that goes with it) */
    kind?: string;
    /** which thing it is (a file's number, a paper's, a company's) */
    key?: string }[] };

/** What a reader sees of a step: its name (its done name once done), and its line, its hint or what it says. */
export function stepSeen(x: PageStep): { heading: Bi; line: Bi[]; meta?: Meta } {
  const done = x.state === "done", current = x.state === "current";
  const said = x.always ? x.text ?? [] : done || x.state === "skipped" ? [x.meta?.status, x.meta?.extra].filter((t): t is Bi => !!t) : current ? x.text ?? [] : x.hint ? [x.hint] : [];
  return {
    heading: done ? x.done : x.name,
    line: said,
    meta: done || x.state === "skipped" ? x.meta : x.day ? { at: x.day } : undefined,
  };
}

/** Everything a page shows, block by block and step by step, in one language: what the page checks read. */
export function pageSeen(blocks: PageBlock[], lang: "en" | "ar"): { where: string; heading?: string; lines: string[]; at?: string; named?: boolean; group?: string }[] {
  const out: { where: string; heading?: string; lines: string[]; at?: string; named?: boolean; group?: string }[] = [];
  for (const b of blocks.filter((x) => x.shown)) {
    if (b.title || b.line || b.text?.length) out.push({ where: b.id, heading: b.title?.[lang], lines: [b.line?.[lang], ...(b.text ?? []).map((t) => t[lang])].filter((t): t is string => !!t) });
    (b.rows ?? []).forEach((r, i) => out.push({ where: `${b.id}: ${i + 1}`, heading: r.heading[lang], lines: [r.line?.[lang], ...(r.more ?? []).map((t) => t[lang])].filter((t): t is string => !!t), named: !r.sentence, group: b.id, at: r.meta?.at }));
    for (const x of b.steps ?? []) {
      const s = stepSeen(x);
      out.push({ where: `${b.id}: ${x.key}`, heading: s.heading[lang], lines: [...s.line, ...(x.warn ? [x.warn] : [])].map((t) => t[lang]).filter(Boolean), at: s.meta?.at ?? x.day });
      // (who does it names the parties, as a row names a document: it says nothing the page could say again)
      if (x.by) out.push({ where: `${b.id}: ${x.key}: by`, heading: x.by[lang], lines: [], named: true });
      (x.rows ?? []).forEach((r, i) => out.push({ where: `${b.id}: ${x.key}: ${i + 1}`, heading: r.heading[lang], lines: r.line ? [r.line[lang]] : [], named: true, group: `${b.id}: ${x.key}` }));
    }
  }
  return out;
}

/**
 * The names a page's sentences hold, as the page's own measure of two sentences saying the same reads them (text-props.ts
 * saidTwiceOnPage, leftToSay): the companies' (one word, the same for each), and the documents' (pageThings).
 */
export function pageNames(st: Pick<State, "orgs">, s: Pick<Shipment, "checklist">): string[] {
  const orgs = Object.values(st.orgs).filter((o) => o.kind !== "operator").flatMap((o) => [o.name.en, o.short.en, o.name.ar, o.short.ar]);
  return kept(`${orgs.join("\u0000")}\u0001${thingsKey(s)}`, () => [...orgs, ...pageThings(s)]);
}
/** The documents a page may name, each one word of its own as the page measures it (text-props.ts wordsOf): two
 * sentences naming two documents say two things. */
export function pageThings(s: Pick<Shipment, "checklist">): string[] {
  return kept(`\u0002${thingsKey(s)}`, () => [...catalogThings(), ...spellings(s.checklist.map((i) => i.label))]);
}
const spellings = (xs: Bi[]) => xs.flatMap((x) => [x.en, x.en.charAt(0).toLowerCase() + x.en.slice(1), x.ar]);
let catalog: string[] | undefined;
const catalogThings = () => (catalog ??= spellings(Object.values(DOC).flatMap((d) => [d.name, d.short])));
const thingsKey = (s: Pick<Shipment, "checklist">) => s.checklist.map((i) => `${i.label.en}\u0003${i.label.ar}`).join("\u0000");
/**
 * The same list for the same names, made once: every page and every plan asks for them, and the page's measure keeps
 * what it works out by the list (text-props.ts), so a new list each time worked it all out again (the walks, 11
 * November). The list is never changed by whoever reads it.
 */
const lists = new Map<string, string[]>();
function kept(k: string, make: () => string[]): string[] {
  let r = lists.get(k);
  if (!r) { if (lists.size >= 500) lists.clear(); r = make(); lists.set(k, r); }
  return r;
}


/**
 * The page said once (the owner's plan, 11 November: one builder, one rule for every page, instead of a fix on each card
 * that said what the step above it said: D486, D487). Read from the top, whatever a block's heading, line or note says
 * that the page has already said above it is left out, by the walks' own measure of two sentences saying the same
 * (text-props.ts leftToSay); a heading said above, word for word, goes too. A block left with nothing to say and no form
 * of its own is not shown. Lists keep their rows, each a thing by its name with its own facts (the walks still read
 * them against the page); a block with no words in the model yet keeps what it is given.
 */
export function onePage(blocks: PageBlock[], names: string[], things: string[]): PageBlock[] {
  const said = { en: [] as string[], ar: [] as string[] };
  const norm = (t: string) => t.trim().replace(/[.:،؟?!]+$/u, "").toLowerCase();
  const heard = (t: Bi) => (["en", "ar"] as const).some((l) => said[l].some((x) => norm(x) === norm(t[l])));
  const left = (t?: Bi): Bi | undefined => {
    if (!t) return undefined;
    const en = leftToSay(t.en, said.en.join("\n"), names, things), ar = leftToSay(t.ar, said.ar.join("\n"), names, things);
    return en && ar ? { en, ar } : undefined;
  };
  const hear = (t?: Bi) => { if (t) { said.en.push(t.en); said.ar.push(t.ar); } };
  return blocks.map((b) => {
    if (!b.shown) return b;
    const words = !!(b.title || b.line || b.text?.length);
    const title = b.title && !heard(b.title) && left(b.title) ? b.title : undefined;
    const line = left(b.line), text = (b.text ?? []).map(left).filter((t): t is Bi => !!t);
    const out: PageBlock = { ...b, title, line, text: text.length ? text : undefined };
    // (said now, for what comes below it: its words, its rows, and its steps as the page shows them)
    hear(title); hear(line); text.forEach(hear);
    for (const r of b.rows ?? []) { if (r.sentence) hear(r.heading); hear(r.line); r.more?.forEach(hear); }
    for (const x of b.steps ?? []) { const v = stepSeen(x); hear(v.heading); v.line.forEach(hear); }
    const shows = !words || !!(title || line || text.length || b.rows?.length || b.steps?.length || b.act);
    return shows ? out : { ...out, shown: false };
  });
}
