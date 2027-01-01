import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { accountOf, fileFee, freeLeft, topUp } from "@core/billing";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { simGateway } from "../src/pay/sim";

// What an importer pays Sila (audit R7; OD-42, the owner: KD 10 per shipment file from 10 December, the first 3 free, no refund): each
// file charged once as it is set up, from the company's balance; a payment through the gateway added to it once, however
// often it is reported; nothing at all while the deployment doesn't charge.

const AT = "2026-12-09T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const open = () => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-12-20", eta: "2027-01-10",
} as NewShipment) as string;
const pay = (ref: string, amount: number) => COMMANDS.toppedUp(st, null, "gulf", { ref, amount, method: "knet", receipt: `R-${ref}`, by: "p-fatima" });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("billing per shipment file (audit R7)", () => {
  it("off: every file free, nothing recorded", () => {
    open(); open(); open(); open();
    expect(st.orgs.gulf.billing).toBeUndefined();
    expect(st.charges ?? []).toEqual([]);
    expect(fileFee(st, "gulf")).toEqual({ kind: "off" });
  });

  it("the first three free, the fourth refused until the balance covers the fee, then taken from it once", () => {
    setEnv({ billing: { fee: 25000, free: 3 } });
    expect(freeLeft(st, "gulf")).toBe(3);
    const ids = [open(), open(), open()];
    expect(accountOf(st.orgs.gulf)).toEqual({ files: 3, balance: 0 });
    expect(st.charges!.map((c) => [c.id, c.kind, c.amount])).toEqual(ids.reverse().map((id) => [`FEE-${id}`, "free", 0]));
    expect(() => open()).toThrow(expect.objectContaining({ code: "payment_needed" }));
    pay("chg_TS01aaaa", 10000);
    expect(() => open()).toThrow(expect.objectContaining({ code: "payment_needed" }));
    pay("chg_TS02bbbb", 20000);
    expect(accountOf(st.orgs.gulf).balance).toBe(30000);
    const fourth = open();
    expect(accountOf(st.orgs.gulf)).toEqual({ files: 4, balance: 5000 });
    expect(st.charges![0]).toMatchObject({ id: `FEE-${fourth}`, org: "gulf", kind: "file", amount: -25000, balance: 5000, shipment: fourth });
    expect(st.charges!.filter((c) => c.kind === "topup").map((c) => c.pay)).toEqual([
      { gateway: "tap", ref: "chg_TS02bbbb", method: "knet", receipt: "R-chg_TS02bbbb" }, { gateway: "tap", ref: "chg_TS01aaaa", method: "knet", receipt: "R-chg_TS01aaaa" }]);
  });

  it("a payment added once, however often the gateway reports it", () => {
    setEnv({ billing: { fee: 25000, free: 3 } });
    pay("chg_TS03cccc", 25000); pay("chg_TS03cccc", 25000);
    expect(accountOf(st.orgs.gulf).balance).toBe(25000);
    expect(st.charges!.filter((c) => c.id === "PAY-chg_TS03cccc")).toHaveLength(1);
    expect(() => pay("chg_TS04dddd", 0)).toThrow(expect.objectContaining({ code: "bad_amount" }));
  });

  it("a payment made in the simulation recorded as the simulation's, never as Tap's", () => {
    setEnv({ billing: { fee: 25000, free: 3 } });
    pay("SIM_0a1b2c3d4e5f6a7b8c", 25000);
    expect(st.charges![0].pay).toMatchObject({ gateway: "sim", ref: "SIM_0a1b2c3d4e5f6a7b8c" });
  });
});

