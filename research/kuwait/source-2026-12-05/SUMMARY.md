# Sila — Kuwait sources research, 5 December 2026

**How this was done.**

- **Daytime pass.** I read again, page by page, the documents fetched in Kuwait on 28–29 Oct 2026, held in repository `fawazalfares245-bot/Sila`: 262 customs circulars from 2022–2026, the customs lists, the 841-row circulars list, the Gazette indexes and the e.gov.kw law text.
- **Evening pass (about 22:10–22:30 Kuwait time).**
  - PAAF: read live in the Claude desktop app's built-in browser on Fawaz's Mac, over his Kuwaiti connection.
  - PAFN: its ban list and decision PDFs read in the same browser; its halal guide and arrival-documents list read through a text extraction made from outside Kuwait.

**Grades.** Text = I read the official text myself, or its page images. Body = an official list or index line, not the decision text. No broker was reached, so all T13 questions are "not asked"; 23 of them are cross-referenced to documents.

| File | Records | Text / Body / Not found |
|---|---|---|
| T1 PAAF bans | 97 | 16 / 80 / 1 |
| T2 food bans | 37 | 29 / 7 / 1 |
| T3 trade remedies | 20 | 10 / 4 / 6 |
| T4 prohibited & restricted | 283 | 1 / 281 / 1 |
| T5–T9 | 39 | 14 / 9 / 16 |
| T10 declaration form | 72 | 67 / 0 / 5 |
| T11 tariff lines | 28 | 10 / 6 / 12 |
| T12 laws | 6 | 0 / 5 / 1 |
| T13 broker | 75 | not asked |

## What was found

**T2, food bans.**
- PAFN's public ban list (7 pages, 59 decisions, read 5 Dec) stops at MOCI decisions 138–143 of 12 Feb 2026.
- Customs applies two later MOCI bans that are *not* on that list:
  - 216/2026: 13 UK areas, 8 Mar 2026;
  - 217/2026: 12 French areas, 11 Mar 2026.
- PAFN's latest UK entry is a 2024 lift, so its list alone shows UK poultry as allowed.
- Since the November 2025 decisions, the heat-treated exception reads "enough to kill the virus", with no 70 °C.
- MOCI's own 2026 decisions cite "المرسوم بالقانون رقم (43) لسنة 1964".

**T1, PAAF.**
- PAAF publishes no ban list. Its plant-import page and its Agricultural Quarantine regulation sit on website.paaf.gov.kw, which timed out from Kuwait on 29 Oct and again on 5 Dec.
- Live-animal bans therefore come from customs instructions. Records cover 2022–2026 decisions (graded Text) and older bans from customs' list.

**T3, trade remedies.**
- The Korean battery duty runs to 24 Jun 2027 (derived: five years plus five from 25 Jun 2017). No text supports 22 Apr 2028.
- Customs' latest tile rates are in Instruction 22/2025.
- New measures in Kuwait:
  - batteries from China and Malaysia (from 13 Jan 2026);
  - sanitary ware from China and India (from 8 Jul 2025);
  - coated aluminium from China (from 25 Apr 2025);
  - cement from Iran (67.5%).
- No customs instruction was found for switches and sockets, Indian or Turkish batteries, or float glass.

**T5, halal.**
- PAFN's 2025 halal guide requires an Islamic body accredited by the GCC Accreditation Center (GAC) plus one other Gulf country (section 7.20).
- It gives no list of bodies by country, and says PAFN keeps no approved slaughterhouse list yet.
- PAFN's 2023 arrival-documents list still requires the Kuwaiti embassy to attest halal certificates. The 2025 guide and Resolution 6/2023 say nothing about attestation, so the two conflict.

**T6, certificates.** Beef from the Netherlands needs a health certificate stating it is free of BSE under the WOAH Code (decision 143/2025).

**T8/T11, nicotine.**
- Instruction 26/2026 sends water-pipe tobacco 2403.11 and every nicotine line Sila holds to MOH for release, so customs' system uses those codes.
- The 100% nicotine duty is postponed until further notice (Instruction 101/2022).

**T9, origin.**
- PAFN Resolution 5/2026 names no country or document.
- PAFN still requires a certificate of origin for all food.
- Customs dropped the certificate for imports that claim no preferential rate (Instruction 43/2024).

**T10, form.** Kuwait's form uses boxes 1–59 with 12A, 37A, 37B and 48A–C. The code lists are not published.

**Fees.** Instruction 13/2025 caps broker clearance fees at KD 5–30 per declaration.

## Not found

- PAAF's plant rules: the document server is down.
- A list of approved halal bodies.
- Certificate models for Australian sheep, Brazilian beef and poultry, Indian buffalo meat and UK beef.
- Official test lists. PAFN's 2025 fees regulation is an image-only PDF and was not read.
- MicroClear code lists.
- Gazette texts, including the start date of MOH 237/2026.
- Customs circulars after 23 Sep 2026.
- The moci.gov.kw decisions page.

## Surprising

1. PAFN's public list is not complete: two MOCI bans enforced at customs are missing from it. Sila should read customs instructions as well as PAFN's list.
2. Kuwait suspended the GCC duties on tiles and cement from 2020 to 2025. A GCC measure isn't collected until customs issues an instruction.
3. The 1964 law's name conflicts. MOCI calls it a Decree-Law, but the text on e.gov.kw says the National Assembly passed it, which makes it a Law.
4. Customs' list mislabels documents: "Circular 64 of 4/1/2026" is Instruction 64 of 2025.
5. The customs prohibited and restricted lists date from 2012. They still ban e-cigarettes, which Instruction 26/2026 routes to MOH for release.

## Caveats

- Statuses marked "derived" come from the order of circulars in customs' list.
- T4 uses table OCR. English summaries generated from keywords are flagged.
- T3 adds a `rates` field.
- Copies of the PAFN pages are excerpts or screenshots: PAFN's file server refuses this workspace. sources/PAFN-documents-not-copied.txt lists the URLs.
- The customs PDFs carry a downloader watermark. The files are unchanged, and the name is not copied into the data.

## Next, from Kuwait

- Download the PAFN files listed in sources/PAFN-documents-not-copied.txt.
- Retry website.paaf.gov.kw on a weekday morning.
- Read moci.gov.kw decisions since February 2026.
- Read customs.gov.kw/CustomAnnouncement after 23 Sep 2026.
- Take HS-search screenshots for T11.
- Then put the T13 questions to two brokers.
