import { describe, expect, it } from "vitest";
import { askedJoinWords, closeTitleWords, joinLinkWords, officerCountsWords, orgCountsWords, papersOnceWords } from "@core/org-words";
import { stillNeededWords } from "@core/ui-words";
import { fmtDate } from "../../web/src/lib/format";

// What registering, joining and running a team say, from the rules core (org-words.ts): a link to join and its limits,
// who asked to join and from whose link, what is still needed to register, the papers by kind of company, and counts.

const UNTIL = "2026-12-01T09:00:00.000Z";

describe("onboarding and team words", () => {
  it("say what a link to join allows, and who asked from whose link", () => {
    // (the post by its name in each language: the Arabic screen read "إلى Shuwaikh Port" while the name went in as one string)
    const port = { en: "Shuwaikh Port", ar: "ميناء الشويخ" };
    expect(joinLinkWords(port)).toEqual({ en: "Invite colleagues to Shuwaikh Port with a link. Nobody joins without a head's approval.", ar: "ادعوا زملاءكم إلى ميناء الشويخ برابط. لا ينضم أحد دون موافقة رئيس." });
    expect(joinLinkWords(port, { until: UNTIL, domain: "customs.gov.kw" }).en).toBe(`Colleagues who open it can request to join Shuwaikh Port, and a head approves each one. Open until ${fmtDate(UNTIL, "en")}, for addresses at customs.gov.kw only.`);
    expect(askedJoinWords(UNTIL, "you").en).toBe(`asked ${fmtDate(UNTIL, "en")} · from your link`);
    expect(askedJoinWords(UNTIL, "Noura").en).toBe(`asked ${fmtDate(UNTIL, "en")} · from Noura's link`);
    expect(askedJoinWords(UNTIL).ar).toBe(`طلب في ${fmtDate(UNTIL, "ar")}`);
  });

  it("say what registering still needs and what the papers open, by kind of company", () => {
    // (each field by its label in both languages: the Arabic read "your name، a password" while the labels went in as English)
    expect(stillNeededWords([{ en: "your name", ar: "اسمكم" }, { en: "a password", ar: "كلمة مرور" }])).toEqual({ en: "Still needed: your name; a password", ar: "لا يزال مطلوباً: اسمكم؛ كلمة مرور" });
    expect(papersOnceWords("bank", "Gulf Bank").en).toMatch(/an eBL passes only between verified companies\.$/);
    expect(papersOnceWords("broker", "Mirqab").en).toBe("Mirqab's papers, given once. Your clients' appointments and files reach you once they are in.");
    expect(papersOnceWords("trader", "Gulf").en).toMatch(/^Gulf's papers, given once\. Every shipment/);
    expect(closeTitleWords({ orgs: { gulf: { short: { en: "Gulf", ar: "الخليج" } } } } as never, "gulf").en).toBe("Close Gulf's account on Sila");
    expect(orgCountsWords(1, 3).en).toBe(" · 1 file · 3 people");
    expect(officerCountsWords(1, 2, 0).map((w) => w.en)).toEqual(["1 view", "2 reviews", "0 questions"]);
  });
});
