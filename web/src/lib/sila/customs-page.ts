import { type Bi } from "../i18n";
import { standsCard, signalsCard } from "./customs-card";
import { onePage, pageNames, pageThings, type PageBlock } from "./page";
import type { Actor } from "./policy";
import type { Shipment, State } from "./types";

// The file as customs reads it (customs/pack/page.tsx), as data, tab by tab: every card of each tab in its order, each
// shown or not by the rule the page follows, the page drawing each tab's list as it stands. A card whose words are here
// carries them; one whose card still says its own (a list, the goods' figures) is here by its place, its words to follow.
// Each tab is said once (page.ts onePage), the review under where the file stands.

export type CustomsTab = "review" | "documents" | "goods" | "checks" | "questions" | "history";
const b = (en: string, ar: string): Bi => ({ en, ar });

export function customsFilePage(st: State, s: Shipment, a: Actor): Record<CustomsTab, PageBlock[]> {
  const card = (id: string, shown = true): PageBlock => ({ id, shown });
  const c = standsCard(st, s, a), sig = signalsCard(st, s);
  const review: PageBlock[] = [
    // (where the file stands for customs and the one thing to do: the review leads it)
    { id: "where it stands", shown: true, title: c.title, line: c.sub, act: c.canReview || c.canUndo || undefined,
      text: [c.preparing, c.after].filter((t): t is Bi => !!t),
      rows: [...c.rows.map((r) => ({ heading: r.label, line: r.value })), ...c.past.map((x) => ({ heading: x, sentence: true as const }))] },
    { id: "the signals", shown: true, title: b("Signals", "المؤشرات"), text: sig.none ? [sig.none] : undefined,
      rows: sig.rows.map((x) => ({ heading: x.text, sentence: true as const, more: [x.more].filter((t): t is Bi => !!t) })) },
    card("the agencies"),
    card("the key facts"),
  ];
  const names = pageNames(st, s), things = pageThings(s), once = (xs: PageBlock[]) => onePage(xs, names, things);
  return {
    review: once(review),
    documents: once([card("the checklist"), card("other documents")]),
    goods: once([card("the value"), card("the invoice against the proforma"), card("the origin"), card("the export")]),
    checks: once([card("the checks")]),
    questions: once([card("the questions")]),
    history: once([card("the timeline"), card("on the chain"), card("the access log")]),
  };
}
