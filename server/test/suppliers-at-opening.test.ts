import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Several suppliers at opening, each with its goods from Kuwait's tariff; one added later picks its goods the same way
// (the owner, 6 November: "when you add a new supplier you select the goods hs code etc in a similar way"). The
// importer's codes stand for each supplier's goods until its invoice states them, and a supplier's own code that agrees
// on its first six digits keeps the importer's twelve.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, ningbo = { org: "ningbo", person: "p-chen" }, jebel = { org: "jebel", person: "p-rashid" };
const LAMPS = "940542000000", TRIKES = "950300100001";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string, part?: number) => file(id).checklist.find((i) => i.type === t && (i.part ?? 1) === (part ?? 1) && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const code = (f: () => unknown) => { try { f(); return "none"; } catch (e) { return (e as { code?: string }).code; } };
const base: NewShipment = { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB Ningbo",
  codes: [LAMPS], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment;
const line = (hs: string, desc: string) => ({ desc: { en: desc, ar: desc }, hs, qty: 10, unit: "pcs", unitPrice: 10, value: 100, netKg: 5, grossKg: 6, packages: 1, origin: "CN" });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("several suppliers at opening", () => {
  it("opens with each supplier's goods, each asked for its own invoice at once", () => {
    const id = COMMANDS.createShipment(st, imp, { ...base, others: [{ exporter: "jebel", codes: [TRIKES] }] }) as string;
    const s = file(id);
    expect(s.suppliers).toEqual(["jebel"]);
    expect(item(id, "INV", 2).owner).toBe("jebel");
    expect(st.requests.some((r) => r.shipment === id && r.to === "jebel" && r.keys.includes(item(id, "INV", 2).key))).toBe(true);
    // the goods: the first supplier's lines, then the other's under its invoice's number
    expect(s.lines.map((l) => [l.hs, l.part])).toEqual([[LAMPS, undefined], [TRIKES, 2]]);
    expect(s.lines.every((l) => l.estimate)).toBe(true);
    // each supplier sees its own goods
    expect(viewFor(st, "jebel").shipments.find((x) => x.id === id)!.lines.map((l) => l.hs)).toEqual([TRIKES]);
  });

  it("keeps each supplier's goods in place until its invoice states them, and the importer's code where six digits agree", () => {
    const id = COMMANDS.createShipment(st, imp, { ...base, others: [{ exporter: "jebel", codes: [TRIKES] }] }) as string;
    if (item(id, "PROFORMA")) COMMANDS.submitDocument(st, ningbo, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1", currency: "USD", total: 100 });
    // the second supplier's invoice first, its own code agreeing on six digits: the first's goods stay as the importer gave them
    COMMANDS.submitDocument(st, jebel, id, item(id, "INV", 2).key, pdf("inv2"), "link", undefined, { number: "JA-1", currency: "USD", total: 100, lines: [line("95030010", "Tricycles")] });
    expect(file(id).lines.map((l) => [l.hs, !!l.estimate])).toEqual([[LAMPS, true], [TRIKES, false]]);
    COMMANDS.submitDocument(st, ningbo, id, item(id, "INV").key, pdf("inv1"), "link", undefined, { number: "NE-1", currency: "USD", total: 100, lines: [line("94054200", "LED lamps")] });
    expect(file(id).lines.map((l) => [l.hs, !!l.estimate])).toEqual([[LAMPS, false], [TRIKES, false]]);
  });

  it("only where the deal allows several suppliers, each named once", () => {
    expect(code(() => COMMANDS.createShipment(st, imp, { ...base, payment: "lc", others: [{ exporter: "jebel", codes: [TRIKES] }] }))).toBe("not_now");
    expect(code(() => COMMANDS.createShipment(st, imp, { ...base, others: [{ exporter: "ningbo", codes: [TRIKES] }] }))).toBe("not_a_supplier");
    expect(code(() => COMMANDS.createShipment(st, imp, { ...base, others: [{ exporter: "jebel", codes: [TRIKES] }, { exporter: "jebel", codes: [LAMPS] }] }))).toBe("not_a_supplier");
  });
});

describe("a supplier added later", () => {
  it("is added with its goods from the tariff, the same way", () => {
    const id = COMMANDS.createShipment(st, imp, base) as string;
    COMMANDS.addInvoice(st, imp, id, "jebel", [TRIKES]);
    expect(item(id, "INV", 2).owner).toBe("jebel");
    expect(file(id).lines.map((l) => [l.hs, l.part])).toEqual([[LAMPS, undefined], [TRIKES, 2]]);
    expect(viewFor(st, "jebel").shipments.find((x) => x.id === id)!.lines.map((l) => l.hs)).toEqual([TRIKES]);
    // the goods are another supplier's: a further invoice of the same supplier takes none
    expect(code(() => COMMANDS.addInvoice(st, imp, id, undefined, [TRIKES]))).toBe("not_now");
  });
});
