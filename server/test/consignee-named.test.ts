import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { stillNeeded } from "@core/doc-fields";
import { entryOut } from "@core/entry-rules";
import { withReading } from "@core/form-reading";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// A transport document is recorded as it states its consignee (UCP 600 Arts. 19 to 22), "someone else" included (audit
// t3-03): the reader set "Someone else" for a sea waybill naming another company, the form had no field for the name, and
// signing was refused ("Pick the consignee the document names"); the sender could only misstate the document. "Someone
// else" now opens a field for the name as printed, the document goes in, and the consignee check fails on it, so the
// sender is asked for a corrected document.

const AT = "2026-10-01T09:00:00.000Z";
let st: State, n = 0;
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const pdf = (tag: string) => ({ name: `${tag}.pdf`, size: 1000, sha256: (++n).toString(16).padStart(64, "0") });
const OTHER = "Al-Rayyan Trading Est., Fahaheel";

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("a consignee who is no company on the file, kept by its name", () => {
  it("the form asks the name, and what it sends holds it", () => {
    const form = { number: "SWB-1", consignee: "" };
    expect(stillNeeded({ type: "SWB", value: form }).map((x) => x.key)).toContain("consigneeName");
    const sent = entryOut({ ...form, consigneeName: OTHER }, "SWB");
    expect(sent).toMatchObject({ consigneeName: OTHER });
    expect(sent.consignee).toBeUndefined();
    // (as the server reads what was sent: nothing more to pick)
    expect(stillNeeded({ type: "SWB", value: sent }).map((x) => x.key)).not.toContain("consignee");
    expect(stillNeeded({ type: "SWB", value: entryOut({ number: "SWB-1" }, "SWB") }).map((x) => x.key)).toContain("consignee");
  });
  it("the reader's name for someone else is kept beside the choice", () => {
    const r = withReading({}, { mode: "prefill", entered: { consigneeName: OTHER } }, [{ id: "gulf", name: "Gulf Horizon Trading Co. W.L.L." }], "ningbo");
    expect(r?.entered).toMatchObject({ consignee: "", consigneeName: OTHER });
  });
  it("the sea waybill goes in as it states, the consignee check fails on it, and the corrected copy clears", () => {
    const id = COMMANDS.createShipment(st, imp, {
      mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30",
    }) as string;
    const row = () => file(id).checklist.find((i) => i.type === "BL" || i.type === "SWB")!;
    FORM.submitDocument(st, seller, id, row().key, pdf("swb"), "link", undefined, { number: "SWB-1", consigneeName: OTHER });
    const doc = st.docs[row().doc!];
    expect(doc).toMatchObject({ consigneeName: OTHER });
    expect(doc.consignee).toBeUndefined();
    const check = () => file(id).checks.find((c) => c.key === "consignee");
    expect(check()?.state).toBe("fail");
    FORM.submitDocument(st, seller, id, row().key, pdf("swb2"), "link", undefined, { number: "SWB-1", consignee: "gulf" });
    expect(st.docs[row().doc!].consigneeName).toBeUndefined();
    expect(check()?.state).toBe("pass");
  });
});
