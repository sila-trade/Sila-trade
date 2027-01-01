import fs from "node:fs";
import { describe, expect, it } from "vitest";

// Audit t3-19: on the importer's file page, open dialogs ("Correct the details", "Change the broker") closed by
// themselves and the checklist's done list folded back while other parties acted on the file. Their state lived inside
// the page's cards, which a live update draws again, and a card's wrapper switched between an element and none with its
// anchor. The file's page holds every dialog its facts card opens, and the done list's fold, at its root, keyed by the
// file; each card is drawn in one wrapper element, its anchor or none.

const read = (f: string) => fs.readFileSync(new URL(`../../web/src/${f}`, import.meta.url), "utf8");
const view = read("components/sila/file-view.tsx");
const between = (src: string, from: string, to: string) => src.slice(src.indexOf(from), src.indexOf(to, src.indexOf(from)));
const facts = between(view, "function Facts(", "\n/** New sailing or arrival dates");
const root = between(view, "export function FileView(", "\nexport { Badge }");

describe("the file page's dialogs", () => {
  it("are not held by the facts card: it asks the page to open them", () => {
    expect(facts).not.toMatch(/useState\((false|null)\)|useState<"details"|useState<string \| null>/);
    expect(facts).not.toMatch(/<(DatesModal|DetailsModal|BrokerModal|CloseModal|PartyModal)\b/);
    expect(root).toMatch(/<Facts s=\{s\} me=\{me\} card=\{b\.card as FactsCard\} onDates=\{\(\) => setDating\(true\)\} onDetails=\{\(\) => setDetails\("all"\)\} onBroker=\{\(\) => setChoosing\(true\)\} onCorrect=\{\(\) => setCorrecting\(true\)\} onCloseFile=\{\(\) => setClosing\(true\)\} onParty=\{setParty\} onEndAuth=\{\(\) => setEndingAuth\(true\)\} \/>/);
    for (const m of ["DatesModal", "DetailsModal", "BrokerModal", "CloseModal", "PartyModal"]) expect(root).toMatch(new RegExp(`<${m}\\b`));
  });

  it("and the done list's fold is the page's too", () => {
    expect(root).toMatch(/const \[showDone, setShowDone\] = useState\(false\);/);
    expect(root).toMatch(/<Checklist [^>]*showDone=\{showDone\} onShowDone=\{setShowDone\}/);
    const list = read("components/sila/checklist.tsx");
    expect(list).toMatch(/const showDone = lifted\.showDone \?\? ownShowDone, setShowDone = lifted\.onShowDone \?\? setOwnShowDone;/);
  });

  it("each card is drawn in one wrapper element, its anchor or none", () => {
    expect(root).not.toMatch(/<Fragment\b/);
    expect(root).toMatch(/const drawn = \(b: PageBlock\) => <div key=\{`\$\{b\.id\}\|\$\{b\.key \?\? ""\}`\} id=\{b\.anchor\} className=\{cx\("empty:hidden", b\.anchor && "scroll-mt-20"\)\}>\{draw\(b\)\}<\/div>;/);
  });

  it("are the file's own: the page is keyed by the file it shows", () => {
    expect(read("app/trade/shipment/page.tsx")).toMatch(/<FileView key=\{s\.id\} /);
    expect(read("app/broker/file/page.tsx")).toMatch(/<FileView key=\{s\.id\} /);
  });
});
