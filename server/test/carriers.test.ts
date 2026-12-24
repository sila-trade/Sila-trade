import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { blDraft, deliveredAgainst } from "@core/engine";
import type { Confirmed } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The carrier's side as practice has it: a paper bill's originals travel by courier, through the banks, or are
// surrendered at origin (a telex release), as the file's terms have it, and the bill states how many were issued
// (UCP 600 Art. 20(a)(iv)); a
// straight bill is handed in by the consignee it names, unendorsed; by air the airline's cargo agent at the airport
// issues the delivery order, named as such; by land the truck delivers to the consignee, with no agent.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const fwd = { org: "wafra", person: "p-bader" };
const supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

const open = (more: Record<string, unknown> = {}) => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", forwarder: "wafra", currency: "USD", incoterm: (more.mode ?? "sea") === "sea" ? "FOB" : "FCA",
  codes: ["100630000000"], share: false, broker: "mirqab", payment: "open", billKind: "paper", ...more,
}) as string;
// the forwarder uploads the bill as it issued it: its number, its dates, and how many originals it issued
const uploaded = (id: string, originals?: Confirmed["originals"]) => {
  const it = file(id).checklist.find((i) => i.type === "BL")!;
  FORM.submitDocument(st, fwd, id, it.key, { name: "bl.pdf", size: 1000 }, "member",
    { originals, dates: { etd: "2026-09-30T06:00:00.000Z", eta: "2026-10-20T06:00:00.000Z" } }, { number: "WAF-26-0042" });
};

describe("a paper bill's originals", () => {
  it("state how many were issued, the full set", () => {
    const id = open();
    expect(() => uploaded(id, { issued: 12 })).toThrow(expect.objectContaining({ code: "bad_originals" }));
    uploaded(id, { issued: 2 });
    expect(file(id).originals).toEqual({ how: "courier", issued: 2 });
  });

  it("travel as the importer opened the file: through the banks under a collection, whatever the bill's sender says", () => {
    const id = open({ payment: "cad" });
    uploaded(id, { how: "telex", issued: 3 } as Confirmed["originals"]);
    expect(file(id).originals).toEqual({ how: "bank", issued: 3 });
  });

  it("surrendered at origin, as the importer agreed it at opening: the agent delivers on the origin office's word", () => {
    // only where no bank holds title through the bill
    for (const payment of ["cad", "lc"]) expect(() => open({ payment, telex: true })).toThrow(expect.objectContaining({ code: "telex_banks" }));
    expect(() => open({ billKind: "swb", telex: true })).toThrow(expect.objectContaining({ code: "telex_banks" }));
    const id = open({ telex: true });
    expect(file(id).originals?.how).toBe("telex");
    uploaded(id);
    expect(file(id).originals?.how).toBe("telex");
    expect(deliveredAgainst(file(id), st).en).toMatch(/telex release/);
    // a collection agreed later: the banks hold title through the bill, and the telex release lapses
    const later = open({ telex: true });
    COMMANDS.correctDetails(st, imp, later, { payment: "cad" });
    expect(file(later).originals).toBeUndefined();
    uploaded(later);
    expect(file(later).originals?.how).toBe("bank");
  });

  it("only an eBL is issued in Sila, by the line or the forwarder; a paper bill or a sea waybill is uploaded as issued", () => {
    for (const billKind of ["paper", "swb"]) {
      const id = open({ billKind });
      expect(() => COMMANDS.startBl(st, fwd, id, "form")).toThrow(expect.objectContaining({ code: "upload_only" }));
    }
    // an eBL agreed at opening or on a change: the forwarder starts it in Sila, and it is never uploaded
    const id = open();
    COMMANDS.correctDetails(st, imp, id, { billKind: "ebl" });
    const ebl = open({ billKind: "ebl" });
    for (const f of [id, ebl]) {
      const it = file(f).checklist.find((i) => i.type === "BL" || i.type === "EBL")!;
      expect(() => FORM.submitDocument(st, fwd, f, it.key, { name: "bl.pdf", size: 1000 }, "member", undefined, { number: "WAF-26-0042" })).toThrow(expect.objectContaining({ code: "ebl_in_sila" }));
      COMMANDS.startBl(st, fwd, f, "form");
      expect(file(f).bl).toMatchObject({ kind: "ebl", issuer: "wafra" });
    }
    // the supplier names the line that carries the goods: it doesn't issue an eBL itself
    const cif = open({ billKind: "ebl", incoterm: "CIF", forwarder: undefined });
    expect(() => COMMANDS.startBl(st, supplier, cif, "form")).toThrow(expect.objectContaining({ code: "not_carrier" }));
  });

  it("a draft started in Sila before goes once the bill is uploaded", () => {
    const id = open();
    file(id).bl = { ...blDraft(st, file(id), "wafra"), state: "draft" };
    uploaded(id, { issued: 3 });
    expect(file(id).bl).toBeUndefined();
    expect(file(id).checklist.find((i) => i.type === "BL")?.doc).toBeDefined();
  });
});

