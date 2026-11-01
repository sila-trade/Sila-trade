import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { titleNextNow } from "@core/bank";
import { BALANCE, heldForBalance, isActionable, stage } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { canConfirmBalance, canMarkBalancePaid } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { observe } from "@core/workflow/trace";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Paid in advance in part, as practice often has it: a deposit before the goods are made or shipped, the balance against
// a copy of the bill of lading. How much, and when, are the sale's own terms, which the proforma words as it likes and
// Sila holds no figure for (the owner, 1 November): the seller says, as it confirms the first payment, whether part of
// the price is still owed. It keeps the title until the balance reaches it: the original bills by courier, the telex
// release, the eBL. The importer pays through its bank, outside Sila, and uploads the transfer confirmation; the seller
// confirms the money arrived; the title goes then, and the delivery order follows it (TRADE-FLOWS P1.3a–b).

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && i.key !== BALANCE)!;
const balance = (id: string) => file(id).checklist.find((i) => i.key === BALANCE);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = (more: Record<string, unknown> = {}) => {
  const id = COMMANDS.createShipment(st, imp, {
    mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["841451100001"], share: true, broker: "mirqab", payment: "advance", billKind: "paper", etd: "2026-10-06", eta: "2026-10-21", ...more,
  }) as string;
  COMMANDS.appointBroker(st, imp, "mirqab", true, id);
  COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
  // (documents go to the broker as they come in: nothing of the importer's to send on by hand)
  COMMANDS.setDistribution(st, imp, id, true);
  return id;
};
const by = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const send = (id: string, key: string, who: { org: string; person: string }, extra: Record<string, unknown> = {}) =>
  COMMANDS.submitDocument(st, who, id, key, pdf(`${key}-${id}-${Object.keys(extra).join("")}`), "link", undefined, { number: `${key}-1`, ...extra });
const ACCT = "CN12 3456 7890";
/** The proforma, the importer's transfer against it, and the seller's word that it arrived with part still owed. */
const deposit = (id: string, paid = 14_400, balance = true) => {
  send(id, item(id, "PROFORMA").key, seller, { currency: "USD", total: 48_000, payAccount: ACCT });
  send(id, item(id, "SETTLE").key, imp, { currency: "USD", total: paid, payAccount: ACCT });
  COMMANDS.confirmPayment(st, seller, id, "", balance);
};
/** The bill of lading in, from whoever the file asks it of. */
const shipped = (id: string) => { const bl = item(id, "BL"); send(id, bl.key, by(bl.owner), { date: AT.slice(0, 10), consignee: "gulf" }); };
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
function planOf(org: string, id: string) {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, now, words as never);
}

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

