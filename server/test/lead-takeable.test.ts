import { beforeEach, describe, expect, it } from "vitest";
import { cooOff } from "./coo-last";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { actsNow, ACTS } from "@core/workflow/acts";
import { observe } from "@core/workflow/trace";

// A lead names an act its party can take now (audit ACT-004): the broker's approval waits while a document the
// declaration is made from is back with its sender for correction (approveBlockers correction_open); the seller's
// presentation waits for the documents its bank takes (presentAsTheyAre not_due); the eBL's hand-over ends once the eBL
// went to another platform (transferEbl not_holder); a bank's account, opened by Sila's team, is said as a wait.

const AT = "2026-10-01T09:00:00.000Z", T = Date.parse(AT);
let st: State;
const ship = (id: string) => st.shipments.find((s) => s.id === id)!;
const act = (id: string, act: string) => actsNow(st, ship(id), T).find((a) => a.act.id === act);
const words = { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never;
const planOf = (id: string, org: string) => {
  const v = viewFor(st, org), person = Object.keys(v.people).find((k) => v.people[k].org === org)!;
  return planFor(v.shipments.find((x) => x.id === id)!, { ws: "trade", org: v.orgs[org], person: v.people[person], actor: { org, person }, admin: true, licensed: true, st: v } as never, T, words);
};
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => T }); });

describe("the broker's approval while a document it is made from is back for correction", () => {
  it("waits for the corrected document, as the approval would be refused", () => {
    const id = "SF-26-0398", s = ship(id);
    expect(act(id, "declaration.approve")?.state).toBe("open");
    const inv = s.checklist.find((i) => i.type === "INV")!;
    const broker = { org: s.broker!, person: Object.keys(st.people).find((k) => st.people[k].org === s.broker)! };
    COMMANDS.returnItem(st, broker, id, inv.key, { en: "The unit prices don't add up", ar: "أسعار الوحدات لا تتطابق" });
    const a = act(id, "declaration.approve")!;
    expect(a.state).toBe("waiting");
    expect(a.on).toContain("sheet:clear");
    expect(String(planOf(id, s.broker!)?.title)).not.toMatch(/^Approve the customs declaration/);
  });
});

describe("the seller's presentation", () => {
  it("waits for the documents its bank takes, all in and confirmed", () => {
    cooOff(st);
    expect(act("SF-26-0415", "set.present")).toMatchObject({ state: "waiting", on: expect.arrayContaining(["in:bank-docs"]) });
  });
});

describe("the eBL's hand-over", () => {
  it("ends once the eBL went to another platform", () => {
    expect(ACTS.find((a) => a.id === "ebl.give")?.exit).toContain("ebl:away");
    const s = ship("SF-26-0377"), d = s.docs.map((x) => st.docs[x]).find((x) => !!x?.ebl);
    expect(d).toBeDefined();
    if (!d) return;
    expect(observe(st, s, T).has("ebl:away")).toBe(false);
    d.ebl!.state = "transferring";
    expect(observe(st, s, T).has("ebl:away")).toBe(true);
  });
});

describe("a bank's account on Sila", () => {
  it("is Sila's team's to open: the bank reads a wait, never an act it can't take", () => {
    const s = ship("SF-26-0405");
    s.billKind = "ebl";
    s.bank ??= "qibla";
    st.orgs[s.bank].verified = "pending" as never;
    const bank = s.bank;
    const a = act(s.id, "bank.account");
    expect(a?.state, JSON.stringify({ a: a?.state, on: a?.on, org: a?.org })).toBe("open");
    const p = planOf(s.id, bank);
    expect(p?.tone).toBe("wait");
    expect(String(p?.title)).toMatch(/Waiting for Sila's team to open your account/);
  });
});

describe("the act table and its rules (audit ACT-003)", () => {
  it("every act has the rule its doer is held to", async () => {
    const { ACT_RULES } = await import("@core/workflow/act-rules");
    expect(ACTS.map((a) => a.id).filter((id) => !(id in ACT_RULES))).toEqual([]);
  });
  it("no one at the brokerage licensed yet: the approval waits on it, said as a wait", () => {
    const id = "SF-26-0398", s = ship(id);
    expect(act(id, "declaration.approve")?.state).toBe("open");
    for (const p of Object.values(st.people)) if (p.org === s.broker && p.licence) p.checking = true as never;
    expect(act(id, "declaration.approve")).toMatchObject({ state: "waiting", on: ["broker:licensed"] });
    expect(String(planOf(id, s.broker!)?.title)).toBe("Waiting for Sila to verify your customs broker's licence");
  });
});
