import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Doc, State } from "@core/types";
import { viewFor } from "@core/view";
import { planFor } from "@core/plan";
import { blIssuePage } from "@core/bl-page";
import { blIssueWords } from "@core/bl-words";
import { blActionWords } from "@core/party-words";
import { linkHeadWords } from "@core/link-words";
import { acceptRulebook, titleNext } from "@core/parties";
import { declarationStatusWords } from "@core/broker-words";
import { onePage } from "@core/page";
import { partyFilePage } from "@core/file-page";
import { sheetRows } from "@core/filing";
import { emptyForm, wizardModel } from "@core/wizard-page";
import { shownRows } from "@core/doc-fields";
import { billsInLine } from "@core/workflow/act-words";
import { msg, renderBi } from "@core/msg";
import { awbSlip } from "@core/engine";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The fixes from the by-hand run of 1 December on an eBL under open account (SF-26-01003 on the local copy: Jebel Ali
// Distribution to Gulf Horizon Trading, routers, CIF Shuwaikh; docs/build/MANUAL-RUNS-LOG.md). Here the eBL is the
// forwarder's house bill on a file opened from the seed, which takes the same steps.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const fwd = { org: "wafra", person: "p-bader" };
const supplier = { org: "ningbo", person: "p-chen" };
let st: State;
/** the day the goods went on board, as the line states it at issue (audit DCT-09) */
const loadedOn = (id: string) => { const s = st.shipments.find((x) => x.id === id)!; return s.bl?.onBoard || s.etd; };
const now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const bill = (id: string) => file(id).checklist.find((i) => i.type === "BL" || i.type === "EBL")!;
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
const planOf = (id: string, org: string) => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  return planFor(s, { ws: "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, now, words as never);
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => now } as never); st = seed(AT); setEnv({ fabricate: false }); });

const open = (more: Record<string, unknown> = {}) => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", forwarder: "wafra", currency: "USD", incoterm: "FOB",
  codes: ["100630000000"], share: false, broker: "mirqab", payment: "open", ...more,
}) as string;
const draft = (id: string) => {
  COMMANDS.startBl(st, fwd, id, "form");
  COMMANDS.saveBl(st, fwd, id, { number: "WAF-26-0042", booking: "BK-0042", vessel: "MSC Aurora", voyage: "AR241E", pol: "Mundra", onBoard: "2026-09-30T06:00:00.000Z", eta: "2026-10-20T06:00:00.000Z",
    goods: [{ desc: "1121 Basmati rice", packages: 1000, kind: "bags", grossKg: 25200, cbm: 34, hs: "100630" }], containers: [{ no: "TCLU1234568", seal: "SL0042" }] });
  COMMANDS.sendBlForCheck(st, fwd, id);
};

