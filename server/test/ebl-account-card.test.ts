import { describe, expect, it } from "vitest";
import { eblAccountCard } from "@core/party-cards";
import type { Org, Shipment } from "@core/types";

// A bank on an eBL file works from its link until Sila's team opens its account: the card says how, and what it does
// meanwhile, whatever its part. The issuing bank that holds the eBL examines the documents; it has none to send (run
// C15, N184: Qibla Bank read "Send your documents meanwhile" with the eBL and the presentation in front of it).
describe("the eBL account card for a bank", () => {
  it("names no act that isn't the bank's", () => {
    const card = eblAccountCard({ id: "SF-1" } as Shipment, { id: "qibla", kind: "bank" } as Org)!;
    expect(card.after?.en).not.toMatch(/Send your documents/);
    expect(card.after?.ar).not.toMatch(/أرسلوا مستنداتكم/);
    expect(card.after?.en).toBe(". Meanwhile, work on this file from its link.");
  });
});

// Sila's team counts a company's files by every part a file names it in: its banks' and line's included (run C15, N185:
// Qibla Bank, the issuing bank on two files, read "0" in the admin list of organisations).
describe("a company's files, as Sila's team counts them", () => {
  it("counts a file's bank", async () => {
    const { filesNaming } = await import("@core/engine");
    const s = { id: "SF-1", importer: "gulf", exporter: "ningbo", bank: "qibla", sellerBank: "bb", checklist: [] } as unknown as Shipment;
    expect(filesNaming({ shipments: [s] }, "qibla").length).toBe(1);
    expect(filesNaming({ shipments: [s] }, "bb").length).toBe(1);
    expect(filesNaming({ shipments: [s] }, "gulf").length).toBe(1);
    expect(filesNaming({ shipments: [s] }, "other").length).toBe(0);
  });
});
