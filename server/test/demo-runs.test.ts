import { numberTyped, parseAmount } from "../../web/src/lib/format";
import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { guideBy, guideSteps } from "@core/file-page";
import { viewFor } from "@core/view";
import { planFor } from "@core/plan";
import { brokerAsked } from "@core/stage";
import { runChecks } from "@core/engine";
import { FORM } from "./form";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { ACTS } from "@core/workflow/acts";
import { shownRows, stillNeeded } from "@core/doc-fields";
import type { Shipment } from "@core/types";
import { originalsWhat } from "@core/originals";
import { recordReceivedWords } from "@core/file-words";
import { msg, renderBi } from "@core/msg";

// Fixes from the by-hand runs on Test with the demo account (the owner, 10 December), each held here.

describe("sending the documents on is the declaration's, not the broker's appointment (run 1, R1-12)", () => {
  it("documents.sendOn sits in the declaration step", () => {
    // (in the "papers" step, the delivery order coming in reopened the finished step "The customs broker": the importer and
    // its broker read it "17 Dec 2026 · By you" with the appointment's words, for sending the delivery order to customs)
    const act = ACTS.find((x) => x.id === "documents.sendOn");
    expect(act?.stage).toBe("declaration");
  });
});

describe("a sea waybill isn't asked whether it is to order (run 2, R2-3)", () => {
  it("the bill's row on a file agreed as a sea waybill shows no \"To order or straight\", nor needs it under a bank", () => {
    // (the row stays the bill's, named for the waybill: catalog.ts billForm)
    const at = (billKind: Shipment["billKind"], payment: Shipment["payment"]) =>
      ({ type: "BL" as const, value: {}, payment, s: { mode: "sea", billKind, payment } as Shipment });
    expect(shownRows(at("swb", "open")).map((r) => r.key)).not.toContain("madeOut");
    expect(stillNeeded(at("swb", "lc")).map((x) => x.key)).not.toContain("madeOut");
    // a paper bill still asks it, and under a credit needs it
    expect(shownRows(at("paper", "open")).map((r) => r.key)).toContain("madeOut");
    expect(stillNeeded(at("paper", "lc")).map((x) => x.key)).toContain("madeOut");
  });
});

describe("the originals received are named for what they are (run 2, R2-5)", () => {
  it("a waybill file's original health certificate isn't called the bills of lading", () => {
    const s = { mode: "sea", billKind: "swb", payment: "open" } as Shipment;
    const t = recordReceivedWords(originalsWhat(s, { bills: false, certs: ["HEALTH"] }));
    expect(t.en).toBe("Record the original health certificate received");
    expect(t.en).not.toMatch(/bill/);
    expect(t.ar).toMatch(/^سجّلوا استلام /);
  });
});

describe("the supplier is told the agency takes the original certificate, as the importer is (run 2, R2-4)", () => {
  it("never \"customs accepts it only as an original\"", () => {
    const t = renderBi(msg("lead.originals.why.cert", { n: { n: 1 } }));
    expect(t.en).toBe("The agency accepts it only as an original");
    expect(t.ar).not.toMatch(/الجمارك/);
  });
});

describe("the brokerage a file waits for is named in the importer's own view (run 2, R2-2)", () => {
  it("\"The customs broker · By Al-Bahar Clearing\", never \"By you\", while it is the brokerage's to accept", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const AT = "2026-12-10T09:00:00.000Z", now = Date.parse(AT); setEnv({ now: () => now } as never);
    const st = seed(AT); setEnv({ fabricate: false });
    const p = (org: string) => ({ org, person: Object.values(st.people).find((x) => x.org === org && !x.left)!.id });
    // (opened as the new-file form does it: the file, then the appointment signed for the brokerage named by its e-mail)
    const id = COMMANDS.createShipment(st, p("dhow"), { mode: "sea", country: "IN", post: "shuaiba", exporter: "mumbai", currency: "USD", incoterm: "CFR",
      codes: ["090411000000"], billKind: "swb", payment: "open", share: true, autoRelease: true } as never) as string;
    COMMANDS.appointBrokerByEmail(st, p("dhow"), "ops@albaharclearing.example.com", true, id);
    const v = viewFor(st, "dhow") as never as typeof st, s = v.shipments.find((x) => x.id === id)!;
    const by = (k: string) => { const x = guideSteps(v, s, "dhow", now).find((y) => y.key === k)!; return guideBy(v, s, "dhow", x as never)?.en; };
    expect(by("papers")).toBe("By Al-Bahar Clearing");
    expect(by("declaration")).toBe("By Al-Bahar Clearing and you");
  });
});

