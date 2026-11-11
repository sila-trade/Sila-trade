import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { onePage, type PageBlock } from "@core/page";

// The party's page is drawn from its model (the owner's plan, 11 November): the screen draws the model's blocks in their
// order, and the builder says the page once. Two things hold that up: every block the model has, the screen has a card
// for, and the screen draws no card the model doesn't have (else that card's words are on no list the walks read and
// no rule says once); and the builder's one rule, what the page said above, a block leaves out.

const web = (p: string) => readFileSync(fileURLToPath(new URL(`../../web/src/${p}`, import.meta.url)), "utf8");
const b = (en: string, ar = en) => ({ en, ar });

describe("the party's page is drawn from its model", () => {
  const model = web("lib/sila/file-page.ts"), screen = web("components/sila/party-screen.tsx");
  const fn = model.slice(model.indexOf("export function partyFilePage("), model.indexOf("function billBlock("));
  // the block ids the model lays out: written in the list, made by a card() placeholder, or by a block function
  const ids = new Set([...fn.matchAll(/(?:\{ id: |card\()"([^"]+)"/g)].map((m) => m[1]));
  for (const m of fn.matchAll(/\b([a-z][A-Za-z]*Blocks?)\(/g)) {
    const body = model.slice(model.indexOf(`function ${m[1]}(`));
    const id = /id: "([^"]+)"/.exec(body)?.[1];
    if (id) ids.add(id);
  }
  // the blocks the screen draws: its cases, and the ones above the file's own card
  const drawn = new Set([...screen.matchAll(/case "([^"]+)":/g)].map((m) => m[1]));
  const top = new Set([...(/const TOP = new Set\(\[([^\]]+)\]/.exec(screen)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]));
  // (the importer's and its broker's own file is drawn by file-view.tsx, not this page)
  const own = new Set(["how this import goes"]);

  it("every block of the model has its card", () => {
    expect(ids.size).toBeGreaterThan(30);
    expect([...ids].filter((id) => !own.has(id) && !drawn.has(id) && !top.has(id))).toEqual([]);
  });
  it("the screen draws no card the model doesn't lay out", () => {
    expect([...drawn, ...top].filter((id) => !ids.has(id))).toEqual([]);
  });
  it("the screen places no card of its own outside the block list", () => {
    // (between the file's own card and the dialogs, the page is the block list, nothing else)
    const body = screen.slice(screen.indexOf("{/* the page as its model lays it out"), screen.indexOf("<SubmitModal"));
    expect(body.match(/<[A-Z][A-Za-z]+/g)).toEqual(["<Fragment", "<AddDocument"]);
  });
});

describe("the importer's and its broker's file is drawn from its model", () => {
  const model = web("lib/sila/own-page.ts"), screen = web("components/sila/file-view.tsx");
  const ids = new Set([...model.matchAll(/(?:\{ id: |card\()"([^"]+)"/g)].map((m) => m[1]));
  const fn = screen.slice(screen.indexOf("const draw = (b: PageBlock)"), screen.indexOf("const drawn = (b: PageBlock)"));
  const drawn = new Set([...fn.matchAll(/case "([^"]+)":/g)].map((m) => m[1]));
  it("every card of each tab has its card on the screen, and the screen draws none the model doesn't lay out", () => {
    expect(ids.size).toBeGreaterThan(15);
    expect([...ids].filter((id) => !drawn.has(id))).toEqual([]);
    expect([...drawn].filter((id) => !ids.has(id))).toEqual([]);
  });
  it("each tab is its block list, nothing else", () => {
    const tabs = screen.slice(screen.indexOf("{/* each tab as its model lays it out"), screen.indexOf("<HistoryModal"));
    expect(tabs.match(/<[A-Z][A-Za-z]+/g) ?? []).toEqual([]);
  });
});

describe("the builder says the page once (page.ts onePage)", () => {
  const lead: PageBlock = { id: "lead", shown: true, title: b("Goods consigned to you"), line: b("The transport document names you as consignee. You release the goods to the buyer once it has paid.") };
  it("a heading the page said above goes; so does a sentence it said", () => {
    const [, card] = onePage([lead, { id: "goods", shown: true, title: b("Goods consigned to you"), text: [b("The transport document names you as consignee.")], line: b("They go to the buyer with the documents, usually once it has paid the collection.") }], [], []);
    expect(card.title).toBeUndefined();
    expect(card.text).toBeUndefined();
    expect(card.shown).toBe(true);
  });
  it("a block left with nothing to say and no form is not shown; one with its form stays", () => {
    const step: PageBlock = { id: "lead", shown: true, title: b("Send the originals to Gulf Horizon"), line: b("The original health certificate travels with the truck. Record it here once it is on board.") };
    const said = { id: "said", shown: true, line: b("The original health certificate travels with the truck.") };
    const [, gone, kept] = onePage([step, { ...said, id: "gone" }, { ...said, id: "kept", act: true as const }], [], []);
    expect(gone.shown).toBe(false);
    expect(kept.shown).toBe(true);
    expect(kept.line).toBeUndefined();
  });
  it("a block with no words in the model yet keeps what it is given, and rows keep their own facts", () => {
    const [, card, list] = onePage([lead, { id: "card", shown: true }, { id: "list", shown: true, rows: [{ heading: b("Commercial invoice"), line: b("The transport document names you as consignee.") }] }], [], []);
    expect(card.shown).toBe(true);
    expect(list.rows?.[0].line?.en).toBe("The transport document names you as consignee.");
  });
  it("what is said first keeps it, whichever block it is", () => {
    const one = { id: "one", shown: true, line: b("Send the originals to Gulf Horizon by courier with the tracking number.") };
    const [, a, z] = onePage([lead, one, { ...one, id: "two" }], [], []);
    expect(a.line).toBeDefined();
    expect(z.shown).toBe(false);
  });
});
