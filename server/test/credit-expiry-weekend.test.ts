import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { creditOf, presentBy } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { creditStands } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Audit FL-06, its proof test moved here. What was wrong: a credit expiring on Kuwait's weekend is extended to the next banking day (UCP 600 Art. 29(a)) only when it
// names no bank it is available with: "Any bank", or the issuing bank itself, keeps the Friday (bank.ts lastDayOf), though
// Sila presents to the issuing bank in Kuwait. Reopens DEF-006 and INT-002 for these credits.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
function issued(availableWith: string) {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "paper" }) as string;
  COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
  COMMANDS.answerOrder(st, supplier, id, true);
  FORM.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pf" + id), "link", undefined, { number: "PI-1", currency: "USD", total: 30000 });
  COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [item(id, "PROFORMA").doc!], [item(id, "LC").key]);
  const bank = file(id).bank!, desk = { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id };
  // expires Friday 8 January 2027: Kuwait's banks are closed, the next banking day is Sunday 10 January
  FORM.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc" + id), "link", undefined, { number: "LC-77-1", date: "2026-10-01", currency: "USD", total: 30000,
    latestShipment: "2026-12-20", validUntil: "2027-01-08", availableWith });
  return id;
}
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

describe("FL-06: the expiry on a closed day moves to the next banking day whatever bank the credit is available with", () => {
  for (const avail of ["Any bank", "Sila Test Bank"]) it(`available with ${avail}`, () => {
    const id = issued(avail);
    expect(creditOf(st, file(id))?.availableWith).toBe(avail);
    expect(presentBy(st, file(id))?.slice(0, 10)).toBe("2027-01-10");
    now = Date.parse("2027-01-09T09:00:00.000Z"); // Saturday: the credit still stands
    expect(creditStands(st, file(id))).toBe(true);
  });
});
