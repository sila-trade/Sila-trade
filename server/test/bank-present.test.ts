import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, resolveReview } from "@core/actions";
import { examineBy, nextActs, presentationDue, dueFrom } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { seesDoc, viewFor } from "@core/view";
import { planFor } from "@core/plan";

// the bank's advice to the importer: its own document, uploaded with what it asks (the documents' amount)
const advise = (a: Parameters<typeof COMMANDS.sendAdvice>[1], file: string, setId: string, number: string) => {
  const x = (st.bankSets ?? []).find((y) => y.id === setId)!, d = dueFrom(st, x);
  COMMANDS.sendAdvice(st, a, file, setId, undefined, { number, currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
};

// The documents a credit calls for reach the importer's bank as they come into the file, and go to it as the
// presentation with the last of them: the seller makes no set and takes no second step. Sila holds them only when its
// pre-check against the credit finds something, and the seller then decides; a refused set goes again once what the
// bank sent back is corrected. The bank's decision is its own, as before.

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (type: string) => file().checklist.find((i) => i.type === type)!;
const sets = () => (st.bankSets ?? []).filter((x) => x.shipment === FILE);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000 });
// the certificate of origin is in, its legalisation stamp read with low confidence: the seller confirms it, the last step
const confirmCoo = () => COMMANDS.resolveReview(st, seller, `RV-0415-COO`);

// a day after the seed: within the 21 days the documents are presented in (UCP 600 Art. 14 c)
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) + 86_400_000 }); });

