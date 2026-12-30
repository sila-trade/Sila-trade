import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { canAnswerGaming } from "@core/policy";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { planFor } from "@core/plan";
import { viewFor } from "@core/view";
import { GAMING } from "@core/regulation/requirements";
import { GAMING_ANSWERS, type State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import fs from "node:fs";

// Gaming machines and casino chips (audit 228 KRG-12): what they are for is the importer's side's to say; for gambling,
// barred outright; arcade games that pay out no money, admitted; unanswered, a warning that asks. Held over every tariff
// line the rule names, every answer and every party.

const importer = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" }, broker = { org: "mirqab", person: "p-khalid" };
let st: State;
const fileOf = (code: string, answer?: (typeof GAMING_ANSWERS)[number]) => {
  const id = COMMANDS.createShipment(st, importer, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, broker: "mirqab", codes: [code] } as never) as string;
  COMMANDS.appointBroker(st, importer, "mirqab", true, id);
  COMMANDS.acceptShipment(st, broker, id);
  if (answer) COMMANDS.answerGaming(st, importer, id, answer);
  return st.shipments.find((x) => x.id === id)!;
};
const codes = () => (JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines as [string][]).map((l) => l[0]).filter((hs) => GAMING.some((p) => hs.startsWith(p)));

describe("gaming machines and casino chips, over every line and answer", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ now: () => Date.parse("2026-04-01T09:00:00.000Z") }); st = seed("2026-04-01T09:00:00.000Z"); });

  it("asks while unanswered, bars gambling outright and admits arcade games", () => {
    expect(codes().length).toBeGreaterThan(0);
    for (const code of codes())
      for (const answer of [undefined, ...GAMING_ANSWERS]) {
        const c = runChecks(st, fileOf(code, answer)).find((x) => x.key === "gaming"), at = `${code} ${answer ?? "-"}`;
        expect(c?.state, at).toBe(answer === "gambling" ? "fail" : answer === "arcade" ? "pass" : "warn");
        expect(!!c?.ban, at).toBe(answer === "gambling");
      }
  });

  it("the importer's side answers, and its screens offer the question while it is unanswered", () => {
    const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
    const asks = (id: string, a: { org: string; person: string }) => {
      const v = viewFor(st, a.org), o = v.orgs[a.org], p = v.people[a.person];
      const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: a, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
      const plan = planFor(v.shipments.find((x) => x.id === id)!, me, Date.now(), words as never);
      return [plan.primary, plan.secondary].some((x) => x?.kind === "gaming");
    };
    for (const code of codes())
      for (const answer of [undefined, ...GAMING_ANSWERS]) {
        const s = fileOf(code, answer);
        for (const a of [importer, supplier, broker]) {
          const at = `${code} ${answer ?? "-"} ${a.org}`;
          expect(canAnswerGaming(st, s, a), at).toBe(a.org !== "ningbo");
          expect(asks(s.id, a), at).toBe(!answer && a.org !== "ningbo");
        }
      }
  });
});
