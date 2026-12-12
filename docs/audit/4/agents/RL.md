# RL: rules, law, the declaration, customs and agencies (fourth audit)

Auditor RL, on the audited commit `4ec21b59` (worktree `/home/user/audit4`), tests' database `sila_test_rl`, no server
of its own (FD's stand on 8106 read only, signed in as a customs head; nothing written to it).

## 1. Covered and not covered

**Covered**
1. The re-check: all 21 RL rows of `RECHECK.csv`, each at its rule and with its proof run (`agents/recheck-RL.csv`).
   16 hold, 5 do not hold (RL-02, RL-03, OO-02, OO-03, OO-04), 0 not checked. Each "does not hold" is a card below.
2. The proof gaps of RL's area (`proof-RL.csv`, 13 rows): the six bodies of roadmap 1.4 P4 (MOH, EPA, PAAF, MOI, media
   and CITRA, Arab origin) read in release run 449's log (`regulated.cjs`, live documents job, all six pass); the
   vehicles' model year, the certificate per origin group, the MOH narcotics permit and the UN arms bans tried at the
   rule over every case of the tariff; Abdali's KWABD and the uninstructed anti-dumping duty at the rule; the customs
   monthly brief by product walked on FD's stand in English and Arabic at laptop (1360x900) and phone (390x844) width.
3. What is new since the third audit (`fbaa3707..4ec21b59`) in RL's area: batches NN, OO and PP (the model year, the
   certificate per origin group, the narcotics permit, Abdali, the brief by product, the food packing list), the full
   bans' new reach (Iran arms, 8710 for North Korea), the national invoice, the CBK table, EERS, AEO in box 44, the
   uninstructed anti-dumping duty, duty rounding and box 28, the watcher, the exemptions against GCC CCL Arts. 98-105.
4. Bans in full: boycott, North Korea, Somali charcoal, Syrian and Iraqi heritage, PAFN bans and lifts
   (`full-bans`, `research-lifts`, `somali-charcoal`, `heritage-bans`, `meat-bans-reach`, `pafn-partial-ban`: pass).
   The UN arms bans were tried line by line over Kuwait's own tariff (card RL-05).
