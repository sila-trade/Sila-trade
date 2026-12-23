import { describe, expect, it } from "vitest";
import { companyPapersWords, deviceZoneWords, emailLinkSentWords, keyDatesWords, paperReplacesWords } from "@core/account-words";
import { fmtDate } from "../../web/src/lib/format";
import { zoneLabel } from "../../web/src/lib/time-zone";

// What a person's own account page says, from the rules core (account-words.ts): the company's papers by its kind, an
// API key's dates, a change of e-mail and the device's time zone.

describe("the account page's words", () => {
  it("names the company's papers by its kind, and a key's dates", () => {
    expect(companyPapersWords(true, "Mirqab").en).toBe("Mirqab's registration, broker licence and signatories, as Sila holds them.");
    expect(companyPapersWords(false, "Gulf").ar).toBe("سجل Gulf ورخصة الاستيراد والمفوّضون بالتوقيع وعضوية الغرفة، كما تحفظها صلة.");
    const until = "2027-01-01T09:00:00Z", used = "2026-11-02T09:00:00Z";
    expect(keyDatesWords({ expiresAt: until, lastUsedAt: null })).toEqual({ en: `until ${fmtDate(until, "en")} · not used yet`, ar: `حتى ${fmtDate(until, "ar")} · لم يُستخدم بعد` });
    expect(keyDatesWords({ expiresAt: until, lastUsedAt: used }).en).toBe(`until ${fmtDate(until, "en")} · last used ${fmtDate(used, "en")}`);
  });

  it("says where the e-mail link went, and the device's zone by its name", () => {
    expect(emailLinkSentWords("new@x.test").en).toBe("Open the link sent to new@x.test");
    expect(emailLinkSentWords(null).en).toBe("Open the link sent to the new address");
    // (the zone as each language names it, never its identifier in Arabic: FF-101)
    const kw = { en: zoneLabel("Asia/Kuwait", "en"), ar: zoneLabel("Asia/Kuwait", "ar") };
    expect(deviceZoneWords(kw)).toEqual({ en: `Your device's (${kw.en})`, ar: `منطقة جهازكم (${kw.ar})` });
    expect(deviceZoneWords(kw).ar).not.toMatch(/[A-Za-z]/);
    expect(deviceZoneWords(undefined)).toEqual({ en: "Your device's", ar: "منطقة جهازكم" });
  });

  it("a renewed paper replaces the one on file where its holder uses it: a broker's on its clients' files, never \"your broker\" (run C16)", () => {
    expect(paperReplacesWords("broker").en).toBe("It replaces the current one on your clients' open files. The old one stays on the record.");
    expect(paperReplacesWords("trading").en).toMatch(/for your open shipments and your broker\./);
    expect(paperReplacesWords("bank").en).not.toMatch(/broker/);
    expect(paperReplacesWords("broker").ar).not.toMatch(/مخلّصكم/);
  });
});
