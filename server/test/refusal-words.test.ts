import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { REFUSAL_UI, UPLOAD_REFUSAL_UI } from "../../web/src/lib/sila/live-ui";

// Every refusal the server sends a screen says why (round 2 FB-108: ten codes reached a person's screen with no words and
// read "didn't save"). Held over every HttpError code made in server/src: each has its words (REFUSAL_UI, the upload's,
// or the screen that sends that request: the auth pages' problemText, the signing drawer), or is on the list below of
// codes no screen meets, each with why.
const ROOT = path.join(__dirname, "..");
const WEB = path.join(ROOT, "../web/src");
const read = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? read(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
const SCREENS = ["components/live/auth.tsx", "components/sign-drawer.tsx", "lib/live/sign.ts", "app/account/page.tsx"].map((f) => fs.readFileSync(path.join(WEB, f), "utf8")).join("\n");
/** Codes whose words travel with them: none other, as any code can reach a screen (audit 228 KUX-12: an admin's switch,
 * left without words as "no screen meets it", read as its code). */
const NO_SCREEN: Record<string, string> = { refused: "a refusal whose own words travel with it" };
describe("every refusal the server sends a screen has its words (FB-108)", () => {
  const made = new Map<string, string>();
  for (const f of read(path.join(ROOT, "src"))) for (const m of fs.readFileSync(f, "utf8").matchAll(/HttpError\(\s*\d+\s*,\s*"([a-z_0-9]+)"/g)) made.set(m[1], path.relative(ROOT, f));
  it(`${made.size} codes: worded, or listed as met by no screen`, () => {
    const worded = (c: string) => !!REFUSAL_UI[c] || !!UPLOAD_REFUSAL_UI[c] || new RegExp(`["']${c}["']|\\b${c}:`).test(SCREENS);
    expect([...made].filter(([c]) => !worded(c) && !NO_SCREEN[c]).map(([c, f]) => `${c} (${f})`)).toEqual([]);
    expect(Object.keys(NO_SCREEN).filter((c) => !made.has(c))).toEqual([]);
  });
});
