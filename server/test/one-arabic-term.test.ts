import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// One thing, one Arabic name, in every word Sila shows (round 2 FF-110): the import licence is "رخصة الاستيراد", the
// customs broker's licence the library's "رخصة التخليص", freight "أجور الشحن", prepaid "مدفوعة مقدماً", every
// consignment sampled "عينات من كل إرسالية". (Destruction keeps each law's word: the veterinary law's "إعدام" on PAAF's
// desk, "إتلاف" elsewhere.) The law's own texts (web/public/law) are left as they are written.
const WEB = path.resolve(__dirname, "../../web/src");
const VARIANTS: [string, RegExp][] = [
  ["the import licence", /ترخيص الاستيراد/], ["the customs broker's licence", /رخصة المخلّص/], ["freight", /أجرة الشحن/],
  ["prepaid", /مدفوعة مسبقاً/], ["every consignment sampled", /عينات من كل شحنة/],
];
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []);

describe("one Arabic term for one thing (FF-110)", () => {
  it("no variant left in the words Sila shows", () => {
    const off: string[] = [];
    for (const f of files(WEB)) {
      const src = fs.readFileSync(f, "utf8");
      for (const [what, re] of VARIANTS) if (re.test(src)) off.push(`${path.relative(WEB, f)}: ${what}`);
    }
    expect(off).toEqual([]);
  });
});
