import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { docOn } from "@core/catalog";
import { startEntry } from "@core/entry-rules";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The owner's answers of 13 November to the questions from the by-hand runs M1-M11 (docs/build/RUN-PLAN.md D585 on).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("the first point of entry's declaration is named by what it states (owner, 13 November, Q6)", () => {
  it("goods that passed on in transit under seal come under a transit declaration; duty paid there, the first entry's", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "land", country: "CN", post: "nuwaiseeb", exporter: "ningbo", currency: "USD", incoterm: "CPT Nuwaiseeb",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", multimodal: true } as never) as string;
    const s0 = file(id);
    if (s0.awaitingBroker && s0.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s0.awaitingBroker), id);
    const send = (dutyPaid: boolean, n: string) => {
      const e = { ...startEntry("ENTRYDECL", file(id), st), number: n, date: "2026-09-28", issuedIn: "SA", issuingBody: "King Abdulaziz Port customs, Dammam", dutyPaid };
      COMMANDS.submitDocument(st, actor(item(id, "ENTRYDECL").owner), id, item(id, "ENTRYDECL").key, pdf(n), "link", undefined, e as never);
    };
    expect(docOn(file(id), "ENTRYDECL").en).toBe("Customs declaration at the first point of entry");
    send(false, "DMM-26-T-3116045");
    expect(item(id, "ENTRYDECL").label).toEqual({ en: "Transit declaration", ar: "بيان العبور" });
    expect(docOn(file(id), "ENTRYDECL").en).toBe("Transit declaration");
    // a corrected one that shows the duty paid there names itself back
    send(true, "DMM-26-I-3116046");
    expect(item(id, "ENTRYDECL").label.en).toBe("Customs declaration at the first point of entry");
    expect(file(id).transit).toBeUndefined();
  });
});

describe("the goods' English name is read whole on the file's own page (owner, 13 November, Q5)", () => {
  it("lists keep the short name; the file's title has it whole", () => {
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["940511000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb" } as never) as string;
    const s = file(id);
    expect(s.goods.en).toMatch(/…$/);
    expect(s.goodsWhole?.en).toMatch(/^Chandeliers and other electric ceiling or wall lighting fittings/);
    require("fs").writeFileSync("/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/probe.json", JSON.stringify([s.goods, s.goodsWhole]));
    expect(s.goodsWhole?.en).not.toMatch(/…$/);
    expect(s.goodsWhole?.ar).toBe(s.goods.ar);
  });
});
