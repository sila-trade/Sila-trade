# Kuwait research records

Decisions gathered from Kuwait's primary sources, in the research prompt's record format (one record per decision and
country, region or goods group). A reviewer loads a file on the rules page (Research records, Load a file). Each
decision then waits under "Changes at the sources" with the measure read from it. Nothing reaches a shipment file until
the reviewer approves it or corrects it (`web/src/lib/sila/regulation/research.ts`).

Sila's additions to the prompt's format, all optional:
- `scope.goods_ar` and `scope.regions_ar`: the Arabic, in the same order as the English;
- `exceptions_ar`, `conditions_ar`, `hazard`, `hazard_ar`;
- `scope.except_hs`: the codes the exception can cover (prepared poultry, 1602);
- `applied_by`: the agency on Sila that applies the decision, where it isn't the issuer or PAFN for MOCI's food bans.

## Files

- `T2-moci-poultry-2026.json`: MOCI Administrative Decisions 138 (Portugal), 141 (Liberia), 142 (Austria) and 143 (17
  US counties) of 12 February 2026, on PAFN's letter 407 of 8 February 2026. They ban poultry meat, its products and
  table eggs for avian influenza, except products heat-treated enough to kill the virus.
  - Sources: PAFN's ban list (nifs.pafn.gov.kw), read 4 December 2026. The scans of 138, 142 and 143 were opened
    (grade Text); 141 is from the list only (grade Body).
  - The US county names in Arabic are Sila's transliteration: the decision prints them in English.
- `source-2026-12-05/`: Fawaz's handback of 5 December 2026 (`fawazalfares245-bot/Sila`, branch
  `kuwait-research-2026-12-05`), T1, T2 and its summary, copied unchanged. The rest (T3–T13 and the sources) stays in
  that repository; where each task enters Sila is in its summary and the release notes.
- `T1-paaf-live-animals.json` and `T2-moci-poultry-2026-march.json`: made from those by
  `scripts/research/kuwait-curate.mjs` (run it again after a new handback). The decisions on goods by origin only, with
  the codes, the Arabic of the goods and the disease read from customs' subject lines, an area or an exception a subject
  line names, the countries a later decision lifted taken out of the 2012 list's rows and the ones still banned kept.
  A ban known only from customs' 2012 list carries a condition saying so, so it shows on a file as a condition, not a
  ban: only a ban read from its decision or customs' own circular blocks (the owner, 6 December 2026).
  - T2 adds MOCI 216/2026 (13 UK areas) and 217/2026 (12 French areas), relayed by Customs Instructions 18 and
    19/2026 and missing from PAFN's public list, and the lifts 139 and 140/2026.
- `source-2026-11-13/`: the November border-agencies research (`fawazalfares245-bot/sila`,
  `research-border-agencies-2026-11` at 0708a1b), copied unchanged: PAFN's answer sheet, whose Appendix A gives the
  ban and lift chains by origin, and customs' list of 841 circulars (2006 to 2026) it was built from.
- `T3-pafn-food-bans-2018-2026.json`: made from those by the same script. The 30 poultry and red-meat bans whose chain
  no later circular lifts, each read from customs' circular as its subject line gives it (and its PDF where held), with
  the exception and disease the subject names. All are customs' circulars of 2018 to 2026, so each blocks once
  approved. Laos's (its subject bans heat-treated poultry meat) and Kenya's (its subject doesn't say ban) carry a
  condition instead. Mexico's is MOCI's decision 2166/2025, which PAFN's list gives. Left out: Portugal's Santarém ban
  (MOCI 138/2026 replaced it with the whole country), the US counties of instructions 41 and 42/2025 and Denmark's
  instruction's US regions (their tables must be read from the PDFs), the UK's and France's 2026 areas (in T2), and the
  2025 lifts for China, Turkey and Bangladesh (MOCI 2161, 2162, 2164), which end bans Sila doesn't hold.
