# Research brief: what only Kuwait can settle (for Fawaz)

Completion audit, 6 December 2026 (agent CONS). This continues the December brief ("Kuwait sources for Sila's rules,
run from inside Kuwait"): its tasks were T1 to T13, so these are T14 to T40. Each task merges the audit's Unknown rows
that only a source in Kuwait (a website that answers only from Kuwait, the Gazette, a ministry's office, KGAC) can
settle, the December handback's still-open list (`docs/build/REGULATORY-GAPS.md`, "From the research in Kuwait":
"Still not obtained", REGGAP-K1 to K7) and the November open list
(`research-border-agencies-2026-11/needs-kuwait-browser.md`). Nothing already answered is asked again (§ "Already
answered").

Questions only a licensed broker can answer are in `BROKER-QUESTIONS.md`; a question only Kuwaiti counsel can answer
is T33 here, marked so.

## How to bring it back (unchanged from T1 to T13)

1. One JSON file per task, `T14-<topic>.json` and so on, a list of records in the December schema:
   `id, topic, issuer, instrument, number, date_issued, in_force_from, status, lifted_or_amended_by,
   scope {countries, regions, hs, goods}, exceptions, conditions, text_ar, summary_en, source_url, file, grade,
   checked_on, notes`. Sila's optional additions (`scope.goods_ar`, `scope.regions_ar`, `exceptions_ar`,
   `conditions_ar`, `applied_by`) as in `research/kuwait/README.md`.
2. Grade every record Text (the instrument read, or its page images), Body (an official list or index line), Practice
   (an official's or broker's answer, said by whom and where, never a name), Not found. "May" stays "may".
3. The official file in `sources/`, its URL and the day read; Arabic copied as printed where Arabic is authentic.
4. A `SUMMARY.md` as in December: what was found, what is still open, what surprised.

Each task below gives: Ask; Where; Bring; Grade wanted; Settles (matrix rows and finding ids); Merges (the ids of the
groups' items and the earlier lists). Priority: P1 blocks a finding's fix or the first release; P2 settles a matrix
row; P3 completes the corpus.

## Customs law and procedure

### T14 Food and meat bans by origin in force today (P1, the priority)
1. Ask: every PAFN and MOCI ban and lift by origin on food (poultry, red meat, eggs, fish, snails), in force today, and
   the lift that ended each one that isn't.
2. Where: PAFN's ban list, all 7 pages (nifs.pafn.gov.kw, PageID=55), each decision's PDF (the files in
   `sources/PAFN-documents-not-copied.txt`); customs' circulars on poultry and meat 2018 to 2026; moci.gov.kw decisions
   since February 2026; Kuwait Al-Youm for MOCI 969, 970, 474, 1270, 1273, 1275 to 1277 of 2025 and 2161 to 2167/2025.
3. Bring: one record per decision and country or region, starting with Instr. 44/2025 (Spain), 47/2025 (Argentina),
   27/2025, Circ. 56/2026 (Portugal), 57/2026 (Mexico, United States), Instr. 42/2023 (Denmark), 97/2022 (Algeria),
   Instr. 36 to 41/2021, Circ. 11 to 15/2021, 58/2022, 57/2021, 130/2020, 14, 17, 18/2020, 5/2020, 72/2019, 222/2018,
   127/2018, 102/2018, 70/2018, 14/2021 (Kenya ruminant meat: a ban or a condition?), 62/2021 (food vessels from Iran
   and Iraq); PAFN decisions 2161 to 2167/2025, 926/2025, 565/2025, 1444 and 1445/2024; the US state and county tables
   of Instructions 41, 42, 43 and 48/2025 read by eye. Meanwhile the 30 chains in force are loaded from customs'
   subject lines (`research/kuwait/T3-pafn-food-bans-2018-2026.json`, R1): the texts confirm or correct them, and
   settle Laos's 130/2020 (its subject bans heat-treated poultry meat) and Madagascar's 57/2021 (no disease named).
4. Grade: Text.
5. Settles: 30 M1-circulars rows Missing and 15 Unknown under LKW-006; LKW-006 and PST-010 (high); W1-002.
6. Merges: U-LKW-05; LKW to-verify 2; REGGAP-K4 ("decision texts behind customs' circulars of 2018 to 2021"); November
   PAFN A2, A6, A8, A9; December "Next, from Kuwait" (the PAFN files, moci.gov.kw).

### T15 PAAF: live animals, birds, plants, pesticides, dogs and cats (P1)
1. Ask: (a) is live-ruminant import from Uganda banned today (customs' list row 84: «إعادة الحظر مرة ثانية على السودان
   وأوغندا - رفع الحظر عن السودان»; the curation treats Uganda as lifted in 2007)? (b) the numbers and dates of PAAF's
   decisions behind customs' circulars of 2018 to 2021 (23 bans carry customs' numbers today); (c) whether «جميع أنواع
   الطيور الحية» covers pet birds and birds of prey (0106.3) as customs applies it; (d) PAAF's plant import conditions by
   commodity and its Agricultural Quarantine regulation; (e) the banned and restricted pesticide lists (GCC Pesticides
   Law Art. 5); (f) the decision banning commercial import of dogs and cats (November 2025).
2. Where: website.paaf.gov.kw (down from Kuwait on 29 October and 5 December: retry on a weekday morning), its document
   server (portal.pdf?ser=1907, 796, 797, 795, 1884, 1926), paaf.gov.kw services and library pages, the e-services
   login page (public parts only), Kuwait's IPPC slots (reportingobligation 3 and 4), customs' circulars 2018 to 2021.
3. Bring: per decision a T1 record; the regulations as PDFs; the specimen phytosanitary certificate and entry-points
   list (IPPC deposits of 2022).
4. Grade: Text.
5. Settles: W1-003, W1-004, M1A-gcc-pesticides-5, M1A-I-paaf-plant-rules, M3-PAAF-plant-rules, M3-PAAF-dogs-cats;
   T1-096, T1-097.
6. Merges: W1 Kuwait 1, 2, 4; U-AGT-05; REGGAP-K3 (PAAF plant rules); November PAAF A1 to A16.

### T16 The GCC Common Customs Law's amendments as Kuwait applies them, and advance rulings (P1)
1. Ask: has Kuwait issued the FECC amendments of 2021 and 2024 (Arts. 2(4), 27(1) electronic invoice, 29 bis advance
   rulings, 48 bis electronic documents, 72, 102, 104, 104 bis commercial samples, 172 bis)? By which law or decree,
   which Gazette edition?
2. Where: Kuwait Al-Youm index (laws and decrees 2021 to 2026); customs.gov.kw/CustomsProcedures/kgacregulations (it
   still says 178 articles); customs.gov.kw/Rules (advance rulings page, guide and request form).
3. Bring: the Kuwaiti instrument's number and edition; the amended articles' Arabic; the advance ruling guide and form.
4. Grade: Text.
5. Settles: M1.1-CCL-AMD, CCL-27, 29, 104; M2-WHO-06, M2-EX-SAMPLE; LKW-002, LKW-012 (samples); WRD's "Art. 104 bis"
   on the sheet (`filing.duty.samples`).
6. Merges: U-LKW-01; T13-075 (its document half); WRD "for other matrices" M1.

### T17 Kuwait's implementing instruments of Law 10/2003 (P2)
1. Ask: the Rules of Implementation as Kuwait issued them, and the instructions that govern the declaration.
2. Where: customs.gov.kw legal affairs; Kuwait Al-Youm 2003 and 2004; customs' legal office for files not online.
3. Bring: Decree 200/2003 (Rules of Implementation); Minister of Finance Resolution 30/2003 on declarations and regimes
   (with its list of declaration types); Customs Instructions 50/2003 (Art. 17 as amended by Circ. 132/2018) and
   66/2004; Instructions 139 and 140/2013 (immediate clearance); Circular 29/2024 (held: needs reading); the period
   the minister sets after which goods left in customs' warehouses or the port are sold (CCL Art. 167).
4. Grade: Text.
5. Settles: M1.1-KWIMPL-1 to 3, M1.1-ROI-*, M2-FORM-02, M2-TYPES-01, M2-AFT-03; LKW-003; T13-065 (its document half).
6. Merges: U-LKW-02; November customs A9, A11, A12.

### T18 Trade remedies in force (P2)
1. Ask: the status today of Instr. 69/2021 (aluminium sheet), Circ. 74/2019 (plasticisers, safeguard), Circ. 90/2018
   (coated steel, safeguard), Instr. 96/2016 (ferro-silico-manganese); the year of the lead-acid battery instruction
   customs lists as "Circular 64 of 4/1/2026" (Sila: 64/2025); any customs instruction applying the GCC measures on
   switches and sockets (from 26 September 2024), Indian and Turkish batteries, and float glass from China and Iran;
   the text of the GCC common anti-dumping law (Law 110/2015 as Sila cites it) and its Rules of Implementation.
2. Where: customs.gov.kw announcements; the GCC-TSAIP gazette index; Kuwait Al-Youm.
3. Bring: each instruction and any instruction ending it; the law's text.
4. Grade: Text.
5. Settles: M1-circulars C025, C272, C472, C740, C791; LKW-004; T3-011 to T3-020.
6. Merges: U-LKW-03; PST NOV-TX (Law 110/2015 not found); T13-005 and T13-007 (document halves).

### T19 GCC national goods, origin and free zones (P1)
1. Ask: (a) Customs Instruction 58/2015 (a GCC national company's invoice with origin and producer marking counts as a
   local invoice) and what replaced it; (b) the GCC Customs Union Authority's current rule on national goods without a
   certificate of origin; (c) the Economic Agreement 2001's origin articles as Kuwait applies them (UEA 1981 Art. 3
   against EA 2001); (d) whether Arab goods sold out of a GCC free zone keep GAFTA's exemption (direct consignment,
   third-party invoices); (e) whether customs asks a GCC statistical declaration for GCC national goods; (f) whether one
   GCC certificate may cover goods of two Member States.
