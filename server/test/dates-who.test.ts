import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { transportRow } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { canDate } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// Who moves a file's shipping and arrival dates (audit PRC-03). The manifest and the arrival are the carrier's to state
// (GCC Common Customs Law Arts. 30, 39): once the goods ship, the dates follow the transport document, and a supplier
// that doesn't carry them no longer moves them; once the declaration is filed, only the carrier, its agent at arrival or
// the broker corrects them, and the importer records the day its goods arrived, never the ship date (audit t3b-08).

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const FILE = "SF-26-0412";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const later = (days: number) => new Date(Date.parse(AT) + days * DAY).toISOString();
const move = (org: string, eta: string) => COMMANDS.updateDates(st, actor(org), FILE, undefined, eta);

describe("who moves the file's dates", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => {
    resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    file().etd = later(-5); file().eta = later(20);
  });

  it("before the goods ship: any party on the file, the supplier included", () => {
    expect(transportRow(file())?.doc).toBeUndefined();
    move(file().exporter, later(22));
    expect(file().eta).toBe(later(22));
  });

  it("once the transport document is in: no longer the supplier that doesn't carry the goods; the importer still", () => {
    const row = transportRow(file())!;
    // (the carrier issues the transport document; on this file the line's agent sends it, not the supplier)
    if (row.owner === file().exporter) row.owner = "pearl";
    FORM.submitDocument(st, actor(row.owner), FILE, row.key, { name: "bl.pdf", size: 1000 }, "link", undefined, { number: "COSU6123456780", date: "2026-09-26", consignee: file().importer });
    expect(canDate(file(), actor(file().exporter))).toBe(false);
    expect(() => move(file().exporter, later(25))).toThrow("The goods have shipped: the dates follow the transport document");
    move(file().importer, later(24));
    expect(file().eta).toBe(later(24));
  });

  it("once the declaration is filed: only the carrier, its agent or the broker; the importer the arrival alone", () => {
    file().declaration.state = "filed";
    expect(() => COMMANDS.updateDates(st, actor(file().importer), FILE, later(-4))).toThrow("The declaration is filed: only the carrier, its agent at arrival or the broker corrects the ship date");
    expect(file().etd).toBe(later(-5));
    move(file().importer, later(19));
    expect(file().eta).toBe(later(19));
    move(file().broker!, later(23));
    expect(file().eta).toBe(later(23));
  });
});

// Audit t2-11: two parties changed a file's dates at once, and the second, from a form opened before the first saved,
// replaced the first's in silence. The form sends the dates it showed; changed meanwhile, the save is refused with the
// dates as they now stand, for the reader to look again.
describe("a file's dates changed while another party's form was open", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => {
    resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    file().etd = later(5); file().eta = later(25);
  });
  const opened = () => ({ etd: file().etd, eta: file().eta });

  it("are said as they now stand, and the form's dates are not written over them", () => {
    const seen = opened();
    // (the broker saves first)
    COMMANDS.updateDates(st, actor(file().broker!), FILE, later(6), later(26), seen);
    expect(() => COMMANDS.updateDates(st, actor(file().importer), FILE, later(4), later(24), seen))
      .toThrow("The dates were changed meanwhile: now ships 7 Oct, arrives 27 Oct. Check them and save again");
    expect(file().etd).toBe(later(6));
    expect(file().eta).toBe(later(26));
  });

  it("in Arabic too", () => {
    const seen = opened();
    COMMANDS.updateDates(st, actor(file().broker!), FILE, undefined, later(26), seen);
    try { COMMANDS.updateDates(st, actor(file().importer), FILE, undefined, later(24), seen); expect.unreachable(); } catch (e) {
      expect((e as { reason: { ar: string } }).reason.ar).toMatch(/^تغيّرت المواعيد في هذه الأثناء، وهي الآن: الشحن .+، الوصول .+\. راجعوها واحفظوا مجدداً$/);
    }
  });

  it("are saved over once the form has the dates as they stand, or when they are already the ones asked for", () => {
    const seen = opened();
    COMMANDS.updateDates(st, actor(file().broker!), FILE, later(6), later(26), seen);
    // (the same dates the other party saved: nothing to say)
    COMMANDS.updateDates(st, actor(file().importer), FILE, later(6), later(26), seen);
    COMMANDS.updateDates(st, actor(file().importer), FILE, later(4), later(24), opened());
    expect(file().eta).toBe(later(24));
  });

  it("are taken as they come from a sender that doesn't say what it saw (the walks, the server's own jobs)", () => {
    COMMANDS.updateDates(st, actor(file().broker!), FILE, later(6), later(26));
    COMMANDS.updateDates(st, actor(file().importer), FILE, later(4), later(24));
    expect(file().eta).toBe(later(24));
  });

  it("the server takes the dates seen with the new ones, and nothing else beside them", async () => {
    const { parseArgs } = await import("../src/core/execute");
    const seat = { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "t", ws: "trade", actor: { org: "gulf", person: "p-fatima" } } as const;
    expect(parseArgs("updateDates", [FILE, later(4), later(24), { etd: later(5), eta: later(25) }], seat).args[3]).toEqual({ etd: later(5), eta: later(25) });
    expect(parseArgs("updateDates", [FILE, null, later(24), {}], seat).args).toEqual([FILE, undefined, later(24), {}]);
    // (the dates read, always: without them the server changed dates another party had set since, audit R3-4-005)
    expect(() => parseArgs("updateDates", [FILE, later(4), later(24)], seat)).toThrow();
    expect(() => parseArgs("updateDates", [FILE, later(4), later(24), { etd: later(5), who: "x" }], seat)).toThrow();
  });
});

describe("the forms that change the dates", () => {
  it("send the dates they opened on, and save over the dates the file has once a change meanwhile was said", async () => {
    const fs = await import("node:fs");
    const read = (f: string) => fs.readFileSync(new URL(`../../web/src/components/sila/${f}`, import.meta.url), "utf8");
    const modal = read("file-view.tsx"), link = read("party-screen.tsx");
    expect(modal).toMatch(/const \[seen, setSeen\] = useState<[^>]+>\(\(\) => \(\{ etd: s\.etd, eta: s\.eta \}\)\);/);
    expect(modal).toMatch(/const from = seen \?\? \{ etd: s\.etd, eta: s\.eta \}; if \(await updateDates\(me\.actor, s\.id, shift\(from\.etd, etd\), shift\(from\.eta, eta\), from, offBill \? why\.trim\(\) : undefined\)\) onClose\(\); else setSeen\(null\);/);
    expect(link).toMatch(/const \[seen, setSeen\] = useState<[^>]+>\(\(\) => \(\{ etd: s\.etd, eta: s\.eta \}\)\);/);
    expect(link).toMatch(/if \(await updateDates\(me\.actor, s\.id, sent\.etd, sent\.eta, from, offBill \? why\.trim\(\) : undefined\)\) \{[^}]*setSeen\(\{ etd: sent\.etd \?\? from\.etd, eta: sent\.eta \?\? from\.eta \}\); \} else setSeen\(null\);/);
  });
});
