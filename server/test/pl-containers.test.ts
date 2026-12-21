import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { agencyChecks } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A food packing list must give the contents of each container where the consignment fills more than one (PAFN
// Resolution 6/2023 Art. 18(6)), and each item's package size (Art. 15). Neither was carried (audit DOC-008).

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
const CHICKEN = "020714000015";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => [...file(id).checklist].reverse().find((x) => x.type === t && !x.doc) ?? file(id).checklist.find((x) => x.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, t: string, e: Record<string, unknown>, tag = t, dates?: { etd: string; eta: string }) =>
  COMMANDS.submitDocument(st, sup, id, item(id, t).key, pdf(`${id}-${tag}`), "member", dates ? { dates } : undefined, e as never);
const line = (desc: string, hs: string, packages: number, netKg: number, x: Record<string, unknown> = {}) =>
  ({ desc: { en: desc, ar: desc }, hs, qty: netKg, unit: "kg", unitPrice: 10, value: netKg * 10, netKg, grossKg: netKg + 100, packages, origin: "BR", ...x });
const FOOD = { batch: "B-1", produced: "2026-11-01", expires: "2027-10-01", packSize: "10 kg carton" };

/** A file of frozen chicken in two containers, its packing list's lines as given. */
function opened(lines: ReturnType<typeof line>[]) {
  const id = COMMANDS.createShipment(st, imp, { country: "BR", from: "BR", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: [CHICKEN], value: 20000,
    share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as unknown as NewShipment) as string;
  send(id, "INV", { number: "INV-1", date: "2026-11-10", currency: "USD", incoterm: "CFR", total: lines.reduce((t, l) => t + l.value, 0), lines, payBank: "Banco do Brasil", payBic: "BRASBRRJXXX", payAccount: "0001 2345 6789" });
  send(id, "BL", { number: `BL-${id}`, date: "2026-11-20", vessel: "MV TEST", voyage: "001", container: "MSKU1234565, TGHU1234560", packages: 200, grossKg: 2200, pol: "Santos", polCode: "BRSSZ", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "gulf" },
    "BL", { etd: "2026-11-20T00:00:00.000Z", eta: "2026-12-20T00:00:00.000Z" });
  file(id).refs.container = "MSKU1234565, TGHU1234560";
  send(id, "PL", { number: "PL-1", date: "2026-11-10", lines });
  return id;
}
const pafn = (id: string) => {
  const org = Object.values(st.orgs).find((o) => o.kind === "agency" && /food/i.test(o.name.en))!;
  return agencyChecks(st, file(id), org).find((c) => c.key === "pl-containers");
};

describe("a food packing list names the container of each item where there is more than one (audit DOC-008)", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

  it("flags items with no container, or one not on the file, back to the packing list", () => {
    const id = opened([line("Frozen chicken cuts", CHICKEN, 100, 1000, FOOD), line("Frozen chicken wings", CHICKEN, 100, 1000, { ...FOOD, batch: "B-2", container: "XXXU0000000" })]);
    const c = pafn(id)!;
    expect(c.state).toBe("fail");
    expect(c.doc).toBe("PL");
    // (each item by its place on the packing list and the tariff's name for its goods, never as typed: G3)
    expect(c.detail.en).toMatch(/named for item 1, Frozen .+ and item 2, Frozen /);
  });

  it("passes when each item names its container, and asks nothing of a file in one container", () => {
    const id = opened([line("Frozen chicken cuts", CHICKEN, 100, 1000, { ...FOOD, container: "MSKU 123456-5", packSize: "10 x 1 kg" }), line("Frozen chicken wings", CHICKEN, 100, 1000, { ...FOOD, batch: "B-2", container: "TGHU1234560" })]);
    expect(pafn(id)!.state).toBe("pass");
    expect(pafn(id)!.detail.en).toMatch(/MSKU1234565/);
    expect(file(id).docs.map((d) => st.docs[d]).find((d) => d?.type === "PL")?.lines?.[0].packSize).toBe("10 x 1 kg");
    file(id).refs.container = "MSKU1234565";
    expect(pafn(id)).toBeUndefined();
  });
});
