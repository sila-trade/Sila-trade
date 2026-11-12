import type { Bi } from "../i18n";
import { clock } from "./env";
import { guideStepList } from "./file-page";
import { customsCardWords, originalsBackWords } from "./file-words";
import { importerBanksCard, bankSetsCard } from "./bank-card";
import { checklistCard } from "./checklist-card";
import { checksCard, dutyCard } from "./goods-card";
import { partiesCard } from "./parties-card";
import { onePage, pageNames, pageThings, type PageBlock } from "./page";
import { pageOpens } from "./page-opens";
import { canReturnOriginals, canShare, type Actor } from "./policy";
import type { Shipment, State } from "./types";
import { govShare, seesGovSide } from "./view";

// The file's own page (file-view.tsx FileView), the importer's and its broker's, as data, tab by tab: every card of each
// tab in its order, each shown or not by the rule the page follows, the page drawing each tab's list as it stands and the
// walks reading the same. A card whose words are here carries them; one whose card still says its own (a list, a form)
// is here by its place and whether it shows, its words to follow. Each tab is said once (page.ts onePage), the overview
// under the step that leads it.

export type OwnTab = "overview" | "documents" | "customs";

export function ownFilePage(st: State, s: Shipment, org: string, a: Actor, lead?: { title: Bi; body: Bi; links?: string[] }, now = clock(), ws?: string): Record<OwnTab, PageBlock[]> {
  const card = (id: string, shown: boolean, model?: unknown): PageBlock => ({ id, shown, ...(model !== undefined ? { card: model } : {}) });
  // (the cards the screen draws, each as its model gives it: the screen draws these, the walks read them with the page)
  const side = ws === "broker" || org === s.broker ? "broker" : "trade", mayShare = canShare(st, a, s);
  const back = canReturnOriginals(st, a, s) ? originalsBackWords(st, s) : undefined;
  const importer = org === s.importer;
  const overview: PageBlock[] = [
    { id: "the step leading the page", shown: !!lead, title: lead?.title, line: lead?.body },
    // (paid in advance: the importer's "I have paid", where the step leading the page isn't already the payment)
    card("the advance payment", importer),
    { id: "how this import goes", shown: true, steps: guideStepList(st, s, org, a, now, lead) },
    card("the file's facts", true),
    // (what the page shows outside its cards, the dialogs and sheets it opens with them: page-opens.ts)
    ...pageOpens(st, s, org, a),
  ];
  const documents: PageBlock[] = [
    { id: "the originals back", shown: !!back, title: back?.title, line: back?.body, act: true },
    card("the checklist", true, checklistCard(st, s, org, now)),
    card("the checks", s.checks.length > 0, s.checks.length ? checksCard(s, side) : undefined),
    card("who is on the file", true, partiesCard(st, s, org, a, side, now)),
    card("other documents", true),
    card("its bank", true, importerBanksCard(st, s, org, a)),
    card("the financing", importer),
    card("the credit it asks for", importer),
    card("the sets for the bank", true, bankSetsCard(st, s, org, a)),
  ];
  // (customs' and the agencies' side is the importer's, its broker's and theirs)
  const gov = seesGovSide(st, s, org);
  const customs: PageBlock[] = gov ? [
    card("goods and duty", true, dutyCard(st, s, org, side)),
    card("the declaration", true),
    card("customs", true, customsCardWords(st, s, { canShare: mayShare, share: mayShare && !s.customs.shared ? govShare(st, s, org) : undefined, now })),
    card("the agencies", true),
    card("how the file ends", true),
    card("customs' questions", ws === "broker" || s.customs.questions.length > 0),
  ] : [];
  const names = pageNames(st, s), things = pageThings(s);
  return { overview: onePage(overview, names, things), documents: onePage(documents, names, things), customs: onePage(customs, names, things) };
}
