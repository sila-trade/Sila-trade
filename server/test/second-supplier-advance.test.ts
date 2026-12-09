import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { advancePending, heldBack } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { canConfirmPayment, canMarkPaid } from "@core/policy";
import { advanceCard } from "@core/own-cards";
import { partyAdvanceCard } from "@core/party-cards";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Paid in advance, a further supplier has its own deal with the importer, as the first has (TRADE-FLOWS S3; audit
// SCN-007): it is asked for its proforma first, the importer pays it and says so, and only once it confirms its money
// arrived is it asked for its invoice. Each payment is its own: the first supplier's step is untouched by the other's.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const as = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const asked = (id: string, org: string) => st.requests.filter((r) => r.shipment === id && r.to === org).flatMap((r) => r.keys).map((k) => file(id).checklist.find((i) => i.key === k)?.type).filter(Boolean);
const open = () => {
  const id = COMMANDS.createShipment(st, imp, {
    mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["841451100001"], share: true, broker: "mirqab", payment: "advance", billKind: "swb",
  }) as string;
  COMMANDS.appointBroker(st, imp, "mirqab", true, id);
  COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
  COMMANDS.answerOrder(st, seller, id, true);
  COMMANDS.addInvoice(st, imp, id, { name: "Foshan Ever-Breeze Electrical Co., Ltd.", email: "sales@ever-breeze.example", country: "CN" }, ["841451100005"]);
  return id;
};
const other = (id: string) => file(id).suppliers![0];
const row = (id: string, org: string, type: string) => file(id).checklist.find((i) => i.type === type && (i.owner === org || (type === "SETTLE" && i.part === file(id).advances?.[org]?.part)))!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("a further supplier on a file paid in advance (SCN-007)", () => {
  it("is asked for its proforma first, and for its invoice only once its own payment arrived", () => {
    const id = open(), b = other(id), s = file(id);
    const part = s.advances?.[b]?.part;
    expect(part).toBeGreaterThan(1);
    // its own proforma, and the importer's transfer to it, on the file under its invoice's part
    expect(row(id, b, "PROFORMA")).toMatchObject({ owner: b, part, rule: "P-PROFORMA" });
    expect(row(id, b, "SETTLE")).toMatchObject({ owner: "gulf", part, rule: "P-SETTLE" });
    // asked for what comes before the payment: its proforma and its fans' type certificate, never its invoice yet
    expect(asked(id, b)).toContain("PROFORMA");
    expect(asked(id, b)).not.toContain("INV");
    expect(heldBack(st, s, row(id, b, "INV"))).toBe(true);
    expect(advancePending(s, b)).toBe(true);
    // the importer pays against its proforma: not before it is in
    expect(canMarkPaid(st, s, imp, b)).toBe(false);
    FORM.submitDocument(st, as(b), id, row(id, b, "PROFORMA").key, pdf("pf2"), "link", undefined, { number: "EB-PI-1", currency: "USD", total: 6000 });
    expect(canMarkPaid(st, file(id), imp, b)).toBe(true);
    // the importer's card offers paying it (the first supplier's proforma isn't in, so its own isn't payable yet)
    expect(advanceCard(st, file(id), imp, false)?.data.seller).toBe(b);
    COMMANDS.markPaid(st, imp, id, b);
    expect(file(id).advances?.[b]?.sent).toBeTruthy();
    // the first supplier's payment is untouched
    expect(file(id).advanceSent).toBeUndefined();
    expect(canConfirmPayment(st, file(id), seller)).toBe(true);
    // the further supplier confirms its own money arrived, from its card
    expect(partyAdvanceCard(viewFor(st, b) as State, viewFor(st, b).shipments.find((x) => x.id === id)!, as(b), false)?.ask).toBeTruthy();
    COMMANDS.confirmPayment(st, as(b), id);
    expect(file(id).advances?.[b]?.received).toBeTruthy();
    expect(file(id).advanceReceived).toBeUndefined();
    // asked for its invoice now; the first supplier's still waits for its own payment
    expect(asked(id, b)).toContain("INV");
    expect(heldBack(st, file(id), row(id, b, "INV"))).toBe(false);
    expect(advancePending(file(id))).toBe(true);
    expect(heldBack(st, file(id), row(id, "ningbo", "INV"))).toBe(true);
  });

  it("each sees only its own deal: the first supplier learns only that the other's money arrived", () => {
    const id = open(), b = other(id);
    FORM.submitDocument(st, as(b), id, row(id, b, "PROFORMA").key, pdf("pf2"), "link", undefined, { number: "EB-PI-1", currency: "USD", total: 6000 });
    COMMANDS.markPaid(st, imp, id, b);
    COMMANDS.confirmPayment(st, as(b), id);
    const first = viewFor(st, "ningbo").shipments.find((x) => x.id === id)!;
    expect(first.advances?.[b]).toBeUndefined();
    const own = viewFor(st, b).shipments.find((x) => x.id === id)!;
    expect(own.advances?.[b]?.received?.by).toBeTruthy();
    const broker = viewFor(st, "mirqab").shipments.find((x) => x.id === id)!;
    expect(broker.advances?.[b]?.received).toEqual({ on: "", at: "", by: "" });
  });

  it("its transfer is checked against its own proforma's account, not the first supplier's", () => {
    const id = open(), b = other(id);
    FORM.submitDocument(st, as(b), id, row(id, b, "PROFORMA").key, pdf("pf2"), "link", undefined, { number: "EB-PI-1", currency: "USD", total: 6000, payAccount: "622200112233" });
    FORM.submitDocument(st, imp, id, row(id, b, "SETTLE").key, pdf("mt2"), "link", undefined, { number: "MT-2", currency: "USD", total: 6000, payAccount: "622299887766" });
    const c = file(id).checks.find((x) => x.key === `transfer-${file(id).advances![b].part}`);
    expect(c?.state).toBe("warn");
    expect(c?.label.en).toBe("Transfer to Foshan Ever-Breeze Electrical Co., Ltd. went to its proforma's account");
    // and the first supplier's own check doesn't read it
    expect(file(id).checks.some((x) => x.key === "transfer")).toBe(false);
  });
});
