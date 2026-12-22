import { beforeAll, describe, expect, it } from "vitest";
import { recheck } from "@core/engine";
import { resetEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import type { Actor } from "@core/policy";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { agencyFilePage } from "../../web/src/lib/sila/agency-page";
import { customsFilePage } from "../../web/src/lib/sila/customs-page";
import { declarationSheetPage } from "../../web/src/lib/sila/declaration-page";
import { partyFilePage } from "../../web/src/lib/sila/file-page";

// A file of 3,000 goods lines (a consolidated invoice of spare parts) is worked on its pages, not only read by the API
// (large-invoice.test.ts): the page's measure of what it has already said made a word pattern for each of the file's
// 12,000 goods names, and the declaration sheet took five seconds before anything was drawn (audit t8-05).

const N = 3000, BUDGET = 1500;
let st: State;
const time = (f: () => unknown) => { const t = Date.now(); f(); return Date.now() - t; };

beforeAll(() => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv();
  st = seed("2026-10-01T09:00:00.000Z");
  const s = st.shipments.find((x) => x.id === "SF-26-0398")!, l0 = s.lines![0];
  s.lines = Array.from({ length: N }, (_, i) => ({ ...l0, desc: { en: `Spare part ARC-${i}, bearing housing for an industrial pump, cast iron`, ar: `قطعة غيار ARC-${i}، مبيت محمل لمضخة صناعية` } }));
  recheck(st, s);
});

describe("the pages of a file of 3,000 goods lines", () => {
  const s = () => st.shipments.find((x) => x.id === "SF-26-0398")!;
  const seat = (org: string): Actor => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
  it("the importer's and the broker's file", () => {
    expect(time(() => partyFilePage(st, s(), s().importer, seat(s().importer)))).toBeLessThan(BUDGET);
    expect(time(() => partyFilePage(st, s(), s().broker!, seat(s().broker!)))).toBeLessThan(BUDGET);
  });
  it("the declaration sheet", () => {
    expect(time(() => declarationSheetPage(st, s(), seat(s().broker!)))).toBeLessThan(BUDGET);
  });
  it("customs' file and the agency's", () => {
    const cus = Object.values(st.people).find((p) => st.orgs[p.org]?.kind === "customs")!;
    expect(time(() => customsFilePage(st, s(), { org: cus.org, person: cus.id }))).toBeLessThan(BUDGET);
    const ag = Object.values(st.orgs).find((o) => o.kind === "agency")!;
    expect(time(() => agencyFilePage(st, s(), ag, Date.parse("2026-10-01T09:00:00.000Z")))).toBeLessThan(BUDGET);
  });
});