describe("who pays for a file: whoever opens it, the importer or its broker (the owner, 22 December)", () => {
  it("a broker's files for a client off Sila are the broker's: three free, the fourth waits for its balance, the client's untouched", () => {
    setEnv({ billing: { fee: 10000, free: 3 } });
    const broker = { org: "mirqab", person: "p-mona" };
    const client = COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading Co.", cr: "CR 561207", licence: "IL-2026-561207", address: "Block 2, Street 21, Shuwaikh", customsCode: "118734",
      authorization: { no: "TF-2026/311", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }) as string;
    const { exporter: _e, broker: _b, ...rest } = { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-12-20", eta: "2027-01-10" } as NewShipment;
    const ids = [1, 2, 3].map(() => COMMANDS.createShipment(st, broker, { ...rest, importer: client } as NewShipment) as string);
    expect(ids.every(Boolean)).toBe(true);
    expect(st.orgs.mirqab.billing).toMatchObject({ files: 3, balance: 0 });
    expect((st.charges ?? []).filter((c) => c.org === "mirqab").map((c) => c.kind)).toEqual(["free", "free", "free"]);
    expect(() => COMMANDS.createShipment(st, broker, { ...rest, importer: client } as NewShipment)).toThrow(expect.objectContaining({ code: "payment_needed" }));
    topUp(st, "mirqab", { ref: "SIM_brokerpays0001", amount: 10000, method: "knet" }, "2026-10-02T09:00:00.000Z");
    expect(COMMANDS.createShipment(st, broker, { ...rest, importer: client } as NewShipment)).toBeTruthy();
    expect(st.orgs.mirqab.billing).toMatchObject({ files: 4, balance: 0 });
    expect((st.charges ?? []).filter((c) => c.org === client)).toEqual([]);
    expect(fileFee(st, undefined)).toEqual({ kind: "off" });
  });

  it("a broker's file for a client on Sila is the client's: one of its free files", () => {
    setEnv({ billing: { fee: 10000, free: 3 } });
    open();
    expect(accountOf(st.orgs.gulf)).toEqual({ files: 1, balance: 0 });
    expect(st.orgs.mirqab.billing).toBeUndefined();
  });
});

describe("the payment simulation (the owner, 10 December)", () => {
  it("ends once, only for the person who started it, and is read back as it ended", async () => {
    const g = simGateway();
    const { id, url } = await g.start({ amount: 25000, org: "gulf", person: "p-fatima", method: "knet", back: "/trade/settings/",
      payer: { name: "Fatima Al-Mutawa", email: "fatima@gulfhorizon.example.com" }, lang: "en", description: "Sila balance" }, { redirect: "", notify: "" });
    expect(url).toBe(`/pay/simulated/?id=${id}`);
    expect(g.peek(id, "p-yousef")).toBeUndefined();
    expect(g.peek(id, "p-fatima")).toEqual({ amount: 25000, method: "knet", back: "/trade/settings/" });
    expect((await g.read(id)).state).toBe("pending");
    expect(g.end(id, "p-yousef", true)).toBe(false);
    expect(g.end(id, "p-fatima", true)).toBe(true);
    expect(g.end(id, "p-fatima", false)).toBe(false);
    expect(await g.read(id)).toMatchObject({ state: "paid", amount: 25000, org: "gulf", person: "p-fatima", receipt: "SIMULATED" });
    expect((await g.read("SIM_unknown")).state).toBe("failed");
  });
});

describe("the payment step: five free files, a code, payments off by Sila's admin (the owner, 24 December 2026)", () => {
  const openWith = (code?: string) => COMMANDS.createShipment(st, imp, {
    mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-12-20", eta: "2027-01-10", ...(code ? { code } : {}),
  } as NewShipment) as string;
  const admin = () => ({ org: "sila", person: Object.values(st.people).find((p) => p.org === "sila" && !p.left)!.id });
  it("five free files per company, then the fee", () => {
    setEnv({ billing: { fee: 10000, free: 5 }, billingCode: "1377" });
    for (let i = 0; i < 5; i++) openWith();
    expect(accountOf(st.orgs.gulf).files).toBe(5);
    expect(() => openWith()).toThrow(expect.objectContaining({ code: "payment_needed" }));
  });
  it("the code opens one file without its fee, recorded as such; the next file asks again", () => {
    setEnv({ billing: { fee: 10000, free: 0 }, billingCode: "1377" });
    const id = openWith("1377");
    expect(st.charges![0]).toMatchObject({ id: `FEE-${id}`, kind: "code", amount: 0 });
    expect(() => openWith()).toThrow(expect.objectContaining({ code: "payment_needed" }));
  });
  it("a wrong code is refused, saying so", () => {
    setEnv({ billing: { fee: 10000, free: 0 }, billingCode: "1377" });
    expect(() => openWith("1234")).toThrow(expect.objectContaining({ code: "bad_code" }));
  });
  it("payments off for a company: its files open free and uncounted, until switched on again", () => {
    setEnv({ billing: { fee: 10000, free: 0 }, billingCode: "1377" });
    expect(() => COMMANDS.setPayments(st, imp, "gulf", false)).toThrow();
    COMMANDS.setPayments(st, admin(), "gulf", false);
    expect(fileFee(st, "gulf")).toEqual({ kind: "off" });
    openWith(); openWith();
    expect(accountOf(st.orgs.gulf).files).toBe(0);
    COMMANDS.setPayments(st, admin(), "gulf", true);
    expect(() => openWith()).toThrow(expect.objectContaining({ code: "payment_needed" }));
  });
});
