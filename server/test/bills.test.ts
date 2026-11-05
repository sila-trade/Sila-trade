import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { guaranteeLine, guaranteeStage, originalsAt, originalsLine } from "@core/bills";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";

// Where the original bills of lading are, and where the bank's shipping guarantee in their place stands: one reading
// each that every screen, form, notice and check takes (bills.ts). The run of 5 November on Test found the two told
// seven ways, four of them wrong at some point (RUN-PLAN D185–D188): the guarantee form saying the originals were with
// the bank before they were sent, the bank's card speaking of the goods arriving first after they had, the agent told
// nothing was needed with the guarantee to return, rows calling it returned before it was.

const AT = "2026-10-01T09:00:00.000Z", ARRIVED = Date.parse("2026-10-08T09:00:00.000Z");
const FILE = "SF-26-0415";
const imp = { org: "kap", person: "p-kap" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const en = (org: string) => guaranteeLine(st, file(), org)?.en;

beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => ARRIVED }); });

describe("where the original bills are", () => {
  it("follows them from the seller to the bank, and the bank's release, as each party reads it", () => {
    // (Qibla Bank, the issuing bank, works outside Sila: where they are is its to know)
    expect(originalsAt(st, file())).toBe("viaBank");
    const set = { id: "BDS-T", shipment: FILE, to: "qibla", docs: [], presentedAt: AT, by: "p-somchai" } as never as NonNullable<State["bankSets"]>[number];
    st.bankSets = [set];
    expect(originalsAt(st, file())).toBe("seller");
    expect(originalsLine(st, file(), "kap")?.en).toBe("the original bills of lading haven't been sent to your bank yet");
    expect(originalsLine(st, file(), "qibla")?.en).toBe("the original bills of lading haven't been sent to you yet");
    set.originalsSent = { at: AT, by: "p-somchai", courier: "DHL", tracking: "1" } as never;
    expect(originalsAt(st, file())).toBe("toBank");
    expect(originalsLine(st, file(), "bahar")?.en).toMatch(/^the original bills of lading are on their way to Qibla Bank$/);
    set.received = { at: AT, by: "p-x" } as never;
    expect(originalsAt(st, file())).toBe("bank");
    expect(originalsLine(st, file(), "kap")?.ar).toBe("أصول سند الشحن لدى بنككم");
    COMMANDS.recordBankRelease(st, imp, FILE, "QB-REL-1");
    expect(originalsAt(st, file())).toBe("importer");
    expect(originalsLine(st, file(), "kap")?.en).toBe("you have the original bills of lading");
  });

  it("says nothing of originals a bill doesn't have", () => {
    file().billKind = "swb";
    expect(originalsAt(st, file())).toBeUndefined();
    expect(originalsLine(st, file(), "kap")).toBeUndefined();
  });
});

describe("where the bank's shipping guarantee stands", () => {
  it("recorded, the delivery order issued against it, an original handed in: each party reads the one stage", () => {
    file().agent = "gma";
    COMMANDS.recordGuarantee(st, imp, FILE, "QB-SG-77", "2026-10-07T12:00:00.000Z");
    expect(guaranteeStage(file())).toBe("recorded");
    expect(en("kap")).toMatch(/issues the delivery order against Qibla Bank's shipping guarantee QB-SG-77 of 7 Oct 2026, until an original bill of lading is handed in\.$/);
    expect(en("qibla")).toMatch(/^Your shipping guarantee QB-SG-77 of 7 Oct 2026 stands in for an original bill of lading/);
    // the delivery order in against it
    const dlv = file().checklist.find((i) => i.type === "DO")!;
    dlv.doc = "doc-do-test"; dlv.state = "checked"; file().guarantee!.delivered = AT;
    expect(guaranteeStage(file())).toBe("delivered");
    expect(en("kap")).toMatch(/issued the delivery order against Qibla Bank's shipping guarantee QB-SG-77/);
    expect(en("qibla")).toMatch(/issued the delivery order against your shipping guarantee QB-SG-77 of 7 Oct 2026\. It stands until an original bill of lading is handed in in its place\.$/);
    expect(en("gma")).toMatch(/^You issued the delivery order against Qibla Bank's shipping guarantee QB-SG-77/);
    // (the broker's view doesn't carry the bank: the importer's bank, unnamed)
    const v = viewFor(st, "bahar"), seen = v.shipments.find((x) => x.id === FILE)!;
    expect(guaranteeLine(v, seen, "bahar")?.en).not.toMatch(/Qibla/);
    // an original handed in once the bank released them
    COMMANDS.recordBankRelease(st, imp, FILE, "QB-REL-1");
    COMMANDS.returnGuarantee(st, imp, FILE);
    expect(guaranteeStage(file())).toBe("handedIn");
    expect(en("qibla")).toMatch(/An original bill of lading was handed to .* on .*, and it returns your shipping guarantee QB-SG-77 to you\.$/);
    expect(en("gma")).toMatch(/An original bill of lading was handed in to you on .*: return Qibla Bank's shipping guarantee QB-SG-77 to the bank\.$/);
    expect(en("kap")).toMatch(/and Qibla Bank's shipping guarantee QB-SG-77 goes back to the bank\.$/);
    expect(originalsAt(st, file())).toBe("agent");
    // (no stage says what another stage holds)
    for (const org of ["kap", "qibla", "gma", "bahar"]) expect(en(org)).not.toMatch(/stands (in for|until)|issues the delivery order/);
  });

  it("none without a guarantee", () => {
    expect(guaranteeStage(file())).toBeUndefined();
    expect(guaranteeLine(st, file(), "kap")).toBeUndefined();
  });
});
