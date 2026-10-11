import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// A company updates its details from its own profile with the paper that shows them: the details follow the paper,
// Sila's reviewer checks the paper and each change, and the company keeps working meanwhile.

const AT = "2026-10-01T09:00:00.000Z";
const gulf = { org: "gulf", person: "p-fatima" };
const file = (n: string) => ({ name: `${n}.pdf`, size: 40_000, sha256: n.padEnd(64, "0").replace(/[^0-9a-f]/g, "a"), mime: "application/pdf" });
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("updating the company's details", () => {
  it("a renewed import licence with a new number: the number follows it, and Sila checks it", () => {
    expect(st.orgs.gulf.verified).toBe("verified");
    COMMANDS.addPaper(st, gulf, "IL", file("il2"), { number: "IL-2027-000777", validUntil: "2027-10-01T00:00:00.000Z" });
    expect(st.orgs.gulf.ids.importLicence).toBe("IL-2027-000777");
    const v = st.verifications.find((x) => x.org === "gulf" && x.state === "pending_review")!;
    expect(v).toBeTruthy();
    expect(v.evidence.find((e) => e.label.en === "Import licence number")?.note?.en).toMatch(/→ IL-2027-000777/);
    // the company keeps working while Sila checks
    expect(st.orgs.gulf.verified).toBe("verified");
    expect(st.notices.some((n) => n.org === "sila" && n.title.en.includes("updated its company details"))).toBe(true);
  });
  it("a new commercial registration with a new name and address", () => {
    COMMANDS.addPaper(st, gulf, "CR", file("cr2"), { number: st.orgs.gulf.ids.cr! }, { name: "Gulf Horizon General Trading Co. W.L.L.", address: "Block 1, Street 3, Shuwaikh Industrial" });
    expect(st.orgs.gulf.name.en).toBe("Gulf Horizon General Trading Co. W.L.L.");
    expect(st.orgs.gulf.city.en).toBe("Block 1, Street 3, Shuwaikh Industrial");
    const v = st.verifications.find((x) => x.org === "gulf" && x.state === "pending_review")!;
    expect(v.evidence.map((e) => e.label.en)).toEqual(expect.arrayContaining(["Legal name", "Registered address"]));
    // the same number isn't a change
    expect(v.evidence.some((e) => e.label.en === "Commercial registration number")).toBe(false);
  });
  it("Sila's reviewer rejects the change: the company is no longer verified", () => {
    COMMANDS.addPaper(st, gulf, "IL", file("il3"), { number: "IL-2027-000778" });
    const v = st.verifications.find((x) => x.org === "gulf" && x.state === "pending_review")!;
    COMMANDS.decideVerification(st, { org: "sila", person: "p-mariam" }, v.id, false, "The licence isn't on the ministry's register");
    expect(st.orgs.gulf.verified).toBe("unverified");
  });
});
