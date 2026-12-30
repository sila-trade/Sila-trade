import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { arrivedInFact } from "@core/arrival";
import { resetEnv, setEnv } from "@core/env";
import { canDate } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Once the goods are in by the carrier's own document (the delivery order or its arrival notice, checked or with its
// checker), their arrival moves only earlier, never to a later day (the owner's decision on audit 228 KWF-06). Held over
// every seeded file and every party that may move its dates, the goods in or not: in, a later day is refused; not in,
// the rule never refuses.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const ahead = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY).toISOString();
const actor = (st: State, org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)?.id ?? "" });
const parties = (s: State["shipments"][number]) => [...new Set([s.importer, s.exporter, s.broker, s.forwarder, s.agent, s.line].filter((x): x is string => !!x))];

describe("an arrival the carrier's document bears out moves only earlier", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("over every file and party", () => {
    resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    let held = 0;
    for (const id of seed(AT).shipments.map((s) => s.id)) for (const org of parties(seed(AT).shipments.find((s) => s.id === id)!)) {
      const st = seed(AT), s = st.shipments.find((x) => x.id === id)!, a = actor(st, org);
      if (!a.person || !s.eta || !canDate(s, a)) continue;
      const to = ahead(s.eta, 3);
      let refused: string | undefined;
      try { COMMANDS.updateDates(st, a, id, undefined, to); } catch (e) { refused = (e as { code?: string }).code ?? "refused"; }
      if (arrivedInFact(s)) { expect(refused, `${id} ${org}`).toBe("arrived"); held++; }
      else expect(refused, `${id} ${org}`).not.toBe("arrived");
    }
    expect(held, "some seeded file has its goods in").toBeGreaterThan(0);
  });
});
