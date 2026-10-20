# What Kuwait bars and restricts, against what Sila holds

Audit of 20 October 2026. Sila's bars and approvals rest on two things: the agencies and prohibition marks KGAC sets on
every tariff line (`web/public/data/kw-tariff.json`, `research/15_TARIFF_CHECKS.md`), and the requirements registry
built on the corpus (`web/src/lib/sila/regulation/`, `research/25_REGULATORY_CORPUS.md`). This lists what was wrong in
them and fixed, and what Kuwait bars or restricts that Sila doesn't hold yet. KGAC's own pages (its list of goods barred
under the GCC tariff, its circulars) answer only from Kuwait; the sources below are the ones that could be read.

## Fixed on 20 October 2026

| What | Fix |
|---|---|
| Wine in containers over 2 l but not over 10 l (2204.22, a subheading HS 2022 created) carried no mark, while every other wine line is barred | Barred like the wine lines beside it (`CORRECTED` in `scripts/tariff/build.py`) |
| Ten HS 2022 subheadings missing (fish flours 03.09, 3D printers 84.85, e-liquids and disposable vapes 2404.12, 2404.19, MDF 4411.93) | 20 lines added from the GCC tariff with the agencies of their pre-2022 lines; PAFN's fish tests cover 03.09 |
| 292429000000 overlapped the six lines that divide 2924.29; 780423999999 sits under a subheading HS 2022 hasn't | Retired (`RETIRED`) |
| Cubic metres twice in the units; four units named in Arabic only, patched separately in `filing.ts` | One unit list, English and Arabic, in the data; the patch removed |
| 362 subheadings without a name, every subheading named from HS 2017 | The WCO's HS 2022 names; no line reads only "Other" |

The corpus itself is consistent: 77 instruments, 92 requirements and 17 test groups, no duplicate ids, and each of the
297 citations points at an article the corpus holds.

## Not held yet

Exports are out of scope until Sila covers the export side: Sila checks imports only. KGAC's list of goods barred from
export (Legal Affairs Office, 18 items, 5 April 2012: subsidised foodstuffs and flour, cement and rebar, shrimp and fish
in PAAF's closed seasons, female livestock, subsidised fodder, state property, Iraqi cultural property, narcotics,
radioactive contamination, persistent organic pollutants, date-palm offshoots to Yemen) is kept for then.

| # | Gap | Finding | Recommended |
|---|---|---|---|
| 1 | Bans by origin (poultry from countries with avian influenza, meat where anthrax is reported) | KGAC's circulars, from Kuwait only; the watcher has the source (`kgac-circulars`) but needs a runner in Kuwait or `REGULATION_MIRROR`. Triggers know origin groups (GCC, Arab, other), not countries | An origin-country trigger; an admin "check impact" on each watched change or pasted circular (fixed rules: HS codes and country names found in the text, matched to tariff lines, requirements and open files); the admin publishes the ban with the circular's number and dates; files carry it as a flag citing the circular. WOAH's outbreak notices as an early signal to the admin only |
| 2 | Pesticides of 3808.52 and 3808.59 (the substances of Subheading Note 1 to Chapter 38: the Rotterdam and Stockholm lists) | Kuwait is party to both (Laws 11/2006 and 12/2006); Customs Instruction 12/2008 bars importing and exporting persistent organic pollutants. KGAC routes the same substances as chemicals (29.03, 29.10, 29.14) and as mixtures (38.24.81 to .89) to the Environment Public Authority's chemical safety; these two lines go only to PAAF and the Ministry of Health. 3808.61 to .69 are the WHO-recommended public-health insecticides (deltamethrin, malathion and others) and stay as they are | Add the Environment Public Authority (chemical safety) to 3808.52 and 3808.59, as KGAC does for the same substances elsewhere |
| 3 | Asbestos articles of 6812.91 and 6812.99 (seven lines) | KGAC bars every other asbestos line (2524, 6811.40, 6812.80, 6813.20). Ministerial Decree 26 of 1995 bars asbestos and every product made with it | Bar the seven lines like 6812.80, citing Decree 26/1995 |
| 4 | Worked ivory (9601.10, 6602.00.10.0006, 8211.91.20, 9606.10.00.0002) | Raw ivory (0507.10) is barred; Kuwait is a CITES party and PAAF issues its permits. Pre-Convention ivory and unlisted species move lawfully with papers | A CITES requirement on the four lines for the species the appendices list, as `vet-cites` does for animals |
| 5 | Fireworks (36.04) | No agency on the three lines, while explosives (36.02, 36.03) go to the Ministry of Interior, whose security approval fireworks need to be imported, stored and used | The Ministry of Interior on 3604.10 and 3604.90 |
| 6 | Used vehicles | The age limit is the Ministry of Commerce and Industry's. Sources differ (five years in older guides, ten in the newest: the US Commercial Service, April 2026, and the ministry's temporary import licence, which refers older vehicles to its committee). The tariff's model-year lines carry PAI only, and the file holds no manufacturing year | A note on the used-vehicle lines: over ten years from manufacture needs the ministry's approval; a check on the manufacturing year once the file holds it |

Closed without a change:
- Gambling equipment (9504.30, 9504.40, 9504.90). Gambling is a crime in Kuwait, but the lines also hold arcade
  machines, playing cards and board games sold lawfully, and Kuwait marks none of them. A code can't tell a slot machine
  from an arcade game.
- Wheat flour (1101.00.10) and mace (0908.21, 0908.22) stay barred as KGAC marks them ("another government agency").
  The mark is KGAC's and shows as KGAC's; the reason is a question for KGAC.
- Instruments behind the bars already marked (Penal Code Art. 206 on alcohol, the narcotics, psychotropics and weapons
  laws). The marks bar the lines; a text is held only where a requirement cites it.

E-cigarettes and nicotine products: Ministry of Health Decision 237/2026, in force from 1 January 2027, allows tobacco
and nicotine products only once registered with the Ministry. Sila's nicotine lines already need the Ministry's
approval; KGAC's bar on refillable e-cigarette devices (8543.40.10) stays until KGAC changes it.
