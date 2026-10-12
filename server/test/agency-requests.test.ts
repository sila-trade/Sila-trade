import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isOpen } from "@core/engine";
import { stepsOf } from "@core/process";
import { ruleProblems, stakesOf } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// An agency asks for documents again: all at once, onto the checklist of whoever owes each one. The importer and its
// broker hear once, the supplier once with its own, each named in full; the file's history says what was asked of whom;
// the request sits with the documents, and words about it don't settle it: the document does.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" }, supplier = { org: "ningbo", person: "p-chen" };
const RICE = { mode: "sea" as const, country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", codes: ["100630000000"], payment: "open" as const, billKind: "paper" as const };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const pafn = () => ({ org: "pafn", person: Object.values(st.people).find((p) => p.org === "pafn")!.id });
const ASKS = [
  { type: "PL" as const, text: { en: "No batch number or expiry date for the rice. Please send a corrected one.", ar: "لا رقم تشغيلة ولا تاريخ انتهاء للأرز. يرجى إرسال نسخة مصحّحة." } },
  { type: "HEALTH" as const, text: { en: "No reference number or QR code to verify it. Please send a corrected one.", ar: "لا رقم مرجعي ولا رمز QR للتحقق منها. يرجى إرسال نسخة مصحّحة." } },
];

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

function sentIn() {
  const id = COMMANDS.createShipment(st, imp, { ...RICE, share: true, broker: "mirqab" }) as string;
  for (const t of ["PL", "HEALTH"]) {
    const it = file(id).checklist.find((i) => i.type === t)!;
    COMMANDS.submitDocument(st, supplier, id, it.key, { name: `${t}.pdf`, size: 1000 }, "link", undefined, { number: `${t}-1` });
  }
  return id;
}

describe("documents an agency asks for again", () => {
  it("go onto the supplier's checklist at once, and each party hears once", () => {
    const id = sentIn();
    const notices = st.notices.length, mails = st.mails.length;
    COMMANDS.askDocuments(st, pafn(), id, ASKS);
    const asked = file(id).checklist.filter((i) => i.question);
    expect(asked.map((i) => [i.type, i.owner, i.label.en])).toEqual([["PL", "ningbo", "Amended packing list"], ["HEALTH", "ningbo", "Replacement health certificate"]]);
    const fresh = st.notices.slice(0, st.notices.length - notices);
    // the importer is told too, not only its broker, with the agency named in full
    for (const org of ["gulf", "mirqab"]) {
      const theirs = fresh.filter((n) => n.org === org);
      expect(theirs).toHaveLength(1);
      expect(theirs[0].title.en).toBe("Public Authority for Food and Nutrition asks for 2 documents");
      expect(theirs[0].body.en).toMatch(/Amended packing list: No batch number/);
    }
    // the supplier gets one e-mail for both
    const toSupplier = st.mails.slice(0, st.mails.length - mails).filter((m) => m.to === "ningbo");
    expect(toSupplier).toHaveLength(1);
    expect(toSupplier[0].lines?.map((l) => l.en)).toEqual([expect.stringMatching(/^Amended packing list: /), expect.stringMatching(/^Replacement health certificate: /)]);
    // the history says what was asked, of whom
    const said = file(id).events.map((e) => e.action.en);
    expect(said.some((x) => /^PAFN asked .+ for amended packing list: No batch number/.test(x))).toBe(true);
    expect(said.some((x) => /^PAFN asked .+ for replacement health certificate/.test(x))).toBe(true);
  });

  it("sit with the supplier's documents, not with the declaration", () => {
    const id = sentIn();
    COMMANDS.askDocuments(st, pafn(), id, ASKS);
    const steps = stepsOf(file(id), Date.parse(AT));
    const supplierStep = steps.find((x) => x.key === "supplier")!;
    expect(supplierStep.items.filter((i) => i.question)).toHaveLength(2);
    expect(supplierStep.state).not.toBe("done");
    expect(steps.find((x) => x.key === "declaration")!.items.some((i) => i.question)).toBe(false);
  });

  it("are settled by the document, not by a reply in words", () => {
    const id = sentIn();
    COMMANDS.askDocuments(st, pafn(), id, ASKS.slice(0, 1));
    const q = file(id).customs.questions.at(-1)!;
    COMMANDS.replyQuestion(st, broker, id, q.id, { en: "The supplier is sending it today", ar: "يرسله المورد اليوم" });
    expect(file(id).customs.questions.at(-1)!.state).toBe("open");
    const it = file(id).checklist.find((i) => i.question === q.id)!;
    expect(isOpen(it)).toBe(true);
    COMMANDS.submitDocument(st, supplier, id, it.key, { name: "pl2.pdf", size: 1000 }, "link", undefined, { number: "PL-2" });
    expect(isOpen(file(id).checklist.find((i) => i.question === q.id)!)).toBe(false);
  });

  it("a question in words is still answered in words", () => {
    const id = sentIn();
    COMMANDS.askQuestion(st, pafn(), id, { en: "Which cold store will hold the goods?", ar: "أي مخزن مبرد سيحفظ البضاعة؟" });
    const q = file(id).customs.questions.at(-1)!;
    expect(file(id).checklist.some((i) => i.question === q.id)).toBe(false);
    COMMANDS.replyQuestion(st, broker, id, q.id, { en: "Our licensed store in Sabhan", ar: "مخزننا المرخّص في صبحان" });
    expect(file(id).customs.questions.at(-1)!.state).toBe("answered");
  });
});

describe("what is at stake, said before anyone asks", () => {
  it("each document says what the food rules want of it and what follows, citing the article", () => {
    const id = COMMANDS.createShipment(st, imp, { ...RICE, share: true, broker: "mirqab" }) as string;
    const [pl] = stakesOf(st, file(id), "PL");
    expect(pl).toMatchObject({ org: "pafn" });
    expect(pl.text.en).toMatch(/batch number and expiry date.*can seize the consignment until it is put right/);
    expect(pl.cite.map((c) => c.art)).toEqual(expect.arrayContaining(["15", "54"]));
    expect(stakesOf(st, file(id), "HEALTH")[0].text.en).toMatch(/reference number or QR code/);
    // no rule of the agencies on the invoice
    expect(stakesOf(st, file(id), "INV")).toEqual([]);
  });

  it("the rules read what the sender is entering, before it signs", () => {
    // the documents as sent, with nothing made up for them
    setEnv({ fabricate: false });
    const id = sentIn();
    const s = file(id);
    expect(ruleProblems(st, s, "PL").map((p) => p.check.key)).toEqual(["pl"]);
    const sent = Object.values(st.docs).find((d) => d.number === "PL-1")!;
    const draft = { ...sent, id: "draft", lines: (sent.lines ?? s.lines).map((l) => ({ ...l, batch: "B-1", expires: "2027-10-01T00:00:00.000Z" })) };
    expect(ruleProblems(st, s, "PL", draft)).toEqual([]);
    expect(ruleProblems(st, s, "HEALTH").map((p) => p.check.key)).toContain("hc-verify");
    // a certificate half filled in, no date yet: the rules read what is there and don't trip on what isn't
    const half = { id: "draft", type: "HEALTH", number: "HC-2", date: "", ter: undefined } as unknown as typeof sent;
    expect(() => ruleProblems(st, s, "HEALTH", half)).not.toThrow();
  });

  it("goods under PAI's scheme: without an inspection report, PAI inspects at the port", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper" }) as string;
    const [ktir] = stakesOf(st, file(id), "KTIR");
    expect(ktir).toMatchObject({ org: "pai" });
    expect(ktir.text.en).toMatch(/PAI inspects the goods at the port instead/);
  });
});
