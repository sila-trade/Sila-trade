import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { originClaim } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Doc, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Where a duty-free origin's goods meet a free zone (audit 228 KRC-09). A GCC State's national product never comes out
// of one (Common Customs Law Arts. 85, 88). Under GAFTA's rules a free zone doesn't take an Arab origin away by itself:
// goods made in one have none; goods only stored or transhipped in one keep it, shown by a through bill of lading or the
// zone's customs certificate, and customs decides. A GAFTA certificate issued over twelve months before shipment is said.
// Held over every combination: the group, where the file says the goods leave from, the seller's and the producer's
// free zone, and the certificate's age.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const imp = { org: "gulf", person: "p-fatima" }, JAFZ = { en: "Jebel Ali Free Zone", ar: "المنطقة الحرة بجبل علي" };
let n = 0;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

function fileOf(country: string, o: { fileZone: boolean; sellerZone: boolean; producerZone: boolean; age: number }) {
  resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
  const st: State = seed(AT);
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["841451100001"], share: true, payment: "open", billKind: "swb" }) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  if (o.fileZone) s.origin.freeZone = true;
  st.orgs.ningbo.country = country;
  st.orgs.ningbo.freeZone = o.sellerZone ? JAFZ : undefined;
  st.orgs.maker = { ...st.orgs.ningbo, id: "maker", freeZone: o.producerZone ? JAFZ : undefined, activity: "maker" };
  const shipped = Date.parse(AT) - 10 * DAY, put = (type: string, d: Partial<Doc>) => {
    const row = s.checklist.find((i) => i.type === type && !i.part && !i.question);
    if (!row) return;
    const doc = `DOC-G${n++}`;
    st.docs[doc] = { id: doc, type, number: `${type}-1`, issuer: "ningbo", submittedBy: "ningbo", at: AT, version: 1, source: "member", date: new Date(shipped).toISOString().slice(0, 10), ...d } as Doc;
    row.doc = doc;
  };
  put("COO", { form: country === "EG" ? "arab" : "gcc", issuedIn: country, producer: "maker", date: new Date(shipped - o.age * DAY).toISOString().slice(0, 10) } as Partial<Doc>);
  put(s.checklist.find((i) => ["BL", "SWB", "AWB", "CMR"].includes(i.type))?.type ?? "SWB", {});
  return { st, s };
}

describe("a duty-free origin's goods and a free zone", () => {
  it("fail out of a GCC State's free zone, and under GAFTA only where made in one; else customs decides on the proof of direct transport", () => {
    for (const country of ["EG", "SA"]) for (const fileZone of [false, true]) for (const sellerZone of [false, true]) for (const producerZone of [false, true]) for (const age of [100, 400]) {
      const { st, s } = fileOf(country, { fileZone, sellerZone, producerZone, age });
      const c = originClaim(st, s)!, zone = c.proofs.find((p) => p.key === "zone"), aged = c.proofs.find((p) => p.key === "age");
      const at = `${country} file ${fileZone} seller ${sellerZone} producer ${producerZone} age ${age}`;
      expect(c.group, at).toBe(country === "EG" ? "arab" : "gcc");
      const want = country === "EG"
        ? (producerZone ? "fails" : fileZone || sellerZone ? "open" : "ok")
        : (fileZone || producerZone ? "fails" : sellerZone ? "open" : "ok");
      expect(zone?.state, at).toBe(want);
      if (want === "open" && country === "EG") expect(zone!.detail!.en, at).toMatch(/Customs decides$/);
      expect(aged?.state, at).toBe(country === "EG" && age > 365 ? "open" : undefined);
      expect(c.state === "fail", at).toBe(want === "fails");
    }
  });
});
