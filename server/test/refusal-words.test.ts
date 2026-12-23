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
/** Codes no screen meets, and why. */
const NO_SCREEN: Record<string, string> = {
  anchoring_off: "the ledger's anchoring, an admin switch", bad_org: "an admin's screening call with a bad id", brokers_only: "the reader's statistics, API",
  diligence_off: "an admin switch", forbidden: "DCSA's interop, another platform", gmail_not_configured: "the ops page's mail test, a setting",
  interop_off: "DCSA's interop switched off, another platform", key_not_for_workspace: "an API key used where it isn't", key_not_valid: "an API key",
  no_link: "an API call without its link", no_sign_in: "the account service, a server's setting", no_such_desk: "a seat header naming no desk",
  not_checked: "an admin's screening call", not_customs: "a customs route called by another", not_verified: "an API route before verification",
  nothing_to_read: "the reader called with nothing", read_only_key: "an API key", refused: "a refusal whose own words travel with it",
  regulation_watch_off: "an admin switch", screening_off: "an admin switch", sign_in_sila: "a staff route called by another", sila_admins_only: "Sila's staff routes",
  unknown_command: "the command route, a client's slip", unknown_job: "an admin's job name", username_taken: "the account service's own conflict",
  not_yours: "the pay route: the billing card is shown only to those who may", not_your_seat: "the session's seat, a client's slip",
};
describe("every refusal the server sends a screen has its words (FB-108)", () => {
  const made = new Map<string, string>();
  for (const f of read(path.join(ROOT, "src"))) for (const m of fs.readFileSync(f, "utf8").matchAll(/HttpError\(\s*\d+\s*,\s*"([a-z_0-9]+)"/g)) made.set(m[1], path.relative(ROOT, f));
  it(`${made.size} codes: worded, or listed as met by no screen`, () => {
    const worded = (c: string) => !!REFUSAL_UI[c] || !!UPLOAD_REFUSAL_UI[c] || new RegExp(`["']${c}["']|\\b${c}:`).test(SCREENS);
    expect([...made].filter(([c]) => !worded(c) && !NO_SCREEN[c]).map(([c, f]) => `${c} (${f})`)).toEqual([]);
    expect(Object.keys(NO_SCREEN).filter((c) => !made.has(c))).toEqual([]);
  });
});
