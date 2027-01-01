import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { msg, renderBi } from "@core/msg";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { BROKER_DESK_UI } from "@core/broker-ui";

// The A to Z audit on Test (21 December 2026), B9: a sentence says what is true in every case it is said in, from the
// fact it rests on (the "one fact, one function" rule, docs/build/FACTS-PLAN.md).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });
const seat = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });

describe("t2-13: the verification gate says one sentence true of every command it refuses", () => {
  it("a brokerage being verified, recording a client, is told it can use Sila once verified, never \"act on shipments\"", () => {
    st.orgs.mirqab.verified = "pending" as never;
    let said: { en: string; ar: string } | undefined;
    try {
      COMMANDS.recordClient(st, seat("mirqab"), { name: "Nour Trading Co", cr: "771234", licence: "IL-2026-7712", address: "Block 2, Street 21, Shuwaikh", customsCode: "771234", authorization: { no: "A-1", on: "2026-09-01", file: { name: "authorization.pdf", size: 1000, sha256: "b".repeat(64) } } },
        { file: { name: "il.pdf", size: 1000, sha256: "a".repeat(64) } as never, validUntil: "2027-12-31" });
    } catch (e) { said = (e as { reason?: { en: string; ar: string } }).reason; }
    expect(said?.en).toBe("Sila is verifying your company: you can use Sila once it has verified it");
    expect(said?.ar).not.toMatch(/الشحنات/);
  });
});

describe("t2-15: a brokerage's empty client list says how clients come in", () => {
  it("record one, invite one, or one appoints it: never only \"when they appoint you\"", () => {
    expect(BROKER_DESK_UI.clientsAppearHereWhenThey.en).toMatch(/^Record a client you clear for, or invite one to Sila\./);
  });
});

describe("ws3-21: the supplier's acceptance has one name in the mail and on the screens", () => {
  it("\"accepted the order\" in both, never \"the purchase order\" in the mail alone", () => {
    const sup = { org: { org: "ningbo" } };
    const mail = renderBi(msg("plan.order.accept", { form: { key: "done" }, org: sup.org, owner: { org: "gulf", owns: true }, buyer: { org: "gulf" } }), { st });
    const screen = renderBi(msg("title.answerOrder.1", { sup: sup.org }), { st });
    expect(mail).toEqual(screen);
    expect(mail.en).not.toMatch(/purchase order/i);
  });
});
