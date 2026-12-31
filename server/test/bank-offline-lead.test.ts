import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { itemFor } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { planFor } from "@core/plan";
import { bankSetPage } from "@core/set-page";
import { setOriginalsSent } from "@core/money";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The seller waiting on the importer's bank to receive its originals: where the bank works in Sila, the bank records
// them in; where it doesn't, the presentation is the courier's delivery, and the seller is led to enter its day from the
// tracking (the owner, audit 228 KTF-05). Held over every case: the payment, the bank in Sila or not, the originals
// sent or not, the delivery day entered or not.

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0418";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "jebel", person: "p-rashid" };
const NBK = { name: "National Bank of Kuwait", email: "tf@nbk.example", country: "KW" };
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const docOf = (t: string) => file().checklist.find((i) => i.type === t)!.doc!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.padEnd(64, "0").replace(/[^0-9a-f]/g, "a").slice(0, 64) });
function planOf(org: string) {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === FILE)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  const me = { ws: "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, Date.parse(AT), words as never);
}

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) + 86_400_000 }); });

// (under a collection the documents go for collection through the bank, never presented on paper by the seller: URC 522)
const CASES = (["lc", "cad"] as const).flatMap((payment) => [true, false].flatMap((joined) => (payment === "lc" ? [true, false] : [false]).flatMap((sent) =>
  (sent ? [true, false] : [false]).map((entered) => ({ payment, joined, sent, entered })))));

describe("the seller's step while its originals go to the importer's bank", () => {
  it.each(CASES)("%o", ({ payment, joined, sent, entered }) => {
    const s = file();
    s.payment = payment;
    if (payment === "lc") {
      s.checklist.push(itemFor(st.rules.find((r) => r.id === "P-LC")!, s));
      FORM.submitDocument(st, imp, FILE, "LC", pdf("lc"), "member", undefined, { number: "ILC-26-0418", currency: "USD", total: 30000 });
    }
    COMMANDS.nameBank(st, imp, FILE, NBK);
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank" && o.email === NBK.email)!;
    if (joined) bank.member = true; else { bank.member = false; for (const r of st.requests) if (r.to === bank.id) delete r.opened; }
    if (payment === "cad") {
      COMMANDS.setCollectionTerms(st, seller, FILE, { account: "AE07 0331 2345", charges: "drawer", protest: false, onUnpaid: "hold" });
    }
    if (payment === "cad") { const q = planOf(seller.org).primary; expect(q?.kind === "link" && q.href.endsWith("#set-delivered")).toBe(false); return; }
    const id = (st.bankSets ?? []).find((x) => x.shipment === FILE && x.org === seller.org)?.id
      ?? COMMANDS.makeBankSet(st, seller, FILE, [docOf("INV"), docOf("PL"), docOf("BL")], { bank: "Emirates NBD, Dubai", ref: "" })!;
    const set = () => (st.bankSets ?? []).find((x) => x.id === id)!;
    if (!set().to) COMMANDS.presentBankSet(st, seller, FILE, id, "Emirates NBD, Dubai");
    if (sent) COMMANDS.sendSetOriginals(st, seller, FILE, id, "DHL", "1234567890");
    if (entered) COMMANDS.recordDelivered(st, seller, FILE, id, "2026-10-02");
    const p = planOf(seller.org);
    const offline = !joined && !!setOriginalsSent(set()) && !set().received;
    expect(p.primary?.kind === "link" && p.primary.href.endsWith("#set-delivered")).toBe(offline);
    expect(/isn't on Sila: the originals are presented when the courier delivers them/.test(p.body ?? "")).toBe(offline);
    // (the link lands on the form: the set's page shows it while the originals are on their way, whichever the bank, the
    // seller entering the delivery from the tracking; audit 228 KTF-06)
    const v = viewFor(st, seller.org), seen = v.shipments.find((x) => x.id === FILE)!, vset = (v.bankSets ?? []).find((x) => x.id === id)!;
    const places = (bankSetPage(v, seen, vset, seller.org, seller) ?? []).filter((b) => b.shown).flatMap((b) => b.places ?? []);
    expect(places.includes("set-delivered")).toBe(!!setOriginalsSent(set()) && !set().received);
    // (and what is left to it: the day entered, or entering it)
    if (offline) expect(/on the day you entered/.test(p.body ?? "")).toBe(entered);
  });
});