describe("the eBL's page for its issuer", () => {
  it("M300: once issued, the bill itself stays on the page under the line that says it was issued", () => {
    const id = open({ billKind: "ebl" });
    draft(id); COMMANDS.answerBl(st, supplier, id, true);
    COMMANDS.issueBl(st, fwd, id, "ebl", true, undefined, loadedOn(id));
    const s = file(id), page = blIssuePage(st, s as never, "wafra", { early: false, offered: ["ebl"], suggested: "ebl" });
    expect(page.find((b) => b.id === "where it stands")?.line?.en).toMatch(/^Issued as an eBL to order on /);
    expect(page.find((b) => b.id === "the bill as issued")?.shown).toBe(true);
    expect(page.find((b) => b.id === "the form")?.shown).toBe(false);
  });

  it("V15: surrendered to the issuer, its own page says \"to you\", not its own name", () => {
    const id = open({ billKind: "ebl" });
    draft(id); COMMANDS.answerBl(st, supplier, id, true);
    COMMANDS.issueBl(st, fwd, id, "ebl", true, undefined, loadedOn(id));
    const doc = bill(id).doc!;
    for (const o of ["ningbo", "gulf", "wafra"]) acceptRulebook(st.orgs[o], "test", AT);
    COMMANDS.transferEbl(st, supplier, id, doc, "gulf", "", "");
    COMMANDS.surrenderEbl(st, imp, id, doc);
    COMMANDS.answerSurrender(st, fwd, id, doc, true);
    expect(blIssueWords(st, file(id) as never, "wafra").status.en).toMatch(/^Issued as an eBL to order on .+\. Surrendered to you for delivery\.$/);
  });

  it("a block that draws a document of its own stays when its heading was said above it", () => {
    const said = { en: "Issued as an eBL to order on 1 Dec 2026.", ar: "صدر سنداً إلكترونياً لأمر في 1 ديسمبر 2026." };
    const out = onePage([{ id: "a", shown: true, line: said }, { id: "b", shown: true, drawn: true, title: { en: "As issued", ar: "كما صدر" } }], [], []);
    expect(out[1].shown).toBe(true);
    const plain = onePage([{ id: "a", shown: true, line: said }, { id: "b", shown: true, title: { en: "As issued", ar: "كما صدر" } }], [], []);
    expect(plain[1].shown).toBe(false);
  });

  it("V9: the approved draft asks to choose how to issue it only where there is a choice", () => {
    const agreed = open({ billKind: "ebl" });
    draft(agreed); COMMANDS.answerBl(st, supplier, agreed, true);
    expect(blIssueWords(st, file(agreed) as never, "wafra").status.en).toMatch(/^.+ approved the draft\.$/);
    // (a file whose bill the buyer and seller left open: the issuer chooses its form)
    file(agreed).billKind = undefined;
    expect(blIssueWords(st, file(agreed) as never, "wafra").status.en).toMatch(/approved the draft\. Choose how to issue it\.$/);
  });

  it("M297: before a draft exists, the issuer's row says what its lead says: draft the eBL", () => {
    expect(blActionWords({ bl: undefined }).label.en).toBe("Draft the eBL in Sila");
  });
});

describe("the shipper's page while the eBL is drafted and issued", () => {
  it("M298: the shipper's lead opens the draft, one document", () => {
    const id = open({ billKind: "ebl" });
    Object.assign(file(id), { order: { org: "ningbo", answer: "accepted", at: AT, by: "p-chen" } });
    draft(id);
    const p = planOf(id, "ningbo");
    expect(p?.title).toMatch(/^Check the draft eBL from /);
    expect((p?.primary as { label?: string } | undefined)?.label).toBe("Open the draft");
  });

  it("V8: the draft approved, its card says the wait in the lead's words, so the page says it once", () => {
    const id = open({ billKind: "ebl" });
    draft(id); COMMANDS.answerBl(st, supplier, id, true);
    expect(linkHeadWords(st, file(id), st.orgs.ningbo, { now }).draft?.sub.en).toMatch(/^Waiting for .+ to issue the eBL\.$/);
  });

  it("V8: under a lead that waits on the issue too, the page says the wait once", () => {
    const id = open({ billKind: "ebl" });
    draft(id); COMMANDS.answerBl(st, supplier, id, true);
    const wait = linkHeadWords(st, file(id), st.orgs.ningbo, { now }).draft!.sub;
    const lead = { title: { en: wait.en.replace(/\.$/, ""), ar: wait.ar.replace(/\.$/, "") }, body: { en: "Next for you: hand over the eBL", ar: "التالي لكم: تسليم سند الشحن الإلكتروني" } };
    const page = partyFilePage(st, file(id), "ningbo", supplier, lead, now);
    const block = page.find((b) => b.id === "the draft answered");
    expect(block?.line).toBeUndefined();
  });

  it("M302: on open account the hand-over to the buyer says why: it takes delivery with it", () => {
    const id = open({ billKind: "ebl" });
    draft(id); COMMANDS.answerBl(st, supplier, id, true);
    COMMANDS.issueBl(st, fwd, id, "ebl", true, undefined, loadedOn(id));
    const e = (st.docs[bill(id).doc!] as Doc).ebl!;
    const to = titleNext(st, file(id), e as never).find((x) => x.to === "gulf");
    expect(to?.why.en).toBe("The buyer, who takes delivery of the goods with it");
  });
});

