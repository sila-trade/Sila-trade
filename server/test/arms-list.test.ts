import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { ARMS, DPRK_BANNED, IRAN_ARMS, onList } from "@core/regulation/lists";
import { tariffPath } from "../src/core/env";

// The arms the bans read are the class the resolutions name, never the headings someone thought of (audit 4 RL-05: the
// list stopped at chapter 93 and heading 8710, and military helicopters, warships and submarines opened from Iran).
// Over the whole tariff: every line whose own name, in English or Arabic, calls it military, combat, war, armoured or
// for arms is on ARMS, or is named below as not arms, with the reason. (Armoured is read in English only: the Arabic
// word also names veneered panels and flashed glass.)

const SAYS_ARMS = /military|combat|warship|war ?boat|warcraft|submarine|weapon|firearm|for fitting to arms|armou?red|عسكري|حربي|غواص|الأسلحة|للأسلحة|المعارك/i;

/** lines the words catch that are not arms or related materiel, each with why */
const NOT_ARMS: Record<string, string> = {
  "293499920000": "genetic elements of the biological weapons list: a dual-use chemical, controlled under the Chemical and Biological Weapons Conventions, not the arms bans",
  "293499930000": "genetic elements of the biological weapons list: as 2934.99.92",
  "401590100001": "clothing for divers",
  "847989940000": "diving bells and diving suits",
  "900490200002": "divers' goggles",
  "890690900002": "ships for laying submarine cables",
  "621710600000": "braids for dress uniforms, military and other",
  "630622100000": "tents: camp equipment, not arms",
  "630629100000": "tents: camp equipment, not arms",
  "650500600001": "hats: dress, not arms",
  "650500600002": "berets: dress, not arms",
  "830300000003": "safes with armoured doors",
  "860500000004": "armoured railway coaches: carriage for people and valuables, not fighting vehicles (those are 87.10)",
  // armoured cars of 87.03: motor cars for people and cash in transit; the armoured fighting vehicles are 87.10's
  ...Object.fromEntries(["870323110001", "870323120001", "870323310001", "870323320001", "870324110001", "870324120001", "870324310001", "870324320001",
    "870333920000", "870340000002", "870350000002", "870360000002", "870370000002", "870380000002"].map((c) => [c, "armoured cars: motor cars for people, not fighting vehicles (87.10)"])),
};

const lines = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")) as { lines: [string, string, string][] }).lines;

describe("the arms list holds every line the tariff names as arms", () => {
  it("every line whose name says arms is on ARMS or named as not arms", () => {
    const missed = lines.filter(([c, en, ar]) => SAYS_ARMS.test(`${en} ${ar}`) && !onList(ARMS, c) && !NOT_ARMS[c]).map(([c, en]) => `${c} ${en}`);
    expect(missed).toEqual([]);
  });
  it("nothing named as not arms is on ARMS, and every name is a line of the tariff", () => {
    const codes = new Set(lines.map(([c]) => c));
    expect(Object.keys(NOT_ARMS).filter((c) => onList(ARMS, c) || !codes.has(c))).toEqual([]);
  });
  it("every code on ARMS is a line or a heading of the tariff", () => {
    expect(ARMS.filter((p) => !lines.some(([c]) => c.startsWith(p)))).toEqual([]);
  });
  it("both bans read the one list", () => {
    expect(IRAN_ARMS).toBe(ARMS);
    expect(ARMS.filter((p) => !onList(DPRK_BANNED, p.padEnd(12, "0")))).toEqual([]);
  });
});
