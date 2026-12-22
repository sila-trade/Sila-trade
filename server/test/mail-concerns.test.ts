import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, noteWork } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// A file's e-mails go only to the people the shipment concerns (the owner's decision 5, 21 December: "No company-wide
// mail, no spam"; final audit FB-03, reopening t8-09): at a company, the people who worked the file in Sila; where no one
// there has yet, its admins (a brokerage: the people its admin assigned the client to). Everyone else reads it on the
// desk and in the morning's e-mail.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const NEW = { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", payment: "advance", billKind: "paper", share: false, codes: ["940330100000"] } as Parameters<typeof COMMANDS.createShipment>[2];
const mailsFrom = (n: number) => st.mails.slice(0, st.mails.length - n);
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("a file's e-mails, to the people the shipment concerns (FB-03)", () => {
  it("the supplier's order goes to its admin, not to everyone at the supplier", () => {
    const people = Object.values(st.people).filter((p) => p.org === "ningbo" && !p.left && p.email);
    expect(people.length).toBeGreaterThan(1);
    const n = st.mails.length;
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, NEW) as string;
    const to = mailsFrom(n).filter((m) => m.to === "ningbo" && m.shipment === id).map((m) => m.person);
    expect(to.length).toBeGreaterThan(0);
    expect(to.every((p) => st.people[p!].admin)).toBe(true);
  });
  it("a file the broker opened for its client reaches the client's admin; once a colleague works it, that colleague", () => {
    const n = st.mails.length;
    const id = COMMANDS.createShipment(st, { org: "mirqab", person: "p-khalid" }, { ...NEW, importer: "gulf" }) as string;
    noteWork(st, { org: "mirqab", person: "p-khalid" }, [id]);
    const first = mailsFrom(n).filter((m) => m.to === "gulf" && m.shipment === id).map((m) => m.person);
    expect(first).toEqual(["p-fatima"]);
    // the importer's clerk works the file; the next e-mail about it to the importer is theirs
    noteWork(st, { org: "gulf", person: "p-yousef" }, [id]);
    const m = st.mails.length;
    COMMANDS.sendMessage(st, { org: "mirqab", person: "p-khalid" }, "gulf", { en: "Please check the invoice", ar: "يرجى مراجعة الفاتورة" }, id);
    const next = mailsFrom(m).filter((x) => x.to === "gulf" && x.shipment === id).map((x) => x.person);
    expect(next).toEqual(["p-yousef"]);
  });
});

describe("news of the company itself, with no file (FB-09)", () => {
  it("a paper running out is told to the company's admins, not to everyone there", () => {
    const papers = Object.values(st.docs).filter((d) => d.submittedBy === "gulf" && !d.shipment && d.validUntil).map((d) => d.validUntil!).sort();
    expect(papers.length).toBeGreaterThan(0);
    // (the round a month before the first of them runs out)
    setEnv({ now: () => Date.parse(papers[0]) - 20 * 86_400_000 });
    const n = st.mails.length;
    COMMANDS.remindDue(st, { org: "sila", person: "p-mariam" });
    const to = mailsFrom(n).filter((m) => m.to === "gulf" && !m.shipment).map((m) => m.person);
    expect(to.length).toBeGreaterThan(0);
    expect([...new Set(to)]).toEqual(["p-fatima"]);
  });
});
