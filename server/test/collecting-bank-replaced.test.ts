import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// The importer names another collecting bank after the first took the collection on: the collection is withdrawn from
// the first, as a credit request is (URC 522 Art. 1(c), 4; askAnotherBank; audit CR5-008).

const AT = "2026-10-01T09:00:00.000Z", ID = "SF-26-0405";
let st: State;
const f = () => st.shipments.find((s) => s.id === ID)!;
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); setEnv({ fabricate: false }); });

describe("a collecting bank replaced", () => {
  it("closes its requests and what it was sent, and tells it the collection was withdrawn", () => {
    const imp = { org: "sahara", person: "p-hamad" }, bank = { org: "qibla", person: "p-dalal" };
    COMMANDS.nameBank(st, imp, ID, "qibla");
    COMMANDS.answerCollection(st, bank, ID, true, "QB-COL");
    expect(f().collecting?.answer).toBe("accepted");
    const told = st.mails.filter((m) => m.to === "qibla").length;
    st.orgs.zbank = { ...structuredClone(st.orgs.qibla), id: "zbank", email: "tf@zbank.example.com" } as never;
    COMMANDS.nameBank(st, imp, ID, "zbank");
    expect(f().bank).toBe("zbank");
    expect(st.requests.filter((x) => x.shipment === ID && x.to === "qibla" && x.state === "open")).toEqual([]);
    expect((f().releases ?? []).filter((x) => x.to.includes("qibla") && !x.closed)).toEqual([]);
    // (a bank not on the file as a member hears it by e-mail)
    const mails = st.mails.filter((m) => m.to === "qibla");
    expect(mails.length).toBe(told + 1);
    expect(mails.map((m) => m.subject.en)).toContain(`Collection withdrawn · ${ID}`);
  });
});
