import { beforeAll, describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { stage } from "@core/engine";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// PS-03 (reopens SCR-005 in part): the broker's client page counts declarations approved and not yet filed in the
// customs system as "declared" / "قُدّم البيان" (client-page.ts:37). 205dbda7 renamed the count on the broker's desk
// (BROKER_DESK_UI.declared "approved") and on customs' brief, not on the client page, which counts the same stage.
// Fails on fbaa3707: the summary of Gulf Horizon's page reads "1 declared" for SF-26-0361 approved, not filed.

const AT = "2026-12-07T09:00:00.000Z";
// (the client page is loaded at run time: it imports the web's sign-in module, whose browser names the server's
// typecheck doesn't have; the boundary itself is CR11-014)
type Label = { en: string; ar: string };
let clientPage: (...a: unknown[]) => { summary: { label: Label }[] } | undefined;
beforeAll(async () => {
  installServerEnv(); loadTariffFile(tariffPath());
  const mod: string = "@core/client-page";
  ({ clientPage } = await import(mod));
});

describe("PS-03 the broker's client page", () => {
  it("never calls an approved declaration, not yet filed, 'declared'", () => {
    const st = seed(AT);
    const s = st.shipments.find((x) => x.id === "SF-26-0361")!;
    // (approved by the licensed broker, waiting to be filed in the customs system: the state SCR-005 was about)
    s.declaration = { ...s.declaration, state: "approved" } as typeof s.declaration;
    delete (s.declaration as { tempNo?: string }).tempNo;
    delete (s.declaration as { filedAt?: string }).filedAt;
    expect(stage(s)).toBe("declared");
    const p = st.people["p-khalid"];
    const me = { ws: "broker", org: st.orgs.mirqab, person: p, actor: { org: "mirqab", person: "p-khalid" }, admin: true, licensed: true, st } as never;
    const page = clientPage(me, "gulf", Date.parse(AT), 0)!;
    const labels = page.summary.map((x) => x.label);
    expect(labels.length).toBeGreaterThan(0);
    for (const l of labels) {
      expect(l.en).not.toBe("declared");
      expect(l.ar).not.toBe("قُدّم البيان");
    }
  });
});
