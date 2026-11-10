import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isDeclared, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The by-hand run on Test after batch AG, run G (10 Nov, SF-26-01178: stainless steel kitchen storage racks by sea
// from Ningbo, CIF Shuwaikh Port, open account; the file's broker gives the goods their code). What the screens did
// wrongly, held here.

const AT = "2026-11-10T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("run G", () => {
  it("the broker's change of a goods code is on record by its codes, from what to what, in the history and the notice", () => {
    const s = st.shipments.find((x) => !!x.broker && !isDeclared(x) && x.checklist.some((i) => i.type === "INV" && !!i.doc) && !x.checklist.some((i) => i.state === "needs_correction") && runChecks(st, x).every((c) => c.state !== "fail"))!;
    const inv = st.docs[s.checklist.find((i) => i.type === "INV" && !!i.doc)!.doc!];
    inv.lines ??= s.lines.map((l) => ({ ...l }));
    const broker = { org: s.broker!, person: Object.values(st.people).find((p) => p.org === s.broker && !p.left)!.id };
    const was = s.lines[0].hs, to = was === "940320500002" ? "940320909999" : "940320500002";
    const dot = (x: string) => x.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, "$1.$2.$3.$4.$5");
    COMMANDS.correctDetails(st, broker, s.id, { codes: [to, ...s.lines.slice(1).map((l) => l.hs)] });
    const f = st.shipments.find((x) => x.id === s.id)!;
    expect(f.events.at(-1)!.action.en).toBe(`Details corrected: goods; code ${dot(was)} → ${dot(to)}`);
    const told = st.mails.find((m) => m.to === s.importer && m.shipment === s.id && /^Details corrected/.test(m.subject.en))!;
    expect(told.lines?.map((l) => l.en)).toContain(`Tariff code: ${dot(was)} → ${dot(to)}`);
    // a classification is the importer's side's: the supplier, whose invoice stays as it is, isn't told its goods changed
    expect(st.mails.some((m) => m.to === s.exporter && m.shipment === s.id && /^Details corrected/.test(m.subject.en))).toBe(false);
  });
});
