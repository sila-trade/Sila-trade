import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { renderBi } from "@core/msg";
import { roleOn } from "@core/parties-card";
import { seed } from "@core/seed";
import { sheetWords } from "@core/sheet-words";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { leadWords } from "@core/workflow/act-words";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A party's page shows its own business (A to Z audit B8): each company reads its own role, its own steps and what is
// owed to it, never another party's open steps or the importer's seat taken for its name.

const AT = "2026-10-01T09:00:00.000Z";
const broker = { org: "mirqab", person: "p-mona" };
const FILE = { mode: "sea" as const, country: "CN", post: "shuwaikh", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], payment: "open" as const, billKind: "swb" as const, share: false };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

/** A client off Sila the broker recorded from its authorization, and a file the broker opened for it. */
const offSila = () => {
  const client = COMMANDS.recordClient(st, broker, { name: "Al-Rayyan General Trading Co.", nameAr: "شركة الريان للتجارة العامة", cr: "561207", licence: "IL-2026-561207", customsCode: "118734",
    authorization: { no: "TF-2026/311", on: "2026-09-01" } }, { file: { name: "IL.pdf", size: 1000, sha256: "a".repeat(64) }, validUntil: "2027-12-31" }) as string;
  const id = COMMANDS.createShipment(st, broker, { ...FILE, importer: client }) as string;
  COMMANDS.nameSupplier(st, broker, id, "ningbo");
  return { client, s: file(id) };
};

describe("a client off Sila's file, as its broker and everyone else reads it", () => {
  it("names the client the importer and the brokerage its customs broker, to every reader (t5-02)", () => {
    const { client, s } = offSila();
    expect(s.clientOff).toBeTruthy();
    expect(roleOn(st, s, "mirqab").en).toBe("Customs broker");
    expect(roleOn(st, s, client).en).toBe("Importer");
  });

  it("tells the broker the client's open documents are its own step, never to wait for the client (t5-07)", () => {
    const { client, s } = offSila();
    const row = s.checklist.find((i) => i.owner === client && i.type !== "MANDATE" && i.state === "to_submit")!;
    expect(row, s.checklist.map((i) => `${i.type}:${i.owner}:${i.state}`).join(" ")).toBeDefined();
    const w = sheetWords(st, s, row, broker, Date.parse(AT));
    expect(w.now?.en).toMatch(/^Your step/);
    // sent back for correction, the correction is its own too
    Object.assign(row, { state: "needs_correction", reason: "Wrong freight", returnedBy: "mirqab", returnedAt: AT });
    const back = sheetWords(st, s, row, broker, Date.parse(AT));
    expect(back.now?.en).toBe("Returned to you. Send a corrected version.");
    expect(JSON.stringify(back)).not.toMatch(/nothing for you to do/);
    // (the lead already said so: the act falls to the broker, the client not being on Sila)
    const v = viewFor(st, "mirqab"), vs = v.shipments.find((x) => x.id === s.id)!;
    expect(renderBi(leadWords(v, vs, Date.parse(AT), "mirqab").title, { st: v }).en).toMatch(/^Correct the /);
  });
});

describe("a brokerage only asked to take a file on (t4-14)", () => {
  it("hears its request alone, never the file's progress, until it accepts", () => {
    const imp = { org: "gulf", person: "p-fatima" };
    const id = COMMANDS.createShipment(st, imp, { ...FILE, exporter: "ningbo", broker: "mirqab" }) as string;
    expect(file(id).awaitingBroker).toBe("mirqab");
    const before = st.notices.length, mails = st.mails.length;
    COMMANDS.answerOrder(st, { org: "ningbo", person: "p-chen" }, id, true);
    const told = [...st.notices.slice(0, st.notices.length - before), ...st.mails.slice(0, st.mails.length - mails)].filter((n) => ("org" in n ? n.org : n.to) === "mirqab");
    expect(told.map((n) => ("title" in n ? n.title.en : n.subject.en))).toEqual([]);
    // the importer still hears it
    expect(st.notices.slice(0, st.notices.length - before).some((n) => n.org === "gulf")).toBe(true);
  });
});