2. Where: customs.gov.kw instructions; the GCC Secretariat's customs union pages; GAFTA's rules of origin as the Arab
   League publishes them; customs' legal office.
3. Bring: the texts; the current rule with its date.
4. Grade: Text.
5. Settles: M1.1-CU-NATIONAL, M1.1-EA2001-3, M1-circulars C799, M7-OI-49, M2-GCC-01; LKW-005; WORKFLOW-GAPS §7 row 10.
6. Merges: U-LKW-04; DOC research 1 (M7-OI-49); M18 (OWNER-DECISIONS OD-76); CR8 own 5.

### T20 Exemptions (P2)
1. Ask: the SME exemption regulation 41/2021 and Instruction 11/2025 (the National Fund link); Instruction 94/2020 (the
   minimum value below which no duty is collected); Law 116/2013 and KDIPA Decision 388/2024 (cited by Sila, not
   held).
2. Where: customs.gov.kw; kdipa.gov.kw; Kuwait Al-Youm.
3. Grade: Text.
4. Settles: M2-EX-SME, M2-EX-KDIPA, M1-circulars C296, C058, C374; LKW-012.
5. Merges: U-LKW-06.

### T21 Bars by substance or product, and the boycott (P2)
1. Ask: what each bars, on which goods (codes where named), in force or replaced.
2. Where: the held texts (read them) of Circ. 16/2026 (R22), Instr. 45/2025 (gas cylinders, MOCI 33/1986 as amended; a
   clean copy), 14/2023 (methanol), 102/2022 (cosmetic ingredients), Circ. 21/2022 (MDA-19), Instr. 52/2022 (some OIC
   States and Israel); find Circ. 76/2021, 63/2021, 61/2021, 36 and 37/2021, 24/2021, 5/2021 (Minamata), 93/2018,
   Circs. 8 and 9/2021 (Somali charcoal and coal), Circ. 55/2021 (cement, rebar and timber), Instr. 78/2008, 87/2007,
   79/2007; Law 21/1964 (boycott) and the press-reported 2022 ban on vessels calling at Israeli ports.
