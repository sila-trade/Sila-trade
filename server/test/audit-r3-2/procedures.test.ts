import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { DESK, VET_POSTS } from "@core/desk";
import { REQUIREMENT } from "@core/regulation";
import { FOOD_GOODS } from "@core/regulation/requirements";
import { ORDERS } from "@core/workflow/flows";

// Audit round 3, agent 2: each agency's procedure step by step against Sila's plan for the goods it governs
// (invariants.md I-16 to I-20), read from the held texts in web/public/law.

const LAW = path.join(__dirname, "../../../web/public/law");
const provision = (law: string, id: string) =>
  (JSON.parse(fs.readFileSync(path.join(LAW, `${law}.json`), "utf8")) as { provisions: { id: string; text: { en?: string; ar?: string } }[] }).provisions.find((p) => p.id === id);

describe("I-16: the veterinary certificate is issued to the conditions of PAAF's licence under the veterinary law, not the agricultural one", () => {
  it("the order that puts it after the permit names the veterinary law (GCC Veterinary Quarantine Law Art. 5; Decree 151/2015 Arts. 2, 6), as the desk's own check does", () => {
    const o = ORDERS.find((x) => x.id === "vet-after-permit")!;
    const desk = DESK.paaf.checks.find((c) => c.kind === "after-permit" && c.doc === "VET")!;
    expect(desk.cite.map((c) => c.law)).toEqual(expect.arrayContaining(["gcc-vet-quarantine"]));
    // (the agricultural law's Art. 15 is on plants: "لا يسمح لأي شحنة بدخول الدولة إلا بموجب ترخيص استيراد وشهادة صحية نباتية")
    expect(/agricultural/i.test(o.rule) && !/veterinary|151\/2015/i.test(o.rule), `vet-after-permit cites: ${o.rule}`).toBe(false);
  });
});

describe("I-17: live animals enter only at the posts with a veterinary quarantine (Decree 151/2015 Art. 5)", () => {
  it("the airport; Salmi, Nuwaiseeb and Abdali by land; Doha and Shuwaikh by sea; no other", () => {
    const t = provision("kw-decree-151-2015", "5")!.text.ar!;
    for (const [post, ar] of [["airport", "مطار الكويت"], ["salmi", "السالمي"], ["nuwaiseeb", "النويصيب"], ["abdali", "العبدلي"], ["doha", "الدوحة"], ["shuwaikh", "الشويخ"]]) {
      expect(t.includes(ar), ar).toBe(true);
      expect(VET_POSTS).toContain(post);
    }
    expect(VET_POSTS.length).toBe(6);
  });
});

describe("I-18: PAFN's outcomes are the ones Resolution 6/2023 gives, each final or not as its article says", () => {
  it("release final (Art. 40); released under undertaking pending the results, re-test, label correction not final (Arts. 49, 47, 14); re-export and destruction final (Arts. 41, 42, 48)", () => {
    const o = DESK.pafn.outcomes;
    expect(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { final: v.final, arts: (v.cite ?? []).map((c) => c.art) }]))).toEqual({
      released: { final: true, arts: ["40"] }, temporary: { final: false, arts: ["49"] }, retest: { final: false, arts: ["47"] }, relabel: { final: false, arts: ["14"] },
      reexport: { final: true, arts: ["41", "42"] }, destroy: { final: true, arts: ["41", "48"] },
    });
    for (const a of ["14", "40", "41", "42", "47", "48", "49"]) expect(provision("pafn-res-6-2023", a), `Art. ${a} held`).toBeDefined();
  });
  it("the identity check is on every food consignment, whatever its path (Art. 30)", () => {
    // (on every consignment of food, the goods PAFN's law covers: audit run 2, t6-06)
    expect(REQUIREMENT["pafn-identity"].when).toEqual({ all: [{ kgac: [2] }, FOOD_GOODS] });
  });
});

describe("I-19: the Ministry of Health releases medical products in two stages (Resolution 340/2025 Arts. 1, 4)", () => {
  it("the release to the licensed warehouse is not final; the permission to circulate is", () => {
    expect({ released: DESK.moh.outcomes.released?.final, circulation: DESK.moh.outcomes.circulation?.final }).toEqual({ released: false, circulation: true });
  });
});

import { beforeAll as _ba, beforeEach as _be } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

