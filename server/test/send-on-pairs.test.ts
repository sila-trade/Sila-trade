import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fragment, msg } from "@core/msg";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// Run C9 (14 December): the importer's lead read "The delivery order and insurance certificate from Al-Bahar Shipping
// Agencies and Al-Sour Insurance Co. K.S.C. are in": two lists side by side. From more than one company, each document
// is said with the one it came from.
describe("documents to send on, from more than one company", () => {
  it("names each with its sender", () => {
    resetEnv(); setEnv({ fabricate: false }); const st = seed("2026-10-01T09:00:00.000Z");
    const pair = (what: string, from: string, first = false) => ({ msg: msg("plan.documents.sendOn.pair", { first: { key: first ? "yes" : "no" }, what: { text: { en: what, ar: what } }, from: { org: from } }) });
    const t = fragment(msg("plan.documents.sendOn.body", { named: { key: "paired" }, what: { list: [] }, from: { list: [] }, many: { key: "yes" }, pairs: { list: [pair("delivery order", "ningbo", true), pair("insurance certificate", "mirqab")] } }), { st });
    expect(t.en).toMatch(/^The delivery order from .+ and the insurance certificate from .+ are in\.$/);
    expect(t.ar).not.toMatch(/[{}]/);
    expect(readFileSync(new URL("../../web/src/lib/sila/workflow/act-words.ts", import.meta.url), "utf8")).toMatch(/named \? "yes" : paired \? "paired" : "no"/);
  });
});
