import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { dueFrom } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";

// A draft accepted under a collection against acceptance, unpaid at maturity, protested and returned to the seller
// (URC 522 Art. 24, 26): the importer took the documents on its acceptance, and the seller pursues the draft with it
// outside Sila. What each reads once it is back (R6 by hand on Test, 4 November).

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State, now = Date.parse(AT);
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
const planOf = (org: string) => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === FILE)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  return planFor(s, { ws: "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, now, words as never);
};

beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ now: () => now } as never); st = seed(AT); });

describe("an accepted draft unpaid at maturity, protested and returned", () => {
  it("the seller reads that its draft came back protested; the importer, that the seller pursues it with it", () => {
    Object.assign(file(), { payment: "cad", collection: "da", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" } });
    for (const r of st.reviews) if (r.shipment === FILE) r.state = "done" as never;
    COMMANDS.answerCollection(st, bank, FILE, true, "QB-COL");
    COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12", charges: "drawee", protest: true, onUnpaid: "hold", tenor: { days: 30, from: "bl" } });
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "ACC-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    COMMANDS.recordBankAct(st, bank, FILE, set, "accepted", "QB-ACC", "", [], { maturity: new Date(now + 30 * 864e5).toISOString() } as never);
    now += 31 * 864e5;
    COMMANDS.recordBankAct(st, bank, FILE, set, "dishonoured", "QB-DSH");
    COMMANDS.recordBankAct(st, bank, FILE, set, "returned", "QB-RET");
    expect(planOf("siam")).toMatchObject({ tone: "done", title: "Qibla Bank returned the accepted draft unpaid" });
    expect(planOf("siam")?.body).toMatch(/protested\. Kuwait Auto Parts took the documents on its acceptance, so your claim on the draft is pursued outside Sila\.$/);
    expect(planOf("kap")).toMatchObject({ tone: "wait", title: "The accepted draft went back to Siam Tyre Industry unpaid" });
    expect(planOf("kap")?.body).toMatch(/^Qibla Bank returned it on .*, protested, reference QB-RET\. You took the documents on your acceptance, so Siam Tyre Industry pursues the draft with you outside Sila\.$/);
  });
});
