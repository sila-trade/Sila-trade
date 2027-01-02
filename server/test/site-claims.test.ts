import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// What the public site may promise is what Sila does (audit run 2 t1-07, t1-08, t1-32): every page, the FAQ and the
// site's components, in each of their languages, held to the settled decisions.
// - no AI: documents are read by OCR and fixed rules only (the owner, 6 December; research/21_AI_SCOPE.md);
// - no verifying a document or a set "by its number", "by its reference" or "by its fingerprint", and no PDF a reader
//   "can verify": a set prints each document's full SHA-256, there is no public verification page (KGV-07, UI-05);
// - anyone on a company's team signs for it, under its name: never "the authorised signatory signs".
const ROOTS = ["../../web/src/app", "../../web/src/components/site", "../../web/src/lib/faq.ts"].map((r) => join(__dirname, r));
const files = (p: string): string[] => statSync(p).isDirectory() ? readdirSync(p).flatMap((f) => files(join(p, f))) : /\.(tsx?|mdx?)$/.test(p) ? [p] : [];
const SITE = ROOTS.flatMap(files);

// (the company behind Sila is named as it is registered, Arkan Labs AI Ltd, and the About page says what Arkan Labs
// itself builds: neither is a claim about Sila)
const ARKAN_OWN = /Arkan Labs AI Ltd|Arkan Labs designs, builds and runs|تصمّم \\u2066Arkan Labs/;
const NEVER: [string, RegExp][] = [
  ["AI", /\bAI\b|\bartificial intelligence\b|الذكاء الاصطناعي|\bИИ\b|искусственн/i],
  ["a verification promise", /\b(?:can|may) verify\b|\bverifiable\b|\bverify (?:it|them|the \w+) by\b|\bverified by its (?:number|reference|fingerprint)\b|يُتحقق منها بمرجعها|(?:يتحقق|تتحقق|التحقق) منه(?:ا)? ب(?:رقمه|بصمته|مرجعه)|(?:يتحقق|تتحقق) منه الجمارك|может проверить/i],
  ["the authorised signatory signs", /\bauthori[sz]ed signatory\b|المفوضُ? بالتوقيع لدى|уполномоченный подписант/i],
];

describe("the public site", () => {
  it("reads its pages", () => expect(SITE.length).toBeGreaterThan(20));
  it.each(NEVER)("never says %s", (_, re) => {
    const hits = SITE.flatMap((p) => readFileSync(p, "utf8").split("\n").map((l, i) => ({ p, i, l })).filter(({ l }) => !/^\s*(?:\/\/|\/?\*)/.test(l) && !ARKAN_OWN.test(l) && re.test(l)))
      .map(({ p, i, l }) => `${p.split("web/src/")[1]}:${i + 1} ${l.trim().slice(0, 140)}`);
    expect(hits).toEqual([]);
  });
});
