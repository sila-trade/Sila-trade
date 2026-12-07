import { beforeAll, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { docOf } from "@core/engine";
import { sheetRows } from "@core/filing";
import { NOT_ON_SHEET } from "@core/declaration-form";
import { setRates } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// DT-11: the declaration sheet accounts for every box of the form only across modes (declaration-boxes.test.ts unions a
// sea file's rows with a land file's). An air file's sheet gives no value for box 11 (Carrier's name) though the air
// waybill names its airline, and no air or sea sheet gives box 8 (Carrier / captain / driver); NOT_ON_SHEET says nothing
// of either, so the broker gets neither a value nor the reason. Seed SF-26-0398 (air) and SF-26-0377 (sea). Fails on
// 7f1b7a95.

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };

describe("DT-11 every box accounted for on every mode's sheet", () => {
  it("air: box 11 carries the airline, or says why not; sea and air: box 8 the same", () => {
    resetEnv(); setEnv({ fabricate: true, sandbox: true, now: () => Date.parse("2026-10-01T09:00:00Z") });
    const st = seed("2026-10-01T09:00:00Z");
    setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" });
    const air = st.shipments.find((x) => x.id === "SF-26-0398")!, sea = st.shipments.find((x) => x.id === "SF-26-0377")!;
    const boxes = (id: string) => new Set(sheetRows(st, st.shipments.find((x) => x.id === id)!, st.orgs.mirqab, en).flatMap((r) => r.box ?? []));
    // the air waybill names its issuing carrier
    expect(docOf(st, air, "AWB")?.issuingBody?.en ?? docOf(st, air, "AWB")?.number).toBeTruthy();
    expect(boxes(air.id).has("11") || !!NOT_ON_SHEET["11"], "air: box 11").toBe(true);
    expect(boxes(air.id).has("8") || !!NOT_ON_SHEET["8"], "air: box 8").toBe(true);
    expect(boxes(sea.id).has("8") || !!NOT_ON_SHEET["8"], "sea: box 8").toBe(true);
  });
});