describe("a number field keeps only what can make a number (run 3, R3-1)", () => {
  it("\"80 bundles\" reads 80, not a figure shown as typed and saved as none", () => {
    expect(numberTyped("80 bundles")).toBe("80 ");
    expect(parseAmount(numberTyped("80 bundles"))).toBe(80);
    // an Arabic keyboard's digits and separators stay (audit DAT-12)
    expect(parseAmount(numberTyped("١٣٬٦٠٠٫٥ كغ"))).toBe(13600.5);
    expect(numberTyped("-1,250.75")).toBe("-1,250.75");
  });
});

describe("a brokerage named by the arranger isn't waited on before the importer signs its appointment (run 4, R4-1)", () => {
  it("the importer's file says nothing of waiting for the brokerage to accept until it has signed", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const AT = "2026-12-10T09:00:00.000Z", now = Date.parse(AT); setEnv({ now: () => now } as never);
    const st = seed(AT); setEnv({ fabricate: false });
    const gulf = { org: "gulf", person: "p-fatima" };
    const id = COMMANDS.createShipment(st, gulf, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR",
      codes: ["940330100000"], billKind: "swb", payment: "open", share: false, clearance: { as: "forwarder", org: "wafra" } } as never) as string;
    COMMANDS.answerOrder(st, { org: "ningbo", person: "p-chen" }, id, true);
    // (Bahar: a brokerage Gulf Horizon hasn't appointed, so naming it leaves the importer to sign)
    COMMANDS.nameBroker(st, { org: "wafra", person: "p-bader" }, id, "bahar");
    const said = () => {
      const v = viewFor(st, "gulf") as never as typeof st, me = { ws: "trade", org: v.orgs.gulf, person: v.people["p-fatima"], actor: gulf, admin: true, licensed: true, st: v };
      return JSON.stringify(planFor(v.shipments.find((x) => x.id === id)!, me as never, now, { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never));
    };
    // (its own step leads: to sign the appointment)
    expect(brokerAsked(st, st.shipments.find((x) => x.id === id)!)).toBe(false);
    expect(said()).not.toMatch(/Waiting for Al-Bahar Clearing to accept the file/);
    expect(said()).toMatch(/"title":"Appoint your customs broker"/);
    // signed, the brokerage is asked, and from then on waited on
    COMMANDS.appointBroker(st, gulf, "bahar", true, id);
    expect(brokerAsked(st, st.shipments.find((x) => x.id === id)!)).toBe(true);
  });
});

describe("a house air waybill is numbered by its forwarder (run 4, R4-4)", () => {
  it("\"WAF-HAWB-26-30417\" under master 157-48213362 isn't told it lacks the airline's prefix and serial", () => {
    installServerEnv(); loadTariffFile(tariffPath(process.env.TARIFF_FILE));
    resetEnv(); const st = seed("2026-10-01T09:00:00.000Z");
    const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "air", country: "CN", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait Airport", payment: "open", share: true,
      etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", codes: ["940542000000"] } as never) as string;
    const f = () => st.shipments.find((x) => x.id === id)!;
    FORM.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, f().checklist.find((i) => i.type === "AWB")!.key, { name: "AWB.pdf", size: 1000 }, "link", undefined,
      { number: "WAF-HAWB-26-30417", masterNo: "157-48213362", consignee: "gulf" });
    const refs = runChecks(st, f()).find((c) => c.key === "references");
    expect(refs?.state).toBe("pass");
    expect(refs?.detail.en ?? "").not.toMatch(/three-digit prefix/);
    // (the master still holds its own check digit: 157-48213365 is said)
    const awb = Object.values(st.docs).find((d) => d.type === "AWB" && d.shipment === id)!;
    awb.masterNo = "157-48213365";
    expect(runChecks(st, f()).find((c) => c.key === "references")?.detail.en).toMatch(/48213365/);
  });
});
