import { describe, expect, it } from "vitest";
import { DOC } from "@core/catalog";
import * as accountUi from "@core/account-ui";
import * as adminUi from "@core/admin-ui";
import * as agencyUi from "@core/agency-ui";
import * as bankUi from "@core/bank-ui";
import * as billUi from "@core/bill-ui";
import * as brokerUi from "@core/broker-ui";
import * as customsUi from "@core/customs-ui";
import * as docUi from "@core/doc-ui";
import * as entryUi from "@core/entry-ui";
import * as fileUi from "@core/file-ui";
import * as kybUi from "@core/kyb-ui";
import * as libraryUi from "@core/library-ui";
import * as messagesUi from "@core/messages-ui";
import * as partyWords from "@core/party-words";
import * as shellUi from "@core/shell-ui";
import * as tradeUi from "@core/trade-ui";
import * as uiWords from "@core/ui-words";
import * as wizardUi from "@core/wizard-ui";

// The screens' fixed words live in word modules in the core (the owner's plan, step 2). A document is named by the
// catalog's name for it, never written again in a word module: written again, its Arabic drifted (D493, the road
// consignment note).

type Bi = { en: string; ar: string };
const isBi = (x: unknown): x is Bi => !!x && typeof x === "object" && typeof (x as Bi).en === "string" && typeof (x as Bi).ar === "string";
const words = Object.entries({ accountUi, adminUi, agencyUi, bankUi, billUi, brokerUi, customsUi, docUi, entryUi, fileUi, kybUi, libraryUi, messagesUi, partyWords, shellUi, tradeUi, uiWords, wizardUi }).flatMap(([mod, m]) =>
  Object.entries(m).flatMap(([name, c]) => (c && typeof c === "object" && !isBi(c) ? Object.entries(c as Record<string, unknown>).filter(([, w]) => isBi(w)).map(([k, w]) => ({ at: `${mod}.${name}.${k}`, w: w as Bi })) : [])));

describe("the document library", () => {
  // (one name, one document: the library gave "تقرير الفحص" to KUCAS's inspection report and to Sila's check report, and
  // "Request for payment" to the seller's payment request and to the bank's request, the owner, 30 November)
  it("gives each name, in either language, to one document", () => {
    const by = new Map<string, Set<string>>();
    for (const [type, d] of Object.entries(DOC)) for (const w of [d.name.en.toLowerCase(), d.short.en.toLowerCase(), d.name.ar, d.short.ar]) by.set(w, (by.get(w) ?? new Set()).add(type));
    expect([...by].filter(([, ts]) => ts.size > 1).map(([w, ts]) => `${w}: ${[...ts].join(", ")}`)).toEqual([]);
  });
});

describe("word modules", () => {
  it("hold the screens' words", () => expect(words.length).toBeGreaterThan(500));
  it("name no document the catalog names (D493)", () => {
    // (a note is also any field's "Note")
    const docs = new Map(Object.entries(DOC).filter(([k]) => k !== "NOTE").map(([k, d]) => [d.name.en.toLowerCase(), k]));
    // (the catalog's own name, taken from it, is no name written again: the same words, not a copy of them)
    const own = new Set(Object.values(DOC).flatMap((d) => [d.name, d.short]));
    const written = words.filter(({ w }) => docs.has(w.en.toLowerCase()) && !own.has(w)).map(({ at, w }) => `${at}: "${w.en}" is DOC.${docs.get(w.en.toLowerCase())}.name`);
    expect(written).toEqual([]);
  });
});
