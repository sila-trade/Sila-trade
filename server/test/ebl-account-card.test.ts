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

// A port typed by its name and left, never picked from the list: the one place the name names in the country is it, with
// its UN/LOCODE, so the file names it in Arabic (run C15, N190: the line typed "Paranaguá" and the file read
// "Paranaguá، البرازيل" on Arabic screens). The picker takes it as it loses focus (place-picker.tsx).
describe("a port typed by its name", () => {
  it("is the one place the name names, with its code and Arabic name", async () => {
    const fs = await import("node:fs");
    const { placesIn, placeNamed, placeBi } = await import("@core/places");
    const br = placesIn("BR", JSON.parse(fs.readFileSync(new URL("../../web/public/data/locode/BR.json", import.meta.url), "utf8")));
    const p = placeNamed(br, "Paranaguá", "sea")!;
    expect(p.code).toBe("BRPNG");
    expect(placeBi(p.name, p.code).ar).toBe("باراناغوا");
    const src = fs.readFileSync(new URL("../../web/src/components/sila/place-picker.tsx", import.meta.url), "utf8");
    // (on the picker's props as they stand when the blur is acted on, 200 ms later: release run 468, a port and a consignee
    // picked inside those 200 ms were written back over by the form as it stood at the blur)
    expect(src).toMatch(/onBlur=\{[^]*?const now = latest\.current;[^]*?placeNamed\(now\.list, now\.q, now\.mode\)[^]*?now\.onChange\(/);
  });
});

// What is laid over a form after a wait is laid over the form as it stands then, never as it stood when the wait began:
// Autofill reads the file and then fills, and the sender's picks made while it read are kept (release run 468's class).
describe("a reading laid over a form", () => {
  it("is laid over the form as it stands once the reading is in", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../../web/src/components/sila/autofill.tsx", import.meta.url), "utf8");
    expect(src).toMatch(/async run\(now: \(\) => Entered,[^]*?await \(reading\.current[^]*?const entered = now\(\);[^]*?withReading\(entered,/);
    expect(src).toMatch(/a\.run\(\(\) => current\.current,/);
  });
});

// A company paper the desk asks to renew, said as past once its day has gone (run C16, N193: "Expires 13 May 2027" read
// on 17 Sept 2027).
describe("a company paper's expiry on the desk", () => {
  it("reads Expired once its day has gone, Expires before", async () => {
    const { paperExpiresWords } = await import("@core/account-words");
    const now = Date.parse("2027-09-17T09:00:00.000Z");
    expect(paperExpiresWords("2027-05-13T06:00:00.000Z", now).en).toMatch(/^Expired 13 May 2027\. /);
    expect(paperExpiresWords("2027-05-13T06:00:00.000Z", now).ar).toMatch(/^انتهت /);
    expect(paperExpiresWords("2027-10-13T06:00:00.000Z", now).en).toMatch(/^Expires 13 Oct 2027\. /);
  });
});