describe("the declaration sheet", () => {
  it("M304: approved, the steps say it: no line asking to record the number the filing step calls optional", () => {
    const id = open();
    file(id).declaration.state = "approved" as never;
    expect(declarationStatusWords(st, file(id), { licensed: true, held: [], toPrepare: 0 })).toBeUndefined();
  });
});

describe("a type approval for the models (M303)", () => {
  const typed = (models: (string | undefined)[]) => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: ["851711000000"], share: false, broker: "mirqab", payment: "open" }) as string;
    const type = file(id).checklist.find((i) => i.type === "TYPE")!;
    FORM.submitDocument(st, imp, id, type.key, { name: "type.pdf", size: 1000 }, "member", undefined, { number: "CITRA-TA-25-3310", validUntil: "2028-09-30", covers: { models: ["X-100"] } });
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    FORM.submitDocument(st, supplier, id, inv.key, { name: "inv.pdf", size: 1000 }, "link", undefined, {
      number: "INV-1", date: "2026-10-01", currency: "USD", incoterm: "CFR Shuwaikh",
      lines: models.map((model) => ({ desc: { en: "Cordless telephone sets", ar: "أجهزة هاتف لاسلكية" }, hs: "851711000000", ...(model ? { model } : {}), qty: 100, unit: "pcs", unitPrice: 50, value: 5000, netKg: 20, grossKg: 25, packages: 5, origin: "CN" })) });
    return file(id).checks.find((x) => x.key === "type-approval")!;
  };

  it("an invoice that names no model is flagged, not passed: there is nothing to match", () => {
    const c = typed([undefined]);
    expect(c.state).toBe("warn");
    expect(c.detail.en).toBe("The invoice names no model to match: type approval CITRA-TA-25-3310 covers X-100");
  });

  it("an invoice naming the approved model passes, as before", () => {
    expect(typed(["X-100"]).state).toBe("pass");
  });
});

// The second run of 1 December by hand: a new supplier by link, paid in advance, a sea waybill, CFR Shuwaikh
// (SF-26-01004 on the local copy), the importer sending documents on itself.
describe("paid in advance: the order and the payment in the buyer's and the seller's words", () => {
  const advance = () => open({ payment: "advance", billKind: "swb", forwarder: undefined, incoterm: "CFR", country: "TR", codes: ["630260000000"] });

  it("M306: the buyer reads what follows the acceptance in order, with no \"once it is accepted\" after its payment", () => {
    const p = planOf(advance(), "gulf");
    expect(p?.title).toMatch(/^Waiting for .+ to accept your order$/);
    // (when the order went first, then what follows the acceptance: "Sent today" after the proforma read as the proforma sent)
    expect(p?.body).toBe("Sent today. Once it accepts, it sends the proforma invoice. Then you pay against it through your bank, and upload its transfer confirmation.");
    expect(p?.body).not.toMatch(/moves on once it is accepted/);
  });

  it("M306: the others still read that the file waits on the acceptance", () => {
    const said = renderBi(msg("plan.order.wait", { buyer: { key: "no" }, proforma: { docType: "PROFORMA" }, advance: { key: "no" }, sent: { date: undefined }, told: { key: "no" } }));
    expect(said.en).toBe("Sent today. The file moves on once it is accepted. There is nothing for you to do until then.");
    expect(said.ar).toBe("أُرسل اليوم، ويتقدّم الملف عند قبوله. ولا شيء مطلوب منكم حتى ذلك الحين.");
  });

  it("M307: the seller waiting on the payment reads its next act to itself: \"your account\"", () => {
    const id = advance();
    COMMANDS.answerOrder(st, supplier, id, true);
    const pi = file(id).checklist.find((i) => i.type === "PROFORMA")!;
    FORM.submitDocument(st, supplier, id, pi.key, { name: "pi.pdf", size: 1000 }, "member", undefined, {
      number: "PI-1", date: "2026-10-01", currency: "USD", incoterm: "CFR Shuwaikh", total: 28000, payBank: "Garanti BBVA", payBic: "TGBATRIS", payAccount: "TR090006200012340006299801",
      lines: [{ desc: { en: "Terry cotton towels", ar: "مناشف قطنية" }, hs: "630260000000", qty: 4000, unit: "pcs", unitPrice: 7, value: 28000, netKg: 2880, grossKg: 3120, packages: 160, origin: "TR" }] });
    const p = planOf(id, "ningbo");
    expect(`${p?.title} ${p?.body}`).toMatch(/confirm the payment reached your account/);
    expect(`${p?.title} ${p?.body}`).not.toMatch(/reached its account/);
  });
});

