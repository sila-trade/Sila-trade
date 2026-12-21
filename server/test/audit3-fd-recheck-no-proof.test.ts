import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { canDeleteAccount, staffCan } from "@core/policy";
import { papersPage } from "@core/papers-page";
import { homeAt, parseAmount } from "../../web/src/lib/format";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// FD, third audit: proof tests for re-check rows whose fix had no test naming it. Each passes on the audited commit
// (fbaa3707) when the fix holds. Belongs in: the core lane (server/test), beside the file each block names.

const AT = "2026-10-01T09:00:00.000Z";
const web = (p: string) => readFileSync(new URL(`../../web/src/${p}`, import.meta.url), "utf8");
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("CR10-001: the B/L form keeps a typed decimal (belongs in bill tests)", () => {
  it("gross weight and volume go through NumberField, which keeps the text and reads it as typed", () => {
    const src = web("components/sila/bill.tsx");
    expect(src).toMatch(/<NumberField /);
    // the two fields of each goods line are drawn by num(), which is NumberField
    expect(src).toMatch(/num\(`bl-w\$\{i\}`[^\n]*grossKg/);
    expect(src).toMatch(/num\(`bl-m\$\{i\}`[^\n]*cbm/);
    expect(src).not.toMatch(/replace\(\/\[\^\\d\.\]\/g/);
    // what NumberField hands on for each keystroke of "14300.5", "0.5", "12.75"
    const typed = (s: string) => [...s].map((_, i) => parseAmount(s.slice(0, i + 1)));
    expect(typed("14300.5").at(-1)).toBe(14300.5);
    expect(typed("0.5").at(-1)).toBe(0.5);
    expect(typed("12.75").at(-1)).toBe(12.75);
    // and the reconcile rule keeps "14300." while the parent shows 14300 (the same amount)
    expect(parseAmount("14300.")).toBe(parseAmount("14300"));
  });
});

describe("CR10-008: admin controls shown only with their permission (belongs in policy tests)", () => {
  it("an everyday seat at Sila may not delete accounts nor reach the ops pages", () => {
    const omar = { org: "sila", person: "p-omar" };
    expect(canDeleteAccount(st, omar)).toBe(false);
    expect(staffCan(st, omar, "ops")).toBe(false);
    const org = web("app/admin/organisations/page.tsx"), shell = web("components/shell.tsx");
    expect(org).toMatch(/canDeleteAccount\(st, me\.actor\) && <button/);
    expect(org).toMatch(/canAddOrg\(st, me\.actor\) && offBodies/);
    for (const href of ["/admin/suggestions", "/admin/health", "/admin/reviews"]) {
      const line = shell.split("\n").find((l) => l.includes(`href: "${href}"`))!;
      expect(line).toMatch(/staffCan\(me\.st, me\.actor, "ops"\)/);
    }
  });
});

describe("CR6-002: a company paper is valid through its last day, Kuwait's day (belongs in papers-page tests)", () => {
  it("reads 'Valid until' at 00:30 and 23:30 on its last day, 'Expired' the next day", () => {
    const p = st.papers.find((x) => x.org === "gulf" && x.validUntil)!;
    // stored as a date field stores it: 09:00 Kuwait on that day
    p.validUntil = homeAt("2026-12-06", "09:00");
    const statusAt = (day: string, time: string) => {
      const pg = papersPage(st, st.orgs.gulf, "trade", Date.parse(homeAt(day, time)));
      return pg.papers.find((x) => x.data.doc === p.doc)!;
    };
    expect(statusAt("2026-12-06", "00:30").status?.en).not.toBe("Expired");
    expect(statusAt("2026-12-06", "23:30").status?.en).not.toBe("Expired");
    expect(statusAt("2026-12-06", "23:30").data.tone).not.toBe("bad");
    expect(statusAt("2026-12-07", "00:30").status?.en).toBe("Expired");
  });
});

describe("CR7-002: a refused invitation stops the correction (belongs in a file-view component test)", () => {
  it("the details form returns before correctDetails when the new supplier's or forwarder's invitation failed", () => {
    const src = web("components/sila/file-view.tsx");
    const guard = src.indexOf(`if ((f.exporter === "__new" && !exporter) || (f.forwarder === "__new" && !forwarder)) return;`);
    const send = src.indexOf("const ok = await correctDetails(me.actor, s.id, { codes: recoded");
    expect(guard).toBeGreaterThan(0);
    expect(send).toBeGreaterThan(guard);
  });
});

describe("DOC-011: no review after signing (the owner, 8 December) (belongs in reader tests)", () => {
  it("there is no command that corrects a signed document from a review", () => {
    expect(Object.keys(COMMANDS)).not.toContain("resolveReview");
  });
});

describe("HLD-004: the refusals O15 leaves unreachable are marked; the opener's refusal guards it", () => {
  it("a broker opening a file for a client that hasn't appointed it is refused client_opens; the importer_arranges refusal is marked", () => {
    const src = web("lib/sila/actions.ts");
    expect(src).toMatch(/leaves the clearance to no one; arrangeClearance\s*\/\/ reaches it too: audit HLD-004/);
    expect(() => COMMANDS.createShipment(st, { org: "mirqab", person: "p-mona" }, { importer: "kap", broker: "mirqab" } as never))
      .toThrow(expect.objectContaining({ code: "client_opens" }));
  });
});
