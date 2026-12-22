import { describe, expect, it } from "vitest";
import { tabTitle, TAB_TITLES } from "../../web/src/lib/tab-titles";
import { zoneLabel } from "../../web/src/lib/time-zone";

// What an Arabic reader's screen carries outside the page's own words (the audit's group R3, 22 December).

describe("the tab's title in the reader's language (FC-14)", () => {
  it("a page's title and Sila's name read in Arabic, and back in English", () => {
    expect(tabTitle("For importers · Sila", "ar")).toBe("للمستوردين · صلة");
    expect(tabTitle("للمستوردين · صلة", "en")).toBe("For importers · Sila");
    expect(tabTitle("Sila · One system connecting trade and customs", "ar")).toBe("صلة · نظام واحد يربط التجارة بالجمارك");
  });
  it("every page that sets a title has it in Arabic", async () => {
    const { readdirSync, readFileSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");
    const root = join(__dirname, "../../web/src/app"), titles: string[] = [];
    const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/^(layout|page)\.tsx$/.test(f)) for (const m of readFileSync(p, "utf8").matchAll(/^\s*title: "([^"]+)"/gm)) titles.push(m[1]); } };
    walk(root);
    expect(titles.filter((t) => !TAB_TITLES[t])).toEqual([]);
  });
});

describe("time zones named in Arabic (FC-06)", () => {
  it("a zone reads in Arabic letters, never its identifier's Latin city", () => {
    for (const z of ["America/Eirunepe", "America/Godthab", "Antarctica/Troll", "Asia/Kuwait"]) expect(zoneLabel(z, "ar")).toMatch(/[\u0600-\u06FF]/);
  });
});
