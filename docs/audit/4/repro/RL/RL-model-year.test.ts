// Audit 4, RL: the car's model year against its tariff line (engine.ts modelYears). The tariff splits by model year
// 8703.21.1/.3, 8703.22.1/.3 AND 8703.23.1/.3 and 8703.24.1/.3 (the GCC tariff's whole names, kw-tariff.json "names").
// Run: cd server && npx vitest run test/zz-audit4/RL/RL-model-year.test.ts
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { COMMANDS, type Entered } from "@core/actions";
import { FORM } from "../../form";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

const AT = "2026-10-01T09:00:00.000Z";
const importer = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
const tariff = JSON.parse(fs.readFileSync(path.join(__dirname, "../../../../web/public/data/kw-tariff.json"), "utf8")) as { lines: [string, string, string][]; names: Record<string, [string, string]> };
let st: State;
const open = (codes: string[]) => COMMANDS.createShipment(st, importer, { mode: "sea", country: "JP", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes }) as string;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const invoice = (id: string, lines: NonNullable<Entered["lines"]>) =>
  FORM.submitDocument(st, supplier, id, file(id).checklist.find((i) => i.type === "INV")!.key, { name: "inv.pdf", size: 1000 }, "link", undefined, { number: `INV-${id}`, currency: "USD", incoterm: "CFR Shuwaikh", lines });
const car = (hs: string, year: number) => ({ desc: { en: "Passenger car", ar: "Passenger car" }, hs, qty: 1, unit: "unit", unitPrice: 6500, value: 6500, netKg: 1200, grossKg: 1250, packages: 1, origin: "JP", year }) as NonNullable<Entered["lines"]>[number];
// every line whose Arabic name (the tariff's own, line or whole GCC name) splits by model year
const split = tariff.lines.filter(([c, , ar]) => /موديل/.test(ar) || /موديل/.test(tariff.names[c]?.[1] ?? "")).map(([c, , ar]) => ({ c, current: /سنة التخليص أو السنة التي تليها/.test(tariff.names[c]?.[1] ?? ar) }));

describe("a car's model year against every line the tariff splits by it", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });
  it("a 2015 car on a 'model of the clearance year' line fails, and a 2026 car on an 'earlier' line fails, on every such line", () => {
    const missed: string[] = [];
    for (const { c, current } of split) {
      const id = open([c]);
      invoice(id, [car(c, current ? 2015 : 2026)]);
      const k = runChecks(st, file(id)).find((x) => x.key === "model-year");
      if (k?.state !== "fail") missed.push(`${c} (${current ? "current" : "earlier"}): ${k ? k.state : "no check"}`);
    }
    console.log(`${split.length} lines split by model year; missed ${missed.length}:\n${missed.join("\n")}`);
    expect(missed).toEqual([]);
  });
});
