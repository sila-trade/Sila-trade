import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { checklistRowWords } from "@core/checklist-words";
import { canMarkInvoiceOriginal } from "@core/policy";
import { docOf, importerSeat, isOpen, releaseOf } from "@core/engine";
import { isCancelled } from "@core/stage";
import { boot, fresh } from "./audit-r3-3/kit";

// The invoice's paper original (GCC Common Customs Law Art. 27(1)): customs takes the invoice electronically and sees the
// paper only on its request, so the invoice's row says so to the importer's side and its broker, and the broker marks it
// received; never asked, never reminded, never a hold (audit 228 KDT-13, the owner). Held over every seeded file and
// every one of its companies.

beforeAll(() => { boot(); });

describe("the invoice's original, over every seeded file and company", () => {
  it("is said on the invoice's row alone, to the importer's side and the broker, and marked by the broker only", () => {
    let said = 0, marked = 0;
    const st = fresh();
    for (const s of st.shipments)
      for (const org of Object.keys(st.orgs)) {
        const person = Object.values(st.people ?? {}).find((p) => (p as { org?: string }).org === org) as { id: string } | undefined;
        if (!person) continue;
        const a = { org, person: person.id };
        for (const it of s.checklist) {
          const line = checklistRowWords(st, s, it, a).original;
          const side = importerSeat(s, org) || org === s.broker;
          const shows = it.type === "INV" && !!it.doc && !isOpen(it) && !!s.broker && side;
          if (!side) expect(line, `${s.id} ${org} ${it.key}`).toBeUndefined();
          if (it.type !== "INV") expect(line).toBeUndefined();
          if (line && shows) said++;
        }
        const may = canMarkInvoiceOriginal(st, s, a);
        expect(may, `${s.id} ${org}`).toBe(org === s.broker && !!docOf(st, s, "INV") && !releaseOf(s) && !isCancelled(s) && may);
        if (may) {
          COMMANDS.markInvoiceOriginal(st, a, s.id, true);
          expect(s.invoiceOriginal?.by).toBe(person.id);
          COMMANDS.markInvoiceOriginal(st, a, s.id, false);
          expect(s.invoiceOriginal).toBeUndefined();
          marked++;
        } else if (org !== s.broker) expect(() => COMMANDS.markInvoiceOriginal(st, a, s.id, true)).toThrow();
      }
    expect(said).toBeGreaterThan(0);
    expect(marked).toBeGreaterThan(0);
  });
});