// The third run of 1 December by hand: air, FCA Paris CDG, open account, perfumes from a new supplier by link, the
// importer's own new forwarder booking the flight and issuing the house air waybill and the delivery order
// (SF-26-01005 on the local copy).
describe("air, the importer's forwarder booking", () => {
  it("M308: the forwarder booking the carriage isn't asked to name a forwarder; the importer booking itself is", () => {
    const ready = (id: string) => {
      COMMANDS.answerOrder(st, supplier, id, true);
      const pi = file(id).checklist.find((i) => i.type === "PROFORMA")!;
      FORM.submitDocument(st, supplier, id, pi.key, { name: "pi.pdf", size: 1000 }, "member", undefined, {
        number: "PI-1", date: "2026-10-01", currency: "USD", incoterm: "FOB Izmir", total: 28000,
        lines: [{ desc: { en: "Terry cotton towels", ar: "مناشف قطنية" }, hs: "630260000000", qty: 4000, unit: "pcs", unitPrice: 7, value: 28000, netKg: 2880, grossKg: 3120, packages: 160, origin: "TR" }] });
      return id;
    };
    const fw = planOf(ready(open({ country: "TR", codes: ["630260000000"] })), "wafra");
    expect(fw?.title).toMatch(/^Book the carriage/);
    expect(fw?.secondary).toBeUndefined();
    const p = planOf(ready(open({ forwarder: undefined, country: "TR", codes: ["630260000000"] })), "gulf");
    expect(p?.title).toMatch(/^Book the carriage/);
    // (none named yet, naming the forwarder leads, the booking's dates after it: audit 228 KRL-07)
    expect(p?.primary?.label).toBe("Name your forwarder");
    expect(p?.secondary?.label).toBe("Add the dates of the booking");
  });

  it("M309: the importer waiting on its broker reads what the acceptance brings, not the title again", () => {
    expect(renderBi(msg("lead.asksOf.23")).en).toBe("Once it accepts, it gets the file and prepares the declaration from the checked documents.");
  });

  it("M310: the sheet names a forwarder that is its own agent at arrival as the parties card does", () => {
    const id = open();
    Object.assign(file(id), { agent: "wafra" });
    const rows = sheetRows(st, file(id), st.orgs.mirqab, words as never);
    expect(rows.find((r) => r.v.startsWith("Al-Wafra"))?.k).toBe("Forwarder and agent at the arrival port");
    expect(rows.some((r) => r.k === "Forwarder's agent")).toBe(false);
  });
});

// The fourth run of 1 December by hand: road from Saudi Arabia, DAP, open account, a GCC certificate of origin
// (SF-26-01006 on the local copy).
describe("the new-shipment page's count of what the supplier is asked for (M311)", () => {
  it("leaves out the packing list asked only if the invoice gives no packages and weights", () => {
    const f = { ...emptyForm(), exporter: "__new", newName: "Najd", newEmail: "x@najd.sa", newCountry: "SA", origin: "SA", codes: ["392410100002"],
      mode: "land" as const, incoterm: "DAP", payment: "open" as const, post: "nuwaiseeb" };
    const m = wizardModel(st, "gulf", f as never, "");
    const theirs = m.checklist.filter((i) => i.owner === "__new" || i.owner === m.draft?.exporter);
    expect(theirs.some((i) => i.type === "PL")).toBe(true);
    // the proforma, the invoice, the GCC certificate of origin and the CMR: four, the packing list not among them
    expect(m.fromSupplier).toBe(4);
  });
});

