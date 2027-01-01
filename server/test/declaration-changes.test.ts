import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The declaration holds to what it was made from (the owner, 6 December: DOC-001): a change to it while the declaration
// is prepared sends it to be prepared again (CR5-001, CR8-001, DEF-004, as correctDetails did); after the approval and
// before filing, back to draft for the licensed broker to approve again, who is told; once filed, nothing it was filed
// with changes on Sila. Customs' review mark comes off when what the declaration is made from changes (DOC-002, CR8-002),
// and the broker's confirmation of the codes when the goods do (CR12-009).

const AT = "2026-10-01T09:00:00.000Z";
const ID = "SF-26-0398";
const saud = { org: "dhow", person: "p-saud" }, noura = { org: "kgac", person: "p-noura" };
let st: State;
const file = (id = ID) => st.shipments.find((s) => s.id === id)!;
const code = (fn: () => unknown) => { try { fn(); return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
const row = (type: string, id = ID) => file(id).checklist.find((i) => i.type === type && !i.question)!;
const resend = (type: string, by: { org: string; person: string }, entered: object = {}, id = ID) =>
  FORM.submitDocument(st, by, id, row(type, id).key, { name: `${type}-again.pdf`, size: 1000 }, "member", undefined, entered as never);
const ownerOf = (type: string) => { const o = row(type).owner; return { org: o, person: Object.values(st.people).find((p) => p.org === o)!.id }; };

describe("the declaration holds to what it was made from", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

  it("approved, then a document it was made from corrected: back to draft, the broker told; filed, nothing changes", () => {
    // the fridges, filed in the seed: taken back to approved, before filing
    const F = "SF-26-0377";
    file(F).declaration = { ...file(F).declaration, state: "approved" };
    delete file(F).declaration.tempNo; delete file(F).declaration.filedAt;
    const supplier = { org: row("INV", F).owner, person: Object.values(st.people).find((p) => p.org === row("INV", F).owner)!.id };
    // (the invoice out for correction when the broker approved: a flag only, as in the audit's probe)
    row("INV", F).state = "needs_correction";
    const told = st.notices.length;
    expect(code(() => resend("INV", supplier, {}, F))).toBe("ok");
    expect(file(F).declaration.state).toBe("draft");
    expect(file(F).declaration.approvedBy).toBeUndefined();
    expect(file(F).events.some((e) => /back to draft/.test(e.action.en))).toBe(true);
    expect(st.notices.slice(0, st.notices.length - told).some((n) => n.org === "mirqab" && /back to draft/.test(n.title.en))).toBe(true);
    // filed (as the seed has it): the documents it was filed with stay as they are
    file(F).declaration = { ...file(F).declaration, state: "filed", tempNo: "TD-26-0001234", filedAt: AT, approvedBy: "p-khalid", approvedAt: AT };
    row("INV", F).state = "needs_correction";
    expect(code(() => resend("INV", supplier, {}, F))).toBe("filed");
    expect(file(F).declaration).toMatchObject({ state: "filed", tempNo: "TD-26-0001234" });
  });

  it("customs' review mark comes off when a document the declaration is made from is corrected, or the terms change", () => {
    // (marked before the goods arrived, as a review is: audit CR8-003; the file has arrived since)
    file().customs.reviewed = { by: noura.person, at: AT };
    expect(file().customs.reviewed).toBeTruthy();
    resend("INV", ownerOf("INV"));
    expect(file().customs.reviewed).toBeUndefined();
    expect(file().events.some((e) => /review mark lifted/.test(e.action.en))).toBe(true);
    expect(st.notices.some((n) => /Changed since it was reviewed/.test(n.title.en))).toBe(true);
    // the terms
    st = seed(AT);
    const s = st.shipments.find((x) => x.id === "SF-26-0389")!;
    COMMANDS.markReviewed(st, noura, s.id);
    const imp = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer)!.id };
    COMMANDS.correctDetails(st, imp, s.id, { terms: { rule: "CPT", place: "Riyadh" } } as never);
    expect(s.customs.reviewed).toBeUndefined();
  });

  it("prepared, then the carriage, another supplier's invoice, a duty exemption or the brokerage change: to be prepared again", () => {
    expect(file().declaration).toMatchObject({ state: "draft", preparedBy: "p-mona" });
    // a new brokerage: the first one's preparation doesn't pass to it (CR8-001)
    st.mandates.push({ id: "MDT-DHOW-BAHAR", importer: "dhow", broker: "bahar", state: "active", from: AT, shareWithCustoms: true, signed: { by: "p-saud", at: AT } } as never);
    COMMANDS.appointBroker(st, saud, "bahar", true, ID);
    COMMANDS.acceptShipment(st, { org: "bahar", person: "p-ali" }, ID);
    expect(file().declaration.state).toBe("not_ready");
    expect(file().declaration.preparedBy).toBeUndefined();
    // the carriage (CR5-001), on the tile file its broker prepares
    for (const act of [
      (id: string, imp: { org: string; person: string }) => COMMANDS.setCarriage(st, imp, id, { mode: file(id).mode, post: file(id).post === "shuwaikh" ? "shuaiba" : "shuwaikh" } as never),
      (id: string, imp: { org: string; person: string }) => COMMANDS.addInvoice(st, imp, id, "hansa", ["848340000001"], "DE"),
      (id: string, imp: { org: string; person: string }) => COMMANDS.recordDutyExempt(st, imp, id, "returned", "RET-2026-1", AT.slice(0, 10)),
    ]) {
      st = seed(AT);
      const s = st.shipments.find((x) => x.id === "SF-26-0412")!;
      const imp = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer)!.id };
      const mona = { org: s.broker!, person: "p-mona" };
      const prepared = code(() => COMMANDS.prepareDeclaration(st, mona, s.id));
      expect(prepared).toBe("ok");
      expect(code(() => act(s.id, imp))).toBe("ok");
      expect(s.declaration.state, act.toString().slice(0, 60)).toBe("not_ready");
    }
  });

  it("the broker's confirmation of the codes comes off when the invoice changes the goods (CR12-009)", () => {
    const s = file("SF-26-0412"), inv = row("INV", s.id);
    s.codes = { by: "p-mona", at: AT };
    const lines = [...s.lines, { ...s.lines[0], hs: "851671000000", desc: { en: "Electric kettles", ar: "غلايات كهربائية" } }];
    resend("INV", { org: inv.owner, person: Object.values(st.people).find((p) => p.org === inv.owner)!.id }, { lines }, s.id);
    expect(s.codes).toBeUndefined();
    // an invoice of the same goods keeps it
    st = seed(AT);
    const t = file("SF-26-0412");
    t.codes = { by: "p-mona", at: AT };
    resend("INV", { org: inv.owner, person: Object.values(st.people).find((p) => p.org === inv.owner)!.id }, {}, t.id);
    expect(t.codes).toBeDefined();
  });
});

describe("the broker's confirmation of the codes (audit CR10-002)", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

  it("is refused where the screen blocks it: a code short of 12 digits", () => {
    const s = file("SF-26-0412");
    s.lines = s.lines.map((l, i) => (i === 0 ? { ...l, hs: "84145110" } : l));
    for (const it of s.checklist.filter((i) => i.type === "INV")) delete it.doc;
    expect(code(() => COMMANDS.confirmCodes(st, { org: s.broker!, person: "p-khalid" }, s.id))).toBe("codes_blocked");
    expect(s.codes).toBeUndefined();
  });
});