// customs' own procedure after the filing (GCC Common Customs Law Arts. 24, 49, 52, 63)
describe("I-48 to I-50: customs' procedure once the declaration is registered", () => {
  const AT = "2026-10-01T09:00:00.000Z", day = (n: number) => new Date(Date.parse(AT) + n * 86_400_000).toISOString();
  const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" };
  let st: State;
  _ba(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  _be(() => { resetEnv(); setEnv({ now: () => Date.parse(day(12)) }); st = seed(AT); setEnv({ agencies: true, afterFiling: true }); });
  /** Refrigerators (8418.10: PAI and EPA release them), filed in customs, arrived two days ago. */
  const filed = (n: string) => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["841810000000"], payment: "open", billKind: "paper", etd: day(-10), eta: day(10), share: true, broker: "mirqab" }) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    if (s.awaitingBroker) COMMANDS.acceptShipment(st, broker, id);
    s.declaration = { ...s.declaration, state: "filed", approvedAt: AT, approvedBy: "p-khalid", tempNo: `T-26-${n}`, filedAt: AT, duty: { amount: 120 } };
    return id;
  };
  const file = (id: string) => st.shipments.find((x) => x.id === id)!;

  it("I-48: the declaration's contents can't be changed on Sila once registered (Art. 49: corrected on application to customs)", () => {
    const id = filed("0001"), before = JSON.stringify(file(id).declaration);
    expect(() => COMMANDS.correctDetails(st, imp, id, { codes: ["940330100000"] })).toThrow(expect.objectContaining({ code: "declared" }));
    expect(() => COMMANDS.correctDetails(st, broker, id, { codes: ["940330100000"] })).toThrow(expect.objectContaining({ code: "declared" }));
    expect(JSON.stringify(file(id).declaration)).toBe(before);
  });

  it("I-50: goods are released only once they have arrived and the declaration is filed (Arts. 52, 63)", () => {
    setEnv({ now: () => Date.parse(day(5)) });
    const id = filed("0004");
    expect(() => COMMANDS.recordRelease(st, imp, id)).toThrow(expect.objectContaining({ code: "not_arrived" }));
  });
});

import { landFilingLapse } from "@core/engine";
describe("I-51: by land a declaration filed ahead lapses 30 days after its registration if the goods haven't come (Customs Instruction 24/2026 item 2)", () => {
  // "ويُلغى البيان الجمركي آلياً بعد مضي 30 يوماً من تاريخ تسجيله، إذا لم ترد البضاعة خلال تلك الفترة" (customs.gov.kw, the
  // instruction's PDF 5196975800_pdfFile.pdf; mesferlaw.com's copy)
  it("30 days from the day Sila holds as the filing", () => {
    const s = { mode: "land", eta: "2027-02-20T09:00:00.000Z", checklist: [], declaration: { state: "filed", filedAt: "2027-01-01T08:00:00.000Z" }, cancelled: undefined } as never;
    expect(landFilingLapse(s, Date.parse("2027-01-05T09:00:00.000Z"))?.slice(0, 10)).toBe("2027-01-31");
  });
});

// third pass, to-verify 14: the article a food authority's outcome cites says what the outcome's name says
describe("I-65: PAFN's 'released under undertaking, pending the results' rests on the article that holds food pending its results (Resolution 6/2023)", () => {
  // Art. 49: "لا يجوز بيع أو تداول الأغذية المستوردة قبل تقرير صلاحيتها ... وللهيئة أن تتحفظ على هذه المواد ... على أن يتعهد صاحب
  // الشأن بعدم التصرف فيها قبل تصريح الهيئة بتداولها" (the hold under undertaking until the results); Art. 56: a temporary
  // release "في حال عدم استيفاء متطلبات المطابقة غير المرتبطة بالسلامة الغذائية المباشرة ... خلال مده اقصاها 15 يوم" (a release
  // to meet a requirement that isn't food safety, within 15 days), a different act (web/public/law/pafn-res-6-2023.json)
  const t = DESK.pafn.outcomes.temporary!;
  const name = t.name.en;
  it("the name speaks of the results, so the citation is Art. 49 (or 50), not Art. 56", () => {
    expect(name).toMatch(/pending the results/);
    expect((t.cite ?? []).map((c) => c.art)).toEqual(expect.arrayContaining(["49"]));
  });
});
