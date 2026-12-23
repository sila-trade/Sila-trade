import { beforeAll, describe, expect, it } from "vitest";
import { goodsFor } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import { msg, renderBi } from "@core/msg";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// An agency's notice of a new file names the goods its own desk row names, the body's own lines ("Antibiotic
// (penicillin) for human use" for the Ministry of Health), not the file's first goods (round 2 FD-117).
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("an agency's new-file notice names its own goods (FD-117)", () => {
  for (const env of [{ agenciesAct: true }, { agencyPreview: true }]) it(JSON.stringify(env), () => {
    resetEnv(); setEnv({ fabricate: false, ...env });
    const st = seed("2026-10-01T09:00:00.000Z");
    const told = st.notices.filter((n) => st.orgs[n.org]?.kind === "agency" && /^New file for you: /.test(n.title.en));
    expect(told.length).toBeGreaterThan(0);
    const off = told.flatMap((n) => {
      const id = n.body.en.match(/SF-\d{2}-\d{4}/)?.[0], s = st.shipments.find((x) => x.id === id);
      if (!s) return [`${n.org}: no file in "${n.body.en}"`];
      const want = renderBi(msg("notice.reachAgency.1", { goods: { text: goodsFor(st, s, st.orgs[n.org]) } })).en;
      return n.title.en === want ? [] : [`${n.org} ${id}: "${n.title.en}", its desk names "${want}"`];
    });
    expect(off).toEqual([]);
  });
});
