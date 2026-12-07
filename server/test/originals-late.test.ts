import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { lateCerts, owesOriginals } from "@core/originals";
import { seed } from "@core/seed";
import type { Doc } from "@core/types";

// An original certificate signed after the courier left (M110): the seller sends it in a second sending, as practice
// does, recorded with its own courier and tracking number (the owner, OD-55).

describe("a late original certificate goes in a second sending (OD-55)", () => {
  it("owed again once a further original certificate is in, sent once with its own courier", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0398")!;
    const seller = { org: s.exporter, person: Object.values(st.people).find((p) => p.org === s.exporter && !p.left)!.id };
    COMMANDS.sendOriginals(st, seller, s.id, "DHL", "111");
    expect(owesOriginals(st, s, s.exporter)).toBe(false);
    expect(() => COMMANDS.sendOriginals(st, seller, s.id, "DHL", "222")).toThrow(expect.objectContaining({ code: "already_sent" }));
    // the phytosanitary certificate's original, signed after the courier left
    const d = { id: "D-PHYTO-LATE", type: "PHYTO", number: "PC-1", issuer: s.exporter, submittedBy: s.exporter, person: seller.person, at: new Date().toISOString(), version: 1, fingerprint: "x" } as Doc;
    st.docs[d.id] = d;
    s.checklist.push({ key: "PHYTO", type: "PHYTO", label: { en: "Phytosanitary certificate", ar: "شهادة الصحة النباتية" }, owner: s.exporter, due: "before_arrival", state: "checked", addedBy: "asked", doc: d.id } as never);
    expect(lateCerts(st, s, s.exporter)).toEqual(["PHYTO"]);
    expect(owesOriginals(st, s, s.exporter)).toBe(true);
    const seen = new Set(st.notices);
    COMMANDS.sendOriginals(st, seller, s.id, "Aramex", "333");
    expect(s.originalsSent?.later).toMatchObject([{ courier: "Aramex", ref: "333", certs: ["PHYTO"] }]);
    expect(s.originalsSent?.courier).toBe("DHL");
    expect(st.notices.some((n) => !seen.has(n) && n.org === s.importer)).toBe(true);
    expect(owesOriginals(st, s, s.exporter)).toBe(false);
    expect(() => COMMANDS.sendOriginals(st, seller, s.id, "Aramex", "444")).toThrow(expect.objectContaining({ code: "already_sent" }));
  });
});
