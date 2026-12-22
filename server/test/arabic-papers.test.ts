import { describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { papersPage } from "@core/papers-page";
import { reviewOf } from "@core/review";
import { DOC } from "@core/catalog";
import { paperIssuer, PAPER_ISSUER } from "@core/parties";
import type { DocType } from "@core/types";
import { arFem } from "../../web/src/lib/i18n";

// A company's papers in Arabic (audit A to Z): each paper's validity agrees with it, "السجل التجاري ساري حتى", "الرخصة
// سارية حتى" (t1-09: "سارية حتى" for every paper); and a Kuwaiti company's paper names its issuer in Arabic from Sila's
// one table, never as the sender typed it in English (t1-10: "Ministry of Commerce and Industry · 731905" on the Arabic page).

const NOW = Date.parse("2026-10-01T09:00:00.000Z");
const start = () => { resetEnv(); const st = seed("2026-10-01T09:00:00.000Z"); setEnv({ fabricate: false }); return st; };
const fem = (t: DocType) => arFem(DOC[t].name.ar);

describe("a company's papers page in Arabic", () => {
  it("says each paper's validity in its own gender, and its issuer in Arabic", () => {
    const st = start();
    const mine = st.papers.filter((p) => p.org === "gulf");
    // (the sender typed the issuer in English, as the upload did)
    for (const p of mine) p.issuedBy = { en: paperIssuer(p.type)?.en ?? "Some issuer", ar: paperIssuer(p.type)?.en ?? "Some issuer" };
    const types = new Set(mine.map((p) => p.type));
    expect([...types].some((t) => fem(t)) && [...types].some((t) => !fem(t)), "the example importer holds papers of both genders").toBe(true);
    for (const row of papersPage(st, st.orgs.gulf, "trade", NOW).papers) {
      const t = row.data.type;
      if (row.status && row.data.until && Date.parse(row.data.until) > NOW) expect(row.status.ar, `${t}: ${row.status.ar}`).toMatch(fem(t) ? /^سارية حتى / : /^ساري حتى /);
      if (PAPER_ISSUER[t]) {
        expect(row.issuer?.ar, t).toBe(paperIssuer(t)!.ar);
        expect(row.issuer?.ar, `${t}: Latin in the Arabic issuer`).not.toMatch(/[A-Za-z]/);
      }
    }
  });
  it("says a paper run out in its own gender", () => {
    const st = start();
    const mine = st.papers.filter((p) => p.org === "gulf");
    for (const p of mine) p.validUntil = "2026-01-15T00:00:00.000Z";
    for (const row of papersPage(st, st.orgs.gulf, "trade", NOW).papers) if (row.status) expect(row.status.ar, row.data.type).toBe(fem(row.data.type) ? "منتهية" : "منتهٍ");
  });
});

describe("one table of Kuwait's paper issuers", () => {
  it("names each issuer in both languages, the papers page's and the review's alike", () => {
    expect(paperIssuer("CR")).toEqual({ en: "Ministry of Commerce and Industry", ar: "وزارة التجارة والصناعة" });
    expect(paperIssuer("SIG")?.ar).toBe("الهيئة العامة للقوى العاملة");
    const st = start();
    const v = { id: "KYB-T", org: "gulf", at: "2026-10-01T09:00:00.000Z", state: "pending_review", evidence: [] } as never;
    const cr = reviewOf(st, v, "2026-10-01T09:00:00.000Z").find((c) => c.key === "cr")!;
    expect(cr.note.ar).toContain("وزارة التجارة والصناعة");
    expect(cr.note.en).toContain("the Ministry of Commerce and Industry");
    expect(cr.note.ar, "the CR is masculine").not.toMatch(/سارية/);
  });
});
