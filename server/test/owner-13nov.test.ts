import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { docOn } from "@core/catalog";
import { startEntry } from "@core/entry-rules";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The owner's answers of 13 November to the questions from the by-hand runs M1-M11 (docs/build/RUN-PLAN.md D585 on).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("the first point of entry's declaration is named by what it states (owner, 13 November, Q6)", () => {
  it("goods that passed on in transit under seal come under a transit declaration; duty paid there, the first entry's", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country: "CN", post: "nuwaiseeb", exporter: "ningbo", currency: "USD", incoterm: "CPT Nuwaiseeb",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", multimodal: true } as never) as string;
    const s0 = file(id);
    if (s0.awaitingBroker && s0.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s0.awaitingBroker), id);
    const send = (dutyPaid: boolean, n: string) => {
      const e = { ...startEntry("ENTRYDECL", file(id), st), number: n, date: "2026-09-28", issuedIn: "SA", issuingBody: "King Abdulaziz Port customs, Dammam", dutyPaid };
      COMMANDS.submitDocument(st, actor(item(id, "ENTRYDECL").owner), id, item(id, "ENTRYDECL").key, pdf(n), "link", undefined, e as never);
    };
    expect(docOn(file(id), "ENTRYDECL").en).toBe("Customs declaration at the first point of entry");
    send(false, "DMM-26-T-3116045");
    expect(item(id, "ENTRYDECL").label).toEqual({ en: "Transit declaration", ar: "بيان العبور" });
    expect(docOn(file(id), "ENTRYDECL").en).toBe("Transit declaration");
    // a corrected one that shows the duty paid there names itself back
    send(true, "DMM-26-I-3116046");
    expect(item(id, "ENTRYDECL").label.en).toBe("Customs declaration at the first point of entry");
    expect(file(id).transit).toBeUndefined();
  });
});

describe("the goods' English name is read whole on the file's own page (owner, 13 November, Q5)", () => {
  it("lists keep the short name; the file's title has it whole", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["940511000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb" } as never) as string;
    const s = file(id);
    expect(s.goods.en).toMatch(/…$/);
    expect(s.goodsWhole?.en).toMatch(/^Chandeliers and other electric ceiling or wall lighting fittings/);
    expect(s.goodsWhole?.en).not.toMatch(/…$/);
    expect(s.goodsWhole?.ar).toBe(s.goods.ar);
  });
});

describe("goods consigned to the collecting bank after the documents went back unpaid (owner, 13 November, Q1; F39, F40)", () => {
  it("the seller instructs the bank on them, the bank releases where it names, and the file stays open until it does", async () => {
    const { dueFrom } = await import("@core/bank");
    const { goodsAtBankWords } = await import("@core/bank-words");
    const { closeOf } = await import("@core/file-words");
    const { planFor } = await import("@core/plan");
    const { viewFor } = await import("@core/view");
    resetEnv(); st = seed(AT);
    const FILE = "SF-26-0415", seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" }, imp = actor("kap");
    const words = { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en };
    const planOf = (org: string) => {
      const v = viewFor(st, org), s = v.shipments.find((x) => x.id === FILE)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
      return planFor(s, { ws: "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, Date.parse(AT), words as never);
    };
    const itemOf = (t: string) => file(FILE).checklist.find((i) => i.type === t)!;
    Object.assign(file(FILE), { payment: "cad", collection: "dp", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" }, bankHold: { bank: "qibla" } });
    for (const r of st.reviews) if (r.shipment === FILE) r.state = "done" as never;
    COMMANDS.answerCollection(st, bank, FILE, true, "QB-COL");
    COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12", charges: "drawer", protest: true, onUnpaid: "protest" });
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "PAY-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    COMMANDS.recordBankAct(st, bank, FILE, set, "unpaid", "QB-UNP");
    COMMANDS.recordBankAct(st, bank, FILE, set, "returned", "QB-PRT");
    // the seller reads that the bank holds the goods for it, and is asked to instruct it
    const p0 = planOf("siam")!;
    expect(p0.tone).toBe("do");
    expect(p0.body).toMatch(/The goods are consigned to Qibla Bank, which holds them at your disposal\. Instruct it to release them to Kuwait Auto Parts if it pays after all, or to another party you name, or to keep them\.$/);
    expect(p0.primary).toMatchObject({ kind: "goodsInstruction", label: "Instruct the bank on the goods" });
    // the file can't be closed from under the bank
    expect(closeOf(st, file(FILE), imp).goods).toBe("qibla");
    expect(() => COMMANDS.cancelShipment(st, imp, FILE, "Sale off")).toThrow(/Qibla Bank holds the goods consigned to it: the file stays open until it records them released/);
    // only the seller instructs, and names the party
    expect(() => COMMANDS.instructBankOnGoods(st, imp, FILE, "keep")).toThrow(/Only the seller instructs/);
    expect(() => COMMANDS.instructBankOnGoods(st, seller, FILE, "release", " ")).toThrow(/Name the party/);
    COMMANDS.instructBankOnGoods(st, seller, FILE, "release", "Al Rawdah Foods, Kuwait");
    expect(planOf("siam")?.body).toMatch(/You instructed Qibla Bank on .+ to release the goods consigned to it to Al Rawdah Foods, Kuwait\. It records the release here\.$/);
    expect(planOf("siam")?.secondary).toMatchObject({ kind: "goodsInstruction", label: "Change your instruction" });
    // the bank's lead follows the instruction
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Release the goods to Al Rawdah Foods, Kuwait" });
    expect(planOf("qibla")?.body).toMatch(/^Siam Tyre Industry instructed you on .+ to release them to Al Rawdah Foods, Kuwait\. Record it here with your reference\.$/);
    const w = goodsAtBankWords(st, file(FILE), "qibla", { can: true })!;
    expect(w.body?.en).toMatch(/^Siam Tyre Industry instructed you on .+ to release the goods to Al Rawdah Foods, Kuwait\. You endorse the bill of lading to it, and record it here under your reference\.$/);
    expect(w.instructedTo).toBe("Al Rawdah Foods, Kuwait");
    // the bank releases them there; the hold ends
    COMMANDS.releaseGoods(st, bank, FILE, "QB-REL-9", "Al Rawdah Foods, Kuwait");
    expect(file(FILE).bankHold?.released).toMatchObject({ ref: "QB-REL-9", to: "Al Rawdah Foods, Kuwait" });
    expect(closeOf(st, file(FILE), imp).goods).toBeUndefined();
    expect(() => COMMANDS.instructBankOnGoods(st, seller, FILE, "keep")).toThrow(/Only the seller instructs/);
  });
});
