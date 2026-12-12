import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { dutyOnFiling, claimsUnmet, dutySaid, sheetDuty } from "@core/filing";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// A duty-free GCC origin claim Sila itself finds not met (audit ASG-05): goods out of the Jebel Ali Free Zone, sold by a
// trader, count as foreign goods (GCC Common Customs Law Arts. 85, 88), so the estimate takes the tariff's rate and the
// importer is no longer told there is no duty.

const NOW = "2026-12-04T08:00:00.000Z";
const TILES = "690721000000";
let st: State;
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "jebel", person: "p-rashid" };
const words = { tx: (en: string) => en, lang: "en" as const, L: (x: { en: string }) => x.en };
/** UAE-origin tiles from Jebel Ali Distribution, with its invoice and its GCC certificate of origin. */
function tiles() {
  const id = COMMANDS.createShipment(st, imp, { country: "AE", from: "AE", exporter: "jebel", currency: "USD", incoterm: "CFR", codes: [TILES], value: 10000, share: true,
    broker: "mirqab", autoRelease: true, mode: "sea", post: "shuwaikh", payment: "open" } as never) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  // (as their sender fills the forms in: the server makes no document up)
  const send = (type: string, entered: Record<string, unknown>) => FORM.submitDocument(st, sup, id, s.checklist.find((i) => i.type === type && !i.doc)!.key, { name: `${type}.pdf`, size: 1000 }, "member", undefined, entered);
  send("PROFORMA", { number: "JAD-PI-26-0041", date: "2026-11-20" });
  send("INV", { number: "JAD-INV-26-0041", date: "2026-11-25" });
  send("COO", { form: "gcc", issuedIn: "AE", number: "MOE-GCC-26-0041", date: "2026-11-26", producer: "jebel",
    issuingBody: "Ministry of Economy, UAE" });
  return s;
}

describe("the duty on goods whose duty-free origin claim isn't met", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW);
    setRates({ USD: 0.307 }, { date: "2026-12-03", source: "Central Bank of Kuwait" }); });

  it("out of a free zone, from a trader: estimated at the tariff's rate, and the importer told the claim isn't met", () => {
    const s = tiles();
    expect([...claimsUnmet(st, s)]).toEqual(["gcc"]);
    const est = sheetDuty(st, s);
    expect(est.each[0]).toMatchObject({ gcc: true, free: false, rate: 5 });
    expect(est.kwd).toBeGreaterThan(0);
    expect(dutyOnFiling(st, s).en).toBe("The duty payment request comes to you on Customs eServices.");
    expect(dutySaid(st, s, words as never)).toMatch(/^About KWD\s[\d,.]+: the duty-free claim isn't met$/);
  });

  it("from a UAE manufacturer outside any free zone: duty-free, as before", () => {
    Object.assign(st.orgs.jebel, { activity: "maker", freeZone: undefined });
    const s = tiles();
    expect(claimsUnmet(st, s).size).toBe(0);
    const est = sheetDuty(st, s);
    expect(est.each[0]).toMatchObject({ gcc: true, free: true, rate: 0 });
    expect(est.kwd).toBe(0);
    expect(dutyOnFiling(st, s).en).toMatch(/^Sila's estimate puts no duty on these goods/);
  });

  it("the file's own answer that the goods leave from a free zone is read, whatever the supplier's record says (OD-76)", () => {
    Object.assign(st.orgs.jebel, { activity: "maker", freeZone: undefined });
    const s = tiles();
    s.origin = { ...s.origin, freeZone: true };
    expect([...claimsUnmet(st, s)]).toEqual(["gcc"]);
  });
});