describe("the documents under a credit", () => {
  it("reach the bank as they come in, and are presented with the last of them", () => {
    // in already: the bank sees it; not yet confirmed by its sender, nothing is presented
    expect(seesDoc(st, file(), "qibla", itemOf("INV").doc!)).toBe(true);
    expect(seesDoc(st, file(), "qibla", itemOf("COO").doc!)).toBe(true);
    expect(sets()).toHaveLength(0);
    // the importer's own papers stay its own
    const lic = file().checklist.find((i) => i.type === "IL")?.doc;
    if (lic) expect(seesDoc(st, file(), "qibla", lic)).toBe(false);
    confirmCoo();
    const set = sets()[0];
    expect(set).toMatchObject({ org: "siam", to: "qibla" });
    expect(set.docs.map((d) => st.docs[d].type).sort()).toEqual(["BL", "COO", "INV", "PL"]);
    // the scans are in; the five banking days run once the originals reach the bank (UCP 600 Art. 14(b))
    expect(examineBy(set)).toBeUndefined();
    expect(nextActs(file(), set)).toEqual([]);
    expect(file().events.some((e) => /^The documents the credit calls for are all in: presented to Qibla Bank/.test(e.action.en))).toBe(true);
    // the bank is told, and the seller
    expect([...st.mails, ...st.notices.map((n) => ({ to: n.org, subject: n.title }))].some((m) => m.to === "siam" && /presented to Qibla Bank/.test(m.subject.en))).toBe(true);
    // once: nothing more is due while the bank examines it
    expect(presentationDue(st, file(), new Date(Date.parse(AT) + 86_400_000).toISOString())).toBeUndefined();
    // the seller sends the originals; the bank records them received, then decides
    expect(() => COMMANDS.receiveOriginals(st, seller, FILE, set.id)).toThrow(expect.objectContaining({ code: "not_now" }));
    COMMANDS.sendSetOriginals(st, seller, FILE, set.id, "DHL", "DHL-0415");
    COMMANDS.receiveOriginals(st, bank, FILE, set.id, "QB-IN-9");
    expect(examineBy(sets()[0])).toBeTruthy();
    COMMANDS.recordBankAct(st, bank, FILE, set.id, "complying", "QB-EX-9");
    advise(bank, FILE, set.id, "ADV-QB-EX-9");
    expect(sets()[0].acts?.[0]).toMatchObject({ kind: "complying", ref: "QB-EX-9" });
  });

  it("all in before Sila presented with the last of them, are not presented by another change to the file", () => {
    // the last step taken as before automatic presentation existed: the file is left all in, not presented
    resolveReview(st, seller, "RV-0415-COO");
    expect(presentationDue(st, file(), new Date(Date.parse(AT) + 86_400_000).toISOString())?.held).toEqual([]);
    const mails = st.mails.length, notices = st.notices.length;
    // the importer moves the arrival: nothing goes to the bank, nobody is told of a presentation
    COMMANDS.updateDates(st, { org: "kap", person: "p-kap" }, FILE, undefined, new Date(Date.parse(AT) + 6 * 86_400_000).toISOString());
    expect(sets()).toHaveLength(0);
    expect(file().events.some((e) => /presented to|sent for collection to/.test(e.action.en))).toBe(false);
    expect([...st.mails.slice(mails).map((m) => m.subject.en), ...st.notices.slice(notices).map((n) => n.title.en)].some((t) => /present|sent for collection/i.test(t))).toBe(false);
    // presenting is the seller's step, on its card
    COMMANDS.presentAsTheyAre(st, seller, FILE);
    expect(sets()[0]).toMatchObject({ org: "siam", to: "qibla" });
  });

  it("are held when Sila's pre-check finds something, and the seller decides to present them as they are, signed", () => {
    // late, too: past the 21 days after shipment
    setEnv({ now: () => Date.parse(AT) + 25 * 86_400_000 });
    // an invoice over the credit's amount
    const lc = st.docs[itemOf("LC").doc!];
    lc.total = (st.docs[itemOf("INV").doc!].total ?? 0) - 500;
    confirmCoo();
    expect(sets()).toHaveLength(0);
    const due = presentationDue(st, file(), new Date(Date.parse(AT) + 25 * 86_400_000).toISOString())!;
    expect(due.held.map((r) => r.label.en)).toEqual(expect.arrayContaining(["Amount", "Within 21 days of shipment"]));
    expect(() => COMMANDS.presentAsTheyAre(st, bank, FILE)).toThrow(expect.objectContaining({ code: "not_seller" }));
    COMMANDS.presentAsTheyAre(st, seller, FILE);
    expect(sets()[0]).toMatchObject({ to: "qibla" });
    // the seller's call, kept on the file with what Sila had found
    expect(file().wentAhead?.some((w) => w.step === "bank:present" && w.open.some((o) => /Amount/.test(o.reason.en)))).toBe(true);
  });

  it("go again, corrected, once the bank's refusal is answered by a new version of what it sent back", () => {
    confirmCoo();
    const first = sets()[0];
    const inv = itemOf("INV").doc!;
    COMMANDS.receiveOriginals(st, bank, FILE, first.id);
    COMMANDS.recordBankAct(st, bank, FILE, first.id, "discrepant", "QB-DISC-3", "Invoice doesn't state the credit number", [inv], { disposal: "holding" });
    expect(itemOf("INV").state).toBe("needs_correction");
    expect(sets()).toHaveLength(1);
    // the corrected invoice, stating the credit's number
    COMMANDS.submitDocument(st, seller, FILE, itemOf("INV").key, pdf("INV-2"), "link", undefined, { number: "INV-0415-2", creditRef: st.docs[itemOf("LC").doc!].number });
    const again = sets().find((x) => x.id !== first.id)!;
    expect(again).toMatchObject({ to: "qibla" });
    expect(again.docs).toContain(itemOf("INV").doc!);
    expect(sets().find((x) => x.id === first.id)!.replacedBy).toBe(again.id);
  });

  it("the discrepancies in several documents are said as a list: 'the commercial invoice and …', never a comma alone (D501)", () => {
    confirmCoo();
    const first = sets()[0];
    const docs = [itemOf("INV").doc!, first.docs.find((d) => d !== itemOf("INV").doc!)!];
    COMMANDS.receiveOriginals(st, bank, FILE, first.id);
    COMMANDS.recordBankAct(st, bank, FILE, first.id, "discrepant", "QB-DISC-4", "Two documents differ from the credit", docs, { disposal: "holding" });
    const org = file().importer, v = viewFor(st, org), s = v.shipments.find((x) => x.id === FILE)!, p = Object.values(v.people).find((x) => x.org === org)!;
    const me = { ws: "trade", org: v.orgs[org], person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never;
    const said = [planFor(s, me, Date.now(), { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never)].flatMap((x) => [x?.title, x?.body, ...(x?.also ?? [])]).join(" ");
    expect(said).toMatch(/The discrepancies are in the [^.,]+ and [^.]+\./);
  });
});

