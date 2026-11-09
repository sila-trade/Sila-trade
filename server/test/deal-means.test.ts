import { describe, expect, it } from "vitest";
import { dealMeansWords } from "@core/goods-words";

// What the deal chosen in the new-file wizard means for the file, said by the core (goods-words.ts dealMeansWords),
// not composed in the screen: who books the transport, the payment's course, a bank's financing, how the bill reaches
// the importer, bulk or multimodal carriage.

const sup = { en: "Ningbo Everbright", ar: "نينغبو إيفربرايت" };
const en = (x: ReturnType<typeof dealMeansWords>) => x.map((l) => l.en);

describe("what the deal means, from the core", () => {
  it("says who books, how the credit runs and how the paper bill travels", () => {
    expect(en(dealMeansWords({ incoterm: "CIF", payment: "lc", mode: "sea", bill: "paper" }, sup))).toEqual([
      "Ningbo Everbright books and pays the transport to Kuwait and insures the goods.",
      "The supplier accepts the order and sends its proforma invoice. Your bank issues the credit with it. The banks examine the supplier's documents against the credit before paying.",
      "The paper originals travel through the banks.",
    ]);
    expect(en(dealMeansWords({ incoterm: "FOB", payment: "open", mode: "sea", bill: "paper", telex: true }))[0]).toBe("You book and pay the main transport. Name your forwarder on the next step if you have one.");
    expect(en(dealMeansWords({ incoterm: "FOB", payment: "open", mode: "sea", bill: "paper", telex: true })).at(-1)).toMatch(/^The supplier surrenders the originals at origin/);
  });

  it("names the supplier where it is known, and the generic party where it isn't", () => {
    expect(dealMeansWords({ incoterm: "DDP" })[0].en).toBe("The supplier books and pays the transport to Kuwait, the duty and the clearance. Your broker still files the declaration, in your name.");
    const bulk = dealMeansWords({ incoterm: "CFR", payment: "advance", mode: "sea", bill: "paper", bulk: true }, sup).at(-1)!;
    expect(bulk.en).toContain("Ningbo Everbright sends a weight certificate");
    expect(bulk.ar).toContain("ويرسل نينغبو إيفربرايت شهادة وزن");
  });

  it("says a bank's financing only where the payment carries it", () => {
    expect(en(dealMeansWords({ incoterm: "CIF", payment: "lc", financing: "murabaha" }))).toContain("With Murabaha, the supplier accepts the order subject to your bank's financing. Your bank decides it, then buys the goods and sells them to you, payable later.");
    expect(en(dealMeansWords({ incoterm: "CIF", payment: "cad", collection: "da", financing: "murabaha" })).some((l) => l.startsWith("With Murabaha"))).toBe(false);
  });
});

describe("what happens when the file opens, from the core", () => {
  it("says who is asked for what and when, and how the broker is reached", async () => {
    const { openingWords } = await import("@core/goods-words");
    const bill = { en: "bill of lading", ar: "سند الشحن" };
    expect(openingWords.forwarderAsk(bill, true)).toEqual({ en: "the bill of lading and its freight invoice", ar: "سند الشحن وفاتورة الشحن" });
    expect(openingWords.forwarderAsked("Al-Wafra", openingWords.forwarderAsk(bill, false), "lc").en).toBe("The forwarder, Al-Wafra, is asked for the bill of lading once the letter of credit is in.");
    expect(openingWords.bookingDates(bill, false).en).toBe("Dates and where the goods leave from come with the booking: the supplier or its forwarder adds them to the file, and the bill of lading confirms them.");
    expect(openingWords.arranging("line").en).toBe("The shipping line or its agent is asked to name the customs broker. One you appointed gets the file once it accepts; one new to you, you appoint first.");
    expect(openingWords.papers(true).ar).toBe("أوراق شركتكم من حسابكم، وتفويض المخلّص يكتمل تلقائياً، ولا حاجة لإرسالها.");
  });
});

describe("the wizard's choices, from the core", () => {
  it("names the payment, the terms and the draft being carried on", async () => {
    const { wizardWords } = await import("@core/goods-words");
    expect(wizardWords.collection(true).en).toBe("Documentary collection, documents against acceptance");
    expect(wizardWords.terms("CIF")).toEqual({ en: "CIF terms", ar: "شرط التسليم CIF" });
    expect(wizardWords.carryingOn([{ en: "Ningbo Everbright", ar: "نينغبو" }, { en: "by sea", ar: "بحراً" }]).en).toBe("Carrying on with the shipment you started: Ningbo Everbright, by sea.");
    expect(wizardWords.carryingOn([]).en).toBe("Carrying on with the shipment you started.");
    expect(wizardWords.howPay().ar).toBe("كيف تدفعون إلى المورد؟");
  });
});
