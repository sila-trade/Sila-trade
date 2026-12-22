import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { OPERATOR } from "@core/gov";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// An eBL under a letter of credit is the issuing bank's security: the bank holds it. A bank not on Sila yet can't, and
// a bank doesn't register itself: Sila's team opens its account. The owner's decision 12 (audit t4-04): no block; the
// importer is told at opening; Sila's team invites the bank; the file runs on a paper bill until the bank joins, and is
// back on the eBL once it does, while no bill is issued yet.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sila = { org: "sila", person: "p-mariam" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const open = () => COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["940542000000"], share: true, payment: "lc", billKind: "ebl" }) as string;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("an eBL under a credit with a bank not on Sila (decision 12)", () => {
  it("runs on a paper bill while the bank isn't on Sila, Sila's team asked to invite it, and back on the eBL once it joins", () => {
    const id = open();
    expect(file(id).billKind).toBe("ebl");
    COMMANDS.nameBank(st, imp, id, { name: "Warba Bank", email: "tf@warbabank.com", country: "KW" });
    const s = file(id), bank = s.bank!;
    expect(st.orgs[bank].verified).not.toBe("verified");
    expect(s.billKind).toBe("paper");
    expect(s.eblAwaits).toBe(bank);
    expect(s.events.some((e) => /isn't on Sila yet: the bill is issued on paper/.test(e.action.en))).toBe(true);
    expect(st.notices.some((n) => n.org === OPERATOR && /^Invite Warba Bank/.test(n.title.en))).toBe(true);
    expect(st.notices.some((n) => n.org === "gulf" && /The bill is issued on paper/.test(n.title.en))).toBe(true);
    // Sila's team opens the bank's account: the file is back on the eBL, no bill issued yet
    COMMANDS.addPersonAt(st, sila, bank, { name: "Trade finance desk", email: "tf@warbabank.com" });
    expect(file(id).billKind).toBe("ebl");
    expect(file(id).eblAwaits).toBeUndefined();
  });

  it("stays on the eBL with a bank already on Sila", () => {
    const id = open();
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank" && o.verified === "verified")!;
    COMMANDS.nameBank(st, imp, id, bank.id);
    expect(file(id).billKind).toBe("ebl");
    expect(file(id).eblAwaits).toBeUndefined();
  });
});