5. Law checked at its source: GCC Common Customs Law (official GCC SG English reference text, Arts. 24, 47, 49, 85,
   98-105); MOH Res. 340/2025 (unofficial mesferlaw copy, Arts. 1, 3, 7); UNSC Res. 1747 (2007) para. 5, Res. 1718
   (2006) para. 8, Res. 1874 (2009) para. 9 (read in an unofficial reproduction; the official text is the UN Digital
   Library's S/RES series); the Central Bank of Kuwait's live rates page and XML export (10 December 2026, 134 currencies,
   fils per unit).
6. Tests run, all on `4ec21b59`: 34 core test files that touch RL's rules (248 tests, all pass) and four database files
   on `sila_test_rl` (`audit3-dt-05`, `brief`, `procedure`, `watch-repeat-change`: pass). Four reproductions of my own
   (`repro/RL/*.test.ts`, run from `server/test/zz-audit4/RL/`): 11 fail on the defects below, 1 passes (the list), 1
   skipped (an earlier draft kept for the record).

**Not covered, and why**
1. The six P4 bodies in Arabic and at phone width: not walked (no stand of my own; FD's stand holds no files of these
   goods, and writing to it is not allowed). Release run 449 proves them in English at laptop width only.
2. Screens for cards RL-01 to RL-06: none taken; each card says where it shows.
3. Kuwait's list of prohibited goods beyond what the requirements hold, and AGT-010: waiting by the owner's ruling.
4. The holidays after 26 February 2027 and the Hijri holidays: left by the owner's ruling (a calendar source later).
5. UN/LOCODE's own site refused the fetch (403); KWABD was checked against Sila's copy of the UNECE list only.
6. The PDF brief's inline English words and the phone truncation of the brief's weekly bars: PS's area, passed to it.
7. Matrices were not walked row by row; the cards' guards are written over every tariff line or every rule instead.

## 2. Cards

### RL-01 Asking the MOH narcotics permit at opening drops the goods' other approval

| Field | |
|---|---|
| **ID** | RL-01 |
| **Reopens** | OO-04 (MOH narcotics and precursors permit asked for the goods it covers) |
| **Severity** | High |
| **Section** | Agencies (ruling 1 kept: the request carried, no decision shown) |
| **Title** | When the importer answers yes to the narcotics and precursors question at opening, the file asks only MOH's permit; the other body's approval the same goods need (MOI Forensic Laboratories for acetone, sulphuric acid and ephedrine; MOI weapons, DGCA or MOI security for the rest of the file) is no longer asked |
| **Where** | Importer → New file → the opening's optional documents → "If the goods are a narcotic ... precursor" → yes; then the file → Documents. Core: `buildChecklist` and `relayer` (the goods' rules once the codes are known) |
| **What it's about** | A restricted good is admitted only with the approval of every competent authority whose control it falls under. A chemical precursor (acetone, sulphuric acid, ephedrine) needs MOH's narcotics import permit and also the Ministry of Interior's Forensic Laboratories approval Kuwait's tariff names on its line (agency 81). A file of a medicine and a pistol needs MOH's permit and the MOI weapons licence |
| **What's wrong** | Without the question asked, acetone (2914.11), sulphuric acid (2807.00.10) and ephedrine (2939.41) get "Approval from the Ministry of Interior (MOI), Forensic Laboratories Department". With it asked, the checklist keeps one item only: the MOH permit. The same holds for a medicine with a pistol (MOI weapons and forensic dropped), with a drone (DGCA and MOI security dropped) and with fireworks (MOI dropped). Six cases of six fail |
| **The rule beneath it** | `web/src/lib/sila/engine.ts` `buildChecklist` (line 345: one item per DocType, `!out.some((i) => i.type === r.type)`) and the goods relayer (line 586: `same = s.checklist.filter((i) => i.type === r.type)`, then `same[0]` answers the rule). The permit rule `moh-controlled` asks G-NARC with `doc: "AGENCY"` (`regulation/requirements.ts` line 322), the same DocType as G-AGENCY, and GOODS_RULE_ORDER puts G-NARC first, so G-AGENCY finds the permit's item and is taken as answered |
| **What it threatens** | The importer ships precursors, weapons or drones holding only MOH's permit; at the port customs holds the goods for the missing MOI or DGCA approval (GCC CCL Art. 24). It is the exact case the question exists for: the more regulated the goods, the more the file leaves out |
| **How it should be** | The permit is an item beside the approval item, never in its place: every authority whose approval the goods need has its own item (or one item naming every authority, as G-AGENCY already does for several) |
| **The fix** | Give the permit its own DocType: add `NARC` to `types.ts` DocType with its `library.ts` entry (name as in RL-06), and set `doc: "NARC"` in `requirements.ts` line 322; or, if one DocType is kept, make the one-per-type rule in `buildChecklist` and the relayer one per (type, issuer), so G-NARC (issuer moh-drugs) and G-AGENCY never answer each other |
| **The guard** | Over every rule in RULES and every goods requirement's `ask`: no two goods rules that share a DocType name different issuing bodies. Today only AGENCY breaks it (G-NARC and G-AGENCY); the guard covers any later rule too, without opening a file |
| **Basis** | GCC Common Customs Law Art. 24 (restricted goods enter only "under approval from the competent authorities"; official GCC SG English reference text, Jan 2003, the Arabic authentic; in force in Kuwait by Law 10/2003, unchanged on 12 Dec 2026). MOH Res. 340/2025 Arts. 3 and 7 (the narcotics permit, the precursors; unofficial mesferlaw copy, in force on 12 Dec 2026). Kuwait's tariff, agency 81 on the precursor lines (Sila's copy, `kw-tariff.json`). Ruling 1 kept: Sila asks for and carries each approval, it decides none |
| **How checked** | `cd server && npx vitest run test/zz-audit4/RL/RL-narc-permit.test.ts` (kept in `repro/RL/`): for each case, the checklist built without and with G-NARC asked; 6 of 6 fail at "keeps the other approval beside it" |
| **Confidence** | Checked (code and test). The MOI forensic approval on precursors is as Kuwait's tariff names it |
| **For the developer** | `web/src/lib/sila/engine.ts:345`, `:586`; `web/src/lib/sila/regulation/requirements.ts:322`; `web/src/lib/sila/regulation/checklist.ts` GOODS_RULE_ORDER; `web/src/lib/sila/types.ts` DocType; `web/src/lib/sila/library.ts` |
| **Screenshot** | None (RL has no stand; FD's stand holds no such file). On screen: the file's Documents list shows one approval item, the MOH one |

### RL-02 In a file of GCC and Arab goods both certificates of origin share one key

| Field | |
|---|---|
| **ID** | RL-02 |
| **Reopens** | OO-03 (a certificate of origin per origin group) |
| **Severity** | High |
| **Section** | Origin (GCC Customs Union, GAFTA) |
| **Title** | A file of goods of GCC origin and goods of Arab origin asks two certificates of origin, but both items carry the key "COO": the Arab certificate the supplier sends to its item lands on the GCC item, and the Arab item stays unsent for good |
| **Where** | Supplier → request link → Certificate of origin (Arab) → Send; then Importer → file → Documents. Core: `reorigin`, `submitDocument` |
| **What it's about** | Each origin group's duty-free claim is proved by its own certificate (F8): the GCC certificate (or national invoice) for GCC goods, the GAFTA certificate for Arab goods |
| **What's wrong** | The second group's item is made with `itemFor(rule, s)`, whose key is the DocType. In the reproduction (a UAE supplier, UAE tiles and Egyptian fans) the two items read `COO:O-COO-GCC` and `COO:O-COO-ARAB` as key:rule; the set of keys has 1 member for 2 items. `submitDocument` finds the item by key (`s.checklist.find((i) => i.key === key)`), so the Arab certificate attaches to the GCC item and the Arab item is never answered |
| **The rule beneath it** | `web/src/lib/sila/engine.ts` `reorigin` (lines 802-813, the mixed-group loop: `itemFor(rule, s)` at 807) and `itemFor` (line 491: `key: r.type`). Every reader of an item by key (`actions.ts` lines 484, 1515, 1770, 3355, 5019, 6789 and the rest) trusts keys to be unique |
| **What it threatens** | The Arab claim can never be judged on its own certificate, the file never completes, and the GCC claim is judged on the wrong document. Any later rule that adds a second item of a DocType already on the file has the same fault |
| **How it should be** | Every item on a file has its own key, as parts already do (`${key}-${n}`) |
| **The fix** | In `reorigin`, key the added item by its group (`COO-GCC`, `COO-ARAB`), or make `itemFor` key every item by type plus rule when another item of its type is on the file (`engine.ts:491`) |
| **The guard** | A spec invariant in the walks (`server/test/spec` invariants): every file's checklist keys are unique at every step of every walk. It holds the rule for every DocType and every path that adds an item, not one file |
| **Basis** | Sila's own rule F8 (each origin group's claim on its own certificate). The exemptions themselves: GCC Unified Economic Agreement 1981 Art. 2(1) as Sila's corpus holds it (official GCC SG English text; superseded by the Economic Agreement of 2001, in force on 12 Dec 2026, which Sila does not hold: LKW-005); the GAFTA Executive Program (1997) with its rules of origin (not re-read in this audit) |
| **How checked** | `cd server && npx vitest run test/zz-audit4/RL/RL-mixed-claim-duty.test.ts`, test (1): fails "expected 1 to be 2" (distinct keys for two items) |
| **Confidence** | Checked (code and test) |
| **For the developer** | `web/src/lib/sila/engine.ts:491`, `:802-813`; `web/src/lib/sila/actions.ts:1515` (`submitDocument`) |
| **Screenshot** | None (RL has no stand). On screen: the supplier's request page lists two certificate items; sending to the second fills the first |

