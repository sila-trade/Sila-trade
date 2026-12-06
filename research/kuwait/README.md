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
