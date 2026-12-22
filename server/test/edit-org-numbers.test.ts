import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv } from "@core/env";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Sila's staff correcting a company's numbers (admin/organisations, editOrg) hold them to the rule registration,
// "Record a client" and the company's own customs code hold them to (review.ts crNumber, customsCodeNumber,
// registrationNumberOk: audit C3, B4): a commercial registration and a customs code in digits, a licence as letters and
// digits. Final audit FC-09: "41AB99" was kept as a company's commercial registration.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const staff = { org: "sila", person: "p-mariam" };
const refusal = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return e.code; throw e; } return null; };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("Sila's staff editing a company's numbers", () => {
  it("refuses a commercial registration with letters, and keeps the old one", () => {
    const before = st.orgs.dhow.ids.cr;
    expect(refusal(() => COMMANDS.editOrg(st, staff, "dhow", { name: st.orgs.dhow.name.en, email: st.orgs.dhow.email, cr: "41AB99" }))).toBe("bad_cr");
    expect(st.orgs.dhow.ids.cr).toBe(before);
  });
  it("refuses a customs code that isn't digits, and a licence that can't be one", () => {
    expect(refusal(() => COMMANDS.editOrg(st, staff, "dhow", { name: st.orgs.dhow.name.en, email: st.orgs.dhow.email, cr: "377519", customsCode: "12-AB" }))).toBe("bad_customs_code");
    expect(refusal(() => COMMANDS.editOrg(st, staff, "dhow", { name: st.orgs.dhow.name.en, email: st.orgs.dhow.email, cr: "377519", importLicence: "!!" }))).toBe("bad_licence");
  });
  it("keeps the numbers as the papers print them: digits, the register's label left out", () => {
    COMMANDS.editOrg(st, staff, "dhow", { name: st.orgs.dhow.name.en, email: st.orgs.dhow.email, cr: "CR 377520", customsCode: "104583", importLicence: "IL-2026-0001" });
    expect(st.orgs.dhow.ids.cr).toBe("377520");
    expect(st.orgs.dhow.ids.customsCode).toBe("104583");
    expect(st.orgs.dhow.ids.importLicence).toBe("IL-2026-0001");
  });
  it("still clears a number left empty", () => {
    COMMANDS.editOrg(st, staff, "dhow", { name: st.orgs.dhow.name.en, email: st.orgs.dhow.email, cr: "377519", importLicence: "" });
    expect(st.orgs.dhow.ids.importLicence).toBeUndefined();
  });
});

// The name screens show (`short`) follows a correction of the legal name where it was the legal name: a company that
// registered with an Arabic name kept its old English name on every screen and e-mail (final audit FC-15).
describe("Sila's staff correcting a company's name", () => {
  it("renames it where screens show it, in the language corrected", () => {
    const o = st.orgs.dhow;
    o.name = { en: "Al-Dhow Foodstuf Company", ar: "شركة الذاو للمواد الغذائية" }; o.short = { ...o.name };
    COMMANDS.editOrg(st, staff, "dhow", { name: "Al-Dhow Foodstuff Company", email: o.email });
    expect(o.name).toEqual({ en: "Al-Dhow Foodstuff Company", ar: "شركة الذاو للمواد الغذائية" });
    expect(o.short).toEqual({ en: "Al-Dhow Foodstuff Company", ar: "شركة الذاو للمواد الغذائية" });
  });
  it("keeps a short name the company goes by that isn't its legal name", () => {
    const o = st.orgs.dhow;
    o.name = { en: "Al-Dhow Foodstuff Company W.L.L.", ar: "شركة الذاو" }; o.short = { en: "Al-Dhow Foodstuff", ar: "الذاو" };
    COMMANDS.editOrg(st, staff, "dhow", { name: "Al-Dhow Foodstuff Company K.S.C.", email: o.email });
    expect(o.short.en).toBe("Al-Dhow Foodstuff");
  });
});
