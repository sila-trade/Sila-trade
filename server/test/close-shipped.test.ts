import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { closeWords } from "@core/file-words";
import { canClose, collectionInstructed, goodsUnderway, sellerEnds } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Closing a file once its goods are on their way (OD-17, SCN-001): the carrier delivers against the transport document
// whatever the sale does (Hague Rules 1924 Art. 3), and under a collection the banks act on the seller's instructions
// only (URC 522 Art. 4). The importer can't close it; it ends once the goods are cleared, or once the seller takes them
// elsewhere.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
let st: State;
const imp = { org: "gulf", person: "p-fatima" };
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const sellerOf = (id: string) => ({ org: file(id).exporter, person: Object.values(st.people).find((p) => p.org === file(id).exporter)!.id });
const atSea = (id: string) => { const s = file(id); s.eta = new Date(Date.now() + 20 * DAY).toISOString(); for (const i of s.checklist) if (i.type === "ARRIVAL") delete i.doc; return s; };
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("the goods on their way (OD-17)", () => {
  it("the importer can't close the file; the seller ends it as it takes the goods elsewhere, and everyone is told", () => {
    const s = atSea("SF-26-0418");
    expect(goodsUnderway(st, s)).toBe(true);
    expect(canClose(st, s, imp)).toBe(false);
    expect(() => COMMANDS.cancelShipment(st, imp, s.id, "The order fell through")).toThrow(expect.objectContaining({ code: "shipped" }));
    expect(s.cancelled).toBeUndefined();
    const seller = sellerOf(s.id);
    expect(sellerEnds(st, s, seller)).toBe(true);
    expect(canClose(st, s, seller)).toBe(true);
    expect(closeWords(st, s, seller).body.en).toMatch(/^The goods are on their way to .*Close the file only if you take them elsewhere/);
    const seen = new Set(st.notices);
    COMMANDS.cancelShipment(st, seller, s.id, "Sold to another buyer");
    expect(s.cancelled?.reason.en).toBe("Sold to another buyer");
    expect(st.notices.some((n) => !seen.has(n) && n.org === s.importer)).toBe(true);
  });

  it("before the goods ship, the importer closes it and the seller can't", () => {
    const s = file("SF-26-0409");
    expect(goodsUnderway(st, s)).toBe(false);
    expect(sellerEnds(st, s, sellerOf(s.id))).toBe(false);
    expect(() => COMMANDS.cancelShipment(st, sellerOf(s.id), s.id, "No longer selling")).toThrow(expect.objectContaining({ code: "not_importer" }));
  });

  it("under a collection the seller instructed, the importer can't close it either", () => {
    const s = file("SF-26-0405");
    s.collectionTerms = { account: "TR12", charges: "drawee", protest: false, onUnpaid: "hold", at: AT, by: "p-emre" };
    expect(collectionInstructed(st, s)).toBe(true);
    expect(() => COMMANDS.cancelShipment(st, { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer)!.id }, s.id, "Called off"))
      .toThrow(expect.objectContaining({ code: expect.stringMatching(/^(collection_instructed|bank_at_work)$/) }));
    expect(s.cancelled).toBeUndefined();
  });
});
