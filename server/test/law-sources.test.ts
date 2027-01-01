import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { INSTRUMENTS, type LawText } from "@core/law";
import { SOURCES } from "../src/regulation/sources";

// Every act Sila cites is current and citeable (audit run 2, t6-10 and t6-12): a text the corpus holds says where it was
// officially published when its copy isn't the issuer's own, each act links a page of its own, and the regulation
// watcher checks every act's link on its round, not at a release.

const dir = new URL("../../web/public/law/", import.meta.url);
const TEXTS = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(new URL(f, dir), "utf8")) as LawText);
const BUILT = JSON.parse(fs.readFileSync(new URL("../../scripts/law/sources.json", import.meta.url), "utf8")) as { id: string; sources: { official?: boolean; publication?: { in: string } }[] }[];
const home = (u: string) => { try { return ["", "/"].includes(new URL(u).pathname); } catch { return true; } };

describe("the acts' sources", () => {
  it("a text that isn't the issuer's own copy names the publication it reproduces, where the corpus is built from too", () => {
    expect(TEXTS.filter((t) => !t.source.official && !t.source.publication?.in).map((t) => t.id)).toEqual([]);
    const built = new Map(BUILT.map((x) => [x.id, x.sources[0]]));
    expect(TEXTS.filter((t) => !t.source.official && built.get(t.id)?.publication?.in !== t.source.publication?.in).map((t) => t.id)).toEqual([]);
  });

  it("an act whose text the corpus holds links the page its text was read from, or the official copy", () => {
    const by = new Map(INSTRUMENTS.map((i) => [i.id, i]));
    expect(TEXTS.filter((t) => by.has(t.id) && ![t.source.url, t.source.publication?.url].some((u) => u && decodeURI(u) === decodeURI(by.get(t.id)!.source))).map((t) => t.id)).toEqual([]);
  });

  it("no act links a site's home page, but those whose own page is still to find", () => {
    // (each named in docs/build/AZ2-PART7-GAPS.md: an act found there leaves this list, and none joins it)
    expect(INSTRUMENTS.filter((i) => /^https?:/.test(i.source) && home(i.source)).map((i) => i.id).sort()).toEqual(HOMES.sort());
  });

  it("the watcher checks every act's link", () => {
    const watched = new Set(SOURCES.map((s) => s.url));
    expect(INSTRUMENTS.filter((i) => /^https?:/.test(i.source) && !watched.has(i.source)).map((i) => i.id)).toEqual([]);
  });

  it("acts share a link only where one document carries both (one relays or amends the other), or the link is a list awaiting each act's own", () => {
    const by = new Map<string, typeof INSTRUMENTS>();
    for (const i of INSTRUMENTS) by.set(i.source, [...(by.get(i.source) ?? []), i]);
    const carries = (a: (typeof INSTRUMENTS)[number], b: (typeof INSTRUMENTS)[number]) => [...(a.relays ?? []), ...(a.amends ?? [])].includes(b.id);
    const shared = [...by].filter(([, is]) => is.length > 1 && !is.every((x) => is.some((y) => y !== x && (carries(x, y) || carries(y, x)))));
    // (the publishers' lists the acts below are cited from, each act's own link not yet found: docs/build/AZ2-PART7-GAPS.md)
    expect(shared.map(([u]) => u).sort()).toEqual(LISTS.sort());
  });
});

const HOMES = ["kw-law-21-1964", "kw-law-116-2013", "kdipa-388-2024", "gcc-antidumping", "moci-143-2025", "hague-1924", "kw-law-1-2016", "kw-law-32-1968",
  "kgac-instr-25-2021", "pai-eers", "pai-lamps-ban", "pai-conformity-list", "kw-dl-23-1980"];
const LISTS = ["https://customs.gov.kw/Home/ForbiddenItems", "https://epa.gov.kw/en-US/Agreements", "https://kdipa.gov.kw",
  "https://ksm.pai.gov.kw/sites/cm/ar/Pages/ImportedConformity.aspx", "https://www.customs.gov.kw",
  "https://www.customs.gov.kw/Content/Files/CustomsAnnouncement/3505469700_pdfFile.pdf", "https://www.customs.gov.kw/CustomAnnouncement",
  "https://www.gso.org.sa/store/standards/?lang=en", "https://www.pafn.gov.kw/AR/ProceduresManual"];

describe("the acts cited", () => {
  it("an act cited whose text the corpus doesn't hold says where Sila's knowledge of it comes from", () => {
    expect(INSTRUMENTS.filter((i) => i.text === "reference" && !i.via?.en).map((i) => i.id)).toEqual([]);
  });
});
