import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit LW-07, its proof test moved here) UN Security Council Res. 1483 (2003) para. 7 binds every Member State to prohibit trade in Iraqi cultural
// property illegally removed since 6 August 1990 (and items reasonably suspected of it); Res. 2199 (2015) para. 17 does
// the same for Syrian cultural property removed since 15 March 2011. A file of antiquities or collectors' pieces of
// archaeological interest (97.05, 97.06) of Iraqi or Syrian origin shows nothing of either: no condition, no ban.
// Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });
const open = (code: string, country: string) => COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country, post: "abdali", exporter: "ningbo", currency: "USD", incoterm: "DAP Abdali", codes: [code], payment: "open", share: false } as never) as string;
const said = (id: string) => runChecks(st, st.shipments.find((s) => s.id === id)!).filter((c) => c.key === "conditions" || c.ban).map((c) => c.detail.en).join(" ");

describe("LW-07 cultural property of Iraq and Syria", () => {
  it("an archaeological collectors' piece of Iraqi origin names the UN's prohibition (Res. 1483 (2003))", () => {
    expect(said(open("970510000000", "IQ"))).toMatch(/1483/);
  });
  it("an antique over 250 years old of Syrian origin names the UN's prohibition (Res. 2199 (2015))", () => {
    expect(said(open("970610000000", "SY"))).toMatch(/2199/);
  });
});
