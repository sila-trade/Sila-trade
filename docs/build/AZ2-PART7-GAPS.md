# A to Z audit run 2, part 7: what the legal corpus and its rules still lack

What part 7 (the legal corpus and its rules) found and couldn't close. Each item is either unconfirmed from a citeable
source (so it stays out of the data) or needs a reader in Kuwait, or an owner's decision. Nothing here is in Sila's data
as fact.

## Anti-dumping: the GCC's list against Sila's (t6-02)

The GCC's Releases page (gcc-sg.org, read as changed 3 November 2026) was compared gazette by gazette:
`scripts/law/gcc-tsaip-gazettes.json` holds gazettes 1 to 60, and `server/test/gcc-gazettes.test.ts` holds every final,
continuation, review or provisional gazette to a measure in `ANTI_DUMPING` or a reason. Added: aluminium alloy plates,
sheets and strip from China (Gazette 32, Kuwait's Instruction 69/2021, 33%). Still open:

- **Tiles, Gazette 55 (21 April 2026, the duties continued).** It renames two producers (Honghai Ceramics Industrial to
  Guangdong Honghai Ceramics Industry Co., Ltd.; Sunshine Tiles to Sunhearrt Ceramix Private Limited) and adds
  cooperating companies (its Annex 2) from 28 May 2026. Sila's measure (Instruction 22/2025) names the old names, so a
  producer under its new name gets the rate for all the others. No Kuwaiti instruction applying Gazette 55 was found.
- **Instruction 25/2025** has no bulletin: that it recites Gazette 52 isn't confirmed.
- **Gazette 39 (super-absorbent polymers)** applies to Saudi Arabia only: not a Kuwaiti measure.
- **Investigations with no duty yet:** Gazette 59 (paper from India, China and Thailand), Gazette 60 (artificial turf
  from China and Vietnam), Gazette 54 (calcium chloride: Oman and Qatar only).
- **Lead-acid batteries:** the UAE's directive 72/2026 applies the duty on China and Malaysia from 20 February 2026;
  Sila's Instruction 64/2025 applies from 13 January 2026. Kuwait's own date stands; noted, not changed.
- **Aluminium's expiry:** GAFT's list gives 21 July 2026; Gazette 57 (21 April 2026) opened the expiry review, and under
  Art. 48.2 the duties stay in force until it ends. Sila keeps the measure in force on Gazette 57.
- **Instruction 69/2021's own PDF** (customs.gov.kw) can't be read from outside Kuwait: its text was read through
  lawskw.com and Argaam. To read from Kuwait.

## The tariff (t6-05, t6-07, t6-08, t3-13, t5-25, t6-04)

- **To read again from Kuwait:** `scripts/tariff/kgac-reread-2026-12.tsv`, 103 entries: 86 searches came back as a full page
  (343 of Sila's lines under them weren't shown), 14 subheadings never answered (32 lines), 3 lines cut by the search
  with no page read (040210929999, 040229929999, 852990109999). `kgac-read.py` writes the file and the tariff's
  `source.kgac` says what was read.
- **The agencies on each line** are hscode-kw.com's marks (2 October 2026), reconciled with nothing: customs' search gives
  the code set, duty and Arabic, not the agencies. The tariff's `source.agencies` says so. To reconcile: customs' line
  pages, from Kuwait. Meanwhile each body's requirements apply only to the goods its law covers (below).
- **English not updated** where a line's Arabic became customs' longer text: 220299190000 reads "Other" in English and
  "غيرها من مشروبات أساسها الحليب" in Arabic. The English of such lines needs the same reading.
- **382499990012:** Sila's Arabic lost a hyphen; customs' text is cut, so it can't be taken whole.
- **"راوترز (موجه مسارات) و هوبز ( موزع)"** is customs' own text for 8517.62: kept exactly, as customs' Arabic is.
- **I sections, 7216.32 and 7216.33:** the Arabic short name of 721632200002 and 721633100002 is "زوايا" (angles, the
  heading's first goods) while the English is "I sections of iron or non-alloy steel": the tariff has no Arabic for the
  subheading, and the line's own Arabic ("مقطعها بشكل I…") doesn't name the goods. A rule reading the line's words under
  its level changed 439 other names for the worse, so it was left out. Needs the subheadings' Arabic (the GCC book).
- **Arabic short names shared across different English names:** 391 Arabic names are each shared by lines whose English
  names differ, 1,633 lines in all ("آلات" for 29 machines). The Arabic short name stops at its list's first item where
  the English names the line's own goods. Fixed only for lists closed by "or other" (7323, 7418). The rest needs a rule
  that reads the line's own Arabic words under its level without the regressions above.
- **t3-13's places** (ports of loading and boxes 18 and 20 in Latin script on the Arabic screen, the country in box 20
  for Kuwait airport) are the declaration sheet's places, not goods names: outside part 7, not changed.

## The law corpus (t6-10, t6-11, t6-12)

- **Official publication, issue unknown:** every unofficial text now names the publication it reproduces
  (`source.publication`), with the issue where found (112/2013: Kuwait Al-Youm 1136; 20/2014: 1172; 13/2020: 1499;
  43/1964: 505; Decree-Law 68/1980: 1338; official copies of 112/2013, 20/2014 and 106/2013). The other 31 name Kuwait
  Al-Youm without an issue.
- **Acts still linking a site's home page** (`server/test/law-sources.test.ts`, HOMES): kw-law-21-1964,
  kgac-instr-25-2021 (customs.gov.kw), kw-law-116-2013, kdipa-388-2024 (kdipa.gov.kw), gcc-antidumping (gcc-sg.org),
  moci-143-2025 (nifs.pafn.gov.kw), hague-1924 (treaties.un.org), kw-law-1-2016 (moci.gov.kw), kw-law-32-1968
  (cbk.gov.kw), pai-eers, pai-lamps-ban, pai-conformity-list (pai.gov.kw), kw-dl-23-1980 (mesferlaw.com).
- **Acts sharing one list page** (LISTS there): customs' circulars list (customs.gov.kw/CustomAnnouncement, about 15
  instructions), its forbidden-items page, circular 3505469700's PDF (kgac-circ-8-2020 with Decree-Law 128/1977), EPA's
  agreements page (Laws 11 and 12/2006), KDIPA's site, PAI's conformity page, GSO's store (six standards), PAFN's
  procedures manual page. Customs' PDFs answer only from Kuwait.
