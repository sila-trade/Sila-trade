# What each shipment is asked for, against Kuwait's sources

19 October 2026. Every document Sila asks of a shipment because of its goods now comes from one registry,
`web/src/lib/sila/regulation/` (its README says how it works): each body's requirements, with what brings them in, who
gives them and when, and the articles they rest on. The checklist's goods rules are built from it; nothing on the goods
layer is written by hand. `docs/build/REQUIREMENTS-TABLE.md` is the result across all 13,412 tariff lines, rebuilt and
checked by `server/test/regulation.test.ts`.

The shipment's other choices bring in the rest from `catalog.ts`: the invoice, packing list and broker's appointment on
every file; the certificate of origin by origin; the transport document and delivery order by mode; the freight invoice
and the insurance certificate by Incoterm; the proforma, credit, transfer confirmation and bill of exchange by payment.

## The rule

The tariff names, on every line, the agencies whose approval it needs. Each agency's own law says what it asks and of
which goods. A requirement fires on the lines the tariff names its body on, within the goods its law covers, and on the
file's origin and mode where the law sets them. Where a condition sits on a list the agency keeps and Sila doesn't hold,
the requirement is shown on the agency's view and the law page, and not asked.

## Sources added

- The GCC Veterinary Quarantine Law as issued in Kuwait (Law 2/2013) and its regulation (Decree 151/2015), from FAOLEX:
  `web/public/law/gcc-vet-quarantine.json`, `kw-decree-151-2015.json`. Before, the veterinary rules rested on a citation only.

## What changed

| # | Was | Now | Source |
|---|---|---|---|
| W1 | Veterinary certificate on every PAAF line, pesticides and fish traps included | On PAAF's animal health lines and its live animals and fish, from outside the GCC; feed whatever its origin; bees | Law 2/2013 Arts. 1, 5, 22; Law 19/2009 Art. 16 |
| W2 | Phytosanitary certificate and permit on every plant-resources line | On plants, plant products and natural fertilisers; chemical products (fertilisers, pesticides, wood chemicals) keep PAAF's release, pesticides its permit | Law 19/2009 Arts. 2, 15, 20; Law 21/2009 Art. 4 |
| W3 | EPA approval on the Fire Force's, MOI forensic and CWC committee lines | On EPA's chemical, ozone and waste lines (fridges and air conditioners included); the other bodies release their own | Law 42/2014 Arts. 21, 23, 58, 59, 62 |
| T1 | PAAF's permit before the supplier's documents only under a credit or advance payment | Before them on every payment term | Law 19/2009 Art. 15(2) |
| G1 | No permit for fish and shrimp | PAAF's import permit, named for PAAF | PAFN arrival documents, item 15 |
| G2 | No temperature records | For the food the tariff names chilled or frozen (meat, fish, frozen produce, ice cream): 419 lines, from the carrier's agent on arrival | Res. 6/2023 Arts. 1, 18 |
| G3 | No Sudan-dye certificate | Certificate of analysis for ground red pepper | PAFN arrival documents, item 16 |
| G4 | No caviar approval | Caviar export approval (a CITES permit) | PAFN arrival documents, item 17 |
| G5 | Nothing asked for MOH's medical products | Certificate of analysis, or the batch conformity certificate for devices | MOH Res. 211/2022 Art. 3 |
| G6 | No master's report for live animals | From the master or captain, by sea or air, from outside the GCC | Law 2/2013 Art. 5(b) |

Every agency's "Certificates and tests" card now reads the registry: the documents its law asks of the file's goods,
on file or missing, and the inspections and tests its law sets (PAAF's quarantines, MOH's laboratory analysis before
circulation, EPA's testing before approval, CITRA's samples, the Fire Force's approval). An agency sees the documents
its law asks of that file: PAFN sees PAAF's permit on a fish file, not on a file of dates.

## Unchanged, as the owner decided

- The insurance certificate under CIF and CIP, and the safety data sheet, stay: they are the workflow.
- CITRA's type approval and EPA's approval stay due before the declaration.

## Shown, not asked: the agency applies them from its own list

- A heat-treatment certificate for processed poultry from countries affected by avian influenza (PAFN item 14).
- A certificate of freedom from radioactive material, from countries suspected of a leak (Law 2/2013 Art. 5(e)).
- CITES certificates for the animal species the convention lists (Decree 151/2015 Art. 6).

## Still open

- MOH's general department (agency 4: cosmetics, tobacco, devices), its rodent-control and radiation departments, the
  Fire Force, MOI, the Ministry of Information and the other bodies: their release is recorded; the texts that would
  list documents per shipment answer only from Kuwait (e.gov.kw) or aren't published.
- Whether PAAF issues one permit per shipment or one covering a period: Art. 15 requires every shipment to be covered.
