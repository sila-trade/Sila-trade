import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Every fact a command records is read by something that shows or uses it (round 2, M4: a verification's evidence, the
// mandate's signatories, a rule's otherwise, written and never read, FG-115, FB-109). Each field a command in
// actions.ts sets on a file, a document, a company, a person or a request is read outside actions.ts (a page model,
// the words, a screen, the server), or is one of the commands' own markers below, each with why it is read by
// actions.ts alone. (It finds a field nothing reads; one read and never shown is the walks' screen checks' to find.)
const MARKERS: Record<string, string> = {
  brokerAccepted: "once accepted, the next acceptance is refused, the refusal naming who accepted and when",
  creditAskedAt: "the credit is asked once: a second ask joins the first",
  digestAt: "the day's e-mail goes once a day",
  freeWarned: "each free-time warning goes once",
  lapseWarned: "each land filing's window reminder goes once",
  presentConsent: "the seller's consent to present through the banks, said in the file's history when given",
  mailed: "a notice e-mailed when it happened is left out of the day's e-mail",
  corrections: "each correction kept as its record (who, when, from, to, why); its history line says it to everyone on the file",
};
const ROOT = path.resolve(import.meta.dirname, "../..");
const walk = (d: string): string[] => fs.readdirSync(d).flatMap((f) => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : []; });

describe("every field a command records is read (M4)", () => {
  it("by a page, the words, a screen or the server, or is a marker of the commands' own", () => {
    const acts = fs.readFileSync(path.join(ROOT, "web/src/lib/sila/actions.ts"), "utf8");
    const written = new Set<string>();
    for (const m of acts.matchAll(/\b[a-z]\w*\.([a-zA-Z_]\w*)\s*=(?![=>])/g)) written.add(m[1]);
    const others = [...walk(path.join(ROOT, "web/src")), ...walk(path.join(ROOT, "server/src"))]
      .filter((f) => !/[/\\](actions|types|msg-catalogue)\.ts$/.test(f)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
    const read = (f: string) => new RegExp(`\\.${f}\\b(?!\\s*=[^=>])|["']${f}["']`).test(others);
    expect([...written].filter((f) => !read(f) && !(f in MARKERS)).sort()).toEqual([]);
    // (and a marker that has found a reader is no longer only a marker)
    expect(Object.keys(MARKERS).filter((f) => !written.has(f) || read(f))).toEqual([]);
  });
});
