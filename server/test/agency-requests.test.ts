import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isOpen } from "@core/engine";
import { stepsOf } from "@core/process";
import { resetEnv } from "@core/env";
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
    expect(asked.map((i) => [i.type, i.owner, i.label.en])).toEqual([["PL", "ningbo", "Corrected packing list"], ["HEALTH", "ningbo", "Corrected health certificate"]]);
    const fresh = st.notices.slice(0, st.notices.length - notices);
    // the importer is told too, not only its broker, with the agency named in full
    for (const org of ["gulf", "mirqab"]) {
      const theirs = fresh.filter((n) => n.org === org);
      expect(theirs).toHaveLength(1);
      expect(theirs[0].title.en).toBe("Public Authority for Food and Nutrition asks for 2 documents");
      expect(theirs[0].body.en).toMatch(/Corrected packing list: No batch number/);
    }
    // the supplier gets one e-mail for both
    const toSupplier = st.mails.slice(0, st.mails.length - mails).filter((m) => m.to === "ningbo");
    expect(toSupplier).toHaveLength(1);
    expect(toSupplier[0].lines?.map((l) => l.en)).toEqual([expect.stringMatching(/^Corrected packing list: /), expect.stringMatching(/^Corrected health certificate: /)]);
    // the history says what was asked, of whom
    const said = file(id).events.map((e) => e.action.en);
    expect(said.some((x) => /^PAFN asked .+ for corrected packing list: No batch number/.test(x))).toBe(true);
    expect(said.some((x) => /^PAFN asked .+ for corrected health certificate/.test(x))).toBe(true);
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
