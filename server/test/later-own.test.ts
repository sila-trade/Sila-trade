import { describe, expect, it } from "vitest";
import { laterWords } from "@core/item-words";
import { MADE_FROM } from "@core/engine";
import { seed } from "@core/seed";
import type { ChecklistItem, DocType } from "@core/types";

// A company reads its own documents as its own, never by its name (run C3, 14 December: the importer's page read "after
// Gulf Horizon Trading's import permit (PAAF)"). Over every document made from another, on every demo file: what waits
// for a document names its sender to everyone else, and reads "your" to the sender.

describe("what waits for a document reads 'your' to its sender", () => {
  it("every document made from another, every demo file, both languages", () => {
    const st = seed();
    let n = 0;
    for (const base of st.shipments) for (const [type, from] of Object.entries(MADE_FROM) as [DocType, DocType][]) {
      const owner = base.importer, name = st.orgs[owner]!.short;
      const row = (t: DocType, key: string): ChecklistItem => ({ ...(base.checklist[0] as ChecklistItem), key, type: t, owner, label: { en: t, ar: t }, status: "pending", doc: undefined } as ChecklistItem);
      const s = { ...base, payment: "open", checklist: [row(from, "pre"), row(type, "it")] } as typeof base;
      const it_ = s.checklist[1]!;
      const other = laterWords(it_, s, st, "someone-else");
      if (!other.en.includes(name.en)) continue;
      n++;
      const own = laterWords(it_, s, st, owner);
      expect(other.ar, `${s.id} ${type}: the sender named in Arabic`).toContain(name.ar);
      expect(own.en, `${s.id} ${type}`).not.toContain(name.en);
      expect(own.ar, `${s.id} ${type}`).not.toContain(name.ar);
      expect(own.en, `${s.id} ${type}`).toMatch(/your/);
    }
    expect(n, "no document waited on its sender's").toBeGreaterThan(0);
  });
});
