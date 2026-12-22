import { describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { PREP } from "../../web/src/lib/scene-prep";

// The public site's product views (/show/?scene=…) prepare their scene from the example world: each one builds, so no
// page of the site is blank (audit FC-02: "Cannot read properties of undefined (reading 'key')" on the collection scene).
// (the scenes are the demo's own world, made up on purpose: the site shows the product on it; fabricate switched off
// again after, as the server runs)

describe("the site's scenes", () => {
  for (const [name, prep] of Object.entries(PREP)) {
    it(`builds the ${name} scene`, () => {
      resetEnv();
      const st = seed("2026-10-01T09:00:00.000Z");
      try { expect(() => prep(st)).not.toThrow(); } finally { setEnv({ fabricate: false }); }
    });
  }
});
