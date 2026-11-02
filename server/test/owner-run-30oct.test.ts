import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { REGISTRY } from "../src/core/registry";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The owner on hosted, 30 October: an appointment named on a file before appointments recorded their file stayed after
// the file was deleted, asking Vas & co to sign for a broker it had no file with, and listing that broker in its
// Messages; and the importer couldn't write to its broker about a file still waiting for the broker to take it.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sila = { org: "sila", person: "p-mariam" }, seller = { org: "ningbo", person: "p-chen" };
let st: State;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const open = (more: Record<string, unknown> = {}) => COMMANDS.createShipment(st, imp, { mode: "air", country: "CN", post: "airport", exporter: "ningbo", currency: "USD",
  incoterm: "CPT Kuwait International Airport", codes: ["851762200004"], share: true, payment: "open", ...more }) as string;
const unsigned = () => st.mandates.filter((m) => m.importer === "gulf" && m.broker === "bahar");
/** an appointment named on a file as it was before 29 October: no file recorded on it */
const oldStyle = (file: string) => {
  COMMANDS.inviteBroker(st, imp, "", "ops@albaharclearing.com.kw", file);
  const m = unsigned()[0];
  delete m.file;
  return m.id;
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("an unsigned appointment named on a file before it recorded the file", () => {
  it("goes when the server finds its file deleted, on the record", () => {
    const id = open(), m = oldStyle(id);
    COMMANDS.deleteShipment(st, imp, id);
    // (deleting the file couldn't take it: it named no file)
    expect(unsigned()).toHaveLength(1);
    expect(COMMANDS.fileUnsigned(st, sila, m, id)).toBe(1);
    expect(unsigned()).toEqual([]);
    expect(st.audit[0].what.en).toMatch(/^Withdrew .*unsigned appointment of .*: named on SF-.*, since deleted$/);
  });

  it("goes when its file was cancelled", () => {
    const id = open(), m = oldStyle(id);
    COMMANDS.cancelShipment(st, imp, id, "Not going ahead");
    expect(COMMANDS.fileUnsigned(st, sila, m, id)).toBe(1);
    expect(unsigned()).toEqual([]);
  });

  it("takes its file while the file is open, and goes with it later", () => {
    const id = open(), m = oldStyle(id);
    expect(COMMANDS.fileUnsigned(st, sila, m, id)).toBe(0);
    expect(unsigned()).toEqual([expect.objectContaining({ file: id, state: "pending" })]);
    COMMANDS.deleteShipment(st, imp, id);
    expect(unsigned()).toEqual([]);
  });

  it("stays while another of the importer's files waits for the broker", () => {
    const a = open(), b = open(), m = oldStyle(a);
    COMMANDS.inviteBroker(st, imp, "", "ops@albaharclearing.com.kw", b);
    COMMANDS.deleteShipment(st, imp, a);
    expect(COMMANDS.fileUnsigned(st, sila, m, a)).toBe(0);
    expect(unsigned()).toHaveLength(1);
  });

  it("one the brokerage invited the importer with, or one already filed, is left as it is", () => {
    const id = open(), m = oldStyle(id);
    unsigned()[0].invitedBy = "bahar";
    COMMANDS.deleteShipment(st, imp, id);
    expect(COMMANDS.fileUnsigned(st, sila, m, id)).toBe(0);
    expect(unsigned()).toHaveLength(1);
  });

  it("the server loads the importer's appointments, the file and its files waiting for a broker", () => {
    const need = REGISTRY.fileUnsigned!.need(["MDT-1", "SF-1", "gulf"] as never, sila as never);
    expect(need.mandatesOf).toEqual(["gulf"]);
    expect(need.filesWhere?.[0]).toMatchObject({ params: ["SF-1", "gulf"] });
    expect(need.filesWhere?.[0].where).toContain("awaiting_broker");
  });
});

describe("a file waiting for its broker to take it", () => {
  it("the importer and that broker write to each other about it; no one else writes to the broker about it", () => {
    const id = open({ broker: "mirqab" });
    const s = st.shipments.find((x) => x.id === id)!;
    expect(s.awaitingBroker).toBe("mirqab");
    expect(s.broker).toBeUndefined();
    const hi = { en: "Can you take this one?", ar: "هل تستلمون هذه؟" };
    COMMANDS.sendMessage(st, imp, "mirqab", hi, id);
    COMMANDS.sendMessage(st, actor("mirqab"), "gulf", { en: "Yes, today", ar: "نعم، اليوم" }, id);
    expect(st.messages.filter((m) => m.shipment === id).map((m) => [m.from, m.to])).toEqual([["gulf", "mirqab"], ["mirqab", "gulf"]]);
    expect(() => COMMANDS.sendMessage(st, seller, "mirqab", hi, id)).toThrow(expect.objectContaining({ code: "not_related" }));
  });
});

describe("a message to a person", () => {
  const khalid = { org: "mirqab", person: "p-khalid" }, yousef = { org: "gulf", person: "p-yousef" };
  const hi = { en: "Khalid, a word about the next shipment", ar: "خالد، كلمة عن الشحنة القادمة" };

  it("is written to them, and e-mailed to them alone", () => {
    COMMANDS.sendMessage(st, imp, "mirqab", hi, undefined, undefined, "p-khalid");
    const m = st.messages[st.messages.length - 1];
    expect(m).toMatchObject({ from: "gulf", by: "p-fatima", to: "mirqab", toPerson: "p-khalid" });
    expect(st.mails.filter((x) => x.kind === "message" && x.body?.en === hi.en).map((x) => x.person)).toEqual(["p-khalid"]);
  });

  it("only to someone who works at that company", () => {
    expect(() => COMMANDS.sendMessage(st, imp, "mirqab", hi, undefined, undefined, "p-yousef")).toThrow(expect.objectContaining({ code: "no_person" }));
  });

  it("is marked read by the person it was written to, not a colleague", () => {
    COMMANDS.sendMessage(st, khalid, "gulf", { en: "Fatima, the invoice is fine", ar: "فاطمة، الفاتورة سليمة" }, undefined, undefined, "p-fatima");
    const m = st.messages[st.messages.length - 1];
    COMMANDS.readMessages(st, yousef, "mirqab");
    expect(m.read).toBe(false);
    COMMANDS.readMessages(st, imp, "mirqab", undefined, "p-khalid");
    expect(m.read).toBe(true);
  });

  it("to a company working from a link goes to its contact; its answer goes back to whoever wrote", () => {
    const org = COMMANDS.inviteOrg(st, imp, "Shenzhen Brightway Lighting", "CN", "tester@example.com") as string;
    const contact = Object.values(st.people).find((p) => p.org === org)!.id;
    const id = open({ exporter: org });
    COMMANDS.sendMessage(st, imp, org, { en: "Your bill of lading, please", ar: "سند الشحن من فضلكم" }, id);
    expect(st.messages[st.messages.length - 1].toPerson).toBe(contact);
    COMMANDS.sendMessage(st, { org, person: contact }, "gulf", { en: "Tomorrow", ar: "غداً" }, id);
    expect(st.messages[st.messages.length - 1].toPerson).toBe("p-fatima");
  });
});
