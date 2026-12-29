import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { changeAsked } from "@core/kyb";
import { resetEnv, setEnv } from "@core/env";
import { sheetRows } from "@core/filing";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// An importer's code in Kuwait Customs' system: given at registration (or later, from its own settings), kept on the
// company, and on every declaration sheet its broker files from.

const AT = "2026-10-01T09:00:00.000Z";
const words = { L: (b: { en: string }) => b.en, tx: (en: string) => en, lang: "en" as const };
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("the importer's customs code", () => {
  it("is kept from registration and shown on the declaration sheet", () => {
    const reg = COMMANDS.registerCompany(st, null, { kind: "trading", name: "Wafra Trading", cr: "CR-55120", city: "Kuwait", email: "ops@wafra.example", licence: "IL-2026-55120", customsCode: " 104900 ",
      person: { name: "Noura Al-Wafra", role: "Director", email: "noura@wafra.example" } });
    expect(st.orgs[reg.org].ids.customsCode).toBe("104900");
    // Sila's reviewer checks it with the rest of the registration
    expect(st.verifications.find((v) => v.org === reg.org)?.evidence.map((e) => e.label.en)).toContain("Customs code");
    const s = st.shipments.find((x) => x.importer === "gulf" && x.broker)!;
    const row = sheetRows(st, s, st.orgs[s.broker!], words).find((r) => r.k === "Importer's customs code");
    expect(row).toMatchObject({ v: st.orgs.gulf.ids.customsCode, group: "parties" });
  });
  it("is the importer's own to give later; a broker can't set one", () => {
    delete st.orgs.gulf.ids.customsCode;
    // (held to the rule registration holds it to: a number as customs prints it, never "ABC"; audit RUN-001)
    expect(() => COMMANDS.setCustomsCode(st, { org: "gulf", person: "p-fatima" }, "ABC")).toThrow(expect.objectContaining({ code: "bad_customs_code" }));
    COMMANDS.setCustomsCode(st, { org: "gulf", person: "p-fatima" }, "104582");
    // (a verified company's code waits on Sila's reviewer: audit KON-01)
    expect(st.orgs.gulf.ids.customsCode).not.toBe("104582");
    // (its record shows the code asked for, under review, until the reviewer decides)
    expect(changeAsked(st, "gulf", "customsCode")?.now).toBe("104582");
    (() => { const v = st.verifications.find((x) => x.org === "gulf" && !x.person && x.state === "pending_review")!; COMMANDS.decideVerification(st, { org: "sila", person: "p-mariam" }, v.id, true, "Checked with its issuer"); })();
    expect(st.orgs.gulf.ids.customsCode).toBe("104582");
    expect(changeAsked(st, "gulf", "customsCode")).toBeUndefined();
    // (asked of Sila's reviewer, then changed on its approval, each in the log: audit KON-01)
    expect(st.audit.some((x) => /^Asked Sila's reviewer to change the customs code to 104582$/i.test(x.what.en))).toBe(true);
    expect(st.audit.some((x) => /^Changed .* record on the reviewer's approval: customs code 104582$/i.test(x.what.en))).toBe(true);
    expect(() => COMMANDS.setCustomsCode(st, { org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab")!.id }, "1")).toThrow(expect.objectContaining({ code: "not_yours" }));
    expect(() => COMMANDS.setCustomsCode(st, { org: "gulf", person: "p-fatima" }, " ")).toThrow(expect.objectContaining({ code: "bad_customs_code" }));
  });
});
