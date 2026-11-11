import type { Bi } from "../i18n";

// A page as data (the owner, 11 November: "why check screens instead of what produces the screens"): what a party's
// page shows, in order, each block marked shown or not, each step of a step list as the list lays it out (steps.tsx
// StepList: a finished step its done name and its one line; the step in hand its name and what it says; a later step
// its name and its hint). The page draws it; the walks read it at every step of every generated file, so what a page
// says twice, or a day said in a row's title and again on its line, fails there, wherever the case occurs.

/** A finished step's one line, who · when · reference as one builder lays it out (metaLine): what it ended as where
 * that isn't its name ("Returned unpaid"), its reference, its day, and what goes with it (the draft's maturity, a note). */
export type Meta = { status?: Bi; ref?: string; at?: string; extra?: Bi };

/** A finished step's line, in one language, as the screens show it (bank-acts.tsx MetaLine): its parts joined by " · ". */
export function metaLine(m: Meta, lang: "en" | "ar", day: (iso: string) => string): string {
  return [m.status?.[lang], m.ref, m.at ? day(m.at) : undefined, m.extra?.[lang]].filter(Boolean).join(" · ");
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
  rows?: { heading: Bi; line?: Bi }[] };
/** A block of a page: its heading, its line, its steps or rows, and what it says open. */
export type PageBlock = { id: string; shown: boolean; title?: Bi; line?: Bi; steps?: PageStep[]; text?: Bi[];
  /** a list it shows, each row headed by a thing's name, with its line (the documents a party is asked for) */
  rows?: { heading: Bi; line?: Bi }[] };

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
    (b.rows ?? []).forEach((r, i) => out.push({ where: `${b.id}: ${i + 1}`, heading: r.heading[lang], lines: r.line ? [r.line[lang]] : [], named: true, group: b.id }));
    for (const x of b.steps ?? []) {
      const s = stepSeen(x);
      out.push({ where: `${b.id}: ${x.key}`, heading: s.heading[lang], lines: s.line.map((t) => t[lang]).filter(Boolean), at: s.meta?.at ?? x.day });
      // (who does it names the parties, as a row names a document: it says nothing the page could say again)
      if (x.by) out.push({ where: `${b.id}: ${x.key}: by`, heading: x.by[lang], lines: [], named: true });
      (x.rows ?? []).forEach((r, i) => out.push({ where: `${b.id}: ${x.key}: ${i + 1}`, heading: r.heading[lang], lines: r.line ? [r.line[lang]] : [], named: true, group: `${b.id}: ${x.key}` }));
    }
  }
  return out;
}
