import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isSigned } from "@core/actions";

// UI audit: the importer's "End" on Partners and broker (web/src/app/trade/partners/page.tsx, the first audit's SCR-013
// fix) opens the signing drawer for the act "endMandate", which is not among the signed acts (actions.ts SIGNED). The
// server's /api/sign/begin refuses it ("act.name: not a signed act", routes/sign.ts:21), the drawer prints that raw
// code under "Sign with", and its "End the appointment" stays disabled: the importer cannot end its broker's
// appointment from its screen (docs/audit/2/shots/UI/sign-raw-code-en.png).

const WEB = path.resolve(import.meta.dirname, "../../../../web/src");
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? files(p) : p.endsWith(".tsx") ? [p] : []; });

describe("every act a screen opens the signing drawer for", () => {
  it("is one the server lets be signed", () => {
    const acts = new Map<string, string>();
    for (const f of files(WEB)) for (const m of readFileSync(f, "utf8").matchAll(/act=\{\{ ?name: ?"([A-Za-z]+)"/g)) acts.set(m[1], path.relative(WEB, f));
    expect(acts.size).toBeGreaterThan(10);
    const unsigned = [...acts].filter(([a]) => !isSigned(a)).map(([a, f]) => `${a} (${f})`);
    expect(unsigned).toEqual([]);
  });
});
