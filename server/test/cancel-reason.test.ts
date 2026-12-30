import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { cancelReasons } from "@core/file-words";
import { CANCEL_REASONS } from "@core/types";
import { boot, fresh } from "./audit-r3-3/kit";

// Why a file is cancelled is a choice each party reads in its own language, or else the person's own words, kept as
// written (audit 228 KCF-10). Held over every reason and every seeded file whose importer may close it.

beforeAll(() => { boot(); });

describe("a cancellation's reason", () => {
  it("is kept in both languages for each reason, and as written for any other words", () => {
    const seen = new Set<string>();
    let closed = 0;
    for (const r of [...CANCEL_REASONS, "Our own words"]) {
      const st = fresh();
      for (const s of st.shipments) {
        const person = Object.values(st.people ?? {}).find((p) => (p as { org?: string }).org === s.importer) as { id: string } | undefined;
        if (!person) continue;
        const a = { org: s.importer, person: person.id };
        const offered = cancelReasons(st, s, a).map((x) => x.v);
        for (const v of offered) expect(CANCEL_REASONS).toContain(v);
        try { COMMANDS.cancelShipment(st, a, s.id, r); } catch { continue; }
        const why = st.shipments.find((x) => x.id === s.id)!.cancelled!.reason;
        if (r === "Our own words") expect(why).toEqual({ en: r, ar: r });
        else { expect(why.en).not.toBe(r); expect(why.ar).toMatch(/[\u0600-\u06FF]/); seen.add(`${r}:${why.en}`); }
        closed++;
      }
    }
    expect(closed).toBeGreaterThan(0);
    expect(new Set([...seen].map((x) => x.split(":").slice(1).join(":"))).size).toBe(new Set([...seen].map((x) => x.split(":")[0])).size);
  });
});
