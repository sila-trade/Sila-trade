import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { agencyFiles } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The agencies' desks in preview (env.ts agencyPreview; research/29_WAVE1_DESKS.md §1): on Test the agencies see their
// files and act on their own desks, and nothing they do reaches the trade, the broker or customs. Proved here on every
// other party's view of the file, and on their notices and e-mails, before and after the desk's acts.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" }, supplier = { org: "ningbo", person: "p-chen" };
const RICE = { mode: "sea" as const, country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", codes: ["100630000000"], payment: "open" as const, billKind: "paper" as const };
const OTHERS = ["gulf", "mirqab", "ningbo", "kgac"];
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const pafn = () => ({ org: "pafn", person: Object.values(st.people).find((p) => p.org === "pafn")!.id });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ agencyPreview: true }); });

/** Rice, its documents in and the goods shipped, sent on as they come: the file reaches PAFN's desk. */
function sentIn() {
  const id = COMMANDS.createShipment(st, imp, { ...RICE, share: true, broker: "mirqab" }) as string;
  if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, broker, id);
  for (const t of ["INV", "PL", "HEALTH", "BL"]) {
    const it = file(id).checklist.find((i) => i.type === t)!;
    const by = it.owner === supplier.org ? supplier : { org: it.owner, person: Object.values(st.people).find((p) => p.org === it.owner && !p.left)!.id };
    FORM.submitDocument(st, by, id, it.key, { name: `${t}.pdf`, size: 1000 }, by === supplier ? "link" : "member", undefined, { number: `${t}-1` });
  }
  COMMANDS.setDistribution(st, imp, id, true);
  return id;
}
/** What every party but the agencies has: its view of the state, and the notices and e-mails sent to it. */
// (each party's audit log is its own: the server loads a seat's by its company, customs' by its post: core/projection.ts)
const others = () => OTHERS.map((o) => { const v = viewFor(st, o);
  return JSON.stringify({ view: { ...v, audit: v.audit.filter((e) => e.ws !== "agency") }, notices: st.notices.filter((n) => n.org === o), mails: st.mails.filter((m) => m.to === o) }); });

describe("agency desks in preview", () => {
  it("the desk checks, plans with its booking, and records its outcome; no other party sees, hears or waits on any of it", () => {
    const id = sentIn();
    expect(agencyFiles(st, st.orgs.pafn).map((s) => s.id)).toContain(id);
    const before = others(), approval = JSON.stringify(file(id).checklist);
    COMMANDS.markAgencyChecked(st, pafn(), id);
    COMMANDS.planAgency(st, pafn(), id, "sample", { on: "2026-10-20T09:00:00.000Z", place: { en: "Shuwaikh inspection yard", ar: "ساحة التفتيش في الشويخ" } });
    COMMANDS.recordOutcome(st, pafn(), id, "released", "PAFN-R-1");
    expect(others()).toEqual(before);
    // the food release stays on PAFN's desk: the trade's approval row is as it was
    expect(JSON.stringify(file(id).checklist)).toBe(approval);
    // the desk has all of it, and its own history lines
    const mine = viewFor(st, "pafn").shipments.find((s) => s.id === id)!;
    expect(mine.agencies?.pafn?.checked && mine.agencies.pafn.plan?.path && mine.agencies.pafn.booked?.place.en && mine.agencies.pafn.outcome?.ref).toBe("PAFN-R-1");
    expect(mine.events.filter((e) => e.audience === "desk").length).toBe(3);
  });

  it("a refusal on the desk leaves the supplier's record as it was", () => {
    const id = sentIn();
    const record = JSON.stringify(st.orgs.ningbo.refused ?? []);
    COMMANDS.recordOutcome(st, pafn(), id, "reexport", "PAFN-X-1");
    expect(JSON.stringify(st.orgs.ningbo.refused ?? [])).toBe(record);
  });

  it("what would reach the trade is refused, with where to do it", () => {
    const id = sentIn();
    const head = Object.values(st.people).find((p) => p.org === "pafn" && p.admin)?.id ?? pafn().person;
    const acts: [string, () => unknown][] = [
      ["ask a question", () => COMMANDS.askQuestion(st, pafn(), id, { en: "Which cold store?", ar: "أي مخزن مبرد؟" })],
      ["ask for documents", () => COMMANDS.askDocuments(st, pafn(), id, [{ type: "PL", text: { en: "A corrected one", ar: "نسخة مصحّحة" } }])],
      ["set when files reach it", () => COMMANDS.setBackstop(st, { org: "pafn", person: head }, 10)],
    ];
    for (const [what, act] of acts) expect(act, what).toThrow(expect.objectContaining({ code: "desk_only" }));
  });

  it("with the preview off, the desk only views, as before", () => {
    setEnv({ agencyPreview: false });
    const id = sentIn();
    expect(() => COMMANDS.markAgencyChecked(st, pafn(), id)).toThrow(expect.objectContaining({ code: "view_only" }));
  });
});
