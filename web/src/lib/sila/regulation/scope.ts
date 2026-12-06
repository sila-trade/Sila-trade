import type { Bi } from "../../i18n";
import { linesUnder, tariffReady } from "../tariff";

// What a ban still covers once part of it is lifted (the audit's CR9-001): a body lifts a ban on some of its goods, from
// some of its countries or some of its regions, and the rest stays in force. PAAF 240/2022 lifts the ban on German
// cattle (0102) only; customs circular 9/2019, which it partly ends, keeps German sheep, goats and camels banned.

/** The codes a ban on `code` still covers once the lifted codes are taken off: none where a lifted code covers it, the
 * code itself where none falls under it, else the next level's codes under it in Kuwait's tariff, each looked at again.
 * No lifted codes means the lift names no goods: it covers all of them. Undefined where the answer needs the tariff and
 * it isn't loaded. */
export function codesLeft(code: string, lifted: string[]): string[] | undefined {
  if (!lifted.length || lifted.some((c) => code.startsWith(c))) return [];
  if (!lifted.some((c) => c.startsWith(code))) return [code];
  if (!tariffReady()) return undefined;
  const next = [...new Set(linesUnder(code, Infinity).map((l) => l.code.slice(0, code.length + 2)))];
  const out: string[] = [];
  for (const c of next) {
    const left = codesLeft(c, lifted);
    if (!left) return undefined;
    out.push(...left);
  }
  return out;
}

/** Whether a lift on these codes touches a ban on `code` at all (the same goods, wider or narrower). */
export const codesMeet = (code: string, lifted: string[]) => !lifted.length || lifted.some((c) => code.startsWith(c) || c.startsWith(code));

const regionKey = (r: Bi) => r.en.trim().toLowerCase();

/** The regions a regional ban still covers once some are lifted (none lifted named: the lift covers them all). */
export const regionsLeft = (regions: Bi[], lifted: Bi[]) =>
  lifted.length ? regions.filter((r) => !lifted.some((l) => regionKey(l) === regionKey(r))) : [];

/** Whether a lift naming these regions touches a ban on these (a lift naming none covers every region). */
export const regionsMeet = (regions: Bi[], lifted: Bi[]) =>
  !lifted.length || !regions.length || regions.some((r) => lifted.some((l) => regionKey(l) === regionKey(r)));
