import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SOURCES } from "../src/regulation/sources";
import { contentOf, lineDiff, regulationFrom } from "../src/regulation/watch";
import { loadConfig } from "../src/config";

// The pages the regulation watcher reads for bans and anti-dumping duties (audit 2.4): PAFN's ban and lift decisions,
// where MOCI's food bans are published, and the GCC-wide trade remedies list. Each is read as the watcher reads it
// (fixtures/regulation/watch-pages.json: the pages' lines on 5 December 2026), its content found between its markers, and
// a new decision shows as lines added for the reviewer.

const { pages } = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "fixtures/regulation/watch-pages.json"), "utf8")) as { pages: Record<string, string[]> };
const source = (id: string) => SOURCES.find((s) => s.id === id)!;

describe("the watcher reads the ban list and the GCC trade remedies", () => {
  it("PAFN's ban and lift decisions: the list, newest first, without the search form or the footer", () => {
    const s = source("pafn-bans");
    expect(s).toMatchObject({ url: "https://www.pafn.gov.kw/AR/Form?PageID=55", rules: ["G-HEALTH"] });
    expect(s.kuwaitOnly).toBeUndefined();
    const c = contentOf(pages["pafn-bans"], s)!;
    expect(c[0]).toBe("قرار رقم 138 بتاريخ : 2026-02-12");
    expect(c).toContain("قرار رقم 143 بتاريخ : 2026-02-12");
    expect(c.some((l) => /التواصل|الخط الساخن|تاريخ إلي/.test(l))).toBe(false);
    // a decision the list didn't have before is lines added
    const before = c.slice(c.indexOf("قرار رقم 139 بتاريخ : 2026-02-12"));
    expect(lineDiff(before, c).added).toContain("قرار رقم 138 بتاريخ : 2026-02-12");
  });

  it("the GCC-wide trade remedies: ongoing, in force and expired, without the page's own date", () => {
    const s = source("gaft-gcc-remedies");
    const c = contentOf(pages["gaft-gcc-remedies"], s)!;
    expect(c.length).toBeGreaterThan(50);
    // (the page's lines carry zero-width spaces)
    expect(c.some((l) => l.includes("Definitive anti-dumping duty rate between 11,3% to 42% on imports from china."))).toBe(true);
    expect(c.some((l) => l.startsWith("3- Expired"))).toBe(true);
    expect(c.some((l) => /Last modified date|KSA time/.test(l))).toBe(false);
    // the Saudi-only measures above the GCC section are left out
    expect(c.some((l) => l.includes("Saudi Riyals per kg"))).toBe(false);
  });

  it("customs' circulars and instructions are read wherever Sila runs, never left waiting for a server in Kuwait (final audit FA-06)", () => {
    expect(source("kgac-circulars").kuwaitOnly).toBeUndefined();
    const ctx = regulationFrom({ ...loadConfig(), REGULATION_WATCH: "on" as const, HOST_COUNTRY: undefined, REGULATION_MIRROR: undefined })!;
    expect(ctx.waiting?.has("kgac-circulars")).toBe(false);
    expect(ctx.waiting?.size).toBe(0);
  });
});
