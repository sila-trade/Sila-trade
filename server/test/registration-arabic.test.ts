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
