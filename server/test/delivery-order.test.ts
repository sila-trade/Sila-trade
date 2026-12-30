import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { stillNeeded } from "@core/doc-fields";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The delivery order tied to the file (audit DCT-05): it names the transport document it releases the goods under, the
// party it releases them to and, by sea, the containers; an order for another bill, another consignee or containers the
// bill doesn't carry is sent back to its issuer.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const FILE = "SF-26-0412";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const orderRow = () => file().checklist.find((i) => i.type === "DO")!;
const billRow = () => file().checklist.find((i) => ["BL", "SWB", "AWB"].includes(i.type))!;
const bill = () => st.docs[billRow().doc!];
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
const by = () => actor(orderRow().owner);
const send = (entered: Record<string, unknown>) => FORM.submitDocument(st, by(), FILE, orderRow().key, { name: "do.pdf", size: 1000 }, "link", undefined, { number: "GMA-DO-26-0412", date: "2026-09-30", ...entered });
const check = () => runChecks(st, file()).find((c) => c.key === "delivery-order");

describe("the delivery order", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => {
    resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    file().eta = new Date(Date.parse(AT) - DAY).toISOString();
    // the file's bill of lading, as its carrier issued it
    if (!billRow().doc) FORM.submitDocument(st, actor(billRow().owner), FILE, billRow().key, { name: "bl.pdf", size: 1000 }, "link", undefined, { number: "COSU6123456780", date: "2026-09-20", consignee: file().importer });
  });

  it("asks the transport document it releases the goods under", () => {
    expect(stillNeeded({ type: "DO", value: { number: "GMA-DO-1", date: "2026-09-30" } }).map((x) => x.key)).toContain("releases");
    expect(() => COMMANDS.submitDocument(st, by(), FILE, orderRow().key, { name: "do.pdf", size: 1000 }, "link", undefined, { number: "GMA-DO-1", date: "2026-09-30" }))
      .toThrow("Enter the number of the transport document the order releases the goods under.");
  });

  it("naming the file's bill, however it is typed, and made out to the importer: matches", () => {
    const no = bill().number;
    send({ releases: ` ${no.toLowerCase()} `, consignee: file().importer });
    expect(check()).toMatchObject({ state: "pass", detail: { en: `Delivery order GMA-DO-26-0412 releases the goods under the bill of lading ${no}` } });
  });

  it("naming another bill: sent back", () => {
    send({ releases: "COSU9999999990", consignee: file().importer });
    const c = check()!;
    expect(c.state).toBe("fail");
    expect(c.detail.en).toBe(`Delivery order GMA-DO-26-0412 names the bill of lading COSU9999999990; the file's is ${bill().number}`);
    expect(c.detail.ar).toContain("COSU9999999990");
    expect(c.docs).toEqual([orderRow().doc]);
  });

  it("made out to another company: sent back", () => {
    send({ releases: bill().number, consignee: "sahara" });
    expect(check()?.state).toBe("fail");
    expect(check()?.detail.en).toContain("is made out to");
    expect(check()?.detail.en).toContain("not to the importer or a party acting for it");
  });

  // (said, never sent back: audit 228 KDT-08, the owner)
  it("releasing a container the bill doesn't carry: said", () => {
    file().refs.container = "CSQU3054383";
    send({ releases: bill().number, container: "CSQU3054383, MSKU1234565" });
    expect(check()?.state).toBe("warn");
    expect(check()?.detail.en).toContain("releases MSKU1234565, not on the bill of lading");
  });
});
