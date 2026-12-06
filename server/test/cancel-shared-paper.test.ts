import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file cancelled or deleted (audit CR12-001): every other live file carrying one of its papers is checked again,
// another importer's too, whose duplicate check never names the file it found the paper on.

const AT = "2026-10-01T09:00:00.000Z";
const seller = { org: "ningbo", person: "p-chen" };
const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح" }, unit: "PCE", origin: "CN" };
let st: State, t = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const open = (org: string, person: string) => COMMANDS.createShipment(st, { org, person }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["940542000000"], share: true, payment: "open", billKind: "swb" }) as string;
const invoice = (id: string, number: string) => FORM.submitDocument(st, seller, id, file(id).checklist.find((i) => i.type === "INV")!.key, { name: `${id}.pdf`, size: 1000 }, "link", undefined,
  { number, currency: "USD", incoterm: "CIF Shuwaikh", total: 1000, lines: [{ ...lamps, qty: 100, unitPrice: 10, value: 1000, netKg: 90, grossKg: 100, packages: 10 }] });
const dup = (id: string) => file(id).checks!.find((c) => c.key === "duplicate")!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); t = Date.parse(AT); setEnv({ fabricate: false, now: () => (t += 60_000) }); st = seed(AT); });

describe("a file going, the files sharing its papers", () => {
  it("another importer's earlier file cancelled: the later file's duplicate check clears", () => {
    const theirs = open("dhow", "p-saud"), mine = open("gulf", "p-fatima");
    invoice(theirs, "NEL-26-7001");
    invoice(mine, "NEL-26-7001");
    expect(dup(mine)).toMatchObject({ state: "fail", detail: { en: "Invoice NEL-26-7001 is also on another importer's file" } });
    COMMANDS.cancelShipment(st, { org: "dhow", person: "p-saud" }, theirs, "Not ordered");
    expect(dup(mine).state).toBe("pass");
  });

  it("another importer's earlier file deleted: the same", () => {
    const theirs = open("dhow", "p-saud"), mine = open("gulf", "p-fatima");
    invoice(theirs, "NEL-26-7002");
    invoice(mine, "NEL-26-7002");
    expect(dup(mine).state).toBe("fail");
    COMMANDS.deleteShipment(st, { org: "dhow", person: "p-saud" }, theirs);
    expect(dup(mine).state).toBe("pass");
  });
});
