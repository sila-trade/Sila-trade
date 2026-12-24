import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { HOME } from "@core/home";
import { PERIODS } from "@core/periods";
import { addBankingDays, againstTerms, bankOpenFrom, presentBy } from "@core/bank";
import { creditsToDraw } from "@core/policy";
import { hasArrived, isDueSoon, isOverdue, runChecks } from "@core/engine";
import { actsNow, stepsNow } from "@core/workflow/acts";
import { signalsOf } from "@core/signals";
import { papersPage } from "@core/papers-page";
import { deskPage } from "@core/desk-page";
import { clientPage } from "@core/client-page";
import type { Shipment, State } from "@core/types";
import { closedOn, kwDay } from "../../web/src/lib/format";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import fs from "node:fs";
import path from "node:path";

// Round-3 audit, property 9 (time). Invariants: scratchpad audit-r3/5/invariants.md (T1 to T12).

const DAY = 86_400_000;
/** a moment on a Kuwait day at a Kuwait time ("23:59") */
const kw = (day: string, hm: string) => Date.parse(`${day}T${hm}:00+03:00`);
const dayPlus = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

// NBK, "2027 List of Bank Holidays in Kuwait" (nbk.com Holiday_List.pdf, 15 December 2026): every closure it lists that
// isn't a Friday or Saturday (those are the weekly closures, its note 1)
const NBK_2027 = ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-07", "2027-02-25", "2027-02-26", "2027-02-27", "2027-02-28", "2027-03-08", "2027-03-09", "2027-03-10", "2027-03-11",
  "2027-05-15", "2027-05-16", "2027-05-17", "2027-05-18", "2027-05-19", "2027-06-06", "2027-08-14", "2027-08-15", "2027-12-25", "2027-12-26"];
// the Cabinet, 8 December 2026 (KUNA; Civil Service Commission circulars): the government's days off in January 2027
const CABINET_2027 = ["2027-01-03", "2027-01-07"];
/** closed for the banks, by the sources alone */
const nbkClosed = (day: string) => weekday(day) === 5 || weekday(day) === 6 || NBK_2027.includes(day);

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
afterEach(() => { resetEnv(); installServerEnv(); });

describe("T2, T3: Kuwait's calendar against its published sources", () => {
  it("T2 the weekend is Friday and Saturday", () => {
    expect([...HOME.weekend].sort()).toEqual([5, 6]);
    expect(HOME.timeZone).toBe("Asia/Kuwait");
  });
  it("T3 2027 closures equal NBK's list, and the Cabinet's days close the offices too", () => {
    const sila: string[] = [], src: string[] = [];
    for (let d = "2027-01-01"; d <= "2027-12-31"; d = dayPlus(d, 1)) {
      if (closedOn(`${d}T09:00:00Z`)) sila.push(d);
      if (nbkClosed(d)) src.push(d);
    }
    expect(sila.filter((d) => !src.includes(d)), "closed in Sila, open by NBK").toEqual([]);
    expect(src.filter((d) => !sila.includes(d)), "closed by NBK, open in Sila").toEqual([]);
    for (const d of CABINET_2027) expect(closedOn(`${d}T09:00:00Z`, true), d).toBe(true);
  });
});

