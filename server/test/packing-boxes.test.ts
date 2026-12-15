import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { FORM } from "./form";
import { runChecks } from "@core/engine";
import { TRANSPORT_ITEMS } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The packing list's containers against the transport document's (run C15, N191): data in one shipment's documents that
// must not conflict (UCP 600 Art. 14(d)). Qibla Bank refused a presentation for a packing list naming PGRU5531207 under
// a bill naming PGRU5531209, which Sila had passed: it had no container on the packing list to check.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const ship = () => st.shipments.find((s) => s.mode === "sea" && !s.bulk && s.checklist.some((i) => i.type === "PL" && !i.doc) && s.checklist.some((i) => TRANSPORT_ITEMS.includes(i.type) && !i.doc))!;
let FILE = "";
const file = () => st.shipments.find((s) => s.id === FILE)!;
const row = (pick: (t: string) => boolean) => file().checklist.find((i) => pick(i.type) && !i.question)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const send = (pick: (t: string) => boolean, number: string, container: string) => {
  const it = row(pick);
  FORM.submitDocument(st, actor(it.owner), FILE, it.key, { name: `${number}.pdf`, size: 1000 }, "link", undefined, { number, container });
};
const flag = () => runChecks(st, file()).find((c) => c.key === "packing-boxes");

describe("the packing list's containers", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); FILE = ship().id; });

  it("naming one the transport document doesn't: the check fails, and the packing list goes back", () => {
    send((t) => t === "PL", "PL-1", "PGRU5531207");
    send((t) => TRANSPORT_ITEMS.includes(t as never), "BL-1", "PGRU5531209");
    const c = flag()!;
    expect(c.state).toBe("fail");
    expect(c.detail.en).toMatch(/PL-1 names PGRU5531207, not on the .+, which names PGRU5531209$/);
    expect(c.detail.ar).toContain("PGRU5531209");
    // (the packing list back to its sender; the carrier's document stands)
    expect(row((t) => t === "PL").state).toBe("needs_correction");
    expect(row((t) => TRANSPORT_ITEMS.includes(t as never)).state).not.toBe("needs_correction");
  });

  it("naming the transport document's: it passes; a packing list naming none isn't checked", () => {
    send((t) => t === "PL", "PL-2", "PGRU5531209");
    send((t) => TRANSPORT_ITEMS.includes(t as never), "BL-2", "PGRU5531209");
    expect(flag()?.state).toBe("pass");
  });
});
