import { beforeAll, describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { countStage, stage } from "@core/engine";
import { briefOf } from "@core/brief";
import type { Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Every count of open files by stage (the broker's desk, its client page, customs' brief) reads a declared file by one
// rule, countStage: "approved" while the licensed broker has approved the declaration and not recorded it filed in the
// customs system, "declared" once it is filed (the owner, 9 December). Audit PS-03 (reopening SCR-005 in part): the
// client page called an approved declaration "declared", the desk and the brief called a filed one "approved".

const AT = "2026-12-07T09:00:00.000Z";
// (the client page is loaded at run time: it imports the web's sign-in module, whose browser names the server's
// typecheck doesn't have; the boundary itself is CR11-014)
type Label = { en: string; ar: string };
let clientPage: (...a: unknown[]) => { summary: { data: { n: number }; label: Label }[] } | undefined;
beforeAll(async () => {
  installServerEnv(); loadTariffFile(tariffPath());
  const mod: string = "@core/client-page";
  ({ clientPage } = await import(mod));
});

const approved = (s: Shipment) => {
  s.declaration = { ...s.declaration, state: "approved" } as typeof s.declaration;
  delete (s.declaration as { tempNo?: string }).tempNo;
  delete (s.declaration as { filedAt?: string }).filedAt;
};
const filed = (s: Shipment) => {
  s.declaration = { ...s.declaration, state: "filed", tempNo: "TMP-1", filedAt: AT } as typeof s.declaration;
};
const khalid = (st: State) => ({ ws: "broker", org: st.orgs.mirqab, person: st.people["p-khalid"], actor: { org: "mirqab", person: "p-khalid" }, admin: true, licensed: true, st }) as never;
const summary = (st: State) => clientPage(khalid(st), "gulf", Date.parse(AT), 0)!.summary.map((x) => ({ n: x.data.n, en: x.label.en, ar: x.label.ar }));

describe("a declared file in a count of open files", () => {
  it("is 'approved' until filed in the customs system, 'declared' once filed", () => {
    const st = seed(AT), s = st.shipments.find((x) => x.id === "SF-26-0361")!;
    approved(s);
    expect(stage(s)).toBe("declared");
    expect(countStage(s)).toBe("approved");
    filed(s);
    expect(countStage(s)).toBe("declared");
  });

  it("the broker's client page counts an approved declaration, not yet filed, as 'approved', never 'declared' (PS-03)", () => {
    const n = (labels: ReturnType<typeof summary>, en: string, ar: string) => labels.find((l) => l.en === en && l.ar === ar)?.n ?? 0;
    // (Gulf Horizon has other files filed in the seed: SF-26-0361 moves between the two counts and nowhere else)
    const asFiled = seed(AT);
    filed(asFiled.shipments.find((x) => x.id === "SF-26-0361")!);
    const asApproved = seed(AT);
    approved(asApproved.shipments.find((x) => x.id === "SF-26-0361")!);
    const f = summary(asFiled), a = summary(asApproved);
    expect(n(f, "declared", "قُدّم البيان")).toBeGreaterThan(0);
    expect(n(a, "declared", "قُدّم البيان")).toBe(n(f, "declared", "قُدّم البيان") - 1);
    expect(n(a, "approved", "معتمدة")).toBe(n(f, "approved", "معتمدة") + 1);
  });

  it("customs' brief counts approved and filed declarations apart", () => {
    const st = seed(AT), s = st.shipments.find((x) => x.id === "SF-26-0361")!;
    approved(s);
    const a = briefOf(st, [s], Date.parse(AT)).stages;
    expect([a.approved, a.declared]).toEqual([1, 0]);
    filed(s);
    const f = briefOf(st, [s], Date.parse(AT)).stages;
    expect([f.approved, f.declared]).toEqual([0, 1]);
  });
});
