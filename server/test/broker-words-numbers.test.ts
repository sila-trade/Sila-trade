import { describe, expect, it } from "vitest";
import {
  antiDumpingEstWords, approveTitle, askedOfYouWords, attachmentOfWords, bulletinWords, cifEstWords, dueWords, dutyEstWords,
  packageIntroWords, packageVerifyWords, partOfWords, pastFilesWords, preparedApprovedWords, printoutWords, stillNeededDocsWords,
  usedBeforeWords, youOweWords,
} from "@core/broker-words";
import { HOME } from "@core/home";
import type { Bi } from "../../web/src/lib/i18n";

// The brokerage's words (broker-words.ts): the filing package's parts and attachments, the declaration sheet's columns and
// the desk's counts, each in both languages with its number and currency as given (the walks pass each with one number).

const said = (x: Bi) => { expect(x.en.trim()).not.toBe(""); expect(x.ar.trim()).not.toBe(""); return x; };
const has = (x: Bi, ...ns: (number | string)[]) => { said(x); for (const n of ns) expect(x.en).toContain(String(n)); };

describe("the brokerage's counts and parts say their numbers", () => {
  it("the filing package: its parts, attachments and the line on verifying it", () => {
    has(packageIntroWords(7), 7);
    has(partOfWords(2, 3), 2, 3);
    has(attachmentOfWords(4, 9), 4, 9);
    said(packageVerifyWords());
  });
  it("the desk: what a client owes, what is still needed, what is prepared and approved, past files, a code used before", () => {
    for (const n of [1, 3]) { has(youOweWords(n)); has(stillNeededDocsWords(n)); has(pastFilesWords(n)); said(usedBeforeWords(n)); }
    has(preparedApprovedWords(5, 2), 5, 2);
  });
  it("the declaration sheet's estimate columns name the home currency", () => {
    for (const x of [dutyEstWords(), cifEstWords(), antiDumpingEstWords()]) has(x, HOME.currency.code);
    said(bulletinWords());
  });
  it("a file's own sentences carry its number; the printout its name; a due day its words", () => {
    has(approveTitle({ id: "SF-26-00042" }), "SF-26-00042");
    has(askedOfYouWords("SF-26-00042").title, "SF-26-00042");
    has(printoutWords("decl-printout.pdf"), "decl-printout.pdf");
    has(dueWords({ en: "tomorrow", ar: "غداً" }), "tomorrow");
  });
});