describe("T1: every rule on a date gives the same answer at every hour of the same Kuwait day", () => {
  // (the hours either side of Kuwait's midnight and of UTC's, and the working day)
  const HOURS = ["00:00", "00:01", "02:59", "03:00", "09:00", "12:00", "20:59", "21:00", "23:59"];
  const BUILT = "2026-12-24T09:00:00.000Z";
  /** what the rules say about one file on the moment `now`: the acts and their states, the steps, the checks, the
   *  signals, each item's due and overdue, arrival. Words are left in: they too must not change within a day. */
  const said = (st: State, s: Shipment, now: number) => {
    setEnv({ now: () => now });
    const strip = (x: unknown) => JSON.parse(JSON.stringify(x, (k, v) => (k === "at" || k === "ts" ? undefined : v)));
    return JSON.stringify({
      arrived: hasArrived(s, now),
      items: s.checklist.map((i) => [i.key, isOverdue(i, now), isDueSoon(i, now)]),
      acts: strip(actsNow(st, s, now)),
      steps: strip(stepsNow(st, s, now)),
      checks: runChecks(st, s).map((c) => [c.key, c.state, c.detail?.en]),
      signals: strip(signalsOf(st, s, now)),
      terms: s.payment === "lc" ? againstTerms(st, s).map((r) => [r.label?.en, r.ok]) : [],
    });
  };
  it("T1 the demo's files, every day for 45 days, at nine moments of each day", () => {
    setEnv({ now: () => Date.parse(BUILT) });
    const st = seed(BUILT);
    setEnv({ fabricate: false });
    const bad: string[] = [];
    for (let i = -3; i < 45; i++) {
      const day = dayPlus(kwDay(BUILT), i);
      for (const s of st.shipments) {
        const base = said(st, s, kw(day, "12:00"));
        for (const h of HOURS) {
          const at = said(st, s, kw(day, h));
          if (at !== base) {
            // the first difference, short
            const a = JSON.parse(base), b = JSON.parse(at);
            const key = Object.keys(a).find((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
            bad.push(`${s.id} on ${day} at ${h} Kuwait: ${key} differs from noon`);
          }
        }
      }
    }
    const OUT = process.env.AUDIT_OUT;
    if (OUT) fs.writeFileSync(path.join(OUT, "t1-hours.txt"), bad.join("\n"));
    expect(bad.slice(0, 40)).toEqual([]);
  });
});

describe("T5, T6: the last day to present and the expiry (UCP 600 Arts. 14(c), 29(a), 29(c))", () => {
  /** the demo's file under a credit, with its credit and its transport document's shipment day set */
  const credit = (expiry: string, shipped: string, days?: number) => {
    const at = "2026-12-24T09:00:00.000Z";
    setEnv({ now: () => Date.parse(at) });
    const st = seed(at);
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.payment === "lc")!;
    const lc = Object.values(st.docs).find((d) => d.type === "LC" && s.docs.includes(d.id))!;
    lc.validUntil = `${expiry}T09:00:00.000Z`;
    lc.presentationDays = days;
    lc.availableWith = undefined;
    const tr = Object.values(st.docs).find((d) => ["BL", "SWB", "EBL", "AWB", "CMR", "FBL"].includes(d.type) && s.docs.includes(d.id));
    if (tr) { tr.onBoard = `${shipped}T09:00:00.000Z`; tr.date = shipped; }
    return { st, s, tr };
  };
  it("T5 presentBy is the 21st day after shipment, or the expiry, moved off a bank closure, for every shipment day of 2027", () => {
    const bad: string[] = [];
    for (let shipped = "2027-01-01"; shipped <= "2027-11-30"; shipped = dayPlus(shipped, 3)) {
      const expiry = dayPlus(shipped, 30);
      const { st, s, tr } = credit(expiry, shipped);
      if (!tr) throw new Error("the demo's credit file has no transport document");
      let want = dayPlus(shipped, 21);
      while (nbkClosed(want)) want = dayPlus(want, 1);
      const got = presentBy(st, s);
      if (!got || kwDay(got) !== want) bad.push(`shipped ${shipped}: Sila ${got && kwDay(got)}, UCP ${want}`);
    }
    expect(bad).toEqual([]);
  });
  it("T6 a credit expiring on Friday 2 April 2027 (extended to Sunday 4 April) still stands on Saturday 3 April for a further shipment under it", () => {
    // UCP 600 Art. 29(a) and the Commercial Code Art. 373(2): the expiry runs to the first banking day after a closure.
    // Every reader of the expiry reads the extended day: the bank's terms (againstTerms, via lastDayOf), the last day to
    // present (presentBy), and the credits a new file to the same supplier may draw under (creditsToDraw).
    const { st, s } = credit("2027-04-02", "2027-03-20");
    expect(kwDay(bankOpenFrom("2027-04-02T09:00:00.000Z"))).toBe("2027-04-04");
    setEnv({ now: () => kw("2027-04-03", "10:00") });
    expect(kwDay(presentBy(st, s)!)).toBe("2027-04-04");
    // the credit allows partial shipments unless it says otherwise (Art. 31(a)): a further file may draw on it until it expires
    const lc = Object.values(st.docs).find((d) => d.type === "LC" && s.docs.includes(d.id))!;
    lc.partials = "allowed";
    // (on its expiry day itself it is offered: what differs on the Saturday is the expiry alone)
    setEnv({ now: () => kw("2027-04-02", "10:00") });
    expect(creditsToDraw(st, s.importer, s.exporter!).map((x) => x.ref), "creditsToDraw on Friday 2 April, its stated expiry").toContain(lc.number);
    setEnv({ now: () => kw("2027-04-03", "10:00") });
    const draw = creditsToDraw(st, s.importer, s.exporter!);
    expect(draw.map((x) => x.ref), "creditsToDraw on Saturday 3 April, the credit extended to Sunday 4 April").toContain(lc.number);
  });
  it("T6 the latest date for shipment is never extended (Art. 29(c)): shipped on the Sunday after a Friday latest date fails", () => {
    const { st, s, tr } = credit("2027-05-30", "2027-04-04");
    const lc = Object.values(st.docs).find((d) => d.type === "LC" && s.docs.includes(d.id))!;
    lc.latestShipment = "2027-04-02";
    expect(tr).toBeTruthy();
    const row = againstTerms(st, s).find((r) => r.label?.en && /latest|ship/i.test(r.label.en) && r.ok !== null && r.docs.includes(tr!.id));
    expect(row?.ok).toBe(false);
  });
});

describe("T4: the examination's five banking days (UCP 600 Arts. 14(b), 16(d), 16(f))", () => {
  it("T4 the five banking days are counted from the day after presentation, skipping closures", () => {
    // presented Thursday 4 March 2027: Sun 7, (Mon 8 to Thu 11 Eid closures), Sun 14, Mon 15, Tue 16, Wed 17
    expect(kwDay(addBankingDays("2027-03-04T09:00:00.000Z", PERIODS.examinationBankingDays))).toBe("2027-03-17");
  });
  // (held for the owner: R3-5-004, the bank's five banking days to examine shown)
  it.fails("T4 every period Sila holds is read by some rule (none held and unread: M4)", () => {
    const src = path.resolve(import.meta.dirname, "../../web/src");
    const server = path.resolve(import.meta.dirname, "../src");
    const files: string[] = [];
    const walk = (d: string) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== "node_modules") walk(p); } else if (/\.(ts|tsx)$/.test(f.name) && !p.endsWith("periods.ts")) files.push(p); } };
    walk(src); walk(server);
    const text = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
    const unread = Object.keys(PERIODS).filter((k) => !new RegExp(`PERIODS\\.${k}\\b|\\b${k}\\b\\s*[,}]`).test(text));
    expect(unread, "periods held and read by no rule").toEqual([]);
  });
});

