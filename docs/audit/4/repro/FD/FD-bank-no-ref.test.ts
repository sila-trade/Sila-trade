import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// FD audit 4, OO-05: "a bank reference required on every bank act" (bankRef, the owner, 11 December). The collecting
// bank's answer to the collection (accept or decline) goes through with no reference at all. Seed file SF-26-0415,
// Qibla Bank as the importer's bank.
const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const bank = { org: "qibla", person: "p-dalal" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) + 86_400_000 });
  Object.assign(file(), { payment: "cad", collection: "dp", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" }, bankHold: { bank: "qibla" } }); });

describe("FD audit 4: a bank act with no reference of the bank's own", () => {
  for (const accept of [true, false]) it(`the collecting bank ${accept ? "takes on" : "declines"} the collection with no reference`, () => {
    let refused: { code?: string } | undefined;
    try { COMMANDS.answerCollection(st, bank, FILE, accept, "", accept ? "" : "We do not handle this drawer"); } catch (e) { refused = e as { code?: string }; }
    console.log(accept ? "accept" : "decline", "refused:", refused?.code ?? "no", "recorded:", JSON.stringify(file().collecting ?? null));
    expect(refused?.code).toBe("no_bank_ref");
  });
});
