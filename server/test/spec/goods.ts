// The goods' cards for the bodies that license before import (MVP-PLAN Step 2): the importer obtains the body's approval
// in the body's own system before the goods ship, and the file holds it, checked against the goods and in force on
// arrival (GCC Common Customs Law Art. 24: restricted goods enter only on the competent authority's approval; TRADE-FLOWS
// §7, the last row). Written apart from the app's code; each card names a line of Kuwait's tariff that carries the
// body's number and no other. The desks' goods are bodies.ts.

export type Ref = { law: string; art?: string[] };
const r = (law: string, ...art: string[]): Ref => ({ law, ...(art.length ? { art } : {}) });

/**
 * `doc`: the body's own licence where it has one (the Environment Public Authority's approval, EPA Resolution 9/2022),
 * else its approval; `due`: before the goods ship, or, where the body's law sets it before the import itself, before the
 * declaration.
 */
export type Licensing = { number: number; body: string; sample: { code: string; goods: string }; doc?: "CHEM"; due?: "before_declaration"; cite: Ref[] };

const CCL24 = r("gcc-ccl", "24");
export const LICENSING: Licensing[] = [
  { number: 8, body: "Ministry of Interior", sample: { code: "360410100000", goods: "fireworks for children" }, cite: [CCL24] },
  { number: 82, body: "Ministry of Interior (counterfeiting and forgery)", sample: { code: "960830100000", goods: "erasable ink pens" }, cite: [CCL24] },
  { number: 83, body: "Ministry of Interior (security systems)", sample: { code: "853080000001", goods: "traffic signals" }, cite: [CCL24] },
  { number: 85, body: "Ministry of Interior (weapons)", sample: { code: "820810000000", goods: "metal-working blades" }, cite: [CCL24] },
  { number: 13, body: "Directorate General of Civil Aviation", sample: { code: "880100000001", goods: "balloons" }, cite: [CCL24] },
  { number: 14, body: "Kuwait Fire Force", sample: { code: "401519100000", goods: "fire-fighting gloves" }, cite: [CCL24] },
  { number: 15, body: "Kuwait Petroleum Corporation", sample: { code: "271091100000", goods: "oils containing PCBs" }, cite: [CCL24] },
  { number: 10, body: "Central Bank of Kuwait", sample: { code: "711810000000", goods: "coin not legal tender" }, cite: [CCL24] },
  { number: 12, body: "Ministry of Defence", sample: { code: "871000000001", goods: "tanks" }, cite: [CCL24] },
  { number: 88, body: "Ministry of Defence (Chemical Weapons Convention committee)", sample: { code: "292021000000", goods: "dimethyl phosphite" }, cite: [CCL24] },
  { number: 37, body: "Ministry of Health (rodent control)", sample: { code: "481149000000", goods: "gummed paper" }, cite: [CCL24] },
  { number: 38, body: "Ministry of Health (radiation protection)", sample: { code: "251010000001", goods: "natural calcium phosphates" }, cite: [CCL24] },
  // the same approval the EPA desk's card asks (bodies.ts): "before the goods are imported" (EPA Resolution 9/2022)
  { number: 31, body: "Environment Public Authority (ozone)", sample: { code: "290314000000", goods: "carbon tetrachloride" }, doc: "CHEM", due: "before_declaration", cite: [CCL24, r("epa-9-2022", "58", "59", "62")] },
  { number: 32, body: "Environment Public Authority (waste)", sample: { code: "391510000000", goods: "polyethylene waste" }, doc: "CHEM", due: "before_declaration", cite: [CCL24, r("epa-9-2022", "25", "27")] },
  { number: 72, body: "Ministry of Information (engineering)", sample: { code: "901050000001", goods: "photographic laboratory equipment" }, cite: [CCL24] },
];

/**
 * A line opens no file only when customs' own list of prohibited goods (customs.gov.kw/Home/ForbiddenItems) or a law
 * bars it (108 lines). An agency's number in the prohibition column bars nothing by itself: snuff and tobacco enter once
 * they meet the Ministry of Health's conditions (Anti-Smoking Law 15/1995 Art. 2), a release, not a ban; and 99 among a
 * line's agencies names "another government agency": preserved oranges and lemons (2008.30) are food like any other.
 */
export const PROHIBITED = [
  { code: "010310000000", goods: "pure-bred breeding swine" },
  // Penal Code Art. 206 (alcohol)
  { code: "220422000000", goods: "wine" },
  // Decree-Law 159/2025, Group 1 (khat)
  { code: "121190910000", goods: "khat" },
];
export const NOT_PROHIBITED = [
  { code: "200830200000", goods: "preserved oranges", asks: "HEALTH" },
  { code: "200830300000", goods: "preserved lemons", asks: "HEALTH" },
];
