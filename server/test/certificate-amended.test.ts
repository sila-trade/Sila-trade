import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { agencyChecks } from "@core/agency";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { DESKS, bodyName, bodyShort } from "@core/law";
import { seed } from "@core/seed";
import type { DocType, Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A health or halal certificate dated after the goods left is a ground for holding the consignment, "except
// supplementary or amended certificates, provided the original certificate or a true copy is present" (PAFN Resolution
// 6/2023 Art. 54(5)). One rule reads it, the trade's checks and PAFN's desk alike (audit r2 FG-110): held here over both
// certificates, every order of the original's and the later version's dates against the sailing, and a later version
// whose original Sila holds, one whose original it doesn't, and a certificate that amends nothing.

const NOW = "2026-12-04T08:00:00.000Z", SAILED = "2026-11-20";
const BEFORE = { original: "2026-11-15", later: "2026-11-18" }, AFTER = { original: "2026-11-25", later: "2026-11-28" };
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
const CHICKEN = "020714000015";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => [...file(id).checklist].reverse().find((x) => x.type === t && !x.doc) ?? file(id).checklist.find((x) => x.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, t: string, e: Record<string, unknown>, tag = t) => COMMANDS.submitDocument(st, sup, id, item(id, t).key, pdf(`${id}-${tag}`), "member", undefined, e as never);
const pafn = () => ({ id: "pafn", kind: "agency", name: bodyName("pafn" as never), short: bodyShort("pafn" as never), agencies: DESKS.pafn, country: "KW", city: { en: "", ar: "" } }) as unknown as Org;

/** A frozen-chicken file that sailed on SAILED, its certificate of `type` sent, sent back and sent again. */
function twoVersions(type: DocType) {
  const id = COMMANDS.createShipment(st, imp, { country: "BR", from: "BR", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: [CHICKEN], value: 15000, share: true, broker: "mirqab",
    mode: "sea", post: "shuwaikh", payment: "open", etd: SAILED, eta: "2026-12-10" } as unknown as NewShipment) as string;
  const line = { desc: { en: "Frozen chicken cuts", ar: "x" }, hs: CHICKEN, qty: 1000, unit: "kg", unitPrice: 10, value: 10000, netKg: 1000, grossKg: 1100, packages: 100, origin: "BR", batch: "B-1", produced: "2026-11-01", expires: "2027-10-01" };
  send(id, "INV", { number: "INV-1", date: "2026-11-10", currency: "USD", incoterm: "CFR", total: 10000, lines: [line], payBank: "Banco do Brasil", payBic: "BRASBRRJXXX", payAccount: "0001 2345 6789" });
  send(id, "PL", { number: "PL-1", date: "2026-11-10", lines: [line] });
  send(id, "BL", { number: `BL-${id}`, date: SAILED, vessel: "MV TEST", voyage: "001", container: "MSKU1234565", packages: 100, grossKg: 1100, pol: "Santos", polCode: "BRSSZ", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "gulf" });
  file(id).etd = SAILED;
  const cert = (n: string) => ({ number: n, date: BEFORE.original, issuingBody: "Ministry of Agriculture, Brazil", verifyRef: `V-${n}`, produced: "2026-11-01", covers: { batches: ["B-1"] } });
  send(id, type, cert(`${type}-1`), `${type}-1`);
  if (item(id, type).state !== "needs_correction") COMMANDS.returnItem(st, imp, id, item(id, type).key, { en: "Re-issue it", ar: "x" });
  send(id, type, cert(`${type}-1A`), `${type}-1A`);
  const later = st.docs[item(id, type).doc!];
  return { id, later, original: st.docs[later.supersedes!] };
}

/** The four places that say it: the trade's check and PAFN's desk check of each certificate. */
const said = (id: string, type: DocType) => {
  const trade = runChecks(st, file(id)).find((c) => c.key === (type === "HEALTH" ? "certificate-goods" : "halal-dates"));
  const desk = agencyChecks(st, file(id), pafn()).find((c) => c.key === (type === "HEALTH" ? "hc-dates" : "halal-dates"));
  return { trade: trade?.state, desk: desk?.state };
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

describe("a certificate dated after the goods left, and its amendment (PAFN Resolution 6/2023 Art. 54(5); r2 FG-110)", () => {
  for (const type of ["HEALTH", "HALAL"] as DocType[]) {
    for (const original of [BEFORE.original, AFTER.original]) for (const later of [BEFORE.later, AFTER.later]) for (const kind of ["amends one held", "amends one not held", "amends nothing"] as const) {
      it(`${type}: original ${original}, later version ${later}, ${kind}`, () => {
        const f = twoVersions(type);
        f.original.date = original;
        f.later.date = later;
        if (kind === "amends one not held") f.later.supersedes = "DOC-NOT-HELD";
        if (kind === "amends nothing") delete f.later.supersedes;
        const afterSailing = later > SAILED;
        const excepted = kind === "amends one held" && original <= SAILED;
        const want = afterSailing && !excepted ? "fail" : "pass";
        expect(said(f.id, type)).toEqual({ trade: want, desk: want });
      });
    }
  }
});
