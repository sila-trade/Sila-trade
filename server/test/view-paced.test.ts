import { beforeAll, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { viewFor, viewForPaced } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { scenarioState } from "../src/core/fixtures";

// The server makes a company's view a part at a time, letting its thread go between parts (view.ts viewForPaced, audit
// SC-03): the view is the same as the one made at once, for every company of the demo, however small the parts.
beforeAll(() => { resetEnv(); installServerEnv(); loadTariffFile(tariffPath()); });

describe("a view made a part at a time", () => {
  it("is the view made at once, for every company", async () => {
    const st = scenarioState("demo");
    setEnv({ now: () => Date.parse("2026-10-20T09:00:00.000Z") });
    let pauses = 0;
    for (const org of Object.keys(st.orgs)) {
      const once = JSON.stringify(viewFor(st, org));
      const paced = JSON.stringify(await viewForPaced(st, org, async () => { pauses++; }, 3));
      expect(paced, org).toBe(once);
    }
    expect(pauses).toBeGreaterThan(0);
  });
});