- **Cited acts not stored:** 72 of the 113 acts Sila's rules cite are held as references; each now says where Sila's
  knowledge of it comes from (`via`). Storing the texts that can be read now needs `scripts/law/build.py` run with its
  fetches, not run here.
- **Decree-Law 159/2025** keeps Lexis's gazette page (issue 1767), which lists it; Law 28/1996 now links the Public
  Prosecution's PDF.

## Agencies' law scopes (t6-06, t7-06)

- Only PAFN (Law 112/2013 Art. 1, food) and the Kuwait Fire Force (Law 13/2020 Arts. 5 and 7, fire equipment) have their
  law's goods in `LAW_GOODS`. The other bodies' requirements still apply to every line the tariff marks for them.
- PAFN's scope, open judgements: vegetable colouring matter of 3203 "for dyeing", ether-phenols of 2909.50, and the
  additives of chapters 28 and 29 kept as food.

## Holidays (t6-13)

- **cbk2026** cites the Central Bank's home page: each 2026 day should cite its Cabinet decision (the Cabinet's weekly
  statements on cmgs.gov.kw; for National Day 2026, the statement of 10 February 2026).
- **nbk2027** (NBK's 2027 list of bank holidays) has no link.
- The days in lieu for National Day and Liberation Day 2027 wait on the Cabinet's decision; the days themselves now cite
  Law 6/2010 Art. 68.

## Test's measure data (t6-01)

The data is right (`research/kuwait/T1`–`T3`); Test's database holds measures recorded before the correction. The
reload is a reviewer's act on Test, not a script: see the step in the part 7 report.