describe("T8: due all day, overdue from Kuwait's midnight", () => {
  it("T8 a document due on 31 December 2026 is due at 23:59 and overdue at 00:00 on 1 January, Kuwait", () => {
    for (const dueAt of ["2026-12-31T09:00:00+03:00", "2026-12-31T00:00:00.000Z", "2026-12-30T21:00:00.000Z"]) {
      const it = { state: "to_submit", dueAt } as Shipment["checklist"][number];
      expect(isOverdue(it, kw("2026-12-31", "23:59")), dueAt).toBe(false);
      expect(isOverdue(it, kw("2027-01-01", "00:00")), dueAt).toBe(true);
    }
  });
});

describe("T1: a company paper's expiry warning, the same on every page at every hour of a Kuwait day", () => {
  // PERIODS.paperExpiryWarnDays: a paper expiring within 60 days is shown as expiring, so it is renewed in time. The
  // papers page and the reviewer count Kuwait days (papers-page.ts:57, review.ts:121); the importer's desk and the broker's
  // page of its client count milliseconds (desk-page.ts:115, client-page.ts:53). A paper valid to 22 February 2027, stored
  // as the forms store a day (09:00 Kuwait), looked at on 24 December 2026, 60 Kuwait days before it, early and late.
  it.each(["00:30", "08:00", "12:00", "23:30"])("T1 the paper valid to 22 Feb 2027, seen at %s Kuwait on 24 Dec 2026: every page says the same", (hm) => {
    const at = "2026-12-24T09:00:00.000Z";
    setEnv({ now: () => Date.parse(at) });
    const st = seed(at);
    setEnv({ fabricate: false });
    const p = st.papers.find((x) => x.org === "gulf")!;
    p.validUntil = "2027-02-22T09:00:00+03:00";
    const now = kw("2026-12-24", hm);
    setEnv({ now: () => now });
    const me = { ws: "trade", org: st.orgs.gulf, person: st.people["p-fatima"], actor: { org: "gulf", person: "p-fatima" }, admin: true, licensed: false, st } as never;
    const broker = { ws: "broker", org: st.orgs.mirqab, person: st.people["p-khalid"], actor: { org: "mirqab", person: "p-khalid" }, admin: true, licensed: true, st } as never;
    const onPapers = papersPage(st, st.orgs.gulf, "trade", now).papers.find((x: { doc?: string; data?: { doc?: string } }) => (x.doc ?? x.data?.doc) === p.doc) as unknown as { soon?: boolean; data?: { soon?: boolean } };
    const papersSoon = !!(onPapers?.soon ?? onPapers?.data?.soon);
    const onDesk = JSON.stringify(deskPage(me, now)).includes(`"key":"${p.doc}"`);
    const client = clientPage(broker, "gulf", now, 0)?.papers.find((x) => x.data.doc === p.doc)?.data.soon;
    // (60 Kuwait days left: not yet within the 60 days, on the papers page, at any hour)
    expect({ papersSoon, onDesk, client }, `at ${hm} Kuwait`).toEqual({ papersSoon: false, onDesk: false, client: false });
  });
});
