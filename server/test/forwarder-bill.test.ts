import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { stillNeeded } from "@core/doc-fields";
import { underHouseBill } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM, formFilled } from "./form";

// Which bill the forwarder issues decides who issues the delivery order (audit t3-08): the forwarder's agent against its
// own house bill, the carrier's agent against the carrier's bill (carriers' practice). Sila took any Kuwaiti forwarder
// for the agent at arrival and any bill it sent for its house bill; the forwarder now says whose it is, and the carrier's
// bill takes the order off the forwarder, the importer's side collecting it or asking the carrier's agent for it.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const by = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const pdf = (tag: string) => ({ name: `${tag}.pdf`, size: 1000, sha256: (++n).toString(16).padStart(64, "0") });
const open = () => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", forwarder: "wafra", currency: "USD", incoterm: "FOB Ningbo",
  codes: ["940542000000"], share: true, payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30",
}) as string;
const bill = (id: string) => file(id).checklist.find((i) => ["BL", "SWB"].includes(i.type))!;
const order = (id: string) => file(id).checklist.find((i) => i.type === "DO")!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("the forwarder says whose transport document it sends", () => {
  it("the form asks it of the file's forwarder, and the server holds it to that", () => {
    const id = open();
    expect([file(id).agent, order(id).owner, bill(id).owner]).toEqual(["wafra", "wafra", "wafra"]);
    const ctx = { type: "SWB" as const, s: file(id), st };
    expect(stillNeeded({ ...ctx, value: {}, by: "wafra" }).map((x) => x.key)).toContain("issuedAs");
    expect(stillNeeded({ ...ctx, value: {}, by: "ningbo" }).map((x) => x.key)).not.toContain("issuedAs");
    const { issuedAs: _, ...without } = formFilled(st, file(id), by("wafra"), "SWB", undefined, { number: "WAF-1" })!;
    expect(() => COMMANDS.submitDocument(st, by("wafra"), id, bill(id).key, pdf("swb"), "member", undefined, without)).toThrow(/house bill or the carrier/);
  });
  it("the carrier's bill: the carrier's agent issues the delivery order, not the forwarder", () => {
    const id = open();
    FORM.submitDocument(st, by("wafra"), id, bill(id).key, pdf("swb"), "member", undefined, { number: "MSKU-1", issuedAs: "line" });
    expect(underHouseBill(st, file(id))).toBe(false);
    expect(file(id).agent).toBeUndefined();
    expect(order(id).owner).not.toBe("wafra");
    expect(st.requests.filter((r) => r.shipment === id && r.to === "wafra" && r.state === "open").flatMap((r) => r.keys)).not.toContain(order(id).key);
  });
  it("its own house bill: its agent issues the order, as before", () => {
    const id = open();
    FORM.submitDocument(st, by("wafra"), id, bill(id).key, pdf("swb"), "member", undefined, { number: "WAF-HB-1", issuedAs: "house" });
    expect(underHouseBill(st, file(id))).toBe(true);
    expect([file(id).agent, order(id).owner]).toEqual(["wafra", "wafra"]);
  });
});
