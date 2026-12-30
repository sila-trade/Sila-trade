// The words and rules the Payment page, the statement and the corrections read (billing-words.ts, policy.ts): each
// said for every case it has, so the coverage floor's rules files stay reached (release run 516).
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { amountWords, balanceWords, chargeWords, clientPaysWords, feeWords, fileFeeWords, payWords } from "@core/billing-words";
import { canRecordSurrenderAccepted, canSetPayments, correctionsFor, dischargePosts } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

describe("the payment words, in both languages", () => {
  it("say the amounts to the fils, and every kind of file fee and statement line", () => {
    expect(amountWords(10000).en).toMatch(/KWD 10\.000/);
    expect(payWords(10000).en).toMatch(/^Pay KWD 10\.000/);
    expect(balanceWords(25000).en).toMatch(/25\.000/);
    expect(feeWords(10000, 2).en).not.toBe(feeWords(10000, 0).en);
    expect(fileFeeWords({ kind: "off" })).toBeUndefined();
    for (const f of [{ kind: "free", nth: 1, of: 5 }, { kind: "fee", fee: 10000, balance: 25000 }, { kind: "short", fee: 10000, balance: 0 }, { kind: "code", fee: 10000 }] as const) {
      const w = fileFeeWords(f)!;
      expect(w.en.length && w.ar.length).toBeTruthy();
    }
    const lines = [chargeWords({ orgs: {} }, { kind: "free", shipment: "SF-1" }), chargeWords({ orgs: {} }, { kind: "file", shipment: "SF-1" }), chargeWords({ orgs: {} }, { kind: "code", shipment: "SF-1" }),
      chargeWords({ orgs: {} }, { kind: "topup", pay: { method: "knet", ref: "R1" } }), chargeWords({ orgs: {} }, { kind: "topup", pay: { method: "card", ref: "R2" } }),
      chargeWords({ orgs: {} }, { kind: "topup", pay: { method: "card", ref: "R3", gateway: "sim" } })];
    expect(new Set(lines.map((l) => l.en)).size).toBe(lines.length);
    expect(lines[2].en).toMatch(/code/);
    expect(clientPaysWords(st, "gulf").en.length).toBeGreaterThan(0);
  });
});

describe("the rules behind the admin's switch and the corrections", () => {
  it("only Sila's admin switches payments, and only for a company that pays for files", () => {
    const admin = { org: "sila", person: Object.values(st.people).find((p) => p.org === "sila" && !p.left)!.id };
    expect(canSetPayments(st, admin, { kind: "trading" })).toBe(true);
    expect(canSetPayments(st, admin, { kind: "broker" })).toBe(true);
    expect(canSetPayments(st, admin, { kind: "customs" })).toBe(false);
    expect(canSetPayments(st, { org: "gulf", person: "p-fatima" }, { kind: "trading" })).toBe(false);
  });
  it("the corrections a party may make are listed for every file, and the ports of discharge exclude the file's own", () => {
    for (const s of st.shipments) {
      for (const org of [s.importer, s.broker].filter((x): x is string => !!x)) {
        const p = Object.values(st.people).find((x) => x.org === org);
        if (p) expect(Array.isArray(correctionsFor(st, s, { org, person: p.id }))).toBe(true);
      }
      expect(dischargePosts(s)).not.toContain(s.post);
    }
  });
  it("the carrier's acceptance of a surrender is recorded only by the holder that surrendered it, from the carrier's own system", () => {
    const imp = { org: "gulf", person: "p-fatima" };
    const ebl = (over: object) => ({ ebl: { state: "surrendering", holder: "gulf", dcsa: { api: true }, ...over } });
    expect(canRecordSurrenderAccepted(st, imp, ebl({}))).toBe(true);
    expect(canRecordSurrenderAccepted(st, imp, ebl({ holder: "dhow" }))).toBe(false);
    expect(canRecordSurrenderAccepted(st, imp, ebl({ dcsa: {} }))).toBe(false);
    expect(canRecordSurrenderAccepted(st, imp, ebl({ state: "held" }))).toBe(false);
  });
});
