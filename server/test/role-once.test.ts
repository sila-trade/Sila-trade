import { beforeEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { msg, renderBi } from "@core/msg";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Audit FC-11: a supplier's e-mail read "قبل المورد المورد FC Anatolia Textiles A.Ş. الطلب": the template writes the role
// ("قبل المورد {sup}") and the name came with its role too. An Arabic sentence says a party's role once, whatever the
// template and the call give it.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("a party's role, said once", () => {
  it("a template that writes the role and a name given with its role read the role once", () => {
    const s = st.shipments.find((x) => x.exporter && st.orgs[x.exporter])!;
    const said = renderBi(msg("title.answerOrder.1", { sup: { org: s.exporter!, role: true } }), { st, s });
    expect(said.ar.startsWith("قبل المورد ")).toBe(true);
    expect(said.ar).not.toMatch(/المورد المورد/);
    expect(said.en).not.toMatch(/supplier/i);
  });
  it("a role word the reader needs once more, apart, stays", () => {
    const s = st.shipments.find((x) => x.exporter && st.orgs[x.exporter])!;
    const said = renderBi(msg("title.answerOrder.1", { sup: { org: s.exporter! } }), { st, s });
    expect(said.ar.match(/المورد/g)?.length).toBe(1);
  });
});

// Simulation SIM-S3-001: a new member of Sila's own team read "Layla Al-Sabah added you to Sila on Sila".
import { TEMPLATES } from "../src/mail/templates";
import { joinOrgWords } from "@core/org-words";
describe("Sila's own team joins Sila, never \"Sila on Sila\"", () => {
  it("the invitation and the join page name Sila once; another company stays \"on Sila\"", () => {
    const sila = { en: "Sila", ar: "صلة" }, by = { en: "Layla Al-Sabah", ar: "ليلى الصباح" };
    for (const lang of ["en", "ar"] as const) {
      const m = TEMPLATES.invite({ url: "https://x", org: sila, by }, lang);
      expect(m.subject).not.toMatch(/Sila on Sila|صلة في صلة/);
      expect(TEMPLATES.joinConfirm({ url: "https://x", org: sila }, lang).subject).not.toMatch(/Sila on Sila|صلة في صلة/);
    }
    expect(TEMPLATES.invite({ url: "https://x", org: { en: "Nour Trading", ar: "نور التجارية" }, by }, "en").subject).toMatch(/^Layla Al-Sabah added you to Nour Trading on Sila(\s|$)/);
    expect(joinOrgWords({ en: "Sila", ar: "صلة" }).en).not.toMatch(/Sila on Sila|Join Sila$/);
  });
});
