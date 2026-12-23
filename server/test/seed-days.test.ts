import { afterEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { kwDay } from "../../web/src/lib/format";
import { arrivalAhead } from "@core/arrival";
import { seed } from "@core/seed";

// The demo's days are the days it says in Kuwait, whatever the hour it is built: an event "today" is today there and
// never later than now (release run 332 built it at 00:28 in Kuwait, and the file arriving today read as arrived).

describe("the demo built at any hour of the day in Kuwait", () => {
  for (const utc of ["2026-11-10T21:05:00.000Z", "2026-11-10T21:28:00.000Z", "2026-11-11T02:00:00.000Z", "2026-11-11T08:00:00.000Z", "2026-11-11T20:59:00.000Z"]) {
    it(`keeps today's dates today and none after now, built at ${utc}`, () => {
      const st = seed(utc), now = Date.parse(utc);
      // the airport file arrives today: still to arrive, as its day says
      const today = st.shipments.find((s) => s.id === "SF-26-0398")!;
      expect(kwDay(today.eta!)).toBe(kwDay(utc));
      expect(arrivalAhead(today.eta, utc)).toBe(true);
      // nothing in a file's history after the moment the demo is built
      for (const s of st.shipments) for (const e of s.events) expect(Date.parse(e.at), `${s.id}: ${e.action.en}`).toBeLessThanOrEqual(now);
    });
  }
});

// And its agency bookings fall on or after the day the goods arrive, by Kuwait's day (round 2, M8: from 21:00 UTC the
// arrival is already tomorrow in Kuwait; a booking put on the arrival's UTC day fell the day before the goods came, so
// PAFN's desk dropped its plan on SF-26-0398 and release run 499 failed at agency-desk). Every hour of a day, and the
// minutes either side of Kuwait's midnight, with the desks acting on Sila.
describe("the demo's agency bookings by Kuwait's day", () => {
  afterEach(() => resetEnv());
  const hours = [...Array.from({ length: 24 }, (_, h) => `2026-12-23T${String(h).padStart(2, "0")}:30:00.000Z`), "2026-12-23T20:59:00.000Z", "2026-12-23T21:01:00.000Z"];
  it.each(hours)("built at %s, no booking is before its goods arrive", (utc) => {
    setEnv({ agenciesAct: true });
    const st = seed(utc);
    // (made-up data off again, as the server runs: server-rules.test.ts)
    setEnv({ fabricate: false });
    const booked = st.shipments.flatMap((s) => Object.entries(s.agencies ?? {}).filter(([, a]) => a.booked?.on && s.eta).map(([id, a]) => ({ s, id, on: a.booked!.on })));
    expect(booked.length).toBeGreaterThan(0);
    expect(booked.filter((x) => kwDay(x.on) < kwDay(x.s.eta!)).map((x) => `${x.s.id} ${x.id}: booked ${kwDay(x.on)}, arrives ${kwDay(x.s.eta!)}`)).toEqual([]);
  });
});