describe("a deposit, then the balance against a copy of the bill of lading", () => {
  it("the importer pays what the proforma asks; the seller's word that part is still owed records the balance", () => {
    const id = open();
    send(id, item(id, "PROFORMA").key, seller, { currency: "USD", total: 48_000, payAccount: ACCT });
    const p = planOf("gulf", id);
    // Sila names no amount: what the proforma asks before shipment, and when, are its own terms
    expect(p.title).toBe(`Pay ${st.orgs.ningbo.short.en} against its proforma invoice`);
    expect(p.body).toMatch(/Pay what its proforma asks before shipment, through your bank/);
    expect(p.body).not.toMatch(/USD|deposit/);
    send(id, item(id, "SETTLE").key, imp, { currency: "USD", total: 14_400, payAccount: ACCT });
    expect(file(id).checks.find((c) => c.key === "transfer")?.state).toBe("pass");
    COMMANDS.confirmPayment(st, seller, id, "", true);
    const s = file(id);
    expect(s.balanceDue).toBe(true);
    expect(balance(id)).toMatchObject({ type: "SETTLE", owner: "gulf", addedBy: "terms", label: { en: "Transfer confirmation for the balance" } });
    expect(s.events.some((e) => /says part of the price is still owed: .* pays the balance against a copy of the bill of lading/.test(e.action.en))).toBe(true);
    // not before the bill: the balance is paid against its copy
    expect(isActionable(balance(id)!, s, now)).toBe(false);
    // the balance is between the importer and the seller: the declaration isn't made from it
    for (const i of s.checklist) if (i.key !== BALANCE && i.type !== "DO") { i.state = "checked"; i.doc ??= "doc-x"; }
    const dlv = s.checklist.find((i) => i.type === "DO")!;
    dlv.state = "checked";
    expect(stage(s)).toBe("ready");
  });

  it("the seller says it settles what it asked: no balance", () => {
    const id = open();
    deposit(id, 48_000, false);
    expect(file(id).balanceDue).toBeUndefined();
    expect(balance(id)).toBeUndefined();
  });

  it("once the bill is in, the importer pays the balance; the seller keeps the original bills until it confirms the money arrived", () => {
    const id = open();
    deposit(id);
    shipped(id);
    const s = file(id);
    expect(isActionable(balance(id)!, s, now)).toBe(true);
    const p = planOf("gulf", id);
    expect(p.title).toBe(`Pay ${st.orgs.ningbo.short.en} the balance`);
    expect(p.body).toMatch(/Pay the balance against the copy of the bill of lading, through your bank, outside Sila/);
    expect(p.body).not.toMatch(/USD/);
    expect(p.body).toMatch(/sends you the original bills of lading once the money reaches its account/);
    expect(p.primary).toMatchObject({ kind: "submit", key: BALANCE });
    // the title stays with the seller: the originals don't go, the delivery order waits
    expect(heldForBalance(s)).toBe(true);
    expect(() => COMMANDS.sendOriginals(st, seller, id, "DHL", "D-1")).toThrow(expect.objectContaining({ code: "balance_pending" }));
    now += 25 * DAY;
    expect(isActionable(s.checklist.find((i) => i.type === "DO")!, s, now)).toBe(false);
    // the seller isn't told to send them (it sends its other documents meanwhile)
    expect(planOf("ningbo", id).title).not.toMatch(/originals/);
    // the importer pays, and uploads its bank's confirmation: the seller is told, and confirms
    send(id, BALANCE, imp, { currency: "USD", total: 33_600, payAccount: ACCT });
    expect(st.notices.some((n) => n.org === "ningbo" && n.title.en === `${st.orgs.gulf.short.en} paid the balance`)).toBe(true);
    expect(file(id).checks.find((c) => c.key === "transfer-balance")?.state).toBe("pass");
    expect([...observe(st, s, now)]).toContain("balance:paid");
    const q = planOf("ningbo", id);
    expect(q.title).toBe(`Confirm ${st.orgs.gulf.short.en}'s balance reached you`);
    expect(q.body).toMatch(/You then send .* the original bills of lading/);
    expect(q.primary).toMatchObject({ kind: "link", href: "#balance" });
    // the importer has paid: it isn't asked again
    expect(planOf("gulf", id).title).not.toMatch(/balance/);
    // the seller alone confirms it, once, not before the deposit arrived
    expect(canConfirmBalance(st, s, imp)).toBe(false);
    expect(() => COMMANDS.confirmBalance(st, imp, id)).toThrow(expect.objectContaining({ code: "not_now" }));
    expect(() => COMMANDS.confirmBalance(st, seller, id, "2026-09-01T12:00:00.000Z")).toThrow(expect.objectContaining({ code: "bad_day" }));
    COMMANDS.confirmBalance(st, seller, id);
    expect(s.balanceReceived?.by).toBe(seller.person);
    expect([...observe(st, s, now)]).toContain("balance:received");
    expect(st.notices.some((n) => n.org === "gulf" && n.title.en.startsWith(`${st.orgs.ningbo.short.en} confirmed your balance arrived`) && /original bills of lading/.test(n.body.en))).toBe(true);
    expect(() => COMMANDS.confirmBalance(st, seller, id)).toThrow(expect.objectContaining({ code: "not_now" }));
    // the title goes now
    expect(heldForBalance(s)).toBe(false);
    COMMANDS.sendOriginals(st, seller, id, "DHL", "D-1");
    expect(s.originalsSent?.courier).toBe("DHL");
    // (the delivery order is collected with one, once it reaches the importer)
    COMMANDS.receiveBills(st, imp, id);
    expect(isActionable(s.checklist.find((i) => i.type === "DO")!, s, now)).toBe(true);
  });

  it("a balance sent to another account than the proforma's is flagged for the two parties, never held; a short one is not Sila's to judge", () => {
    const id = open();
    deposit(id);
    shipped(id);
    send(id, BALANCE, imp, { currency: "USD", total: 30_000, payAccount: "AE99 0000 1111" });
    const c = file(id).checks.find((x) => x.key === "transfer-balance")!;
    expect(c.state).toBe("warn");
    expect(c.detail.en).toBe("It went to account AE99 0000 1111, not the proforma's CN12 3456 7890");
    // how much the balance is, is the sale's: Sila says nothing about the amount
    expect(c.detail.en).not.toMatch(/33,600|30,000|short/);
    // the seller still decides whether the money reached it
    expect(canConfirmBalance(st, file(id), seller)).toBe(true);
  });

  it("the amount owed is nowhere in the file: the sale's terms are the parties'", () => {
    const id = open();
    deposit(id);
    shipped(id);
    send(id, BALANCE, imp, { currency: "USD", total: 33_600, payAccount: ACCT });
    expect(file(id).checks.find((x) => x.key === "transfer-balance")?.state).toBe("pass");
    expect(JSON.stringify(file(id).balanceDue)).toBe("true");
  });

  it("released by telex: the delivery order waits for the seller's word, and the shipping agent is told", () => {
    const id = open({ telex: true });
    deposit(id);
    // (the shipping agent at Shuwaikh, on Sila, issues the delivery order)
    const s = file(id), dlv = s.checklist.find((i) => i.type === "DO")!;
    s.agent = "gma"; dlv.owner = "gma";
    shipped(id);
    now += 25 * DAY;
    expect(s.originals?.how).toBe("telex");
    expect(isActionable(dlv, s, now)).toBe(false);
    const w = planOf("gma", id);
    expect(w.title).toBe("Waiting for the bill's telex release");
    expect(w.body).toMatch(/has the bill of lading released by telex once .* has paid the balance/);
    COMMANDS.confirmBalance(st, seller, id);
    expect(isActionable(dlv, s, now)).toBe(true);
    expect(st.notices.some((n) => n.org === "gma" && n.title.en.startsWith(`${st.orgs.ningbo.short.en} has the bill of lading released by telex`))).toBe(true);
  });

  it("an eBL stays with the seller until the balance arrives", () => {
    const id = open();
    deposit(id);
    shipped(id);
    const ebl = { form: "to_order" as const, holder: "ningbo", steps: [] };
    file(id).billKind = "ebl";
    expect(titleNextNow(st, file(id), ebl).some((x) => x.to === "gulf")).toBe(false);
    COMMANDS.confirmBalance(st, seller, id);
    expect(titleNextNow(st, file(id), ebl).some((x) => x.to === "gulf")).toBe(true);
  });

  it("by air, or on a sea waybill, nothing carries title: the balance holds nothing back", () => {
    const id = open({ billKind: "swb" });
    deposit(id);
    shipped(id);
    expect(heldForBalance(file(id))).toBe(false);
    expect(planOf("gulf", id).body).not.toMatch(/original bills|telex|eBL/);
  });

  it("the balance too may be said rather than uploaded: the title goes on the seller's confirmation, not on a document", () => {
    const id = open();
    deposit(id);
    shipped(id);
    expect(canMarkBalancePaid(st, file(id), imp)).toBe(true);
    // the seller doesn't say it for the buyer
    expect(canMarkBalancePaid(st, file(id), seller)).toBe(false);
    expect(planOf("gulf", id).secondary).toMatchObject({ kind: "link", href: "#balance", label: "I have paid" });
    COMMANDS.markPaid(st, imp, id, "", true);
    expect(file(id).balanceSent).toBeTruthy();
    expect(Object.keys(file(id).balanceSent!).sort()).toEqual(["at", "by", "on"]);
    expect(canMarkBalancePaid(st, file(id), imp)).toBe(false);
    // the buyer waits; the seller is told and confirms, and the title goes then
    expect(planOf("gulf", id).title).toMatch(/^Waiting for .* to confirm the balance$/);
    expect(planOf("ningbo", id).primary).toMatchObject({ kind: "link", href: "#balance" });
    expect(heldForBalance(file(id))).toBe(true);
    expect(canConfirmBalance(st, file(id), seller)).toBe(true);
    COMMANDS.confirmBalance(st, seller, id);
    expect(file(id).balanceReceived).toBeTruthy();
    expect(heldForBalance(file(id))).toBe(false);
    // the transfer confirmation for the balance never came and is no longer asked for
    expect(balance(id)).toBeUndefined();
    // and the broker, who sees neither: only that the balance no longer holds the title
    expect(viewFor(st, "mirqab").shipments.find((x) => x.id === id)!.balanceSent).toBeUndefined();
  });

  it("the broker and the shipping agent see only that the balance is pending; customs, nothing", () => {
    const id = open();
    deposit(id);
    const seen = viewFor(st, "mirqab").shipments.find((s) => s.id === id)!;
    expect(seen.balanceDue).toBeUndefined();
    expect(seen.balancePending).toBe(true);
    expect(seen.checklist.some((i) => i.key === BALANCE)).toBe(false);
    expect(viewFor(st, "kgac").shipments.find((s) => s.id === id)?.balancePending).toBeUndefined();
    expect(viewFor(st, "ningbo").shipments.find((s) => s.id === id)?.balanceDue).toBe(true);
  });
});
