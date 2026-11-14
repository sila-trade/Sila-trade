import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { askableDocs, GOV_ASKS } from "@core/customs-card";
import { askSendWords } from "@core/customs-words";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Customs asks for several documents in one question, as an officer does of a declaration (GCC Common Customs Law Art.
// 27(1)): the question box offers every document on the file and those asked beyond it in practice, and one ask makes a
// request per document, the importer and its broker hearing once with all of them.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000 });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("customs asks for several documents at once", () => {
  it("offers the file's documents and those asked in practice, each once", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB",
      share: true, broker: "mirqab", billKind: "paper", codes: ["100630000000"], payment: "open" }) as string;
    const offered = askableDocs(file(id));
    expect(new Set(offered).size).toBe(offered.length);
    expect(offered).toEqual(expect.arrayContaining(["INV", ...GOV_ASKS]));
    expect(offered).not.toContain("OTHER");
    expect(askSendWords(0).en).toBe("Send");
    expect(askSendWords(3)).toEqual({ en: "Ask for these 3 documents", ar: "اطلبوا هذه المستندات (3)" });
  });

  it("makes a request per document from one question, and tells the importer and its broker once", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB",
      share: true, broker: "mirqab", billKind: "paper", codes: ["100630000000"], payment: "open" }) as string;
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    for (const t of ["INV", "PL"]) FORM.submitDocument(st, supplier, id, item(id, t).key, pdf(t), "link", undefined, { number: `${t}-1` });
    COMMANDS.setDistribution(st, imp, id, true);
    const officer = { org: "kgac", person: Object.values(st.people).find((p) => p.org === "kgac")!.id };
    const why = { en: "The declared value is low for these goods", ar: "القيمة المصرّح بها منخفضة لهذه البضاعة" };
    COMMANDS.askDocuments(st, officer, id, ["CONTRACT", "REMIT", "INSCERT"].map((type) => ({ type: type as "CONTRACT", text: why })));
    const asked = file(id).checklist.filter((i) => i.question);
    expect(asked.map((i) => i.type).sort()).toEqual(["CONTRACT", "INSCERT", "REMIT"]);
    expect(asked.every((i) => i.reason?.en === why.en && i.addedBy === "customs")).toBe(true);
    const told = st.notices.filter((n) => n.title.en.endsWith("asks for 3 documents"));
    expect(told.map((n) => n.org).sort()).toEqual(["gulf", "mirqab"]);
  });
});
