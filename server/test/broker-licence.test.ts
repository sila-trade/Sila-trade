import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { civilIdDigitOk, civilIdNumber } from "@core/review";
import { isLicensed } from "@core/roles";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A broker's own licence (audit 228 KON-03): KGAC's to a person, given with the name it is in, the day it runs out and
// the holder's Civil ID; the reviewer warned where the number is another person's or the brokerage's own; confirmed
// only once the brokerage is verified; and no right once it has run out.
const AT = "2026-10-01T09:00:00.000Z", TODAY = "2026-10-01";
const khalid = { org: "mirqab", person: "p-khalid" };
const day = (d: number) => new Date(Date.parse(`${TODAY}T12:00:00Z`) + d * 86_400_000).toISOString().slice(0, 10);
const code = (f: () => unknown) => { try { f(); return "none"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
// a Civil ID with its check digit worked out, for a day of birth and a serial
const civil = (born: string, serial: string) => {
  const c = String(Number(born.slice(0, 2)) - 17), first = `${c}${born.slice(2, 4)}${born.slice(5, 7)}${born.slice(8, 10)}${serial}`;
  for (let k = 0; k <= 9; k++) if (civilIdDigitOk(first + k)) return first + k;
  return undefined;
};
const fresh = () => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); return seed(AT); };
const give = (st: State, no: string, expires = day(400), civilId = civil("1990-05-12", "0001")!) =>
  COMMANDS.setAccess(st, khalid, "p-mona", { licence: { no, name: "Mona Al-Kandari", expires, civilId } });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("a broker's own licence", () => {
  it("is confirmed only once the brokerage is verified, and refused or confirmed only by Sila", () => {
    for (const verified of ["verified", "pending", "unverified"] as const) for (const approve of [true, false]) {
      const st = fresh();
      st.orgs.mirqab.verified = verified;
      give(st, "CB-9911-07");
      const v = st.verifications.find((x) => x.person === "p-mona" && x.state === "pending_review")!;
      const said = code(() => COMMANDS.decideVerification(st, { org: "sila", person: "p-mariam" }, v.id, approve, "Checked with KGAC", undefined, approve ? "" : "تم التحقق لدى الإدارة العامة للجمارك"));
      expect(said, `${verified} ${approve}`).toBe(approve && verified !== "verified" ? "company_unverified" : "none");
      expect(isLicensed(st.people["p-mona"]), `${verified} ${approve}`).toBe(approve && verified === "verified");
    }
  });
  it("gives no right once it has run out, and is refused when given already run out", () => {
    for (const d of [-30, -1, 0, 1, 30]) {
      const st = fresh();
      if (d < 0) { expect(code(() => give(st, "CB-9911-07", day(d))), String(d)).toBe("licence_expired"); continue; }
      give(st, "CB-9911-07", day(d));
      const v = st.verifications.find((x) => x.person === "p-mona" && x.state === "pending_review")!;
      COMMANDS.decideVerification(st, { org: "sila", person: "p-mariam" }, v.id, true, "Checked with KGAC");
      expect(isLicensed(st.people["p-mona"]), String(d)).toBe(true);
      // (the day after it runs out, the same licence gives nothing)
      setEnv({ now: () => Date.parse(`${day(d + 1)}T09:00:00.000Z`) });
      expect(isLicensed(st.people["p-mona"]), String(d)).toBe(false);
    }
  });
  it("warns the reviewer where the number is another person's on Sila or the brokerage's own, and only then", () => {
    const base = fresh();
    const theirs = base.people["p-khalid"].licence!, company = base.orgs.mirqab.ids?.brokerLicence;
    for (const [no, warned] of [[theirs, 1], ...(company ? [[company, company === theirs ? 2 : 1]] : []), ["CB-9911-07", 0]] as [string, number][]) {
      const st = fresh();
      give(st, no);
      const v = st.verifications.find((x) => x.person === "p-mona" && x.state === "pending_review")!;
      expect(v.evidence.filter((e) => e.ok === false).length, no).toBe(warned);
    }
  });
  it("takes a Civil ID only as PACI issues it: twelve digits, a real day of birth; a check digit that fails is a warning", () => {
    for (const born of ["1955-01-31", "1990-02-28", "2000-02-29", "2008-12-01"]) for (const serial of ["0001", "4821", "9990"]) {
      const n = civil(born, serial);
      if (!n) continue;
      expect(civilIdNumber(n), n).toBe(n);
      const wrong = n.slice(0, 11) + String((Number(n[11]) + 1) % 10);
      expect(civilIdNumber(wrong), wrong).toBe(wrong);
      expect(civilIdDigitOk(wrong), wrong).toBe(false);
    }
    for (const bad of ["", "12345678901", "1234567890123", "490051200019", "290231200019", "291301200019", "29005120001A"]) expect(civilIdNumber(bad), bad).toBeUndefined();
  });
  it("makes no one a broker by registering the brokerage", () => {
    const st = fresh();
    const { person } = COMMANDS.registerCompany(st, null, { kind: "broker", name: "Wafra Clearing", cr: "662011", city: "Kuwait", email: "office@wafra.example", licence: "CB-2026-662", customsCode: "", person: { name: "Ali Al-Wafra", role: "Owner", email: "ali@wafra.example" } } as never) as { person: string };
    expect(st.people[person].licence).toBeUndefined();
    expect(isLicensed(st.people[person])).toBe(false);
  });
});
