import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { T_SHARE_LINK_UI } from "@core/trade-ui";

// Audit t2-07: after inviting a client, the dialog said "send it the link yourself:" and drew nothing under it while the
// link's request waited (with no time limit, for ever): `if (!url) return null`. It says the link is being made, and a
// link Sila couldn't make (refused, or no answer in time: api.ts ANSWER_MS) is said with the way to ask again.

const src = fs.readFileSync(new URL("../../web/src/components/sila/share-link.tsx", import.meta.url), "utf8");
const link = src.slice(src.indexOf("export function InvitationLink("), src.indexOf("export function InvitationShare("));

describe("an invitation's link, as Sila makes it", () => {
  it("is said as being made while its request waits, never nothing", () => {
    expect(link).not.toMatch(/if \(!url\) return null/);
    expect(link).toMatch(/if \(!url\) return <p[^>]*>\{say\(T_SHARE_LINK_UI\.makingLink\)\}<\/p>/);
    expect(T_SHARE_LINK_UI.makingLink).toEqual({ en: "Making the link…", ar: "جارٍ إنشاء الرابط…" });
  });

  it("not made, is said with Try again, which asks Sila again", () => {
    expect(link).toMatch(/if \(url === null\) return \([^]*?T_SHARE_LINK_UI\.linkNotMade[^]*?onClick=\{\(\) => \{ setUrl\(undefined\); setTries\(\(n\) => n \+ 1\); \}\}[^]*?T_SHARE_LINK_UI\.tryAgain/);
    // (the request runs again on each try)
    expect(link).toMatch(/\}, \[org, tries\]\);/);
    expect(T_SHARE_LINK_UI.linkNotMade.en).toBe("Sila couldn't make the link just now.");
    expect(T_SHARE_LINK_UI.linkNotMade.en).not.toMatch(/Reload/);
    expect(T_SHARE_LINK_UI.tryAgain.ar).toBeTruthy();
  });
});
