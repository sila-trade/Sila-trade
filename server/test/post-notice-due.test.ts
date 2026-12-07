import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// One deadline, the earlier (the owner, OD-74, M4): what is due before arrival falls due by the day the customs post
// asks to see the file, where that is earlier than Sila's own two days.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
let st: State;
const imp = { org: "gulf", person: "p-fatima" };
const day = (iso?: string) => iso?.slice(0, 10);
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

describe("documents due before arrival keep to the post's notice (OD-74)", () => {
  it("due by the post's day where it is earlier, and following the head's setting", () => {
    const eta = new Date(Date.parse(AT) + 40 * DAY).toISOString();
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["940542000000"],
      payment: "open", etd: new Date(Date.parse(AT) + 10 * DAY).toISOString(), eta } as never) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    const bl = () => s.checklist.find((i) => i.type === "BL" && i.due === "before_arrival")!;
    expect(s.postNotice).toBe(5);
    expect(day(bl().dueAt)).toBe(day(new Date(Date.parse(eta) - 5 * DAY).toISOString()));
    // the post's head asks for less notice than Sila's own two days: Sila's stands
    COMMANDS.setPostConfig(st, { org: "kgac", person: "p-fahad" }, "shuwaikh", { notice: 1 });
    expect(day(bl().dueAt)).toBe(day(new Date(Date.parse(eta) - 2 * DAY).toISOString()));
    // and none asked: Sila's own two days
    COMMANDS.setPostConfig(st, { org: "kgac", person: "p-fahad" }, "shuwaikh", { notice: 0 });
    expect(s.postNotice).toBeUndefined();
    expect(day(bl().dueAt)).toBe(day(new Date(Date.parse(eta) - 2 * DAY).toISOString()));
  });
});
