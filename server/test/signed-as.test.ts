import { describe, expect, it } from "vitest";
import { docDetailsWords } from "@core/doc-words";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { signedAs } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Who signed a document is who typed their name with the e-mailed code (routes/sign.ts records it), never the first name
// the link's contact once signed with (round 2 FC-112: a bank's request for payment, signed "C2 Bank Officer" on its link,
// read "Signed by Faisal Al-Bader"). Held over every document of the example scenario: marked as made or changed by the
// command, its details say the signed name; one the command didn't touch keeps its own.
const AT = "2026-10-01T09:00:00.000Z";
describe("a document names who signed it, on a link signed by another of the company's signatories (FC-112)", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) });
  it("every document the command made or changed keeps the name signed with; the others keep their own", () => {
    const before = seed(AT), after: State = structuredClone(before);
    const docs = Object.values(after.docs).filter((d) => !!before.people[d.person]);
    expect(docs.length).toBeGreaterThan(10);
    const touched = new Set(docs.filter((_, i) => i % 3 === 0).map((d) => d.id));
    for (const id of touched) after.docs[id].version += 1;
    for (const person of new Set(docs.map((d) => d.person))) signedAs(before, after, person, "C2 Bank Officer");
    const off: string[] = [];
    for (const d of docs) {
      const said = docDetailsWords(after, after.docs[d.id]);
      const signer = JSON.stringify(said).includes("C2 Bank Officer");
      if (touched.has(d.id) !== signer) off.push(`${d.id}: touched ${touched.has(d.id)}, says the typed name ${signer}`);
    }
    expect(off).toEqual([]);
  });
});
