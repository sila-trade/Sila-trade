import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { goodToAdd, isActionable, reterms, servedOut } from "@core/engine";
import { stepOfRow } from "@core/process";
import { docActs } from "@core/workflow/acts";
import { resetEnv } from "@core/env";
import { approveBlockers, refusals } from "@core/procedure";
import { declarationCard } from "@core/declaration-card";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Where the terms of sale leave the insurance to the buyer (EXW, FCA, FAS, FOB, CFR, CPT), the buyer insures at its own
// choice (Incoterms 2020 B5) and customs adds the premium paid to the value, nothing where none was (GCC Common Customs
// Law, Rules of Implementation on value, general provisions 5). So its certificate is a document good to add, not one
// asked: the importer adds it where it insured, and it holds nothing up (the owner, 2 November).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const importerOf = (s: Shipment) => ({ org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer && !p.left)!.id });
const buyerInsures = (s: Shipment) => /^(EXW|FCA|FAS|FOB|CFR|CPT)\b/.test((s.incoterm ?? "").toUpperCase());
const item = (s: Shipment) => s.checklist.find((i) => i.rule === "T-INSBUYER");
const file = (id: string) => st.shipments.find((x) => x.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("the importer's own insurance under the buyer's terms", () => {
  it("is good to add where the terms leave the insurance to the buyer, and never asked", () => {
    const open = st.shipments.filter((s) => !s.cancelled && s.declaration.state === "not_ready");
    expect(open.some(buyerInsures)).toBe(true);
    for (const s of open) {
      expect(item(s)).toBeUndefined();
      expect(goodToAdd(st, s).some((r) => r.id === "T-INSBUYER")).toBe(buyerInsures(s));
    }
  });

  it("joins the importer's own list when it adds it, and stays there when the terms are applied again", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    const it = item(file(s.id))!;
    expect(it.owner).toBe(s.importer);
    expect(it.type).toBe("INSCERT");
    expect(file(s.id).events.at(-1)?.action.en).toMatch(/added the insurance certificate or policy to its documents/);
    expect(reterms(st, file(s.id)).added).toEqual([]);
    expect(file(s.id).checklist.filter((i) => i.type === "INSCERT")).toHaveLength(1);
    // (with the declaration, whose value it feeds, never the supplier's documents; nor once its insurer is asked for it:
    // run C9)
    expect(stepOfRow(file(s.id), it)).toBe("declaration");
    expect(stepOfRow(file(s.id), { ...it, owner: "insurer-x" })).toBe("declaration");
  });

  it("is asked no more once customs has released the goods: the value it served is settled (run C9)", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    const f = file(s.id), it = item(f)!, now = Date.parse(AT);
    const before = isActionable(it, f, now);
    f.declaration = { ...f.declaration, state: "released" };
    expect(isActionable(it, f, now)).toBe(false);
    expect(docActs(f).some((x) => x.id === `send.${it.key}`)).toBe(false);
    // (and once the release is recorded it leaves the checklist: no list, count or reminder asks for it after; a filed CFR
    // file of the seed, its insurance added, released by its importer)
    const g = file("SF-26-0377");
    expect(g.declaration.state).toBe("filed");
    g.asked = [...(g.asked ?? []), "T-INSBUYER"];
    g.checklist.push({ key: "ins-x", type: "INSCERT", rule: "T-INSBUYER", owner: g.importer, due: "before_declaration", state: "to_submit", label: { en: "Insurance certificate or policy", ar: "" } } as never);
    expect(servedOut(item(g)!, { ...g, declaration: { ...g.declaration, state: "released" } })).toBe(true);
    g.eta = "2026-09-20T00:00:00.000Z";
    COMMANDS.recordRelease(st, importerOf(g), g.id, { ref: "REL-26-0377" });
    expect(item(file("SF-26-0377"))).toBeUndefined();
    expect(before || it.due === "before_declaration").toBe(true);
  });

  it("asked of the importer's insurer, its own row passes to the insurer: never a second one left for the importer (run C9)", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    COMMANDS.askDocument(st, importerOf(s), s.id, "INSCERT", { name: "Al-Sour Insurance Co. K.S.C.", email: "marine@alsour-insurance.example.com", country: "KW" } as never);
    const rows = file(s.id).checklist.filter((i) => i.type === "INSCERT" || i.type === "INSPOL");
    expect(rows).toHaveLength(1);
    expect(rows[0].owner).not.toBe(s.importer);
    expect(st.orgs[rows[0].owner]?.name.en).toBe("Al-Sour Insurance Co. K.S.C.");
  });

  it("is never added by the terms on their own, and holds no approval once added", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready")!;
    expect(reterms(st, file(s.id)).added.map((i) => i.rule)).not.toContain("T-INSBUYER");
    COMMANDS.askOptional(st, importerOf(s), s.id, "T-INSBUYER");
    const f = file(s.id);
    f.declaration = { ...f.declaration, state: "draft" };
    const broker = { org: f.broker!, person: Object.values(st.people).find((p) => p.org === f.broker && !p.left)!.id };
    const codes = (x: ReturnType<typeof approveBlockers>) => x.map((b) => b.code);
    expect(codes(approveBlockers(st, f, broker))).toContain("missing");
    expect(refusals(approveBlockers(st, f, broker)).some((b) => b.reason.en.includes("insurance"))).toBe(false);
    // (and the sheet says the same in every line: run C9 read "Ready to sign once 1 more is in" over "You can approve and
    // sign it now, or once these are in")
    const g = file("SF-26-0415");
    COMMANDS.askOptional(st, importerOf(g), g.id, "T-INSBUYER");
    g.checklist = g.checklist.filter((i) => i.type !== "DO");
    const gb = { org: g.broker!, person: Object.values(st.people).find((p) => p.org === g.broker && !p.left)!.id };
    const card = declarationCard(st, g, gb);
    expect(card.status?.en).toBe("Ready for you to approve and sign");
    expect(card.open?.sub.en).toMatch(/approve and sign it now/);
  });
});
