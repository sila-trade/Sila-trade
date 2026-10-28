import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { dutyOnFiling, dutySaid } from "@core/filing";
import { govUses, CUSTOMS } from "@core/gov";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Foreign goods trucked in from another GCC state entered the customs union at that state's port, which cleared them and
// collected the duty for Kuwait's account, a copy of its declaration travelling with them under seal; or they crossed in
// transit, duty suspended, and are charged at the Kuwaiti border (GCC customs union; GCC Common Customs Law Arts. 69–73;
// docs/build/TRADE-FLOWS.md §10.10). At Abdali, facing Iraq, Kuwait is the first point of entry.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
const words = { L: (x: { en: string }) => x.en, tx: (en: string) => en, lang: "en" as const };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = (post: string, country = "CN") => COMMANDS.createShipment(st, imp, {
  mode: "land", country, post, exporter: "ningbo", currency: "USD", incoterm: `DAP ${post === "abdali" ? "Abdali" : "Nuwaiseeb"}`,
  codes: ["841451100001"], share: true, broker: "mirqab", payment: "open",
}) as string;
const entry = (id: string) => file(id).checklist.find((i) => i.type === "ENTRYDECL");

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("foreign goods by road from another GCC state", () => {
  it("asks the first point of entry's declaration at the Saudi-facing borders, not at Abdali nor for GCC goods", () => {
    expect(entry(open("nuwaiseeb"))).toMatchObject({ due: "before_arrival" });
    expect(entry(open("salmi"))).toBeTruthy();
    // facing Iraq, Kuwait is the first point of entry; GCC goods move freely on their certificate of origin
    expect(entry(open("abdali"))).toBeUndefined();
    expect(entry(open("nuwaiseeb", "SA"))).toBeUndefined();
    // customs uses it
    expect(govUses(st, CUSTOMS)).toContain("ENTRYDECL");
  });

  it("puts no duty on goods whose first point of entry collected it, and the usual duty on goods in transit", () => {
    const paid = open("nuwaiseeb");
    COMMANDS.submitDocument(st, seller, paid, entry(paid)!.key, pdf(`E-${paid}`), "link", undefined, { number: "SA-DMM-26-778812", issuedIn: "SA", issuingBody: "Dammam port customs", dutyPaid: true });
    expect(dutySaid(st, file(paid), words)).toBe("None: paid at the first point of entry, Saudi Arabia, declaration SA-DMM-26-778812");
    expect(dutyOnFiling(st, file(paid)).en).toMatch(/paid at the goods' first point of entry/);
    const transit = open("nuwaiseeb");
    COMMANDS.submitDocument(st, seller, transit, entry(transit)!.key, pdf(`T-${transit}`), "link", undefined, { number: "SA-TR-26-1102", issuedIn: "SA", dutyPaid: false });
    expect(dutySaid(st, file(transit), words) ?? "").not.toMatch(/first point of entry/);
  });
});

describe("the duty on a delivered duty paid (DDP) file", () => {
  it("still comes to the importer of record as the payment request, the supplier bearing it (Incoterms 2020 DDP A9)", () => {
    const ddp = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "DDP Kuwait",
      codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb" }) as string;
    expect(dutyOnFiling(st, file(ddp)).en).toBe("The duty payment request comes to you on Customs eServices; under DDP the supplier bears the duty.");
    const cif = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb" }) as string;
    expect(dutyOnFiling(st, file(cif)).en).not.toMatch(/DDP/);
  });
});
