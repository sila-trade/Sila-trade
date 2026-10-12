import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { originClaim } from "@core/engine";
import { resetEnv } from "@core/env";
import { agencySees, atAgency, atCustoms, customsSees, releaseTargets } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { invoiceIn, toRelease } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// When a file reaches customs and the agencies. The importer's consent is given at opening; the file reaches the post,
// and each agency whose goods it is, with the first documents sent to it, from the supplier's invoice on. Until then no
// desk lists it and nobody there is told. And goods re-exported from a GCC state (Spanish salmon from Dammam) are not a
// GCC origin claim: no GCC certificate is asked for, and the certificate the Dammam chamber issues for them passes.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
const SALMON = { mode: "sea" as const, country: "ES", from: "SA", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh Port", codes: ["030311000000"], payment: "open" as const, billKind: "swb" as const };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const seat = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
const line = { desc: { en: "Sockeye salmon (red salmon), frozen", ar: "سلمون أحمر مجمد" }, hs: "030311000000", qty: 2000, unit: "kg", unitPrice: 10, value: 20000, origin: "ES", packages: 200, netKg: 2000, grossKg: 2160 };
const send = (id: string, type: string, entered: Record<string, unknown>) => {
  const it = file(id).checklist.find((i) => i.type === type)!;
  COMMANDS.submitDocument(st, supplier, id, it.key, { name: `${type}.pdf`, size: 1000 }, "link", undefined, { number: `${type}-1`, date: "2026-10-01", ...entered });
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("when a file reaches customs and the agencies", () => {
  it("consent at opening tells nobody: no desk lists the file, no officer or agency is notified", () => {
    const notices = st.notices.length, mails = st.mails.length;
    const id = COMMANDS.createShipment(st, imp, { ...SALMON, share: true, broker: "mirqab" }) as string;
    expect(file(id).customs.shared).toBe(true);
    expect(atCustoms(file(id))).toBe(false);
    expect(customsSees(st, seat("kgac"), file(id))).toBe(false);
    expect(agencySees(st, seat("pafn"), file(id))).toBe(false);
    const fresh = st.notices.slice(0, st.notices.length - notices).concat();
    expect(fresh.filter((n) => n.ws === "customs" || n.ws === "agency")).toHaveLength(0);
    expect(st.mails.slice(0, st.mails.length - mails).filter((m) => m.to === "kgac" || m.to === "pafn")).toHaveLength(0);
  });

  it("before the supplier's invoice, nothing goes to customs or the agencies, by hand or automatically", () => {
    const id = COMMANDS.createShipment(st, imp, { ...SALMON, share: true, broker: "mirqab" }) as string;
    send(id, "COO", { issuedIn: "SA", issuingBody: "Asharqia Chamber", form: "general", lines: [{ ...line, hs: "030311" }] });
    expect(invoiceIn(file(id))).toBe(false);
    expect(releaseTargets(st, imp, file(id))).not.toContain("kgac");
    expect(toRelease(st, file(id)).flatMap((x) => x.to)).not.toContain("kgac");
    const coo = file(id).checklist.find((i) => i.type === "COO")!.doc!;
    expect(() => COMMANDS.releaseDocuments(st, imp, id, ["kgac"], [coo])).toThrow(/from the supplier's invoice/);
    expect(atCustoms(file(id))).toBe(false);
  });

  it("the invoice sent on reaches the post and the food agency, with one notice each; later documents add none", () => {
    const id = COMMANDS.createShipment(st, imp, { ...SALMON, share: true, broker: "mirqab" }) as string;
    send(id, "INV", { currency: "USD", incoterm: "CIF Shuwaikh Port", total: 20000, lines: [line] });
    expect(invoiceIn(file(id))).toBe(true);
    const plan = toRelease(st, file(id));
    expect(plan.flatMap((x) => x.to)).toContain("kgac");
    const notices = st.notices.length;
    COMMANDS.setDistribution(st, imp, id, true);
    expect(atCustoms(file(id))).toBe(true);
    expect(atAgency(file(id), "pafn")).toBe(true);
    expect(customsSees(st, seat("kgac"), file(id))).toBe(true);
    expect(agencySees(st, seat("pafn"), file(id))).toBe(true);
    const fresh = () => st.notices.slice(0, st.notices.length - notices);
    expect(fresh().filter((n) => n.org === "kgac").map((n) => n.title.en)).toEqual(["New file sent in"]);
    expect(fresh().filter((n) => n.org === "pafn").map((n) => n.title.en)).toEqual([expect.stringMatching(/^New file for you/)]);
    const after = st.notices.length;
    send(id, "PL", { lines: [{ ...line, batch: "ES-VGO-2609-041", produced: "2026-09-18", expires: "2028-09-17" }] });
    expect(st.notices.slice(0, st.notices.length - after).filter((n) => n.org === "kgac" || n.org === "pafn")).toHaveLength(0);
  });

  it("re-exported goods from a GCC state are not a GCC origin claim", () => {
    const id = COMMANDS.createShipment(st, imp, { ...SALMON, share: true, broker: "mirqab" }) as string;
    expect(file(id).checklist.some((i) => i.rule === "O-COO-GCC")).toBe(false);
    send(id, "INV", { currency: "USD", incoterm: "CIF Shuwaikh Port", total: 20000, lines: [line] });
    send(id, "COO", { issuedIn: "SA", issuingBody: "Asharqia Chamber", form: "general", legalised: true, lines: [{ ...line, hs: "030311" }] });
    expect(file(id).checklist.some((i) => i.rule === "O-COO-GCC")).toBe(false);
    expect(originClaim(st, file(id))).toBeUndefined();
    const origin = file(id).checks.find((c) => c.key === "origin")!;
    expect(origin.state).toBe("pass");
    expect(origin.detail?.en).toMatch(/Spain on the file, the invoice and the certificate .*shipped from Saudi Arabia/);
  });
});