3. Grade: Text.
4. Settles: 20 M1-circulars rows under LKW-016; M1.2-BOY-1, BOY-2; AGT-005 (gas cylinders).
5. Merges: U-LKW-07; T13-048, T13-049, T13-050 (document halves); U-AGT-08 (Instruction 45/2025); November PAI A9.

### T22 Preferential origin outside the GCC and GAFTA (P3)
1. Ask: the GCC-EFTA agreement as Kuwait applies it (Instr. 70/2015): the schedule of preferential rates, the proof of
   origin (EUR.1 or origin declaration); whether the GCC-Singapore agreement is applied.
2. Where: customs.gov.kw; MOCI.
3. Grade: Text.
4. Settles: M1-circulars C798; LKW-018.
5. Merges: U-LKW-08; LKW to-verify 9; T13-058 (document half).

### T23 Customs' instructions on brokers and the declaration (P1)
1. Ask: Instr. 143/2017 and Circ. 140/2018 (the producer mandatory), Instr. 125/2020 (keeping original customs data),
   Instr. 132/2018 (attachments archived), Circ. 10/2026 (held: read it), Instruction 104/2017 (the entitlement number
   from the first-entry declaration), Instruction 85/2014 and Circs. 174/2017, 51/2014, 123/2019, 132/2020 (company
   registration and users on the automated system).
