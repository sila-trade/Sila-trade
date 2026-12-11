import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { agencyChecks } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import { runChecks } from "@core/engine";
import { flagsOnFile } from "@core/open";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A health certificate that covers only part of the goods that need it (audit DOP-02): one for 7 of 100 packages
// passed, and one stating no packages was shown to PAFN as covering "all packages". Now only the goods lines that need
// the certificate are totalled against what it states; a shortfall goes back to its sender to adjust and holds nobody
// (the owner, 5 December: per line that needs it, never the whole shipment black and white).

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
const CHICKEN = "020714000015", CLOTH = "520821000000";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => [...file(id).checklist].reverse().find((x) => x.type === t && !x.doc) ?? file(id).checklist.find((x) => x.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, t: string, e: Record<string, unknown>, tag = t, dates?: { etd: string; eta: string }) =>
  COMMANDS.submitDocument(st, sup, id, item(id, t).key, pdf(`${id}-${tag}`), "member", dates ? { dates } : undefined, e as never);
const line = (desc: string, hs: string, packages: number, netKg: number, x: Record<string, unknown> = {}) =>
  ({ desc: { en: desc, ar: desc }, hs, qty: netKg, unit: "kg", unitPrice: 10, value: netKg * 10, netKg, grossKg: netKg + 100, packages, origin: "BR", ...x });
const FOOD = { batch: "B-1", produced: "2026-11-01", expires: "2027-10-01", packSize: "10 kg carton" };
const HC = { number: "HC-1", date: "2026-11-15", issuingBody: "Ministry of Agriculture, Brazil", verifyRef: "X1", produced: "2026-11-01" };

/** A file of frozen chicken, with cotton cloth too where `mixed`: the chicken alone needs the health certificate. */
function opened(mixed: boolean) {
  const id = COMMANDS.createShipment(st, imp, { country: "BR", from: "BR", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: mixed ? [CHICKEN, CLOTH] : [CHICKEN], value: 15000,
    share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as unknown as NewShipment) as string;
  const lines = [line("Frozen chicken cuts", CHICKEN, 100, 1000, FOOD), ...(mixed ? [line("Cotton poplin", CLOTH, 50, 500)] : [])];
  send(id, "INV", { number: "INV-1", date: "2026-11-10", currency: "USD", incoterm: "CFR", total: lines.reduce((t, l) => t + l.value, 0), lines, payBank: "Banco do Brasil", payBic: "BRASBRRJXXX", payAccount: "0001 2345 6789" });
  send(id, "PL", { number: "PL-1", date: "2026-11-10", lines });
  send(id, "BL", { number: `BL-${id}`, date: "2026-11-20", vessel: "MV TEST", voyage: "001", container: "MSKU1234565", packages: mixed ? 150 : 100, grossKg: mixed ? 1700 : 1100, pol: "Santos", polCode: "BRSSZ", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "gulf" },
    "BL", { etd: "2026-11-20T00:00:00.000Z", eta: "2026-12-20T00:00:00.000Z" });
  return id;
}
const cover = (id: string) => runChecks(st, file(id)).find((c) => c.key === "certificate-cover");
const pafn = (id: string) => {
  const org = Object.values(st.orgs).find((o) => o.kind === "agency" && /food/i.test(o.name.en))!;
  return agencyChecks(st, file(id), org).find((c) => c.key === "hc-match")!;
};

describe("the health certificate against the goods that need it", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

  it("flags a certificate for part of the goods, on both desks, back to its sender, holding nobody", () => {
    const id = opened(false);
    send(id, "HEALTH", { ...HC, covers: { batches: ["B-1"], packages: 7, netKg: 50 } });
    const c = cover(id)!;
    expect(c.state).toBe("fail");
    expect(c.detail.en).toMatch(/covers 7 packages; the goods are 100 packages on the packing list/);
    expect(c.detail.en).toMatch(/covers 50 kg net; the goods weigh 1,000 kg net on the packing list/);
    expect(item(id, "HEALTH").state).toBe("needs_correction");
    expect(flagsOnFile(st, file(id)).filter((f) => f.holds)).toEqual([]);
    expect(pafn(id).state).toBe("fail");
    expect(pafn(id).detail.en).toMatch(/covers 7 packages/);
  });

  it("counts only the lines that need it, and names them, where the file has other goods", () => {
    const id = opened(true);
    // (the chicken: 100 packages, 1,000 kg; the cloth's 50 and 500 need no health certificate)
    send(id, "HEALTH", { ...HC, covers: { batches: ["B-1"], packages: 100, netKg: 1000 } });
    expect(cover(id)!.state).toBe("pass");
    expect(cover(id)!.detail.en).toMatch(/enough for the goods that need it/);
    send(id, "HEALTH", { ...HC, number: "HC-2", covers: { batches: ["B-1"], packages: 60, netKg: 1000 } }, "HC2");
    const c = cover(id)!;
    expect(c.state).toBe("fail");
    expect(c.detail.en).toMatch(/covers 60 packages; Frozen chicken cuts, which need it, are 100 packages on the packing list/);
    expect(c.detail.en).not.toMatch(/kg net/);
  });

  it("covers more than shipped: fine (a certificate for the whole lot, shipped in part)", () => {
    const id = opened(false);
    send(id, "HEALTH", { ...HC, covers: { batches: ["B-1"], packages: 300, netKg: 3000 } });
    expect(cover(id)!.state).toBe("pass");
  });

  it("compares a certificate stating only the gross weight with the goods' gross, never their net (audit DOC-007)", () => {
    const id = opened(false);
    // (the chicken: 1,000 kg net, 1,100 kg gross on the packing list)
    send(id, "HEALTH", { ...HC, covers: { batches: ["B-1"], packages: 100, grossKg: 1100 } });
    expect(cover(id)!.state).toBe("pass");
    expect(cover(id)!.detail.en).toMatch(/1,100 kg gross: enough/);
    send(id, "HEALTH", { ...HC, number: "HC-2", covers: { batches: ["B-1"], packages: 100, grossKg: 1050 } }, "HC2");
    expect(cover(id)!.state).toBe("fail");
    expect(cover(id)!.detail.en).toMatch(/covers 1,050 kg gross; the goods weigh 1,100 kg gross on the packing list/);
  });

  it("never says a certificate stating no packages covers all of them", () => {
    const id = opened(false);
    send(id, "HEALTH", { ...HC, covers: { batches: ["B-1"] } });
    expect(cover(id)).toBeUndefined();
    expect(pafn(id).detail.en).toBe("HC-1 · states no packages");
    expect(pafn(id).detail.en).not.toMatch(/all/);
  });
});
