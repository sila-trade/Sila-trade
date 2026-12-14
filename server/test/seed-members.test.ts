import { describe, expect, it } from "vitest";
import { seed } from "@core/seed";

// Every company on Sila in the demo has someone in it: a company registers through its first person, so a member with
// nobody is one no request can reach (run C6, 14 December: a shipment named to Al-Fanar Clearance waited for an
// acceptance nobody could give).
describe("the demo's companies", () => {
  it("each member company has at least one person", () => {
    const st = seed("2026-10-01T09:00:00.000Z");
    const lonely = Object.values(st.orgs).filter((o) => o.member && !o.removed && !Object.values(st.people).some((p) => p.org === o.id && !p.left)).map((o) => o.id);
    expect(lonely).toEqual([]);
  });
});
