import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { planFor } from "@core/plan";
import { heldFromBroker, viewFor } from "@core/view";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The broker is never told its documents are in while its client, sending them on by hand, still keeps them (run C1,
// 14 December: "All the documents for the declaration are in and checked" with none sent to it). Over every document
// of a sea file, by hand and automatically: whenever the importer holds one the broker uses, the broker's lead waits
// for it, and never says what is in.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
const file = (id: string) => st.shipments.find((x) => x.id === id)!;
const person = (org: string) => Object.values(st.people).find((p) => p.org === org && !p.left)!.id;
const lead = (id: string, org: string) => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, p = Object.values(v.people).find((x) => x.org === org)!;
  return planFor(s, { ws: "broker", org: v.orgs[org], person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, Date.parse(AT),
    { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never);
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("the broker's lead and the documents its client keeps", () => {
  it("held: the broker waits for them; never told they are in and checked", () => {
    let seen = 0, seenImp = 0;
    for (const bill of ["paper", "swb", "ebl"] as const) for (const auto of [false, true]) for (const agent of [false, true]) {
      st = seed(AT);
      const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["853952000001"],
        payment: "open", billKind: bill, share: true, broker: "mirqab" }) as string;
      if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: person("mirqab") }, id);
      COMMANDS.setDistribution(st, imp, id, auto);
      // (the delivery order from the line's agent at arrival, as in run C1: the broker's approval waits on it)
      if (agent) COMMANDS.askForOrder(st, imp, id, "gma");
      // (every document the file asks for, from whoever owes it, until none is left)
      for (let n = 0; n < 20; n++) {
        const it = file(id).checklist.find((i) => !i.doc && !i.question && i.owner !== "mirqab" && i.type !== "DO");
        if (!it) break;
        const by = it.owner === "ningbo" ? sup : { org: it.owner, person: person(it.owner) };
        try { FORM.submitDocument(st, by, id, it.key, { name: `${it.type}.pdf`, size: 1000 }, by === sup ? "link" : "member", undefined, { number: `${it.type}-1` }); } catch { break; }
        // (held is what the broker's own view marks: a document in, kept by the importer)
        const v = viewFor(st, "mirqab"), p = lead(id, "mirqab"), held = heldFromBroker(v, v.shipments.find((x) => x.id === id)!).length;
        const at = `${bill}, ${auto ? "auto" : "by hand"}${agent ? ", agent" : ""}, after ${it.type}`;
        if (auto) expect(held, `${at}: sent automatically, none held`).toBe(0);
        if (!held) continue;
        seen++;
        expect(/are in and checked/.test(`${p?.title ?? ""} ${p?.body ?? ""}`), `${at}: held, told in`).toBe(false);
        // (a wait: on the importer, or first on whoever still owes a document)
        expect(p?.title, at).toMatch(/^Waiting for /);
        // (and writes to the company it names: the importer it waits on, never the supplier still owing another; run C8)
        if (/^Waiting for Gulf Horizon/.test(p?.title ?? "")) { seenImp++; expect(p?.primary, `${at}: writes to the importer`).toMatchObject({ kind: "message", org: "gulf" }); }
      }
    }
    expect(seen, "the case is reached").toBeGreaterThan(0);
    expect(seenImp, "the wait on the importer is reached").toBeGreaterThan(0);
  });
});

describe("the broker waiting for the delivery order against a paper bill is told it collects it (audit ws3-08)", () => {
  it("its lead names its own collection with the original the importer gives it, as the importer's does; never on a waybill", () => {
    const told: Record<string, string> = {};
    for (const bill of ["paper", "swb"] as const) {
      st = seed(AT);
      const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["853952000001"],
        payment: "open", billKind: bill, share: true, broker: "mirqab" }) as string;
      if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: person("mirqab") }, id);
      COMMANDS.setDistribution(st, imp, id, true);
      COMMANDS.askForOrder(st, imp, id, "gma");
      for (let n = 0; n < 20; n++) {
        const it = file(id).checklist.find((i) => !i.doc && !i.question && i.owner !== "mirqab" && i.type !== "DO");
        if (!it) break;
        const by = it.owner === "ningbo" ? sup : { org: it.owner, person: person(it.owner) };
        try { FORM.submitDocument(st, by, id, it.key, { name: `${it.type}.pdf`, size: 1000 }, by === sup ? "link" : "member", undefined, { number: `${it.type}-1` }); } catch { break; }
      }
      const p = lead(id, "mirqab");
      told[bill] = `${p?.title ?? ""} | ${p?.body ?? ""}`;
    }
    expect(told.paper).toMatch(/delivery order/);
    expect(told.paper).toMatch(/You collect it from .+ against an original bill of lading Gulf Horizon Trading gives you, (endorsed|signed) by the importer/);
    expect(told.swb).not.toMatch(/You collect it/);
  });
});