### RL-03 One failed origin claim takes the exemption from every other group's lines on the sheet

| Field | |
|---|---|
| **ID** | RL-03 |
| **Reopens** | OO-03 (a certificate of origin per origin group) |
| **Severity** | High |
| **Section** | The declaration (duty) |
| **Title** | With a GCC claim met and an Arab claim failed, the declaration sheet charges 5% on the GCC line as well (KWD 153.500 in box 31 on the UAE tiles); its total is KWD 307.000 while the file's own summary says about KWD 154 is owed |
| **Where** | Broker → the file → Declaration sheet (box 31 per item, the duty total); Importer → the file → the duty summary. Core: `sheetDutyNow`, `dutyLine` |
| **What it's about** | The duty on each item follows that item's own origin and its own claim: GCC goods are free once the GCC claim is proved, Arab goods once the GAFTA claim is proved; one group's failed claim says nothing of the other's |
| **What's wrong** | The reproduction (UAE tiles 6907.21 and Egyptian fans 8414.51, USD 10,000 each, USD at KWD 0.307; GCC claim pass, Arab claim fail because the Arab certificate was issued in the UAE for Egyptian goods) gives the GCC line `{gcc: true, free: false, rate: 5, kwd: 153.5}` and a sheet total of KWD 307.000; `dutySaidNow` says "About KWD 154.000: the duty-free claim isn't met". The right figures: GCC line 0, Egyptian line 153.500, total 153.500 |
| **The rule beneath it** | `web/src/lib/sila/filing.ts` `sheetDutyNow` (line 126) passes `gccClaimUnmet(st, s)` (line 113: true if any claim failed) to `dutyEstimate`; `web/src/lib/sila/tariff.ts` `dutyLine` (line 1054) applies it to every line: `free = (gcc or arab) && !unmet`. `dutySaidNow` (filing.ts line 174) sums per claim, so the two disagree |
| **What it threatens** | The broker copies a duty into MicroClear that overstates what customs charges; the importer pays or disputes a figure Sila made up, and the sheet contradicts the file's own summary |
| **How it should be** | Each line is free when its own group's claim is met, and the sheet's total equals the duty the summary says |
| **The fix** | Replace the boolean with the set of groups whose claim failed: `gccClaimUnmet` returns `Set<"gcc" or "arab">` from `originClaims`, `dutyEstimate` passes it on, and `dutyLine` reads `free = (gcc && !unmet.has("gcc")) or (arab && !unmet.has("arab"))`; `dutySaidNow` reads the same estimate instead of summing on its own |
| **The guard** | Over every combination of the two groups' claim states (pass, fail, pending for each, with lines of each group and of neither): each line's `free` follows its own group's claim, and the sheet total equals the summary's owed figure. A property over the states, not one file |
| **Basis** | As RL-02 (each group's exemption rests on its own origin and certificate). GCC Common Customs Law Art. 47 (the declaration carries what is needed to levy the duty; official GCC SG English text, in force on 12 Dec 2026) |
| **How checked** | `cd server && npx vitest run test/zz-audit4/RL/RL-mixed-claim-duty.test.ts`, test (2), with the items' keys made apart by hand to get past RL-02: fails on `est.each[0]` (free false, rate 5, kwd 153.5) |
| **Confidence** | Checked (code and test) |
| **For the developer** | `web/src/lib/sila/filing.ts:113`, `:126`, `:174`; `web/src/lib/sila/tariff.ts:1054` (`dutyLine`), `dutyEstimate`; `web/src/lib/sila/engine.ts` `originClaims` (line 2897) |
| **Screenshot** | None (RL has no stand). On screen: Declaration sheet, box 31 of the UAE item, and the total |

### RL-04 The model year is not checked on cars of 1,500 cc and over

| Field | |
|---|---|
| **ID** | RL-04 |
| **Reopens** | OO-02 (a car's model year checked against its tariff line) |
| **Severity** | Medium |
| **Section** | Vehicles |
| **Title** | Kuwait's tariff splits 24 car lines by model year (this year or next, or earlier); Sila checks only the 8 under 8703.21 and 8703.22, so a 2015 car on a "model of the clearance year" line under 8703.23 or 8703.24 (1,500 to 3,000 cc and over 3,000 cc, most passenger cars) passes with no check |
| **Where** | Supplier → request link → Commercial invoice → each car's model year; then the file → Checks ("Model years match their tariff lines" absent). Core: `modelYears` |
| **What it's about** | The tariff line a car is declared under depends on its model year; the declaration must give the right line |
| **What's wrong** | 16 of the 24 split lines run no check: 870323110001, 870323119999, 870323120001, 870323129999, 870323310001, 870323319999, 870323320001, 870323329999 and the same eight under 870324. Their own English names say "Armoured cars" or "Other cars"; only the Arabic own name or the GCC whole name says the model year. Also the English whole name of 870324119999 reads "preceeds" (the Arabic is right) |
| **The rule beneath it** | `web/src/lib/sila/engine.ts` `MODEL_YEAR` (line 1642) keyed by two English descriptions, and `modelYears` (line 1646: `MODEL_YEAR[x.k.desc.en]`), which only the 8 lines of 8703.21 and 8703.22 carry word for word |
| **What it threatens** | A car declared under the wrong line of the tariff; both splits are 5% today, so no duty is at stake, but the declaration's line is wrong and customs' statistics and any later measure by model year (age limits, a future rate) read it |
| **How it should be** | Every line the tariff splits by model year is checked against the car's model year |
| **The fix** | Read the split from the line's Arabic own name or the GCC whole name (`names[code]`), or from the national split itself (the .x1 / .x2 subheadings 11, 12, 31, 32 under 8703.21 to 8703.24), not from the English description; fix "preceeds" in the data |
| **The guard** | Over the whole tariff: every line whose Arabic own or whole name says موديل maps to a `MODEL_YEAR` test (none left without one) |
| **Basis** | Kuwait's 12-digit tariff (GCC Common Customs Tariff with the national split; Sila's copy `kw-tariff.json`). GCC Common Customs Law Arts. 47 and 49 (the declaration's particulars; no change after registration; official GCC SG English text, in force on 12 Dec 2026) |
| **How checked** | `cd server && npx vitest run test/zz-audit4/RL/RL-model-year.test.ts`: a 2015 car on each "current" line and a 2026 car on each "earlier" line; 16 missed, the 8 of 8703.21 and 8703.22 fail as they should |
| **Confidence** | Checked (code, data and test) |
| **For the developer** | `web/src/lib/sila/engine.ts:1642-1656`; `web/public/data/kw-tariff.json` (870324119999's whole name) |
| **Screenshot** | None (RL has no stand). On screen: the file's Checks list has no model-year row for such a car |

### RL-05 The UN arms bans miss the tariff's own military lines

| Field | |
|---|---|
| **ID** | RL-05 |
| **Reopens** | RL-02 and RL-03 of the third audit (the UN arms bans on Iran and North Korea) |
| **Severity** | Medium |
| **Section** | Bans (UN Security Council) |
| **Title** | The arms bans stop at chapter 93 and heading 8710: 18 lines Kuwait's tariff itself names as military (combat aircraft and helicopters for military purposes, military parachutes and trainers, warships, war boats, submarines, military helmets, sights for arms) open from Iran, and 15 of them from North Korea |
| **Where** | Importer → New file → origin, shipped from or a party in IR or KP → goods on those lines → the file opens. Core: the requirements `unsc-iran-arms` and `unsc-dprk` |
| **What it's about** | Every UN Member State must prohibit the procurement of arms and related materiel from Iran and from North Korea, whatever their origin |
| **What's wrong** | From IR, 18 of 18 open: 880100000001, 880100000005, 880100000007, 880211000001, 880212000001, 880220000001, 880230000001, 880240000001, 880400000001, 880529000001, 880529000002, 880710000001, 880720000001, 890610000000, 890690100000, 890690900004, 650610300000, 901310000001. From KP, 15 open (the three of 8906 are refused through chapter 89) |
| **The rule beneath it** | `web/src/lib/sila/regulation/lists.ts` `IRAN_ARMS = ["93", "8710"]` (line 31) and the arms entries of `DPRK_BANNED`, read by `regulation/requirements.ts` `unsc-dprk` (line 166) and `unsc-iran-arms` (line 172). The lists were fixed at two headings, not at the class the resolutions name |
| **What it threatens** | A Kuwaiti importer procures military aircraft, helicopters, warships or their parts from Iran (or military aircraft from North Korea) through Sila with no warning, against a Security Council measure binding on Kuwait (UN Charter Art. 25) |
| **How it should be** | Every line Kuwait's tariff names as military, war or for arms is on the arms list both bans read |
| **The fix** | One `ARMS` list in `lists.ts`: 93, 8710, the 88 lines "for military purposes", 890610, 890690100000, 890690900004, 650610300000, 901310000001; `IRAN_ARMS` becomes `ARMS` and `DPRK_BANNED` takes `ARMS` in place of its own arms entries |
| **The guard** | Over the whole tariff: every line whose name says military, warship, war boat, submarine or for arms (helmets, tents, uniforms and braids aside where the list chooses so) is on `ARMS`. A data guard over every line, not one file |
| **Basis** | UNSC Res. 1747 (2007) para. 5 (all States shall prohibit the procurement of arms and related materiel from Iran, whether or not originating there); reapplied from 27 September 2025 under Res. 2231 (2015) paras. 11-12, as Sila's own rule says; Russia and China dispute the reapplication. UNSC Res. 1718 (2006) para. 8(a)(i) and (b) (combat aircraft, attack helicopters, warships, related materiel including spare parts; procurement prohibited) and Res. 1874 (2009) para. 9 (all arms and related materiel), in force on 12 Dec 2026. Read in an unofficial reproduction; the official text is the UN's S/RES series |
| **How checked** | `cd server && npx vitest run test/zz-audit4/RL/RL-arms-lines.test.ts`: every such line opened from IR and from KP; 18 and 15 open |
| **Confidence** | Medium: certain for the aircraft, helicopters and warships; medium for helmets and sights as "related materiel", and on the Iran snapback's disputed standing |
| **For the developer** | `web/src/lib/sila/regulation/lists.ts:31` and `DPRK_BANNED`; `web/src/lib/sila/regulation/requirements.ts:166`, `:172`; `server/test/full-bans.test.ts` |
| **Screenshot** | None (RL has no stand; FD's stand not written to). On screen: New file opens with no ban notice |

### RL-06 The narcotics permit is named after MOH's drug registration administration

| Field | |
|---|---|
| **ID** | RL-06 |
| **Reopens** | OO-04 (MOH narcotics and precursors permit) |
| **Severity** | Low |
| **Section** | Agencies (names from practice) |
| **Title** | The permit item reads "Import licence from the Ministry of Health (MOH), Drug and Medical Products Registration and Control Administration" instead of the rule's own label, "Import permit for narcotic and psychotropic substances and precursors" from the Control of Licences for Narcotic and Psychotropic Substances |
| **Where** | Importer → the file → Documents → the permit item; the supplier's and broker's lists |
| **What it's about** | Each document carries the name the rules use, and the body that issues it |
| **What's wrong** | The rule sets the label (`requirements.ts` line 322: "Import permit for narcotic and psychotropic substances and precursors"), but the item shows the generic agency name built from the tariff's agencies, naming another MOH unit |
| **The rule beneath it** | `web/src/lib/sila/engine.ts` `itemFor` (line 485): for any AGENCY item with agencies, the name is rebuilt by `engine.agencyDoc` and `r.label` is ignored |
| **What it threatens** | The importer asks the wrong MOH unit for the permit; the name breaks the design rule that names come from practice |
| **How it should be** | The item reads the rule's own label where the rule has one |
| **The fix** | In `itemFor` line 485, use `r.label` first when the rule carries one, the built agency name otherwise (the fix of RL-01 by its own DocType gives the same result) |
| **The guard** | Over every goods rule with a label: the item `itemFor` makes reads that label |
| **Basis** | MOH Res. 340/2025 Art. 3 (the permit from "مراقبة تراخيص المواد والمستحضرات المخدرة والمؤثرات العقلية"; unofficial mesferlaw copy, in force on 12 Dec 2026) |
| **How checked** | `RL-narc-permit.test.ts` (as RL-01) prints the item: "AGENCY G-NARC gulf before_shipping Import licence from the Ministry of Health (MOH), Drug and Medical Products Registration and Control Administration" |
| **Confidence** | Checked (code and test) |
| **For the developer** | `web/src/lib/sila/engine.ts:480-489`; `web/src/lib/sila/regulation/requirements.ts:322` |
| **Screenshot** | None (RL has no stand) |

## 3. Re-check

All 21 rows, with each rule and why, are in `agents/recheck-RL.csv`.

| Row | Verdict | Where |
|---|---|---|
| RL-02 | does not hold | the Iran arms list stops at 93 and 8710 (card RL-05) |
| RL-03 | does not hold | the North Korea list's arms stop at 93 and 8710 (card RL-05) |
| FD-01 | holds | `engine.ts` `exportDeclOf` |
| RL-04 | holds | `actions.ts` `createShipment` `placeOn` |
| B-03 | holds | `tariff.ts` `dutyLine` (uninstructed kept out) |
| B-14 | holds | `engine.ts` `nationalInvoice` |
| B-23 | holds | `server/src/reference/fx.ts` `bankTable` |
| AGT-021 | holds | `requirements.ts` EERS_GROUPS |
| LKW-005 | holds | `engine.ts` `nationalInvoice`, `reorigin` |
| LKW-014 | holds | `actions.ts` `setAeo`, box 44 |
| W1-006 | holds | research data in Arabic |
| WRD-023 | holds | `guide.ts:199`, `library.ts:260`, `law.ts` |
| DT-05 | holds | `fx.ts` (the Bank's own figure) |
| NN-01 | holds | `env.ts` `sideShared` |
| NN-03 | holds | `tariff.ts` `hays` |
| OO-02 | does not hold | card RL-04 |
| OO-03 | does not hold | cards RL-02 and RL-03 |
| OO-04 | does not hold | cards RL-01 and RL-06 |
| OO-06 | holds | `catalog.ts` KWABD |
| OO-16 | holds | `brief.ts` `briefOf`, seen on screen |
| PP-01 | holds | `agency.ts` `lawRequires` |

## 4. Proof

`proof-RL.csv`, 13 rows: 1 walked on screen and passed (the brief by product, English and Arabic, laptop and phone);
6 proved by release run 449 in English at laptop width (Arabic and phone not walked); 4 failed at the rule (model
year, origin groups, narcotics permit, arms bans); 2 hold at the rule, not walked (Abdali, the uninstructed
anti-dumping duty).

## 5. Good things

1. The full bans hold on every path the third audit named: boycott, North Korea, Somali charcoal, heritage (`full-bans`, 27 tests).
2. FD-01: every reader of the export declaration takes its latest version through `exportDeclOf`.
3. The opening's place resolves by UN/LOCODE the same way everywhere (`placeOn`; third audit's RL-04 closed).
4. A GCC anti-dumping duty customs has not instructed stays out of the duty, the total and boxes 37 and 48, and is said beside (B-03).
5. The national invoice for GCC national goods (Customs Instruction 58/2015) replaces the certificate where it should.
6. The CBK rate is the Bank's own figure: the parser matches the live XML export of 10 December 2026 (134 currencies, fils per unit).
7. EERS by product group and date, AEO in box 44, and the authorised-signatory issuer now agree with their sources.
8. An agency's own work stays on its desk (ruling 1), and every party sees which goods face which tests.
9. The tariff search finds a line by the name shown for it.
10. Abdali carries KWABD as Sila's UN/LOCODE copy lists it, with the road and border-crossing functions.
11. The brief by product reads right on screen in English and Arabic (right to left, no overflow) at laptop and phone width; its chapter rows add up to the files.
12. The food packing list asks the package size without requiring it (PP-01), and requires batch and expiry as PAFN Res. 6/2023 Art. 15 does.
13. Duty rounding to the fils once, box 28 once, kept rates, and the watcher's repeat change: all pass.
14. The exemptions follow GCC CCL Arts. 98 to 105.

## 6. Decisions and notes

1. The brief groups by tariff chapter, not by tariff line as the roadmap words it: noted, not a card (it holds what it says on screen).
2. The model year is counted from the ETA, not the day the declaration is registered: a choice the code states; the owner may prefer the registration day (GCC CCL Art. 49 fixes the declaration then).
3. Res. 1737 (2006) para. 7 (procurement of nuclear and missile items from Iran) cannot be mapped by tariff code alone: an observation, no card.
4. Not reported, by the owner's rulings: an agency's decision in the platform (ruling 1), the package size (ruling 4), the third audit's RL-01 (ruling 8), Kuwait's list and AGT-010 (waiting), holidays after February 2027.
5. MOH lines (agency 29) of chemicals other than medicines are asked batch, production and expiry: per Res. 340/2025 Art. 1 ("any other materials" under the administration's control), so not a card.
6. One slip: `watch-repeat-change.test.ts` ran once without `TEST_DATABASE_URL`, so against the default `sila_test` (assigned to no auditor); it passed. It was run again on `sila_test_rl` and passed.
7. Passed to PS: the PDF brief's inline English words and the phone truncation of the brief's weekly bars.
