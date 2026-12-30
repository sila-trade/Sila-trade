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
| A file's goods named by the GCC descriptions read "Long life milk and other dried dates other than pressed or fresh", the Arabic the heading's whole list of fruits | The name leaves out "Other" and "other than…", which are about the lines beside it (610 lines read shorter: "Dried dates"); the Arabic takes the heading's item for it ("تمر"); a description's brackets that point at other subheadings ("excluding high speed steel") are dropped |
| Pesticides of 3808.52 and 3808.59 (the Rotterdam and Stockholm substances of Subheading Note 1 to Chapter 38) went only to PAAF and the Ministry of Health | The Environment Public Authority's chemical safety added, as KGAC does for the same substances elsewhere; a requirement bars those the conventions list (Laws 11/2006 and 12/2006, Customs Instruction 12/2008). 3808.61 to .69, the WHO-recommended public-health insecticides, stay as they are |
| Asbestos articles of 6812.91 and 6812.99 (seven lines) were unmarked while every other asbestos line is barred | Barred, citing Ministerial Decree 26/1995; a file can't open for them |
| Worked ivory (9601.10, 6602.00.10.0006, 8211.91.20, 9606.10.00.0002) | The Environment Protection Law's bar on trade in CITES species (Law 42/2014, Art. 101) stands on the file as a condition, and PAAF's CITES documents for the species the appendices list |
| Fireworks (36.04) carried no agency | The Ministry of Interior, whose security approvals fireworks need |
| Used vehicles: the age limit wasn't in the workflow | The invoice states each vehicle's year of manufacture (the law asks it; Autofill reads it); the age check fails a vehicle more than ten years past it, counted to the year of arrival, naming MOCI Resolution 59/2010, Art. 2 and the ministry's exemption |
| Tobacco and nicotine products | Ministry of Health Decision 237/2026's registration from 1 January 2027, by the day the goods arrive |
| Bans by origin (poultry from a country with avian influenza) had no place in Sila | Triggers read the country of origin. Sila's admin checks what a watched change or a pasted circular touches, by fixed rules (the codes, goods and countries it names; the requirements and the open files under them), and records the body's ban with its reference; every open file with those goods from there shows it to its parties and to customs, and it goes when the body lifts it. PAFN's news page joined the watched sources |

The boycott of Israel (Law 21/1964) moved from a constant in the engine into the registry, as a prohibition on a
country.

## The corpus audit (20 October 2026)

Every list, requirement, test group, watched source, tariff mark and printed citation was checked mechanically; the
checks now run as tests (`server/test/law-corpus.test.ts`, "the registry's connections"). Found and fixed:

- **The safety data sheet** was asked, as the Environment Public Authority's, on 11 lines it doesn't release (six
  detonators and fuses the Ministry of Interior releases, five chemicals only the Chemical Weapons Convention committee
  does). It now fires on the authority's own lines.
- **The document guide restated the law by hand**, and drifted: the plant and animal import permits and the
  veterinary certificate cited fewer articles than the rules apply, and the ground-pepper certificate read "a
  laboratory's analysis" where PAFN's list asks for an original certificate from the country of origin. An explainer
  for one requirement now takes its citation from that requirement; the rest are checked against the held texts.
- **Steel bars**: the test group named sections and alloy bars (72.16, 72.28) that KGAC routes to no agency; it now
  covers the bars and rods PAI releases (72.13 to 72.15).
- **Dates**: three new instruments carried a placeholder date (1 January of their year) and one an approximate one;
  removed until the texts are read.

Holds together: 85 instruments (36 held article by article), 100 requirements, 17 test groups; every code under a
tariff line, every requirement that reads the goods firing on some line, no duplicate ids, every text in Arabic too.
The one superseded instrument cited, the GCC Unified Economic Agreement of 1981, is cited for its national-product rule
(Art. 3), which the customs union still follows. 24 instruments no rule cites are the library the corpus page shows
(electronic transactions, data protection, payments, the ICC rules, the eBL standards).

## From the research in Kuwait (5 December 2026)

Fawaz's handback (`fawazalfares245-bot/Sila`, branch `kuwait-research-2026-12-05`; T1, T2 and its summary copied to
`research/kuwait/source-2026-12-05`), read against Sila:

- **Bans by origin for the reviewer:** PAAF's live-animal bans and lifts (39 decisions) and MOCI 216 and 217/2026
  (poultry from 13 UK and 12 French areas, missing from PAFN's public list), curated by
  `scripts/research/kuwait-curate.mjs` and loaded on the rules page. A ban known only from customs' 2012 list shows as a
  condition, not a ban. The loader now reads the research as delivered without making a ban of what isn't one.
- **Requirements:** PAFN's certificate of origin with every food consignment (Res. 6/2023 Art. 18(2), which customs'
  43/2024 doesn't lift); the BSE statement on beef from the Netherlands (MOCI 143/2025); MOH's Occupational Health
  release on the 53 lines of Customs Instruction 26/2026; halal bodies accredited by the GCC Accreditation Center and
  one other Gulf state (PAFN halal guide, 7.20).
- **Anti-dumping:** every rate Sila holds matches customs' instructions. A GCC measure customs hasn't instructed
  (switches and sockets, gazette 47; Iran's cement at 39.65%, gazette 56) is estimated and said so, and Kuwait's 67.5%
  on Iranian cement stays (Kuwait suspended the GCC's tile and cement duties in 2020–2025: a GCC measure is collected
  only once customs instructs it).
- **Tariff:** 37 lines customs' own HS search shows were added, and 9 Sila holds whole that customs splits are marked
  (`scripts/tariff/kgac-search.py`). No duty differs on the 969 twelve-digit lines compared.
- **Corpus:** the instruments the research read, registered as references (law.ts `KW_RESEARCH`): Customs Instructions
  19/2024 (the declaration form), 13/2025 (broker fees), 17/2026 with PAFN Decision 5/2026, 18 and 19/2026, 26/2024,
  3/2022, 72/2022, 114/2017, 92/2020, Circulars 76/2022 and 53/2025; MOCI Decisions 143/2025, 2165/2025, 216 and
  217/2026. Their texts are page images, not yet in the corpus.
- **Settled without a change:** tyres (customs' 1982 condition is superseded by KUCAS, which Sila applies: the
  inspection report optional, the local route allowed); fish tests by origin and the 2009 red-tide measure (no circular
  since; PAFN tests fish from every origin); Iranian sheep (Sila's veterinary certificate covers every non-GCC origin);
  halal embassy attestation (not asked, as the 2025 guide and practice have it); the import law's name (Law 43 of 1964
  on Import, as its enacting formula makes it; MOCI's decisions call it a Decree-Law).
- **Still not obtained, from Kuwait:** the decision texts behind customs' circulars of 2018–2021 (the bans graded from
  their subjects); MOH Decision 237/2026's start date (Sila assumes 1 January 2027); PAAF's plant rules (its document
  server is down); MicroClear's code lists and office codes; the Gazette texts (subscription); customs' circulars after
  23 September 2026; the agencies' official test lists; a list of approved halal bodies; the 75 broker questions.

## Not held yet

Exports are out of scope until Sila covers the export side: Sila checks imports only. KGAC's list of goods barred from
export (Legal Affairs Office, 18 items, 5 April 2012: subsidised foodstuffs and flour, cement and rebar, shrimp and fish
in PAAF's closed seasons, female livestock, subsidised fodder, state property, Iraqi cultural property, narcotics,
radioactive contamination, persistent organic pollutants, date-palm offshoots to Yemen) is kept for then.

- **KGAC's circulars** answer only from Kuwait: the watcher has the source (`kgac-circulars`) and reads it once it runs
  in Kuwait or through `REGULATION_MIRROR`. Until then the admin pastes a circular to check its impact.
- **WOAH's outbreak notices**, as an early signal to the admin only, aren't connected. Noted on the admin's monitoring
  page under "Not connected yet", with the other screenings to resolve there.
- **Texts cited, not held**: the vehicle resolution (MOCI 59/2010), Customs Instruction 12/2008, the Ministry of
  Interior's fireworks decision and the Ministry of Health's Decision 237/2026. Official texts are published in Kuwait
  Al-Youm and on the ministries' and KGAC's sites, which answer only from Kuwait; the law-office mirrors Sila reads don't
  carry them, and FAOLEX holds summaries only. Each is held once its text is read (from Kuwait, or a copy the owner gets).
  Ministerial Decree 26/1995 on asbestos is now held from FAOLEX's scan: its five articles and the first page of its
  table of codes (the page after it isn't in FAOLEX's copy); the asbestos bar cites Art. 2 and the table.

Closed without a change:
- Gambling equipment (9504.30, 9504.40, 9504.90). Gambling is a crime in Kuwait, but the lines also hold arcade
  machines, playing cards and board games sold lawfully, and Kuwait marks none of them. A code can't tell a slot machine
  from an arcade game.
- Mace (0908.21, 0908.22) is barred by customs' own list of goods prohibited from import. Wheat flour (1101.00.10) and
  the other lines the tariff copy marks for "another government agency" with no act behind the mark bar nothing: the
  file's check says import may be prohibited and to check in MicroClear (audit 228 KDL-04).
- Instruments behind the bars already marked (Penal Code Art. 206 on alcohol, the narcotics, psychotropics and weapons
  laws). The marks bar the lines; a text is held only where a requirement cites it.
- Refillable e-cigarette devices (8543.40.10) carry the same unexplained mark: a warning to check, the Ministry of
  Health's release under Customs Instruction 26/2026, no bar. Chewing tobacco (shammah 2403.99.21, paan 2403.99.22) is
  barred by Ministerial Resolution 41/1986.
