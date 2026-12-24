import fs from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { docFields } from "@core/doc-fields";
import { creditOf } from "@core/bank";
import { registered } from "@core/lookup";
import type { Doc, Shipment, State } from "@core/types";
import { boot, fresh } from "./audit-r3-3/kit";

// Round-3 audit, agent 3, second pass: the law the amounts rest on, the credit's terms, and verification by number.

beforeAll(() => { boot(); });

describe("I3-07 the exchange rate's day and source (GCC Rules of Implementation Art. 1, as amended)", () => {
  // The amended Rules, as Kuwait publishes them in English (e.gov.kw, "Rules of Implementation of the GCC Common
  // Customs Law", p. 1, Art. (1) first, para. 4; the same in KGAC's "after the amendment" texts and Bahrain Customs'
  // 2023 copy, p. 65): "If the declared value is stated in a foreign currency, it should be converted to the domestic
  // currency on the basis of exchange rate announced in bulletins issued by the competent agencies. The registration
  // date of customs declaration shall be the date approved for currency exchange rate."
  // (open: R3-3-011)
  it.fails("the law record Sila holds is the amended text, not the 2003 one ('the time of payment')", () => {
    const law = JSON.parse(fs.readFileSync(new URL("../../web/public/law/gcc-ccl.json", import.meta.url), "utf8")) as { provisions: { id: string; text: { en: string } }[] };
    const r1 = law.provisions.find((p) => p.id === "R1")!.text.en.replace(/\s+/g, " ");
    expect(r1).toMatch(/registration date of customs declaration shall be the date approved for currency exchange rate/i);
  });
});

describe("I3-14 the invoice against the goods the credit describes (UCP 600 Art. 18(c), 30(a)-(c); the site: 'each document is checked against the credit')", () => {
  // (held for the owner: R3-3-010, the credit's goods terms)
  it.fails("the credit's form takes its goods: description, quantity and unit price (field 45A)", () => {
    const keys = docFields("LC").map((r) => r.key);
    expect(keys.filter((k) => /goods|desc|qty|quantity|unitPrice/i.test(k))).not.toEqual([]);
  });
  it.fails("the lower tolerance the credit's form takes (field 39A, '10/05') is read by the credit's terms", () => {
    const st = fresh(), s = st.shipments.find((x) => x.payment === "lc")!;
    const kid = s.checklist.find((i) => i.type === "LC" && i.doc)?.doc ?? s.docs.find((d) => st.docs[d]?.type === "LC")!;
    (st.docs[kid] as Doc).tolerance = 10; (st.docs[kid] as Doc & { toleranceLess?: number }).toleranceLess = 5;
    const k = creditOf(st, s) as unknown as Record<string, unknown>;
    expect(Object.values(k)).toContain(5);
  });
});

describe("U-07 a document verified by its number: every version, and a fingerprint its own version", () => {
  it("an invoice corrected once: its number finds both versions, its first fingerprint the first alone", () => {
    const st = fresh() as State, s = st.shipments[0] as Shipment;
    const v1 = { id: "a3-v1", type: "INV", number: "INV-2026/0042", version: 1, fingerprint: "a".repeat(64), at: "2026-09-20T09:00:00Z", shipment: s.id, issuer: s.exporter, submittedBy: s.exporter, lines: [] } as unknown as Doc;
    const v2 = { ...v1, id: "a3-v2", version: 2, fingerprint: "b".repeat(64), supersedes: "a3-v1", at: "2026-09-22T09:00:00Z" } as Doc;
    st.docs[v1.id] = v1; st.docs[v2.id] = v2;
    expect(registered(st, "inv 2026 0042").map((d) => d.id).sort()).toEqual(["a3-v1", "a3-v2"]);
    expect(registered(st, "a".repeat(64)).map((d) => d.id)).toEqual(["a3-v1"]);
    // a number that is another's start finds nothing
    expect(registered(st, "INV-2026/004")).toEqual([]);
  });
});

describe("D-03 the sheet's boxes against the published form (Customs Instruction 19/2024, its specimen: customs.gov.kw CustomsAnnouncement 5843352400_pdfFile.pdf, pp. 2-6)", () => {
  // the English labels the specimen prints beside each box, as read from KGAC's published PDF (24 December 2026)
  const SPECIMEN: Record<string, RegExp> = {
    "3": /type/i, "4": /port type/i, "5": /delivery order/i, "6": /importer/i, "7": /net weight/i, "8": /carrier|captain|driver/i, "10": /gross weight/i,
    "11": /carrier/i, "12": /commercial reg/i, "14": /voyage|flight/i, "16": /packages/i, "17": /b\/?l|awb|manif/i, "18": /loading/i, "19": /marks/i,
    "20": /discharge/i, "22": /h\.? ?s\.? code|tariff/i, "23": /description/i, "24": /origin/i, "25": /foreign value|value/i, "26": /currency/i, "27": /rate/i,
    "28": /cif|local value/i, "29": /rate|duty/i, "31": /total duty|duty/i, "32": /packages|quantity/i, "33": /type|kind/i, "34": /quantity/i, "35": /unit/i, "36": /net/i, "37": /gross/i,
    "37A": /bulletin/i, "37B": /duty|dumping/i, "38": /clearing agent|broker/i, "39": /licence|license/i, "43": /customs code|unified/i, "45": /remarks/i,
    "48": /total duty|customs duty/i, "48A": /vat|value added/i, "48B": /excise/i, "48C": /dumping/i,
  };
  it("each box the sheet fills carries the form's own label", async () => {
    const { boxLabel } = await import("@core/declaration-form");
    const off = Object.entries(SPECIMEN).filter(([b, re]) => !re.test(boxLabel(b as never).en)).map(([b]) => `${b}: Sila "${boxLabel(b as never).en}"`);
    expect(off).toEqual([]);
  });
});

describe("eUCP 2.1: an eBL is presented electronically only under a credit subject to eUCP (Art. e1(a), e3(a) as banks quote them)", () => {
  it("the pre-check marks an eBL under a UCP credit, and passes it under an eUCP credit", async () => {
    const { againstTerms } = await import("@core/bank");
    const at = (rules: string) => {
      const st0 = fresh(), s0 = st0.shipments.find((x) => x.payment === "lc")!;
      const st = { ...st0, docs: { ...st0.docs } } as State, s = { ...structuredClone(s0), billKind: "ebl" } as Shipment;
      st.shipments = st0.shipments.map((x) => (x.id === s.id ? s : x));
      const kid = s.checklist.find((i) => i.type === "LC" && i.doc)?.doc ?? s.docs.find((d) => st.docs[d]?.type === "LC")!;
      st.docs[kid] = { ...st.docs[kid], rules } as Doc;
      return againstTerms(st, s).find((r) => /eUCP|electronic/i.test(r.detail.en + r.label.en))?.ok;
    };
    expect([at("UCP LATEST VERSION"), at("EUCP LATEST VERSION")]).toEqual([false, true]);
  });
});
