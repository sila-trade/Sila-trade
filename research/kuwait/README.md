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
