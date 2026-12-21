import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { guideBy } from "@core/file-page";
import { fileSteps } from "@core/workflow/act-plan";
import { actsNow } from "@core/workflow/acts";
import { releasePlan } from "@core/view";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A finished step names who did it: an act done outside Sila that no one recorded (the delivery order collected at the
// carrier's agent's counter) names no one, Sila having seen only the order come in. Run C5 (14 December): the broker read
// "Arrival and the delivery order: By you and Al-Wafra Logistics" on a step it had done nothing in, and the importer
// read the same with "you" before the broker took the file.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State, now = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const by = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

describe("who a finished step names", () => {
  it("the delivery order in from the agent: the arrival step is the agent's, never the broker's or the importer's", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-06", eta: "2026-10-21" }) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    const s = file(id); s.agent = "gma";
    const dlv = s.checklist.find((i) => i.type === "DO")!; dlv.owner = "gma";
    now = Date.parse("2026-10-22T09:00:00.000Z");
    // (the agent issued its delivery order, as bills-in.test.ts stands one in)
    dlv.doc = "doc-do"; dlv.state = "checked";
    const step = fileSteps(st, file(id), now).find((x) => x.key === "arrival")!;
    expect(step.state).toBe("done");
    expect(step.who).not.toContain("mirqab");
    for (const viewer of ["mirqab", "gulf"]) expect(guideBy(st, file(id), viewer, step)?.en ?? "", viewer).not.toMatch(/\byou\b/);
  });
});

describe("the broker approves its declaration once it has the documents (run C5, 14 December)", () => {
  it("led to approve only once the documents with the importer reach it; till then it waits on the importer", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-06", eta: "2026-10-21" }) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    for (let n = 0; n < 3; n++) for (const i of file(id).checklist.filter((x) => x.owner !== "gulf" && x.owner !== "mirqab" && !x.doc)) FORM.submitDocument(st, by(i.owner), id, i.key, pdf(`${i.type}-${id}-${n}`), "link");
    // (landed, the delivery order in: all the approval waits on now is the documents)
    const s = file(id); s.agent = "gma"; const dlv = s.checklist.find((i) => i.type === "DO")!; dlv.owner = "gma"; dlv.doc = "doc-do"; dlv.state = "checked";
    now = Date.parse("2026-10-22T09:00:00.000Z");
    const approve = () => actsNow(st, file(id), now).find((a) => a.act.id === "declaration.approve");
    const plan = releasePlan({ docs: st.docs, orgs: st.orgs, mandates: st.mandates ?? [] }, file(id));
    expect(plan?.to).toContain("mirqab");
    expect(approve()?.state).not.toBe("open");
    COMMANDS.releaseDocuments(st, imp, id, plan!.to, plan!.docs, plan!.plan);
    expect(releasePlan({ docs: st.docs, orgs: st.orgs, mandates: st.mandates ?? [] }, file(id))?.to ?? []).not.toContain("mirqab");
    expect(approve()?.state).toBe("open");
  });
});

describe("the delivery order its consignee's side collects (run C7, 14 December)", () => {
  it("no agent on Sila: the broker collects it at the agent's counter and adds it, never 'sends' it", async () => {
    const { actMsg } = await import("@core/workflow/act-words");
    const { msg, renderBi } = await import("@core/msg");
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-06", eta: "2026-10-21" }) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    const s = file(id), dlv = s.checklist.find((i) => i.type === "DO")!;
    expect(dlv.owner).toBe("mirqab");
    const act = actsNow(st, s, now).find((a) => a.act.id === `send.${dlv.key}`)!;
    const said = (form: "do" | "next" | "other" | "done") => renderBi(actMsg(s, act, form, st), { st, s });
    expect(renderBi(msg("plan.next", { act: { msg: actMsg(s, act, "next", st) } }), { st, s }).en).toBe("Next for you: collect the delivery order");
    expect(said("do").en).toBe("Collect the delivery order and add it to the file");
    expect(said("done").en).toMatch(/ collected the delivery order$/);
    expect(renderBi(msg("plan.next", { act: { msg: actMsg(s, act, "next", st) } }), { st, s }).ar).toBe("التالي عليكم: استلام إذن التسليم");
  });
});
