import { afterEach, describe, expect, it } from "vitest";
import { fmtDate, printInHomeZone, relDays, setViewZone } from "../../web/src/lib/format";
import { linkFailedWords, PARTY_UI } from "../../web/src/lib/sila/party-words";
import { withdrawnWords } from "../../web/src/lib/sila/link-words";
import { EBL_NEEDS, dcsaRefusesWords, goodsLineContainerWords } from "../../web/src/lib/sila/ebl-words";
import { MAX_WANTED, wantedList } from "../../web/src/lib/live/wanted";

// Audit 3's screen findings, guarded where the screens draw their words and state from (REMAINING.md step 5).

describe("screens (audit 3, step 5)", () => {
  afterEach(() => { printInHomeZone(false); setViewZone(null); });

  it("a document printed or saved as PDF carries Kuwait's clock, wherever the viewer is (CR3-013)", () => {
    const at = "2026-12-09T06:30:00Z";
    setViewZone("Asia/Shanghai");
    expect(fmtDate(at, "en", true)).toMatch(/14:30|2:30/);
    printInHomeZone(true);
    expect(fmtDate(at, "en", true)).toMatch(/09:30|9:30/);
    expect(fmtDate(at, "en", true)).not.toMatch(/Shanghai/);
  });

  it("the relative days read in both languages from the catalogue", () => {
    const now = Date.parse("2026-12-09T08:00:00Z"), day = (d: number) => new Date(now + d * 86_400_000).toISOString();
    expect([relDays(day(0), "en", now), relDays(day(1), "ar", now), relDays(day(-2), "ar", now), relDays(day(5), "ar", now), relDays(day(11), "ar", now), relDays(day(-3), "en", now)])
      .toEqual(["today", "غداً", "قبل يومين", "خلال 5 أيام", "خلال 11 يوماً", "3 days ago"]);
    expect(relDays(undefined, "ar", now)).toBe("لم يُعرف بعد");
  });

  it("every link page says why a link closed, a cancelled file with its reason (CR3-017)", () => {
    const why = { en: "The buyer cancelled the order.", ar: "ألغى المشتري الطلب." };
    expect(linkFailedWords("file_cancelled", why)).toEqual({ title: PARTY_UI.fail.cancelled, sub: why });
    expect(linkFailedWords("link_withdrawn")).toEqual(withdrawnWords());
    // (any other failure the link met is said too, never a page left loading: audit 4 PS-10)
    expect(linkFailedWords("failed")).toEqual({ title: PARTY_UI.fail.invalid, sub: PARTY_UI.fail.invalidSub });
    expect(linkFailedWords(false)).toBeNull();
  });

  it("what an eBL still needs before it leaves is said in Arabic too, never the server's English (CR7-009)", () => {
    for (const w of Object.values(EBL_NEEDS)) expect(w.ar).toMatch(/[ء-ي]/);
    expect(goodsLineContainerWords(2).ar).toContain("2");
    expect(dcsaRefusesWords("/shipper", "must have required property 'partyName'").ar).toContain("DCSA");
  });

  it("the files asked for by address stay within what the server takes (CR3-018)", () => {
    const dropped: string[] = [];
    const wanted = wantedList((id) => dropped.push(id));
    for (let i = 0; i < 200; i++) wanted.add(`SF-26-${String(i).padStart(4, "0")}`);
    wanted.add("SF-26-0170"); // opened again: the latest
    const ids = wanted.ids();
    expect(ids).toHaveLength(MAX_WANTED);
    expect(ids.at(-1)).toBe("SF-26-0170");
    expect(dropped).toHaveLength(200 - MAX_WANTED);
    expect(`files=${encodeURIComponent(ids.join(","))}`.length).toBeLessThan(2000);
  });
});
