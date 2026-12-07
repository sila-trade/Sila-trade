import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { itemFor } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// The credits (audit R4.3): a bank's own document is the bank's to put on the file (ACT-001).

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0418";
const imp = { org: "gulf", person: "p-fatima" }, clerk = { org: "mirqab", person: "p-mona" };
const BANK = { name: "Burgan Bank", email: "tf@burgan.example", country: "KW" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const credit = () => file().checklist.find((i) => i.type === "LC")!;
const LC = { number: "LC-26-0001", date: "2026-09-30", currency: "USD", total: 10000, latestShipment: "2026-11-10", validUntil: "2026-12-10" };
beforeEach(() => {
  resetEnv(); st = seed(AT); setEnv({ fabricate: false });
  const s = file();
  s.payment = "lc";
  s.checklist.push(itemFor(st.rules.find((r) => r.id === "P-LC")!, s));
  const sent = s.checklist.find((i) => i.doc && i.type !== "MANDATE")!.doc!;
  COMMANDS.nameBank(st, imp, FILE, BANK);
  COMMANDS.shareWithBank(st, imp, FILE, BANK, [sent], [credit().key]);
});
const add = (a: { org: string; person: string }) => () => FORM.submitDocument(st, a, FILE, credit().key, { name: "lc.pdf", size: 1000 }, "member", undefined, LC);

describe("a bank's own document", () => {
  it("the broker never adds the credit in the issuing bank's place (ACT-001)", () => {
    expect(add(clerk)).toThrow(expect.objectContaining({ code: "not_yours" }));
  });

  it("the importer adds it only while the bank works outside Sila", () => {
    const bank = credit().owner!;
    // the bank joined: it opened its request
    st.orgs[bank].member = true;
    expect(add(imp)).toThrow(expect.objectContaining({ code: "not_yours" }));
    st.orgs[bank].member = false;
    for (const r of st.requests) if (r.to === bank) delete (r as { opened?: unknown }).opened;
    expect(add(imp)).not.toThrow();
  });
});
