import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { beforeAll } from "vitest";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A company Sila already knows, named again at an address of its own Sila doesn't hold, keeps that address as its
// contact, and the file it was named for writes to it (audit FC-114: a collection's bank named again at another officer's
// address was resolved to the bank already known, and the address typed was dropped: its e-mail and its link went to the
// officer that had declined). Every way a party is named (by its id, by its own mailbox, by its name at an address of its
// domain), for a bank and for a carrier.

const AT = "2026-10-01T09:00:00.000Z", ID = "SF-26-0405";
const imp = { org: "sahara", person: "p-hamad" }, imp2 = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State;
const f = () => st.shipments.find((s) => s.id === ID)!;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); setEnv({ fabricate: false }); });
const orgNamed = (name: string) => Object.values(st.orgs).find((o) => o.name.en === name)!;
const at = (org: string, email: string) => Object.values(st.people).filter((p) => p.org === org && p.email === email);
const mailedTo = (org: string, since: number) => st.mails.slice(0, st.mails.length - since).filter((m) => m.to === org).map((m) => m.email);

describe("a known company named at another address of its own", () => {
  it("a bank: the address is kept as its contact, on the file", () => {
    const bank = { name: "Warba Bank", country: "KW" };
    COMMANDS.nameBank(st, imp, ID, { ...bank, email: "tf@warbabank.com" });
    const b = orgNamed(bank.name).id;
    COMMANDS.nameBank(st, imp, ID, "qibla");
    // by its own mailbox: the contact already held, nothing added
    const mailbox = at(b, "tf@warbabank.com").map((p) => p.id);
    COMMANDS.nameBank(st, imp, ID, { ...bank, email: "tf@warbabank.com" });
    expect(f().bank).toBe(b);
    expect(at(b, "tf@warbabank.com").map((p) => p.id)).toEqual(mailbox);
    COMMANDS.nameBank(st, imp, ID, "qibla");
    // by its name, at another officer's address: kept, on the file, and the one written to
    const before = st.mails.length;
    COMMANDS.nameBank(st, imp, ID, { ...bank, email: "da@warbabank.com" });
    expect(f().bank).toBe(b);
    expect(Object.values(st.orgs).filter((o) => o.name.en === bank.name)).toHaveLength(1);
    const officer = at(b, "da@warbabank.com");
    expect(officer).toHaveLength(1);
    expect(f().workers?.[b]).toContain(officer[0].id);
    // (a bank that hasn't joined hears from its customer, who sends it the link: never from Sila, notify)
    expect(mailedTo(b, before)).toEqual([]);
    // by its id: the contacts as they were
    const people = Object.values(st.people).filter((p) => p.org === b).length;
    COMMANDS.nameBank(st, imp, ID, "qibla");
    COMMANDS.nameBank(st, imp, ID, b);
    expect(Object.values(st.people).filter((p) => p.org === b)).toHaveLength(people);
  });

  // (a collecting bank named again at another officer's address, or after it declined, is asked afresh: the owner, 23
  // December)
  it("a collecting bank named again at a new officer's address is asked afresh", () => {
    const s = f();
    if (s.payment !== "cad") return;
    const bank = { name: "Warba Bank", country: "KW" };
    COMMANDS.nameBank(st, imp, ID, { ...bank, email: "tf@warbabank.com" });
    const b = orgNamed(bank.name).id;
    f().collecting = { org: b, answer: "declined" } as never;
    COMMANDS.nameBank(st, imp, ID, { ...bank, email: "da@warbabank.com" });
    expect(f().collecting).toBeUndefined();
    // (a bank that hasn't joined is asked through its request link, which its customer sends it: still open)
    expect(st.requests.some((r) => r.to === b && r.state === "open")).toBe(true);
  });

  it("a carrier: the address is kept as its contact, and the file's e-mail to the line goes to it", () => {
    const line = { name: "Arabian Gulf Lines", country: "AE" };
    const id = COMMANDS.createShipment(st, imp2, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-20", eta: "2026-11-10" } as never) as string;
    const s0 = st.shipments.find((x) => x.id === id)!;
    if (s0.awaitingBroker && s0.brokerAskedAt) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    COMMANDS.askLine(st, seller, id, { ...line, email: "docs@agl.example" });
    const c = orgNamed(line.name).id, file = () => st.shipments.find((x) => x.id === id)!;
    expect(mailedTo(c, 0).at(0)).toBe("docs@agl.example");
    // (the line turns it down, and the seller asks it again)
    const declines = () => COMMANDS.declineRequest(st, { org: c, person: `p-${c}` }, id, "Not this sailing");
    // by its own mailbox: nothing added
    const people = Object.values(st.people).filter((p) => p.org === c).length;
    declines();
    COMMANDS.askLine(st, seller, id, { ...line, email: "docs@agl.example" });
    expect(Object.values(st.people).filter((p) => p.org === c)).toHaveLength(people);
    // by its name, at another office's address: kept, on the file, and the one its link goes to
    declines();
    const before = st.mails.length;
    COMMANDS.askLine(st, seller, id, { ...line, email: "dubai@agl.example" });
    expect(Object.values(st.orgs).filter((o) => o.name.en === line.name)).toHaveLength(1);
    const office = at(c, "dubai@agl.example");
    expect(office).toHaveLength(1);
    expect(file().workers?.[c]).toContain(office[0].id);
    expect(mailedTo(c, before)).toEqual(["dubai@agl.example"]);
    // (named again at a third address, the file's e-mails go there alone: the owner, 23 December)
    declines();
    const again = st.mails.length;
    COMMANDS.askLine(st, seller, id, { ...line, email: "jebel@agl.example" });
    expect(file().workers?.[c]).toEqual([at(c, "jebel@agl.example")[0].id]);
    expect(mailedTo(c, again)).toEqual(["jebel@agl.example"]);
  });
});