2. Where: customs.gov.kw announcements (the 841-row list gives the file names).
3. Grade: Text.
4. Settles: M1-circulars C667, C780, C356, C690; LKW-013, LKW-017.
5. Merges: U-LKW-10; November customs A9.

### T24 The circulars still Unknown, and the circulars after 23 September 2026 (P2)
1. Ask: the 62 Unknown rows of `matrices/M1-circulars.csv` (the reason is on each row): 21 have held texts and OCR in
   `research-border-agencies-2026-11/ocr` (read them); the rest need their PDFs. And every circular and instruction
   published after 23 September 2026.
2. Where: customs.gov.kw/CustomAnnouncement; for pre-2019 files the pattern `Content/Files/<file>`; customs' legal
   office for pre-2007 files (Instructions 16/2000, 100/2004, 15/2010, 11/2006, 99/1992; 10/2008, 96/2007, 27/2008,
   89/2007, 9/2005).
3. Bring: one record per circular with its subject, what it requires, whom it binds, in force or replaced.
4. Grade: Text.
5. Settles: the 62 rows; PST-009 (one newer circular not held); M14-R-law-table.
6. Merges: U-LKW-11; REGGAP-K5 (customs' circulars after 23 September 2026); December "Next, from Kuwait"; November
   customs A1 to A8, A10, A13; PAI A2 to A12; EPA A15 to A25.

### T25 MicroClear's code lists, agency codes and office codes (P1; ask KGAC's project team)
1. Ask: the lists the declaration form uses and doesn't publish: declaration types (box 3), income types (box 30),
   exemption codes (box 42), the customs office codes (Shuwaikh, Shuaiba, Doha port, the airport, Nuwaiseeb, Salmi,
   Abdali, Sulaibiya), the agency numbers (أرقام الجهات) as box 40 carries them with each body's Arabic name, the
   declaration statuses brokers see, and the MicroClear field guide.
2. Where: KGAC's public relations office or project team (فريق المشروع); the HS search's agency column on
   customs.gov.kw; eservices.kgac.gov.kw (public pages only).
3. Bring: the lists as KGAC gives them; the agency codes on 20 sample lines (0201, 0302, 3004, 3808, 4011, 8415, 8517,
   8703, 9301 and others).
4. Grade: Text or Body.
5. Settles: T10-068 to T10-072; M2-FORM-02, M2-EX-BOX42; M3-A01 to A99 (34 Unknown); M14-R-posts, M14-F-wco-dataset,
   M14-F-filing-record; M16-032; whether Sila's 35 agency numbers (from hscode-kw.com) are customs' own (only code 26 is
   confirmed, Instruction 92/2022).
6. Merges: U-AGT-01; REGGAP-K2 (code lists and office codes); November customs A15, A16, B13; T13-027, T13-029,
   T13-073, T13-074 (their document halves).

### T26 Customs' HS search for the lines Sila can't confirm (P2)
1. Ask: every 12-digit line customs' HS search shows, with its duty and statistical unit, for: 0409.00 (manuka honey),
   2914.39, 7307.11, 8413.11, 8703.23.90 (SKD), 9102.12; 7213 and 7214 (rebar: Sila 5%, the GCC file 10%; any
   instruction after 41/2024 extending 10%?); 8543.40.20 to .90 and 8543.90.92 to .93 (e-cigarette devices: Sila 0%,
   the GCC file 5%); 2904.10, 4503.90.49, 8806.10; 2202.10.18, 2101.12.11; 2404.12 (what duty the assessment shows while
   Instruction 101/2022 postpones the 100%); and the unit on 20 of the 168 lines whose unit differs from the GCC file
   (sample in the scratchpad's `audit/AGT/m4-stats.json`).
2. Where: customs.gov.kw/HSCode, screenshots of each result.
3. Grade: Body (the search is customs' own).
4. Settles: 171 M4 rows Unknown (U-AGT-03), 23 M4 rows Unknown (U-AGT-02); T11-005 to T11-017, T11-028; M14-R-tariff;
   PST-008 (a primary refresh).
5. Merges: U-AGT-02, U-AGT-03; W1 Kuwait 3 (2404.12); December "Take HS-search screenshots for T11".

## The agencies

### T27 PAFN: risk, sampling, laboratories, fees and the arrival documents (P2)
1. Ask: (a) PAFN's risk programme: which foods are medium and low risk in practice, and when visual inspection alone
   suffices (Res. 6/2023 Art. 35); (b) laboratory tests per food group, days and fees (the services-fees regulation of
   11 May 2025 is an image: read it); (c) the annex of Decision 5/2026, if any, as PAFN gives it; (d) the current
   arrival-documents list; whether it still asks a packing list issued by the food establishment of origin (Res.
   6/2023 Arts. 15, 18(6): «صادرة من المنشأة الغذائية المصدرة») and refuses a trader's; (e) which weight inspectors
   compare on the health certificate («الوزن الإجمالي», Art. 19); (f) whether food expiring on its arrival day counts
   as in date (Art. 17); (g) whether "two refusals make a food high risk" (Sila's wording) is PAFN's rule; (h) the
   Raqeb clearance-request guide in Arabic and its status list.
2. Where: pafn.gov.kw and betacweb.pafn.gov.kw (Documents/Guides, Clearance_Request_AR.pdf), raqeb.pafn.gov.kw public
   pages; PAFN's customer service; the IPPC deposit of 6/10/2022 (the 17 arrival documents).
3. Grade: Text, or Practice from PAFN.
4. Settles: M3-PAFN-risk-medium-low, -border, -fees-days; M7-G-08; DOC-007; T7-003, T7-008; CR12 own 5; WRD M3 note
   (`agency.refusalRecordWords.1`).
5. Merges: U-AGT-04; DOC research 2, 5; REGGAP-K3 (agencies' official test lists); November PAFN A1, A4, A5, A7, 0.1,
   0.2, 0.5, and PAFN B2 to B10 (to PAFN, not a broker).

### T28 Halal bodies and agreed certificate models (P2)
1. Ask: the Islamic bodies PAFN accepts, by country; how it checks the GCC Accreditation Center accreditation the 2025
   guide names (7.20); whether the embassy attestation of the 2023 arrival list (items 12, 13) still applies; the agreed
   health-certificate models by country and product (Australian slaughter sheep, Brazilian beef and poultry, Indian
   buffalo meat, UK and Dutch beef); any list of approved foreign slaughterhouses; the 2025 halal guide in full.
2. Where: PAFN (pafn.gov.kw templates 2023122121511.pdf and 202312212160.pdf), PAAF veterinary quarantine.
3. Grade: Text or Body.
4. Settles: T5-004, T6-003 to T6-008; OWNER-DECISIONS OD-59; M3 halal rows.
5. Merges: REGGAP-K7 (a list of approved halal bodies); November PAFN B11, B12, 0.3, 0.4; T13-035, T13-036, T13-044,
   T13-045 (document halves).

### T29 PAI: KUCAS, the Quality Mark, energy efficiency (P1)
1. Ask: Customs Instruction 66/2020 with its HS table (customs.gov.kw file 5985311000_pdfFile.pdf; the PAI list every
   PAI row waits for); Instruction 65/2020 (electronic releases); the current KUCAS guideline (Tabeq) and its groups
   I to VI; whether used vehicles are admitted under KUCAS; which products release on a pre-shipment report only and
   which are tested at the port; the approved inspection bodies and their scope (beyond SGS, Bureau Veritas, Intertek
   and TUV); the Kuwait Quality Mark decision for building materials (22 December 2025); the EERS product list and
   dates; any toys rule (KUCAS Group I, GCC toys regulation BD-131704-01, G-mark); which 8703.21 lines are quad bikes
   after Circular 28/2022; whether the KUCAS certificate is "digital since December 2024".
2. Where: ksm.pai.gov.kw (Tabeq, its guides, imported conformity page), bawaba.pai.gov.kw:4443 lab guides,
   paiapps.pai.gov.kw (EERS), eservices.pai.gov.kw, pai.gov.kw service directory, forms and Gulf technical regulations.
3. Grade: Text.
4. Settles: AGT-001 (its used-vehicle half), AGT-010, AGT-021, M3-PAI-group-VI, M1A-I-kucas-current, M1A-I-gso-toys;
   T7-004, T8-005; WRD Q-RES-4 (`guide.ts:215, 221`).
5. Merges: U-AGT-06, U-AGT-10, U-AGT-12; November PAI A1 to A28, 0.13 to 0.16; Q-RES-4.

### T30 The MOFA electronic attestation (P1)
1. Ask: Customs Instructions 24/2024 and 28/2024: which declarations need the invoice and certificate of origin
   attested electronically (every commercial import? GCC national goods by road? no-commercial-value samples?), the
   fee, and whether customs refuses a declaration without it; whether embassies abroad still legalise the invoice and
   certificate of origin.
2. Where: customs.gov.kw (the instructions; read the held copies first); mofa.gov.kw electronic attestation pages.
3. Grade: Text.
4. Settles: OWNER-DECISIONS OD-58 (M100, runs 17, 29); KUWAIT-SOURCES-REVIEW K1.
5. Merges: T13-021, T13-034 (document halves).

### T31 MOH (P2)
1. Ask: the four decisions of December 2025 (340 to 345/2025, 387 to 389/2025: texts); Decision 237/2026's text and
   start date (Sila assumes 1 January 2027); the law on pharmacy and the medicines trade in force; the fee schedule
   (Decision 278/2019 or its successor); the pharmacovigilance decisions 385, 386/2025 and 65 to 67/2026.
2. Where: moh.gov.kw (DCC, MDPharmacoOffice, DRUGCA pages), q8dr.moh.gov.kw and lims.moh.gov.kw public pages, Kuwait
   Al-Youm editions 1771 and 1773.
3. Grade: Text.
4. Settles: M3-MOH-dec-2025, -tobacco-oh; AGT-010 item 4; M1A-I-moh-dec-2025, M1A-I-moh-237-2026; T8-002, T12-005,
   T7-005.
5. Merges: U-AGT-07; REGGAP-K1 (MOH 237/2026 start date); PST NOV-TX (MOH 341 to 345, 387 to 389/2025); November MOH
   A1 to A11.

### T34 Other bodies' instruments (P2)
1. Ask: the instruments behind the releases of KPC (15), DGCA (13), the CWC committee (88), MOI's forensic
   laboratories (81) and traffic department (86), the Ministry of Communications (11; and whether Instruction 95/2022
   moved marine transport audit to MOI, so agency 11 on boats is stale), the two lines of 2008 marked "another
   government agency" (99); MOCI 169/2025; Circular 22/2026 (Starlink, Thuraya, drones); MOI's fireworks decision
   (2025); MOCI 59/2010 (the vehicle age rule Sila's `vehicle-age` check cites); Instruction 12/2008; Ministry of
   Information Decision 62/2023 (cinema equipment); EPA's resolutions 9/2022, 12/2022, 13/2017 and the chemical lists
   (Instruction 97/2016, 41/2022's CD); CITRA's type-approval list, fees (Decision 11/2024) and Resolution 153/2021.
2. Where: each body's site from Kuwait (epa.gov.kw PDFs, citra.gov.kw service pages and decisions list pages 2 to 8),
   customs.gov.kw, Kuwait Al-Youm.
3. Grade: Text.
4. Settles: AGT-003, AGT-004, AGT-005, AGT-024; M3-CITRA-satellite; M7-CK-03; M1A-I-citra-circ-22-2026,
   -moi-fireworks-2025, -moci-59-2010, -kpc-instrument, -dgca-law; T7-006, T7-007; T12-002, T12-004, T12-006.
5. Merges: U-AGT-08, U-AGT-11, U-AGT-13; DOC research 6; REGULATORY-GAPS "Texts cited, not held"; November EPA A1 to
   A26 and CITRA A1 to A19 (and their questions to the bodies, B10 to B14 and B1 to B7).

## Law outside customs

### T32 Electronic transactions, data protection and cloud rules (P1)
1. Ask: Decree-Law 148/2025 replacing Arts. 2 and 3 of Law 20/2014 (in force 2 November 2025): are negotiable records
   and documents of title (eBLs) now covered or still excluded? CITRA's Data Privacy Protection Regulation 26/2024, its
   Cloud Computing Regulatory Framework (which data class must stay in Kuwait; transfer conditions for
   sub-processors), and the NCSC data classification.
2. Where: Kuwait Al-Youm (the decree-law's edition); citra.gov.kw legal references; ncsc.gov.kw.
3. Grade: Text.
4. Settles: M12-FAQ-007, M16-010, M1-MLETR-07, M1-RB-03, M1.2-DP-1, LKW-009, SEC KW01, KW02, SEC-A011's legal half;
   OWNER-DECISIONS OD-35, OD-39, OD-73.
5. Merges: Q-RES-1, Q-RES-2, V-INT-3, SEC U6, M16-004, M16-005, M16-028; T13-001, T13-004 (document halves).

### T33 For Kuwaiti counsel, not Fawaz (P1)
1. Ask: (a) does the DPPR bind a trade platform that holds no CITRA licence? (b) is a protected signature (Law 20/2014
   Arts. 19, 20) needed for any act Sila carries (the broker's approval, the importer's appointment of a broker, a
   bank's act)? (c) which licences Sila needs to operate (commercial licence, CITRA, any certification role)? (d) under
   which law's notion of a named bill does a Kuwaiti consignee's straight eBL pass, and must the eBL state
   "non-negotiable" per Maritime Commercial Law Art. 178(4)? (e) the terms' Kuwaiti law and courts beside the
   Rulebook's English law and KCAC arbitration; (f) the Civil Code (Law 67/1980) Art. 196 «العقد شريعة المتعاقدين ...»
   as gazetted, and the articles on rescission and restitution of an advance; (g) whether Maritime Commercial Law Art.
   176(2) (a bill written in Arabic) reaches a bill issued abroad for goods bound to Kuwait.
2. Grade: Text, with counsel's reading.
3. Settles: M1.2-DP-1, ETL-19, ETL-20; LKW-009, LKW-015; M16-008, M16-009; M1-MCL-176(1)-(2), M1-MCL-178; X-E8-05,
   X-E8-06, X-C35; SCN-001, SCN-008; OWNER-DECISIONS OD-17, OD-37, OD-39, OD-40.
4. Merges: U-LKW-09; O-INT-9, O-INT-10; V-INT-1; Q-OWN-2, Q-OWN-4; SCN unknowns 1, 2.

### T35 Kuwait's own sanctions designations (P2)
1. Ask: does Kuwait publish its own designations list (the committee implementing UN Security Council resolution 1373
   and the targeted financial sanctions)? Its source, format and update path; what the MOFA committee circulated since
   27 September 2025 (the re-applied UN measures on Iran).
2. Where: mofa.gov.kw; the Kuwait Financial Intelligence Unit; the Ministry of Finance.
3. Grade: Text or Body.
4. Settles: M14-R-sanctions, WRD-032, RU-RC-10.
5. Merges: Q-RES-3; PST unknown 1; T13-011, T13-057 (document halves).

### T36 Customs value as Kuwait applies it (P2)
1. Ask: (a) whether customs adds a notional insurance amount when the buyer insured nothing (CFR, CPT, FOB, FCA, EXW
   with no insurance paper); (b) whether loading, unloading and handling at the place of importation (DPU, the
   invoice's unloading shown apart) are in the customs value (WTO Valuation Agreement Art. 8(2) leaves it to each
   member; the GCC Rules of Implementation's choice); (c) which exchange-rate table customs applies (CBK's daily table
   or its own bulletin), of which day, to how many decimals; (d) whether duty is rounded per line or per declaration.
2. Where: the GCC Rules of Implementation on Arts. 22 to 26 as Kuwait issued them (T17); customs' FAQ; CBK.
3. Grade: Text.
4. Settles: CR1 to-verify 8; M1-INC-DPU-A9, M5-DPU-sea/air/land-checks; M14-R-fx; OWNER-DECISIONS OD-81.
5. Merges: KUWAIT-SOURCES-REVIEW "notional insurance" (answered "no notional amount" from the Rules of Implementation:
   confirm with the Kuwaiti text); B-INT-2 and T13-013, T13-015 (document halves); REGGAP-K2 (the CBK rate rule).

### T37 Banks (P3)
1. Ask: CBK's current chart of the banking sector (against Sila's `banks.ts`); the published holiday calendar Kuwaiti
   banks close on; whether any Kuwaiti bank takes an electronic presentation (eUCP).
2. Where: cbk.gov.kw; the banks' sites; the Kuwait Banking Association.
3. Grade: Body.
4. Settles: CR9 to-verify 9; OWNER-DECISIONS OD-47; M6-EUCP-06.
5. Merges: K-INT-2 and V-INT-7 (document halves).

## Customs' own practice, from KGAC

### T38 Who reviews before arrival, and land pre-clearance (P2)
1. Ask: (a) does KGAC limit the pre-arrival review to its pre-arrival desk or the post of entry (Sila opens it to every
   officer at every post)? (b) the guidance annex of Instruction 24/2026 («دليل استرشادي للأحكام والشروط لخطوات التخليص
   المسبق بالمنافذ البرية»): may other bodies' releases be obtained before arrival? (c) what happens to a truck that
   arrives after its pre-clearance lapsed? (d) Council of Ministers Decisions 73/2015 and 1248/2017 (customs releases,
   electronic linking).
2. Where: KGAC's public relations office or project team; the General Secretariat of the Council of Ministers.
3. Grade: Text or Practice (KGAC).
4. Settles: ACT-U1 (`customs.review × customs:*`); M2-HU-LAND-02; OWNER-DECISIONS OD-02.
5. Merges: November customs A14, A18; T13-066 (its second half).

### T39 The import licence, company registration and who issues what (P2)
1. Ask: (a) whether an import licence limits the goods or activities it covers (Law 43/1964; MOCI's licence rules),
   so a check could compare them; (b) how an importer registers for a customs code, and the code's format; (c) whether
   MOCI's or KCCI's registers can be checked at source (verification of a company's registration); (d) which body issues
   the authorised-signatory record customs asks for (KCCI or the Public Authority for Manpower).
2. Where: moci.gov.kw, kcci.org.kw, eservices.kgac.gov.kw public pages.
3. Grade: Text.
4. Settles: M7-G-27, WORKFLOW-GAPS §7 row 11, M14-F-company-verification, WRD-023, M1.2-MAR-215 (registration of a
   Kuwaiti forwarder).
5. Merges: DOC research 4; T13-064, T13-069 (document halves); Q-BRK-1 (document half).

### T40 Gazette texts (needs a subscription) (P3)
1. Ask: the texts behind the Gazette index entries the December pass found: Decree-Law 102/2026, Decree-Law 89/2026
   (drones), Law 13/1991, MOCI Decision 165/2019, MOH Decision 340/2025, Ministry of Information Decision 62/2023; the
   official print of PAFN Resolution 6/2023 (edition 1634, 7 May 2023, pp. 17 ff.) to confirm the reproduction in
   Instruction 17/2026; Decree-Law 159/2025 (narcotics) with its schedules; PAAF decisions 2045, 2079, 2121, 2126, 2127,
   2241 of 2021 and 239, 240, 1093 to 1095, 1211 of 2022; CITRA Resolution 153/2021.
2. Where: kuwaitalyawm.media.gov.kw (subscribers only).
3. Grade: Text.
4. Settles: T12-001 to T12-006; M1A rows whose basis is "reference only".
5. Merges: REGGAP-K5 (the Gazette texts); November 0.18, PAFN A4 to A6, PAAF A15, CITRA A19, EPA A26, customs A17.

## Already answered: not asked again

1. PAFN Resolution 6/2023: held as reproduced in Instruction 17/2026 (T7-001, T9-002, Text). Only the official print's
   check stays (T40).
2. PAFN Decision 5/2026: read (T9-001, Text); it names no country or document. T13-033 is answered by it.
3. MOCI 216 and 217/2026 (UK and French areas) and customs' Circulars 18 and 19/2026: read (T2-036, landed). November
   PAFN A3 is answered.
4. The declaration form's boxes (Instruction 19/2024): T10 (67 Text); `declaration-form.ts` has the same 65 boxes. The
   code lists stay open (T25).
5. The broker fee cap: Instruction 13/2025 (T13-072's related half).
6. Korean batteries to 24 June 2027: derived from Instructions 114/2017 and 41/2023 (T3-001). T13-007 is answered.
7. Customs' certificate of origin rule: Instruction 43/2024 (T9-003, Text): no certificate except for a preferential
   claim; a detailed invoice removes the packing list. T13-020 and T13-023 are answered.
8. Water-pipe tobacco and the nicotine lines: MOH release under Instruction 26/2026 (T8-001, T11-018 to 026, Text); the
   100% duty postponed (T8-003). Only the duty customs charges meanwhile stays (T26).
9. Land pre-clearance lapses after 30 days (Instruction 24/2026, held, M2-HU-LAND-02). T13-066's first half is
   answered.
10. Hosted settings, suggestions and FX tables on Test and Production: read (HOSTED-SETTINGS.md); nothing for Kuwait.
11. Tyres' 1982 condition superseded by KUCAS (REGULATORY-GAPS "settled without a change"): kept as settled for the
    rule; the practice question stays with brokers (T13-060).
12. Visby and SDR protocols and the CMR Convention: a depositary's public record answers them from anywhere; moved to
    `TO-VERIFY.md` (V-INT-2, M7-G-14), not Kuwait-only.
