import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { CUSTOMS } from "@core/gov";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { signalsOf } from "@core/signals";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// When customs and a desk get a file (docs/build/STAGE-B-PLAN.md §7.2). Customs gets it with the supplier's invoice and
// packing list, and before the goods ship ranks it on risk alone: a document still being corrected is the trade's. A
// desk gets it at the same moment (the owner, 14 December: agencies see goods the same way customs does, same trigger).

const AT = "2026-10-01T09:00:00.000Z";
const day = (n: number) => new Date(Date.parse(AT) + n * 86_400_000).toISOString();
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const person = (org: string) => Object.values(st.people).find((p) => p.org === org && !p.left)!.id;
/** Frozen chickens to Shuwaikh, cleared by the importer's broker, documents going out as they come in. */
const open = (x: { etd?: number; eta?: number; auto?: boolean } = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "BR", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes: ["020712000002"], payment: "open", billKind: "paper", etd: day(x.etd ?? 10), eta: day(x.eta ?? 30), share: true, broker: "mirqab" }) as string;
  const s = file(id);
  if (s.awaitingBroker) COMMANDS.acceptShipment(st, { org: s.awaitingBroker, person: person(s.awaitingBroker) }, id);
  if (x.auto !== false) COMMANDS.setDistribution(st, imp, id, true);
  return id;
};
/** A document from whoever owes it on the file. */
const put = (id: string, type: string, entered: Record<string, unknown> = {}) => {
  const it = file(id).checklist.find((i) => i.type === type)!;
  const org = it.owner === "ningbo" ? supplier : { org: it.owner, person: person(it.owner) };
  FORM.submitDocument(st, org, id, it.key, { name: `${type}.pdf`, size: 1000 }, org === supplier ? "link" : "member", undefined, { number: `${type}-1`, ...entered });
};
const atPafn = (id: string) => !!file(id).customs.agencies?.includes("pafn");

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
// (the agencies' own acts, built for when they act on Sila: env.ts agenciesAct; the MVP has them view only)
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), agenciesAct: true }); st = seed(AT); });
// agencies on Sila and what follows the filing: built for a later stage, off in the MVP (env.ts)
beforeEach(() => { setEnv({ agencies: true, afterFiling: true }); });

describe("customs gets the file with the commercial set", () => {
  it("not with the invoice alone; with the invoice and the packing list", () => {
    const id = open();
    put(id, "INV");
    expect(file(id).customs.reachedAt).toBeUndefined();
    put(id, "PL");
    expect(file(id).customs.reachedAt).toBeTruthy();
  });

  it("before the goods ship it ranks on risk alone: a document's own errors are the trade's, until the goods ship with them", () => {
    const id = open();
    put(id, "INV"); put(id, "PL");
    const math = { key: "math", label: { en: "", ar: "" }, state: "fail" as const, detail: { en: "Lines total 90 but the invoice says 100", ar: "" }, docs: [] };
    file(id).checks = [math, { ...math, key: "duplicate", detail: { en: "The same invoice is on another file", ar: "" } }];
    expect(signalsOf(st, file(id)).map((x) => x.key)).toEqual(expect.arrayContaining(["check-duplicate"]));
    expect(signalsOf(st, file(id)).map((x) => x.key)).not.toContain("check-math");
    put(id, "BL");
    file(id).checks = [math];
    expect(signalsOf(st, file(id)).map((x) => x.key)).toContain("check-math");
  });
});

describe("a desk gets the file when customs does (the owner, 14 December: the same trigger)", () => {
  it("at every document, by hand or automatically, the desk has the file exactly when customs has it", () => {
    for (const auto of [true, false]) {
      const id = open({ auto });
      const order = ["INV", "PL", "HEALTH", "HALAL", "COO", "TEMP", "BL"].filter((t) => file(id).checklist.some((i) => i.type === t && !i.question));
      for (const t of order) {
        put(id, t);
        // (sent by hand: the importer sends what customs and the desk use; each gets it only once the file reaches them)
        if (!auto) {
          const docs = file(id).checklist.filter((i) => i.doc).map((i) => i.doc!);
          // (to one body at a time, either first: whichever it is, the other gets the file in the same act)
          for (const to of t === "PL" ? ["pafn", CUSTOMS] : [CUSTOMS, "pafn"]) try { COMMANDS.releaseDocuments(st, imp, id, [to], docs); } catch { /* not yet: the trigger, below */ }
        }
        expect({ auto, after: t, desk: atPafn(id) }).toEqual({ auto, after: t, desk: !!file(id).customs.reachedAt });
      }
      expect(atPafn(id)).toBe(true);
    }
  });

  it("the importer sending by hand can't send it earlier, and is told when the desk gets it", () => {
    const id = open({ auto: false });
    put(id, "INV");
    const inv = file(id).checklist.find((i) => i.type === "INV")!.doc!;
    expect(() => COMMANDS.releaseDocuments(st, imp, id, ["pafn"], [inv])).toThrow(expect.objectContaining({ code: "not_yet", message: expect.stringContaining("when customs does") }));
  });
});
