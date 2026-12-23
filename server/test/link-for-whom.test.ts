import { describe, expect, it } from "vitest";
import { forWhom, linkHeadWords } from "@core/link-words";
import { onImporterSide } from "@core/policy";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A request link's page is headed by whose order the documents are for (round 2 FC-107, FE-108: a supplier's link the
// importer's broker sent read "Documents for <the broker>", though the order is the importer's). Held over every request
// of the example scenario and every company that could send one: anyone on the importer's side heads it with the importer.
const AT = "2026-10-01T09:00:00.000Z";
describe("a request link names whose order the documents are for (FC-107)", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) });
  const st = seed(AT);
  it("every file, every possible sender: the importer's side heads it with the importer", () => {
    const off: string[] = [];
    for (const s of st.shipments) for (const from of Object.keys(st.orgs)) {
      const who = forWhom(s, from);
      if (onImporterSide(s, from) && who !== s.importer) off.push(`${s.id} from ${from}: ${who}`);
      if (!onImporterSide(s, from) && who !== from) off.push(`${s.id} from ${from} (not the importer's side): ${who}`);
    }
    expect(off).toEqual([]);
  });
  it("the supplier's page on a file its importer's broker sent names the importer", () => {
    const s = st.shipments.find((x) => !!x.broker && x.exporter && st.orgs[x.exporter])!;
    const h = linkHeadWords(st, s, st.orgs[s.exporter!], { from: s.broker!, now: Date.parse(AT) });
    expect(h.title.en).toContain(st.orgs[s.importer].name.en.split(" ")[0]);
    expect(h.title.en).not.toContain(st.orgs[s.broker!].name.en.split(" ")[0]);
  });
});
