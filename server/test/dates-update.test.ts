import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { kwDay } from "../../web/src/lib/format";
import { datesToSend, movedArrival } from "@core/arrival";
import { COMMANDS } from "@core/actions";
import { dueAt } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The dates card sends what the click would (audit CR7-001): a supplier that sees only the sailing moves it past the old
// arrival, and the arrival goes back by the same days; one who changes both sends both as given.

const s = { etd: "2026-12-09T06:00:00.000Z", eta: "2026-12-25T06:00:00.000Z" };

describe("a change of the file's dates", () => {
  it("a later sailing past the old arrival moves the arrival by the same days", () => {
    const x = datesToSend(s, "2026-12-30", "2026-12-25");
    expect([kwDay(x.etd!), kwDay(x.eta!)]).toEqual(["2026-12-30", "2027-01-15"]);
    expect(x.ok).toBe(true);
  });
  it("both changed: each as given, at the hour the file had", () => {
    const x = datesToSend(s, "2026-12-12", "2027-01-02");
    expect([x.etd, x.eta]).toEqual(["2026-12-12T06:00:00.000Z", "2027-01-02T06:00:00.000Z"]);
  });
  it("a party that sees the arrival field sends the day it shows, and the field moves with the sailing (run C15, N182)", () => {
    // (the supplier moved the sailing a day with its arrival field still reading 15 Sept, and Sila recorded 16 Sept)
    expect(kwDay(datesToSend(s, "2026-12-10", "2026-12-25", true).eta!)).toBe("2026-12-25");
    expect(movedArrival(s, "2026-12-10")).toBe("2026-12-26");
    expect(movedArrival(s, "2026-12-30")).toBe("2027-01-15");
    // (a sailing moved past the arrival the field shows, unchanged: not sendable until the arrival is set)
    expect(datesToSend(s, "2026-12-30", "2026-12-25", true).ok).toBe(false);
  });
});

// Nothing is due before the file existed (audit t3-27, ws5-12): a file whose dates are set back past its opening day, or
// whose arrival is so near that its notice days fall before it, has what fell due before then due the day it opened,
// never "was due" a day before anyone asked; a date that passes after the opening still makes its documents late.
describe("due days floored at the file's opening", () => {
  const AT = "2026-12-21T09:00:00.000Z", DAY = 86_400_000;
  const at = (days: number) => new Date(Date.parse(AT) + days * DAY).toISOString();
  let st: State, now = Date.parse(AT);
  const imp = { org: "gulf", person: "p-fatima" };
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

  it("a near arrival's notice days, before the opening, fall due the day the file opened", () => {
    expect(kwDay(dueAt("before_arrival", { mode: "sea", eta: at(1), createdAt: AT })!)).toBe("2026-12-21");
    // (opened earlier, the same arrival keeps its own day)
    expect(kwDay(dueAt("before_arrival", { mode: "sea", eta: at(10), createdAt: at(-20) })!)).not.toBe("2026-12-11");
  });
  it("a sailing set back before the opening day leaves no row due before the file existed", () => {
    const id = COMMANDS.createShipment(st, imp, {
      mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["841451100001"], share: true, payment: "open", etd: at(5), eta: at(25),
    }) as string;
    now = Date.parse(at(1));
    COMMANDS.updateDates(st, imp, id, at(-2));
    const s = st.shipments.find((x) => x.id === id)!;
    const early = s.checklist.filter((i) => i.dueAt && kwDay(i.dueAt) < "2026-12-21").map((i) => `${i.type} ${kwDay(i.dueAt!)}`);
    expect(early).toEqual([]);
    expect(s.checklist.some((i) => i.due === "before_shipping" && i.dueAt && kwDay(i.dueAt) === "2026-12-21")).toBe(true);
  });
});
