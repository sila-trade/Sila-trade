import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Run C9 (14 December), N44: a request link opened in a browser whose clock was months behind the server's looped on
// its first opening (React #185): the link was marked opened at the browser's time, before the server's last ask, so it
// still read unopened and was sent again on every update. The screens date by the server's time, and the opening goes
// once for each ask.
const src = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
describe("the screens' clock and a link's opening", () => {
  it("the state carries the server's time and the screens follow it", () => {
    expect(src("../src/routes/api.ts")).toMatch(/now: nowIso\(\),/);
    expect(src("../../web/src/lib/live/state.ts")).toMatch(/setEnv\(\{ \.\.\.followed\(r\.now\)/);
  });
  it("the screens' minute clock is Sila's, never the computer's", () => {
    expect(src("../../web/src/components/sila/bits.tsx")).toMatch(/const minute = \(\) => Math\.floor\(clock\(\) \/ 60_000\)/);
  });
  it("the opening is sent once for each ask", () => {
    expect(src("../../web/src/components/sila/party-screen.tsx")).toMatch(/sent\.current !== k\) \{ sent\.current = k; openedLink/);
  });
});
