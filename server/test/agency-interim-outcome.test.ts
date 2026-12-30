import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyStepList } from "@core/agency-page";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { FORM } from "./form";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Audit AG-02, its proof test moved here. What was wrong: the Ministry of Health's desk, set to act (AGENCY_DESKS=moh=act), plans samples for the permission to
// circulate and records the release to the licensed warehouse (an interim outcome: desk.ts DESK.moh outcomes.released
// final: false). Its samples are drawn after that release, for the permission to circulate; the desk's page must still
// offer them. On 7f1b7a95 agency-page.ts reads the warehouse release as final (procedure.ts agencyDecides called without
// the state, so finalFor falls back to finalOutcome("released") = true) and closes the inspection, samples and results.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const tryIt = (fn: () => unknown) => { try { fn(); } catch { /* a document the demo can't fill is left out */ } };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT), agencyDesks: { moh: "act" } }); });

describe("AG-02 the Ministry of Health's desk after its release to the licensed warehouse", () => {
  it("still offers the samples and results its permission to circulate rests on", () => {
    const org = COMMANDS.addOrg(st, { org: "sila", person: "p-mariam" }, { kind: "agency", body: "moh", email: "release@moh.example" } as never) as string;
    st.people["p-ph"] = { id: "p-ph", org, name: { en: "Pharmacist", ar: "صيدلي" }, role: { en: "Inspector", ar: "مفتش" }, email: "ph@moh.example", admin: true } as State["people"][string];
    const moh = { org, person: "p-ph" };
    // penicillin for human use (300410000001: the tariff names the Ministry of Health, 4 and 29)
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", payment: "open", billKind: "paper", codes: ["300410000001"], share: true, broker: "mirqab" } as never) as string;
    if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, broker, id);
    // (until nothing more goes in: a row the file asks once another is in, the packing list after the invoice, too)
    for (let round = 0; round < 3; round++) for (const it of [...file(id).checklist]) {
      if (it.doc || it.question) continue;
      const by = it.owner === supplier.org ? supplier : { org: it.owner, person: Object.values(st.people).find((p) => p.org === it.owner && !p.left)?.id ?? "" };
      // (the packing list with its lines: with the invoice it is the commercial set, which brings the file to customs and
      // to the desks at one moment; the owner, 14 December)
      const packed = it.type === "PL" ? { lines: [{ desc: { en: "Penicillin", ar: "بنسلين" }, hs: "300410000001", qty: 1000, unit: "pcs", unitPrice: 0, value: 0, origin: "IN", packages: 10, netKg: 90, grossKg: 100, batch: "B-1", produced: "2026-08-01", expires: "2028-08-01" }] } : {};
      if (by.person) tryIt(() => FORM.submitDocument(st, by, id, it.key, { name: `${it.type}.pdf`, size: 1000 }, by === supplier ? "link" : "member", undefined, { number: `${it.type}-1`, ...packed }));
    }
    COMMANDS.setDistribution(st, imp, id, true);
    expect(file(id).customs.agencies).toContain(org);
    COMMANDS.markAgencyChecked(st, moh, id);
    COMMANDS.planAgency(st, moh, id, "sample", { on: "2026-09-30T09:00:00.000Z", place: { en: "Licensed warehouse", ar: "المستودع المرخص" } });
    COMMANDS.updateDates(st, imp, id, "2026-09-20T09:00:00.000Z", "2026-09-30T09:00:00.000Z", undefined, "the bill shows the day it was issued, not the day on board");
    const steps = () => Object.fromEntries(agencyStepList(st, file(id), st.orgs[org], Date.parse(AT)).map((x) => [x.key, x]));
    expect(steps().samples.state).toBe("current");
    // the release to the licensed warehouse, as the Ministry's own system gave it
    COMMANDS.recordOutcome(st, moh, id, "released", "MOH-WH-26-0101");
    expect(file(id).agencies?.[org]?.outcome?.kind).toBe("released");
    const after = steps();
    // the samples for the permission to circulate are still to draw and record
    expect(after.samples.state, "samples step after the warehouse release").not.toBe("skipped");
    expect(after.samples.form, "samples form after the warehouse release").toBe(true);
    expect(after.plan.meta?.status?.en ?? "").not.toMatch(/Not planned before the declaration/);
  });
});
