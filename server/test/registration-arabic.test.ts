import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// A company registers with its name as its commercial registration gives it in Arabic, and its person with theirs:
// Arabic screens show them. Run C6 (14 December): a brokerage registered with one name read in English among Arabic
// words on every party's Arabic screen.
describe("registering in both languages", () => {
  it("the company's and the person's Arabic names are kept; without them the one name stands for both", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const reg = { kind: "broker" as const, name: "Khaleej Clearing Co. W.L.L.", nameAr: "شركة الخليج للتخليص ذ.م.م", cr: "CR 778812", city: "Shuwaikh, Kuwait", email: "info@khaleej.example", licence: "CB-2019-0412",
      person: { name: "Yousef Al-Ajmi", nameAr: "يوسف العجمي", role: "Licensed broker", email: "yousef@khaleej.example" } };
    const { org, person } = COMMANDS.registerCompany(st, null, reg) as { org: string; person: string };
    expect(st.orgs[org].name).toEqual({ en: "Khaleej Clearing Co. W.L.L.", ar: "شركة الخليج للتخليص ذ.م.م" });
    expect(st.people[person].name).toEqual({ en: "Yousef Al-Ajmi", ar: "يوسف العجمي" });
    const { nameAr: _, ...plain } = reg;
    const two = COMMANDS.registerCompany(st, null, { ...plain, email: "b@k.example", cr: "CR 778813", person: { ...plain.person, nameAr: undefined, email: "y2@k.example" } }) as { org: string; person: string };
    expect(st.orgs[two.org].name.ar).toBe("Khaleej Clearing Co. W.L.L.");
  });
});

describe("a company registered with one name gives its Arabic name afterwards (run C8, 14 December)", () => {
  it("its admin gives the company's; anyone their own; never in Latin letters, never another's company", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const org = Object.values(st.orgs).find((o) => o.kind === "broker" && o.member && Object.values(st.people).some((p) => p.org === o.id && p.admin && !p.left))!;
    const admin = Object.values(st.people).find((p) => p.org === org.id && p.admin && !p.left)!;
    org.name = { en: "Khaleej Clearing Co.", ar: "Khaleej Clearing Co." }; org.short = { en: "Khaleej", ar: "Khaleej" };
    // (before Sila verifies it: a verified company's Arabic name is its registration's, audit run 2 t1-03)
    org.verified = "pending";
    COMMANDS.setArabicName(st, { org: org.id, person: admin.id }, "شركة الخليج للتخليص", "company");
    expect(st.orgs[org.id].name.ar).toBe("شركة الخليج للتخليص");
    expect(st.orgs[org.id].short.ar).toBe("شركة الخليج للتخليص");
    COMMANDS.setArabicName(st, { org: org.id, person: admin.id }, "يوسف العجمي", "person");
    expect(st.people[admin.id].name.ar).toBe("يوسف العجمي");
    expect(() => COMMANDS.setArabicName(st, { org: org.id, person: admin.id }, "Khaleej", "company")).toThrow();
    const other = Object.values(st.people).find((p) => p.org === org.id && !p.admin && !p.left);
    if (other) expect(() => COMMANDS.setArabicName(st, { org: org.id, person: other.id }, "اسم آخر", "company")).toThrow();
  });
});
