import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isSigned } from "@core/actions";

// A signature is legal proof, not a confirmation: it goes on the acts that bind someone in law, and nowhere else.

describe("signed acts are the binding ones", () => {
  it("signs a document sent in, the broker's appointment, the declaration, title and the bank's presentation", () => {
    for (const n of ["submitDocument", "addDocument", "appointBroker", "approveDeclaration", "issueBl", "transferEbl", "surrenderEbl", "presentBankSet", "recordBankAct"]) expect(isSigned(n), n).toBe(true);
  });
  it("doesn't sign routine acts: they stay in the history with who and when", () => {
    for (const n of ["releaseDocuments", "setShared", "shareWithBank", "markAgencyChecked", "markReviewed", "decideVerification", "decideAlert", "makeCheck", "decideRegChange", "sendMessage", "createShipment"]) expect(isSigned(n), n).toBe(false);
  });
});

// Every signing panel a screen opens is for an act the server lets be signed: the importer's "End" on Partners opened
// one for endMandate, which isn't, and the server refused it (audit UI-01, its proof test moved here). Ending an
// appointment is confirmed, not signed.
const WEB = path.resolve(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? files(p) : p.endsWith(".tsx") ? [p] : []; });

describe("every act a screen opens the signing panel for", () => {
  it("is one the server lets be signed", () => {
    const acts = new Map<string, string>();
    for (const f of files(WEB)) for (const m of readFileSync(f, "utf8").matchAll(/act=\{\{ ?name: ?"([A-Za-z]+)"/g)) acts.set(m[1], path.relative(WEB, f));
    expect(acts.size).toBeGreaterThan(10);
    expect([...acts].filter(([a]) => !isSigned(a)).map(([a, f]) => `${a} (${f})`)).toEqual([]);
  });
});
