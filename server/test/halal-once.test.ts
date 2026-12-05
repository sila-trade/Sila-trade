import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { issuedOnce, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The halal slaughter certificate is issued for one consignment (audit DOP-04): it gives the quantities of the meat it
// certifies, which must match the consignment (PAFN Resolution 6/2023 Art. 23(3)-(4)), so the same certificate on a
// second file of meat is the same paper used twice, as a reused health certificate is. A halal certificate for food made
// with ingredients of animal origin (Art. 26) may be a product's, covering many shipments: not a duplicate.

const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const at = (iso: string) => setEnv({ fabricate: false, now: () => Date.parse(iso) });
const file = (id: string) => st.shipments.find((x) => x.id === id)!;
const open = (code: string) => COMMANDS.createShipment(st, imp, { mode: "sea", country: "BR", post: "shuwaikh", exporter: "ningbo", currency: "USD",
  incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: true } as never) as string;
const halal = (id: string, n = 1) => {
  const it = file(id).checklist.find((i) => i.type === "HALAL" && !i.question)!;
  FORM.submitDocument(st, sup, id, it.key, { name: `halal-${id}-${n}.pdf`, size: 1000 }, "link", undefined, { number: "CDIAL-HS-2026-0441", date: "2026-09-12" });
};
const dup = (id: string) => runChecks(st, file(id)).find((c) => c.key === "duplicate")!;

describe("the halal certificate used on two files", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); at("2026-10-01T08:00:00.000Z"); st = seed("2026-10-01T08:00:00.000Z"); });

  it("of meat, the halal slaughter certificate: the later file is sent back, naming the earlier", () => {
    const first = open("020714000015");
    at("2026-10-02T08:00:00.000Z"); const second = open("020714000015");
    at("2026-10-03T08:00:00.000Z"); halal(first);
    at("2026-10-04T08:00:00.000Z"); halal(second, 2);
    expect(issuedOnce(file(second), "HALAL")).toBe(true);
    const c = dup(second);
    expect(c.state).toBe("fail");
    expect(c.detail.en).toContain(first);
    expect(c.docs).toEqual([file(second).checklist.find((i) => i.type === "HALAL")!.doc]);
    expect(dup(first).state).toBe("pass");
  });

  it("of gelatin, a product's halal certificate: may cover both, no duplicate", () => {
    const first = open("350300100000");
    at("2026-10-02T08:00:00.000Z"); const second = open("350300100000");
    expect(file(first).checklist.some((i) => i.type === "HALAL")).toBe(true);
    at("2026-10-03T08:00:00.000Z"); halal(first);
    at("2026-10-04T08:00:00.000Z"); halal(second, 2);
    expect(issuedOnce(file(second), "HALAL")).toBe(false);
    expect(dup(second).detail.en).not.toContain(first);
  });
});
