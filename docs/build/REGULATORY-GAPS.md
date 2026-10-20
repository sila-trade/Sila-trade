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

### Bars and restrictions

1. **Exports.** Sila checks imports only. KGAC's list of goods barred from export (Legal Affairs Office, 18 items,
   5 April 2012) covers subsidised foodstuffs and flour, cement and rebar (MOCI approval per shipment), shrimp and fish
   in PAAF's closed seasons, female sheep, goats and camels, subsidised fodder, state property (power cables, manholes),
   Iraqi cultural property, narcotics and psychotropics, radioactive contamination, persistent organic pollutants, and
   date-palm offshoots to Yemen. The list is dated; its current version is KGAC's.
2. **Bans by origin.** KGAC circulars bar goods from named countries for a time (poultry from countries with avian
   influenza, meat from countries with anthrax; a circular on bird meat of 31 March 2026). Sila holds PAFN's
   heat-treatment certificate for such poultry, not the bans. They need KGAC's circulars as a feed.
3. **Persistent organic pollutants and the hazardous pesticides of 3808.5 and 3808.6** (the Stockholm and Rotterdam
   lists). KGAC's export list cites a ban on importing and exporting them (Customs Instruction 12/2008, on EPA's
   letter of 2003); the tariff marks the five lines only for PAAF's approval.
4. **Asbestos.** Raw asbestos (2524) and crocidolite articles are barred; articles of other asbestos fibres
   (6812.91, 6812.99, seven lines) carry no mark. EPA's rule decides.
5. **Ivory.** Raw ivory (0507.10) is barred; worked ivory and ivory articles (9601.10 and lines in 66.02, 82.11, 96.06)
   carry no mark. Kuwait is a party to CITES.
6. **Fireworks (36.04).** No agency on any of the three lines.
7. **Gambling equipment** (casino goods in 9504.90, coin-operated games 9504.30). Marked only for PAI's conformity.
8. **Used vehicles.** The limits on the age of imported cars aren't held; the tariff's model-year lines carry PAI only.
9. **Marks to confirm with KGAC.** Wheat flour (1101.00.10) and mace (0908.21, 0908.22) are marked barred, under
   "another government agency"; nutmeg and meslin flour are not. Nothing read so far explains either.
10. **E-cigarettes and nicotine products.** Ministry of Health Decision 237/2026, in force from 1 January 2027: tobacco
    and nicotine products (e-cigarettes, their devices and liquids, heated tobacco, nicotine pouches) may be imported only
    once registered with the Ministry; products of unknown origin, failing the standards or unregistered are barred.
    Sila's nicotine lines already need the Ministry's approval. KGAC still marks refillable e-cigarette devices
    (8543.40.10) barred; that mark stays until KGAC changes it.

### Instruments the corpus doesn't hold

Penal Code Art. 206 (alcohol, the basis of the alcohol bars), the narcotics law (74/1983) and the psychotropics law
(48/1987), the weapons and ammunition law (13/1991), the boycott law (21/1964, cited only), Ministry of Health Decision
237/2026, KGAC Instruction 57/2024 (the 12-digit tariff), KGAC's circulars, and the conventions the bars rest on
(CITES, Basel, Montreal, Stockholm, Rotterdam).

## Decisions for the owner

- Items 3 to 7: bar or restrict the lines as the law reads, once the text is held (EPA's asbestos and POPs rules,
  CITES, MOI's fireworks licensing, the Penal Code on gambling), or leave them to KGAC's marks.
- Item 1: whether exports come into scope now.
- Item 2: KGAC's circulars as a feed once Sila runs in Kuwait.
