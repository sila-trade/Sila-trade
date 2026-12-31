import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// One fact, one definition (round 2, M1: a fact worked out in two places drifts, and the screens, the server and the
// walks disagree). Found by this check and made one: whether a broker is asked (policy.ts, stage.ts and the server's
// broker requests each had their own), the banks' papers customs never sees (the walks' rule left out the financing
// letter), the transport documents, the air waybill's and the container's check digits (the reader's own copies), the
// medical devices' codes, the input schemas' enums, the files the customs desk counts, and the brief's Arabic counts
// (its own rule wrote "103 ملفاً").
//
// Two checks over the core (web/src/lib) and the server (server/src):
// - a name exported by two modules is two different things that share a name (each listed below, with what they are),
//   never one fact defined twice: a new one is either imported from where the fact lives, or named for what it is;
// - a list of three or more words or codes written out the same in two modules is one list: one module holds it and the
//   others import it, unless it is listed below (a schema's enum over a type with no list, the trade's own codes).
const ROOT = path.resolve(import.meta.dirname, "../..");
const walk = (d: string): string[] => fs.readdirSync(d).flatMap((f) => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? walk(p) : /\.ts$/.test(f) && !/\.test\.ts$/.test(f) ? [p] : []; });
// (store.ts is the commands' front: each command there is actions.ts's, under the same name)
const FILES = [...walk(path.join(ROOT, "web/src/lib")), ...walk(path.join(ROOT, "server/src"))].filter((f) => !/web\/src\/lib\/sila\/store\.ts$/.test(f));
const rel = (f: string) => path.relative(ROOT, f);

/** Names two modules export for different things. */
const SAME_NAME: Record<string, string> = {
  ACCESS: "an API key's scopes; a seat's permissions",
  CHECK_STATE: "a check's state and tone; the package page's words for it",
  COLLECTIONS: "the collection kinds; their names and hints",
  EVENTS: "the walks' event names; the flows' events",
  GENERAL: "the general checklist rules; the library's general entries",
  HOME: "Kuwait's zone and calendar; the diligence home country; the sign-in's home page",
  LIMITS: "rate limits; refusal limits",
  LISTS: "the sanctions lists read; the KYB lists named",
  RULES: "the checklist rules; the diligence rules",
  STAGES: "a file's stages; the walks' steps",
  accountOf: "a company's billing account; its bank account in diligence",
  askedByWords: "the bank's and the link's words",
  askedOnWords: "the agency's and the bank's words",
  beginSigning: "the server's signing; the screen's call to it",
  checked: "the reader's confidence; a diligence check",
  customsQuestions: "the file's questions; the desk's list of them",
  dateIn: "a date read from text; a circular's date",
  declarationCard: "the broker's card; the importer's own",
  dotted: "an HS code with its dots; a list joined by dots",
  dueWords: "the broker's and the catalogue's words",
  finishSigning: "the server's signing; the screen's call to it",
  heldBy: "documents a bank holds; an item's owner",
  heldWords: "a declaration's holds; a person's permissions; a watch count",
  inForce: "a measure in force; a release plan in force",
  inParts: "a PDF's parts; a file's lines",
  issuerOf: "a document's issuer; a research note's issuer",
  joined: "kept rows joined; a company joined",
  kgIn: "a weight read from text; a weight in words",
  linesOf: "the lines of a text; the lines of a file",
  namedParties: "a file's parties; a form's",
  namesCompany: "a seat that names a company; words that name one",
  notYet: "a job not yet due; an item not yet in",
  noticeDaysWords: "customs' and a post's words",
  olderFiles: "the server's count; the screen's",
  postCounts: "the server's count; the screen's",
  publishRules: "the server's job; the command",
  publishHolidays: "the server's job; the command",
  queueJob: "the DCSA queue; the jobs queue",
  refusals: "an agency's refusals; the refusal words",
  releaseOf: "an agency's release; the declaration's",
  screened: "the table; the command's marker",
  sha256: "the server's, DCSA's and the ledger's hash calls",
  signInUrl: "the server's address; the screen's",
  specificDutyWords: "the goods card's and the library's words",
  tariffLines: "the table; the tariff's lines",
  titleOf: "a document's title read; a role's",
  together: "a mail burst; two parts of a sentence",
  transportDoc: "a file's transport document; a mode's name for it",
  waitingFor: "the watcher's; a request's",
  wordsOf: "a text's words; a message's",
};

/** Lists written out in two modules that are not one list held twice. */
const SAME_LIST = new Set([
  "packages,grossKg,netKg", "packages,netKg,grossKg", // a reading's fields and a command's, named by the fields
  "hold,return,protest", "hold,return,protest,amend,deliver", "presentation,bl,maturity", "ebl,swb,paper", // a schema's enum over a type union
  "registry,signatory,bank", "trading,broker,carrier,bank", "AE,GB,US", // a few of a type's values, chosen
  "ISSUED,PENDING_TRANSFER,PENDING_ARCHIVAL", "RS256,PS256,ES256", "un,eu,ofac,uk,us", // the standards' own codes
  "jan,feb,mar,apr,may,jun,jul,aug,sep,oct,nov,dec", // month names read from text
  "sea,air,land", // the modes, as a rule's condition
  "0401,0402,0403,0404,0405,0406", // the dairy headings: a search's words for them, and PAFN's test group
]);

describe("one fact, one definition (M1)", () => {
  const src = FILES.map((f) => [rel(f), fs.readFileSync(f, "utf8")] as const);

  it("a name two modules export is two things, each listed with what it is", () => {
    const by = new Map<string, Set<string>>();
    for (const [f, t] of src) for (const m of t.matchAll(/^export (?:const|function|async function|let) ([A-Za-z_]\w*)\b/gm)) by.set(m[1], (by.get(m[1]) ?? new Set()).add(f));
    const twice = [...by].filter(([, fs]) => fs.size > 1).map(([n]) => n).sort();
    expect(twice.filter((n) => !(n in SAME_NAME)), "defined twice: import it from where the fact lives, or name it for what it is").toEqual([]);
    expect(Object.keys(SAME_NAME).filter((n) => !twice.includes(n)), "no longer exported twice: drop it from the list").toEqual([]);
  });

  it("a list written out in two modules is held by one", () => {
    const by = new Map<string, Set<string>>();
    for (const [f, t] of src) for (const m of t.matchAll(/\[\s*((?:"[^"\n]{1,40}"\s*,\s*){2,}"[^"\n]{1,40}"\s*,?)\s*\]/g)) {
      const k = [...m[1].matchAll(/"([^"]*)"/g)].map((x) => x[1]).join(",");
      by.set(k, (by.get(k) ?? new Set()).add(f));
    }
    const twice = [...by].filter(([, fs]) => fs.size > 1);
    expect(twice.filter(([k]) => !SAME_LIST.has(k)).map(([k, fs]) => `${k}: ${[...fs].join(", ")}`), "one list: import it").toEqual([]);
    expect([...SAME_LIST].filter((k) => !twice.some(([x]) => x === k)), "no longer written twice: drop it from the list").toEqual([]);
  });

  it("a check digit is worked out once: the air waybill's and the container's live in engine.ts", () => {
    const awb = /%\s*7\s*[!=]==/, iso = /\[10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23/;
    expect(src.filter(([f, t]) => f !== "web/src/lib/sila/engine.ts" && (awb.test(t) || iso.test(t))).map(([f]) => f)).toEqual([]);
  });
});
