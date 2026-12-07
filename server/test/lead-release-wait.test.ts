import { beforeAll, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { canReceiveBills } from "@core/policy";
import { seed } from "@core/seed";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file at sea whose importer's only act left is marking the release (W1-001, SCR-015): its lead says what it waits on,
// and offers no button whose dialog has nothing to record.

describe("the importer's lead while its goods are at sea (W1-001, SCR-015)", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("waits for the goods to arrive, says the broker files the declaration, and offers no dead button", () => {
    const AT = "2026-12-06T09:00:00.000Z";
    resetEnv(); setEnv({ now: () => Date.parse(AT) });
    const st = seed(AT);
    const org = "gulf", v = viewFor(st, org), s = v.shipments.find((x) => x.id === "SF-26-0418")!;
    expect(canReceiveBills(st, st.shipments.find((x) => x.id === s.id)!, { org, person: "p-fatima" })).toBe(false);
    const plan = planFor(s, { ws: "trade", org: v.orgs[org], person: v.people["p-fatima"], actor: { org, person: "p-fatima" }, admin: true, licensed: true, st: v } as never, Date.parse(AT),
      { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never);
    expect(plan).toMatchObject({ tone: "wait", title: "Waiting for the goods to arrive" });
    expect(String(plan?.body)).toMatch(/prepares the declaration and files it in the customs system\. The goods arrive on /);
    expect(plan?.primary?.kind).not.toBe("billsIn");
  });
});
