# Kuwait sources: the full set reviewed (30 October)

The research repository (`fawazalfares245-bot/Sila`, folder `sila-kuwait-sources-2026-10-29`): 465 files, the complete
set the first review (`KUWAIT-SOURCES-REVIEW.md`) had only 296 of. Each item below was read from the document itself
(its page images; customs' Arabic text layers read as wrong letters), never from its file name, the index's title or
customs' list, which are wrong in places. Nothing goes into Sila unless the document says it, in force, on a code Sila
can apply.

## The set itself

| What | Verdict |
|---|---|
| 465 files, the index's 489 rows | Complete: every file the index names is there. 16 documents are saved twice under two names (for example Instruction 24/2024 four times); one is a stub, not the document (`A1-2023-01-04-instruction-3-…-stub-not-a-pdf.txt`: Instruction 3/2023 was not fetched) |
| `A3-hs-tariff-lines-by-chapter.tsv`, indexed as "all 12-digit tariff lines, chapters 01–98 (14,339 lines)" | **Mislabelled; not used as the tariff.** It holds 2,129 distinct codes (969 at 12 digits, 1,160 at 8): page 1 of each chapter's search, the same pages saved again under other chapters (its chapter column disagrees with the code in 13,070 rows). As a sample it agrees with Sila's tariff on all 2,001 codes both hold; 128 of its codes have no line in Sila's (37 at 12 digits, K7) |
| Customs' list of circulars (`A1-customs-circulars-list-all-841-rows.tsv`) | Sila's list matches it on all 262 rows since 2022 (number, date, kind). The list itself is wrong against some documents: "circular 64 of 2026" is Instruction 64 of **2025** (issued 29 December 2025); circulars 16, 22, 26 and 28 of 2026 are instructions; row 28/2026 names Law 159 of "2026" for Law 159 of 2025 |
| Customs' lists 3.2 (prohibited imports, 139 items), 6.1 (not subject to or exempt from duty, 17), 11.1 (goods exempt in Kuwait) | **Not used: stale.** All three are dated 2012 (issued 1 February 2012; the PDFs made April and October 2012) and coded on the HS edition before 2012 (11.1 opens on 0101.10.10, a code HS 2012 retired). The prohibited list's first item, flour and wheat, rests on decisions of 2006 and before. Sila's bans and 0% rates come from the tariff in force (Instruction 57/2024) and the instruments that change it since |

## The documents the first review held by title alone

| Document | What it says | Verdict |
|---|---|---|
| Instruction 41/2023, 22/2025, 64/2025 (anti-dumping) | Read in full | **Used** (K15): the three measures, with their lines, origins, named producers, rates and dates |
| Instruction 26/2026 (28 July 2026) | The Ministry of Health's Occupational Health Department's updated list of goods under its control and release, 53 tariff lines (tobacco 2401–2404, 3824.99.99.99.99, electronic smoking devices 8543.40), replacing any other list | **Used**: Sila's tariff had the Ministry on 47 of them; the six without it (2403.99.21, 3824.99.99.99.99, 8543.40.10, .20, .30, .90) now carry it, marked with the instruction |
| Instruction 43/2024 (18 August 2024) | Cancels the certificate of origin for import declarations, except preferential treatment (a duty exemption). The declaration needs: the bill of lading or delivery order; a detailed original invoice stating the goods' origin, certified by the source, with the HS-coded description, quantity, gross and net weight, count, value and marks; and any document a competent authority asks for the goods. A detailed invoice needs no packing list; an invoice stating origin, certified by the source, needs no certificate of origin. Amends Instruction 28/2020 (printed after it) | **For the owner (S1)**: Sila asks every import from outside the GCC and the Arab states for a certificate of origin "legalised by the Kuwaiti embassy", and every import for a packing list. Proposed: the certificate of origin only for a duty-free origin claim or where an agency asks for it; the packing list only where the invoice doesn't give packages and weights per line. Sila's weight and package checks read the packing list, so the owner decides |
| Circulars 107/2022, 86/2022, Instruction 53/2025 | 107/2022: the Kuwait Chamber's electronic attestation of origin invoices (for Kuwait's own exports) from 15 November 2022. 86/2022: MOFA's prepaid attestation through the Sahel app. 53/2025: Jordan's electronic certificates of origin, with a QR code, from 2 November 2025 | None says the embassy's legalisation abroad ended. With 43/2024, the certificate itself is no longer asked for outside preferential treatment, which settles most of the embassy question (K1) |
| Instruction 45/2025 (2 October 2025), MOCI Resolution 169/2025 (Kuwait Al-Youm 1757, 21 September 2025) | Importing and distributing gas cylinders and their accessories is reserved to the Kuwait Oil Tanker Company and KNPC; their domestic circulation is barred unless they imported them | **For the owner**: a restriction by importer, on goods its text names but no tariff code it gives (cylinders are 7311; regulators and hoses elsewhere) |
| Instruction 16/2026 (5 March 2026), MOCI Resolution 19/2026 (Kuwait Al-Youm 1780, 1 March 2026) | Bans importing air conditioners that use R22 refrigerant; spare parts allowed for ten years; factories three years to convert | **For the owner**: a ban by refrigerant within heading 8415, which the code doesn't tell (the owner's K6 decision leaves such bans to customs) |
| Instruction 17/2026 (10 March 2026), PAFN Resolution 5/2026 | Exempts "some countries and food consignments" from some of the documents and original certificates of the Imported Food Regulation (6/2023), temporarily, until further notice | **Not actionable**: it names no country and no document. Its other 13 pages are Kuwait Al-Youm 1634's print of PAFN Resolution 6/2023 itself (the Imported Food Regulation), which Sila cites |
| Instruction 22/2026 (30 April 2026) | Ends Instruction 49/2025's stop on Starlink devices (CITRA licensed the service); satellite internet devices (Starlink) and satellite phones (Thuraya) go to the Ministry of Interior's General Administration of Security Systems; these and drones of every kind are referred with the Civil ID and an invoice giving each device's serial number | **For the owner**: the invoice's serial numbers for these devices, by description (no code of their own) |
| Instruction 28/2026 (8 September 2026), with 62/2025 | MOH Resolution 165/2026 updates the first, second and fourth groups' schedules attached to Law 159 of 2025 on narcotics and psychotropics (Kuwait Al-Youm 1767, 30 November 2025); 62/2025 applies the law at the borders | Sila's controlled-substances requirement names "the schedules of Law 159/2025": confirmed. The law and the two instructions can be cited beside it |

## Not reviewed yet

The rest of the set, which no finding waits on: Instruction 19/2024 (the declaration form, 16 MB) and 6/2025; 10/2025
and the unified first-point-of-entry guide; 47/2023; MOH Decisions 340–345 and 387–389 of 2025 and the release platform
manuals; the e-government service pages (B4); CBK and NBK pages (G, H). Each is read before anything from it goes in.