describe("the agent at arrival", () => {
  it("by air is the airline's cargo agent, named as such by whoever names it, and told the arrival, not a deadline", () => {
    const id = open({ mode: "air", post: "airport", forwarder: undefined, billKind: undefined, incoterm: "CPT" });
    file(id).eta = "2026-10-20T06:00:00.000Z";
    COMMANDS.correctDetails(st, imp, id, { agent: { name: "Kuwait Air Cargo Handling", email: "do@kach.example", country: "KW" } });
    const agent = file(id).agent!;
    expect(agent).toBeDefined();
    expect(file(id).checklist.find((i) => i.type === "DO")?.owner).toBe(agent);
    // paid on open account, no bank is named: the consignee's identity alone
    expect(deliveredAgainst(file(id), st).en).toBe("the identity of the consignee the air waybill names");
    expect(file(id).events.some((e) => /airline's cargo agent/.test(e.action.en))).toBe(true);
  });

  it("a forwarder in Kuwait issues the delivery order for its own air waybill", () => {
    const id = open({ mode: "air", post: "airport", billKind: undefined });
    expect(file(id).agent).toBe("wafra");
  });

  it("by land there is none: the truck delivers to the consignee", () => {
    const id = open({ mode: "land", post: "salmi", country: "SA", forwarder: undefined, billKind: undefined, incoterm: "DAP" });
    expect(() => COMMANDS.correctDetails(st, imp, id, { agent: "gma" })).toThrow(expect.objectContaining({ code: "no_agent_by_land" }));
  });
});

// Run C10: the shipper's invoice gave "40 cartons" (confirmed by the supplier), and the line's draft eBL left the kind of
// package blank; the shipper's papers are its shipping instructions, so their kind is the bill's.
describe("a draft bill's kind of package (run C10, 14 December)", () => {
  it("is the one the shipper's invoice gives, and blank where it gives none", () => {
    const id = open();
    const inv = { id: "DOC-C10", type: "INV", number: "PA-INV-27-0311", issuer: "ningbo", submittedBy: "ningbo", person: "p-chen", at: AT, version: 1, fingerprint: "f", source: "member", date: AT,
      lines: [{ desc: { en: "Ball bearings", ar: "" }, hs: "848210", qty: 12000, unit: "pcs", unitPrice: 1.85, value: 22200, netKg: 2760, grossKg: 2920, packages: 40, kind: "CT", origin: "IT" }] };
    st.docs[inv.id] = inv as never; file(id).docs.push(inv.id);
    const it = file(id).checklist.find((i) => i.type === "INV"); if (it) it.doc = inv.id;
    expect(blDraft(st, file(id), "wafra").goods[0]).toMatchObject({ packages: 40, kind: "cartons", grossKg: 2920 });
    delete (inv.lines[0] as { kind?: string }).kind;
    expect(blDraft(st, file(id), "wafra").goods[0].kind).toBe("");
  });
});

// Run C10: the line typed "Ancona" as the bill's port of loading without picking the suggestion, and the bill read "Port
// of loading —": a port picker keeps what is typed, as the entry form's does (its code once one is picked).
describe("a port typed on the bill is kept (run C10, 14 December)", () => {
  it("every port picker keeps typed text", async () => {
    const { readFileSync, readdirSync } = await import("node:fs");
    const dir = new URL("../../web/src/components/sila/", import.meta.url);
    const uses = readdirSync(dir).filter((f) => f.endsWith(".tsx")).flatMap((f) => readFileSync(new URL(f, dir), "utf8").match(/<PortPicker\b[\s\S]*?\/>/g) ?? []);
    expect(uses.length).toBeGreaterThan(1);
    for (const u of uses) expect(u).toMatch(/onType=/);
  });
});

// Run C10: the bill's total read "40 packages" under its one line of "40 cartons".
describe("a bill's packages total names the kind its lines share (run C10, 14 December)", () => {
  it("one kind: named after the count; several or none: the count alone", async () => {
    const { packagesWords } = await import("@core/bl-words");
    expect(packagesWords(40, ["cartons"])).toEqual({ en: "40 packages (cartons)", ar: expect.stringContaining("كراتين") });
    expect(packagesWords(40, ["CTNS", "cartons"]).en).toBe("40 packages (cartons)");
    expect(packagesWords(40, ["cartons", "pallets"]).en).toBe("40 packages");
    expect(packagesWords(40, [""]).en).toBe("40 packages");
  });
});
