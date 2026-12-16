import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { paperOf } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { approveBlockers, fileBlockers } from "@core/procedure";
import { planFor } from "@core/plan";
import { viewFor } from "@core/view";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A brokerage whose customs broker licence has run out (audit PRC-04). The profession is exercised on a licence from
// customs, which accepts declarations only from licensed brokers (GCC Common Customs Law Arts. 109, 110(2)): once the
// licence on Sila has run out, its brokers approve and file no declaration until it is renewed.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const broker = () => ({ org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab" && !p.left && p.licence)!.id });
function draft() {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD",
    incoterm: "CFR Shuwaikh", codes: ["940330100000"], payment: "open", billKind: "swb", share: true, broker: "mirqab" } as never) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  s.broker = "mirqab";
  return s;
}
const codes = (bs: { code: string }[]) => bs.map((x) => x.code);

describe("a brokerage's customs broker licence that has run out", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

  it("in force: no refusal for it", () => {
    expect(Date.parse(paperOf(st, "mirqab", "CBL")!.validUntil!)).toBeGreaterThan(Date.parse(AT));
    expect(codes(approveBlockers(st, draft(), broker()))).not.toContain("licence_lapsed");
  });

  it("run out: approving and filing are refused, saying when it ran out", () => {
    const cbl = paperOf(st, "mirqab", "CBL")!;
    cbl.validUntil = "2026-09-15";
    const s = draft();
    const refused = approveBlockers(st, s, broker()).find((x) => x.code === "licence_lapsed")!;
    expect(refused.reason.en).toMatch(/customs broker licence CB-2231 ran out on 15 Sept 2026: declarations are approved and filed once it is renewed on Sila$/);
    expect(refused.reason.ar).toContain("انتهت رخصة التخليص الجمركي CB-2231");
    s.declaration.state = "approved";
    expect(codes(fileBlockers(st, s, broker(), "TD-26-118842"))).toContain("licence_lapsed");
  });

  it("run out: the broker's lead says to renew it, never to approve a declaration the sheet refuses (run C24)", () => {
    const lead = () => { const b = broker(), v = viewFor(st, "mirqab"), id = "SF-26-0398";
      const me = { ws: "broker", org: v.orgs.mirqab, person: v.people[b.person], actor: b, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
      return planFor(v.shipments.find((x) => x.id === id)!, me, Date.parse(AT), { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en } as never)!; };
    expect(lead().title).toBe("Approve the customs declaration");
    paperOf(st, "mirqab", "CBL")!.validUntil = "2026-09-15";
    const p = lead();
    expect(p.title).toBe("Renew your customs broker licence");
    expect(p.body).toMatch(/ran out on 15 Sept 2026/);
  });
});
