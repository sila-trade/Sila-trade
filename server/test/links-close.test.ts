import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { linkLive } from "@core/view";

// Request links expire when the file closes (OD-73, audit SEC-A012): cancelled, every link answers so; declared, a link
// stays live only for a party that still owes something on the file (the originals, title, a credit's settlement), and
// is otherwise done or closed.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

describe("a request link once the file closes", () => {
  it("cancelled: every link on the file is cancelled", () => {
    const s = st.shipments.find((x) => !x.cancelled && st.requests.some((r) => r.shipment === x.id) && !x.declaration.approvedAt)!;
    const imp = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer && p.admin && !p.left)!.id };
    COMMANDS.cancelShipment(st, imp, s.id, "Order withdrawn by the buyer");
    const after = st.shipments.find((x) => x.id === s.id)!;
    for (const r of st.requests.filter((x) => x.shipment === s.id)) expect(linkLive(after, r)).toBe("cancelled");
  });

  it("declared with nothing owed: every link is done or closed; a party still owing keeps its link", () => {
    const base = st.shipments.find((x) => !x.cancelled && x.payment === "open" && st.requests.filter((r) => r.shipment === x.id).length > 0)!;
    const filed = { ...base, declaration: { ...base.declaration, state: "filed" as const, filedAt: AT, tempNo: "TD-26-0001" },
      checklist: base.checklist.map((i) => ({ ...i, state: "checked" as const, doc: i.doc ?? `DOC-${i.key}` })) };
    const links = st.requests.filter((r) => r.shipment === base.id);
    for (const r of links) expect(["done", "closed"], r.to).toContain(linkLive(filed, r));
    // a party asked again for a document after the filing keeps its link until it sends it
    const owed = filed.checklist.find((i) => links.some((r) => r.to === i.owner))!;
    const asked = { ...filed, checklist: filed.checklist.map((i) => (i.key === owed.key ? { ...i, state: "needs_correction" as const } : i)) };
    expect(linkLive(asked, links.find((r) => r.to === owed.owner)!)).toBe("live");
  });
});
