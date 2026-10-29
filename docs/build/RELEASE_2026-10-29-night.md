# Release of 29 October 2026, night

Today's third release, on the owner's word ("we release today"): Sila aligned with the Kuwaiti rules in force, the
newest where several speak to the same thing (the owner's decision of the evening), from the sources the owner had
fetched in Kuwait (`KUWAIT-SOURCES-REVIEW.md`, findings K1 to K17). Each change cites the customs instruction it
follows, read from the PDF customs publishes.

## Aligned

- **Signature authentication (K3).** It now comes from the Public Authority for Manpower or the Ministry of Social
  Affairs, no longer the Chamber (Instruction 11/2024). This covers the company paper, its issuer, the registration
  list and the reviewer's check.
- **Chemicals (K2, K13).**
  - On every line customs codes to EPA's chemicals agency, the importer is asked, before the declaration, for its
    undertaking not to dispose of the chemicals until EPA's laboratories give their results (Instruction 1/2025).
    EPA's desk reads it.
  - Only a company licensed to trade chemicals, or one PAI licenses to import them, may import them (Instruction
    69/2022).
- **Anti-dumping duties (K15).** The duty estimate adds the GCC anti-dumping duty in force, on the same CIF value:
  - which measures: coated aluminium sheet from China (Instruction 16/2025); ceramic sanitary ware from China and India
    (Instruction 25/2025);
  - which margin: the one for the producer the certificate of origin names, then the exporter's, else the rate for all
    others;
  - where it shows: on the goods card and the declaration sheet, with its instruction.
- **Nicotine (K14).** The four cartridge and e-liquid lines whose 100% customs postponed "until further notice"
  (Instruction 101/2022) are estimated at 5%, saying why, until customs' tariff gives the rate. Rebar stays at 5%: its
  10% ended on 30 May 2025.
- **The first point of entry (K8).** The GCC declaration's entitlement number is stated with it and carried on the
  declaration sheet, for the broker to enter (Instruction 104/2017).
- **MOFA's attestation (K1).** The broker's filing step says to send the invoice, and the certificate of origin where
  there is one, for the Ministry of Foreign Affairs' electronic attestation through the customs system before creating
  the declaration, and to attach the attested request (Instruction 24/2024). Sila only says it, by the owner's decision:
  the broker holds the documents and does it in the customs system.
- **Citations (K10, K11).**
  - Land pre-clearance cites Instruction 24/2026 itself.
  - The persistent-pollutants ban rests on the Environment Protection Law and the Stockholm and Rotterdam conventions.
    The 2008 instruction it cited isn't on customs' list.

## Checks before the merge

- **Full gate** on the batch (859f2af): types, lint, 390 database tests, 6,896 core tests with every party's screen at
  every step, the text audit, the coverage floor, the web build, all passing.
- **K1's line, added after it**: the quick gate (types, lint, the core tests with a fifth of the walks).
- **New tests**: `rules-in-force.test.ts` (K2, K3, K8, K13, K14, K15). The requirements table and the message catalogue
  each gain the undertaking.

## Not in it

These wait for the 166 files not in the Drive folder:
- the gas cylinder and R22 bans (K5);
- three anti-dumping measures known only by title;
- the rate customs charges on the postponed nicotine lines;
- the tariff's 37 missing lines (K7);
- Instruction 43/2024, on which declarations still need a certificate of origin.

Next, with the texts in hand:
- the shipping line's delivery-order papers (K4);
- the bans that turn on a specification (K6);
- the free-zone lists (K9);
- the agencies' own document lists (K12).

## Released

Merged into `sila-redesign` as f58579a at 20:31 (UTC). CI passed on all 8 jobs. Deployed to sila at 21:13. The hosted
check after it: 26 of 26 (its first try timed out at sign-in while Keycloak woke up).
