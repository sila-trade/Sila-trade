import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered } from "@core/actions";
import { orderBill } from "@core/engine";
import { withReading } from "@core/form-reading";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// A bill of lading's notify party (audit 228 KDT-01): a bill to order that reaches the importer by endorsement names it,
// the holder of the import licence, as its notify party; one naming someone else warns that the bill names no holder of
// the licence. Held over every kind of bill, how it is made out, its consignee and its notify party.

const AT = "2026-10-01T09:00:00.000Z";
let st: State, n = 0;
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
const pdf = () => ({ name: "bill.pdf", size: 1000, sha256: (++n).toString(16).padStart(64, "0") });
const OTHER = "Al-Rayyan Trading Est., Fahaheel";

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("a bill's notify party, over every case", () => {
  it("warns exactly where a bill to order, to someone other than the importer, notifies someone else", () => {
    for (const billKind of ["paper", "swb"] as const)
      for (const madeOut of ["to_order", "straight"] as const)
        for (const consignee of ["gulf", "ningbo", ""])
          for (const notify of [undefined, "gulf", "mirqab", ""]) {
            const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
              codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind, etd: "2026-10-10", eta: "2026-10-30" }) as string;
            const s = st.shipments.find((x) => x.id === id)!, row = s.checklist.find((i) => i.type === "BL" || i.type === "SWB")!;
            FORM.submitDocument(st, seller, id, row.key, pdf(), "link", undefined, { number: `B-${n}`, ...(row.type === "BL" ? { madeOut } : {}),
              ...(consignee ? { consignee } : { consigneeName: OTHER }), ...(notify === undefined ? {} : notify ? { notify } : { notifyName: OTHER }) } as Entered);
            const tr = st.docs[s.checklist.find((i) => i.key === row.key)!.doc!];
            const at = `${billKind} ${madeOut} ${consignee || "other"} ${notify ?? "-"}`;
            const warns = orderBill(tr, s) && consignee !== "gulf" && notify !== undefined && notify !== "gulf";
            expect(s.checks.find((c) => c.key === "notify")?.state, at).toBe(warns ? "warn" : undefined);
          }
  });
  it("the reader's notify party lands as the company on the file it names, or someone else by its name", () => {
    const parties = [{ id: "gulf", name: "Gulf Horizon Trading Co. W.L.L." }];
    expect(withReading({}, { mode: "prefill", entered: { notifyName: "Gulf Horizon Trading Co. W.L.L." } }, parties, "ningbo")?.entered).toMatchObject({ notify: "gulf" });
    expect(withReading({}, { mode: "prefill", entered: { notifyName: OTHER } }, parties, "ningbo")?.entered).toMatchObject({ notify: "", notifyName: OTHER });
  });
});
