import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { fileBlockers } from "@core/procedure";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A full ban published after the declaration is approved or filed (audit HRD-03). The goods are still not released, so
// the ban reaches the file as it reaches one still open: its history and its parties hear it, the broker can't record
// the filing, and no one marks the goods released while the ban stands. A full prohibition blocks (the owner, 5 December).

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const broker = () => ({ org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab" && !p.left)!.id });
/** Raw poultry from Portugal, its declaration at `state` with its broker. */
function poultry(state: "approved" | "filed") {
  const id = COMMANDS.createShipment(st, importer, { mode: "sea", country: "PT", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    payment: "open", billKind: "swb", share: true, codes: ["020714000015"], broker: "mirqab" } as never) as string;
  const s = file(id);
  s.broker = "mirqab"; s.declaration.state = state;
  if (state === "filed") Object.assign(s.declaration, { tempNo: "TD-26-118842", filedAt: "2026-10-01T08:00:00.000Z" });
  s.eta = "2026-09-30T09:00:00.000Z";
  return id;
}
const ban = () => COMMANDS.publishBan(st, reviewer, { body: "pafn", issuer: "moci", instrument: "Administrative Decision", ref: "138/2026", issued: "2026-10-01T08:30:00+03:00",
  product: { en: "Poultry meat, its products and table eggs", ar: "لحوم الدواجن ومنتجاتها وبيض المائدة" },
  hazard: { en: "highly pathogenic avian influenza", ar: "إنفلونزا الطيور شديدة الضراوة" }, hs: ["0207"], countries: ["PT"] });

describe("a ban published after the declaration is approved or filed", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

  it("approved: the file and its importer hear it, and the filing can't be recorded", () => {
    const id = poultry("approved");
    ban();
    expect(file(id).events.some((e) => e.action.en.startsWith("MOCI 138/2026"))).toBe(true);
    expect(st.notices.some((n) => n.org === "gulf" && n.title.en.includes("MOCI circular 138/2026"))).toBe(true);
    expect(fileBlockers(st, file(id), broker(), "TD-26-118842").some((b) => b.code === "plain_error")).toBe(true);
    expect(() => COMMANDS.recordFiled(st, broker(), id, "TD-26-118842")).toThrow("MOCI 138/2026");
    expect(file(id).declaration.state).toBe("approved");
  });

  it("filed: the goods can't be marked released while the ban stands", () => {
    const id = poultry("filed");
    ban();
    expect(file(id).events.some((e) => e.action.en.startsWith("MOCI 138/2026"))).toBe(true);
    expect(() => COMMANDS.recordRelease(st, importer, id)).toThrow("MOCI 138/2026");
    expect(file(id).declaration.release).toBeUndefined();
  });

  it("filed, no ban on the goods: released as before", () => {
    const id = poultry("filed");
    COMMANDS.recordRelease(st, importer, id);
    expect(file(id).declaration.release).toBeDefined();
  });
});