// The fifth run of 1 December by hand: bulk aggregates from Oman on a chartered vessel, a charter party bill and a
// weight certificate, CFR Shuaiba (SF-26-01007 on the local copy).
describe("goods in bulk: the forms ask no containers, packages or marks (V22, V24)", () => {
  it("the invoice and the charter party bill leave out the marks and containers for a bulk file, the bill asking its bags where it has any (OD-80)", () => {
    const id = open({ billKind: "paper" });
    const keys = (type: "INV" | "BL", bulk: boolean) => shownRows({ type, value: {} as never, s: { ...file(id), ...(bulk ? { bulk: true as const } : {}) }, st }).map((r) => r.key);
    expect(keys("INV", false)).toContain("marks");
    expect(keys("INV", true)).not.toContain("marks");
    expect(keys("BL", false)).toEqual(expect.arrayContaining(["container", "packages"]));
    expect(keys("BL", true)).not.toContain("container");
    // (bagged cargo on a charter states its bags: the owner, OD-80)
    expect(keys("BL", true)).toContain("packages");
    expect(keys("BL", true)).toContain("grossKg");
  });
});

// The sixth run of 1 December by hand: a multimodal bill by sea to Jebel Ali and on by road through Nuwaiseeb, CPT,
// open account (SF-26-01008 on the local copy).
describe("by land under a multimodal bill: no agent and no delivery order (M312)", () => {
  it("the importer recording the originals reads that the goods are delivered against one, not a delivery order", () => {
    const words = (land: "yes" | "no") => renderBi(msg("plan.originals.receive.body", { name: { org: "ningbo" }, courier: { code: "DHL Express" }, truck: { key: "no" }, day: { date: AT }, ref: { code: "7741200931" },
      broker: { org: "mirqab" }, order: { docType: "DO" }, agent: { org: "gma" }, land: { key: land }, certs: { key: "no" }, endorsed: { msg: msg("bills.endorsed", { kind: { key: "buyer" }, by: { org: "ningbo" }, buyer: { org: "gulf" }, you: { key: "yes" } }) } }), { st });
    expect(words("yes").en).toMatch(/so that the goods are delivered against one of them, endorsed by you\.$/);
    expect(words("yes").en).not.toMatch(/delivery order/);
    expect(words("no").en).toMatch(/can collect the delivery order from .+ against one of them, endorsed by you\.$/);
  });

  it("the broker hears the importer holds them and the goods are delivered against one", () => {
    const s = { ...file(open()), mode: "land" as const };
    expect(renderBi(billsInLine(st, s), { st }).en).toBe("Gulf Horizon Trading holds them: the goods are delivered against one of them, endorsed.");
    expect(renderBi(billsInLine(st, file(open())), { st }).en).toMatch(/to collect the delivery order from/);
  });
});

// The seventh run of 1 December by hand: no commercial value by air (SF-26-01009 on the local copy). The supplier typed
// the air waybill 176-44120931; the file's check flagged its last digit only once it was signed.
describe("an air waybill number that fails its check digit is said beside the field (V16 for air)", () => {
  it("names the digit it should end in, and says nothing for a good number or one not yet whole", () => {
    expect(awbSlip("176-44120931")?.en).toBe("Its last digit should be 0: check the number.");
    expect(awbSlip("176-44120931")?.ar).toBe("رقمها الأخير يجب أن يكون 0: راجعوا الرقم.");
    expect(awbSlip("176-44120930")).toBeUndefined();
    expect(awbSlip("176 4412 0930")).toBeUndefined();
    expect(awbSlip("176-4412")).toBeUndefined();
  });
});
