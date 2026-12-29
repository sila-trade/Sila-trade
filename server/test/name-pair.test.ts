import { describe, expect, it } from "vitest";
import { COMMANDS, namePair } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A name as Sila holds it (round 2 FD-125, FD-103, FF-119): its Latin form in no Arabic letters, its Arabic in Arabic
// letters only, the Latin standing in for an Arabic not given. One rule, namePair, read by every command that takes a
// person's or a company's name from a form; the team forms asked no Arabic name, and registration, a broker's recorded
// client and a company Sila adds took Latin as the Arabic and Arabic as the Latin.
const AT = "2026-10-01T09:00:00.000Z";
const code = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return e.code; throw e; } return null; };
const CASES: [string, string | undefined, string | null][] = [
  ["Mariam Al-Ali", "مريم العلي", null], ["Mariam Al-Ali", undefined, null], ["Mariam Al-Ali", "", null],
  ["Mariam Al-Ali", "Mariam Al-Ali", "bad_name"], ["Mariam Al-Ali", "مريم Ali", "bad_name"], ["مريم العلي", "مريم العلي", "bad_name_latin"], ["Mariam العلي", undefined, "bad_name_latin"],
];

describe("one name rule for every name-taking command (FD-125, FD-103)", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) });
  it("namePair: the Latin in Latin, the Arabic in Arabic, the Latin standing in", () => {
    for (const [en, ar, want] of CASES) {
      expect(code(() => namePair(en, ar)), `${en} / ${ar}`).toBe(want);
      if (!want) expect(namePair(en, ar)).toEqual({ en, ar: ar || en });
    }
  });
  const sila = { org: "sila", person: Object.values(seed(AT).people).find((p) => p.org === "sila" && p.owner)?.id ?? "p-mariam" };
  const gulfAdmin = (st: ReturnType<typeof seed>) => ({ org: "gulf", person: Object.values(st.people).find((p) => p.org === "gulf" && p.admin && !p.left)!.id });
  it("the team forms and Sila's people forms take the rule: a refused pair is refused, a good one kept", () => {
    for (const [en, ar, want] of CASES) {
      let st = seed(AT);
      const made = code(() => COMMANDS.addMember(st, gulfAdmin(st), { name: en, nameAr: ar, email: `x${CASES.indexOf([en, ar, want])}@gulf.example` }));
      expect(made, `addMember ${en} / ${ar}`).toBe(want);
      st = seed(AT);
      const at = code(() => COMMANDS.addPersonAt(st, sila, "kgac", { name: en, nameAr: ar, email: `y@kgac.example`, admin: false }));
      expect(at === want || (want === null && at !== "bad_name" && at !== "bad_name_latin"), `addPersonAt ${en} / ${ar}: ${at}`).toBe(true);
    }
  });
});
