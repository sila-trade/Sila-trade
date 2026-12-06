# Findings LKW: GCC and Kuwaiti law, customs' circulars, customs procedures (M1.1, M1.2, M1.4, M2)

Audit of `release0` (worktree at d14ee94d, 6 December 2026). Rows: `docs/audit/matrices/M1-gcc-kuwait.csv` (1,588),
`M1-circulars.csv` (841), `M2-customs-procedures.csv` (66). Each finding is proved by the text Sila lacks or
contradicts, by an existing test that shows the behaviour, or by a mechanical comparison (scripts in
`scratchpad/audit/LKW/`: `gen_m1a.py`, `gen_m1b.py`, `gen_m14.py`, `gen_m2.py`). No vitest probe was needed: every
behaviour cited is shown by a test already in `server/test`. Grades as Fawaz's research: Text, Body, Practice, Not
found. Severity: high (goods held or a ban not applied), medium (a party told the wrong thing or a rule absent), low (a
citation, a corpus gap, a later stage).

How the 841 circulars were verdicted (read this before trusting M1.4's counts):
1. Each row was classed from its subject line by fixed keyword rules (`gen_m14.py`, categories ban, lift, anti-dumping,
   narcotics, personnel, company, seals, internal, export, free zones, duty, origin documents, release, system, GCC,
   tariff, vehicles, goods), then about 150 rows were verdicted by hand from their subject (overrides in the script).
2. In-force status of a ban or lift comes from the research's derived chains (`bans-by-origin-derived.csv`: latest
   action per country and goods class). It is marked "(derived)" on every row: not read from the circulars' texts.
3. Of the 262 held texts, 168 have OCR in `research-border-agencies-2026-11/ocr`; this pass read the OCR of 24/2026,
   50/2024, 6/2025 and 44/2025 and the subjects of the rest. 21 held rows stay Unknown with the reason on the row.

---

## LKW-001 The corpus drops Article 121 of the GCC Common Customs Law

- **Party:** everyone shown a CCL citation (the corpus page, every "opens the article" link).
- **Where:** `web/public/law/gcc-ccl.json` (178 provisions: 1 to 120, then 122 to 179).
- **Rule:** CCL Art. 121 (Section XII, customs zone): prohibited and restricted goods and goods under higher duties are
  subject to the customs zone provisions. The GCC SG English text prints it as a second "Article 120"
  (`sila-kuwait-sources-2026-10-29/A9-gcc-unified-customs-law-rules-of-implementation-en.pdf`, lines 1999-2028 of its
  text). Grade: Text.
- **Evidence:** the corpus lists ids 120 then 122; the source has three articles there (119, 120, the misprinted 120).
- **Severity:** low.
- **Fix:** add provision 121 from the source, noting the misprint; rebuild `scripts/law/build.py` output.
- **Guarding test:** `law-corpus.test.ts`: an instrument's numbered articles run without a gap unless the publisher
  prints the gap (`blank`).
- **Waits on:** nothing.

## LKW-002 The GCC Common Customs Law's 2021 and 2024 amendments are not recorded; advance rulings are not carried

- **Party:** broker, importer; every CCL citation.
- **Where:** `web/src/lib/sila/law.ts:217` (gcc-ccl: "Issued in Kuwait by Law 10/2003", no amendment noted);
  `web/public/law/gcc-ccl.json` (the 2003 text).
- **Rule:** the GCC Financial and Economic Cooperation Committee amended the CCL (KSA Royal Decree M/14 of 2 Sep 2021,
  appendix to the BOE official translation; Qatar Law 10/2023; Bahrain Decree-Law 45/2022; Oman Royal Decree 28/2026):
  Art. 27(1) "original or electronic" invoice, Art. 29 bis advance rulings, Art. 104 (disability and relief goods),
  Art. 104 bis commercial samples up to SAR 5,000 exempt, Art. 72 and 102 (2024). Grade: Text for the GCC amendment;
  Not found for Kuwait's adopting instrument. Kuwait Customs publishes advance rulings and the GCC unified guide on
  them (customs.gov.kw/Rules, read through search; Body). KGAC's own law page still says 178 articles.
- **Evidence:** M1.1-CCL-AMD; M2-WHO-06; no "advance ruling" anywhere in `web/src`.
- **Severity:** medium.
- **Fix:** record the amendment on gcc-ccl (an `amends` instrument with its status in Kuwait); once Kuwait's instrument
  is read, hold the amended articles; carry an advance ruling's reference on a line and on the sheet (box 22's
  classification basis), recorded with customs' reference, never decided by Sila.
- **Guarding test:** `law-corpus.test.ts`: an instrument with a known amendment names it.
- **Waits on:** U-LKW-01 (Kuwait's adopting instrument).

## LKW-003 Kuwait's implementing instruments of the CCL are not in the corpus, yet Sila cites them

- **Party:** broker (box 3, 30, 42 codes), importer (exemptions).
- **Where:** `web/src/lib/sila/exemptions.ts:9` and `:31` ("Rules of Implementation, Chapter V", "Arts. 22-25") cite
  plain text, outside `cite()`, so `law-corpus.test.ts` cannot check them; `declaration-form.ts:41-51` (box 3, 30, 42
  "unknown"); `law.ts` has no entry for any of these.
- **Rule:** every customs instruction recites "المرسوم رقم (200) لسنة 2003 بإصدار اللائحة التنفيذية للقانون رقم 10 لسنة
  2003، وقرار وزير المالية رقم (30) لسنة 2003 في شأن البيانات والأنظمة الجمركية، والتعليمات الجمركية أرقام (50) لسنة
  2003 و(66) لسنة 2004" (Instr. 24/2026, 50/2024, 6/2025; OCR, unverified). Grade: Text (OCR). The GCC Rules of
  Implementation's English text is held in Fawaz's set, under a swapped name (`A9-gcc-unified-customs-law-en.pdf` is
  the Rules, 34 articles; `...-rules-of-implementation-en.pdf` is the Law). Circular 29/2024 (held) is the unified guide
  to the director general's powers under the CCL and its Rules.
- **Evidence:** M1.1-ROI-1..34, M1.1-KWIMPL-1..3, M2-FORM-02, M2-EX-BOX42.
- **Severity:** medium (declaration types and the regimes' conditions rest on MOF 30/2003).
- **Fix:** hold the GCC Rules of Implementation (from the held PDF) as `gcc-ccl-roi`; register Decree 200/2003, MOF
  30/2003, Instr. 50/2003, 66/2004 and Circular 29/2024; make exemptions.ts cite through `cite()`.
- **Guarding test:** `law-corpus.test.ts`: no "Rules of Implementation" or "Art." citation outside `cite()` in the
  rules' modules.
- **Waits on:** U-LKW-02 for the Kuwaiti texts; the GCC Rules can be held now.

## LKW-004 The GCC common anti-dumping law is not registered, and its other measure forms have no shape

- **Party:** importer (duty estimate), customs (box 37A/37B), broker.
- **Where:** `web/src/lib/sila/regulation/antidumping.ts:4-7` (Law 110/2015 named in a comment only; the type models a
  definitive duty by producer and country only); `law.ts` (no instrument).
- **Rule:** GCC Common Law on Anti-Dumping, Countervailing and Safeguard Measures (amended), approved in Kuwait by Law
  110/2015 (Kuwait Al-Youm 24 Jan 2016): Art. 6 forms of measures (definitive duty or price undertaking; provisional
  duty, cash deposit or bond; safeguard by quota or tariff increase). Grade: Text (GCC SG amended text; Law 110/2015
  as published by alitqanlg.com, secondary for the Kuwaiti enactment).
- **Evidence:** M1.1-AD-6, M1.1-AD-Instrument; customs' list carries safeguard and anti-dumping instructions Sila
  neither holds nor marks ended: Instr. 69/2021 (aluminium sheet), Circ. 74/2019 (plasticisers, safeguard), Circ.
  90/2018 (coated steel, safeguard), Instr. 96/2016 (ferro-silico-manganese, provisional safeguard) (M1.4 rows C272,
  C472, C740, C791).
- **Severity:** medium.
- **Fix:** register the law; give each measure its form (duty, undertaking, provisional, safeguard); record each listed
  instruction as in force or ended with the instruction that ended it.
- **Guarding test:** `antidumping-gcc.test.ts`: every anti-dumping or safeguard instruction in customs' list has a
  status in Sila (in force, ended, history).
- **Waits on:** U-LKW-03 (status of the four).

## LKW-005 GCC national goods: the 2001 Agreement is not held, and a certificate of origin is asked where customs may take the invoice

- **Party:** exporter in a GCC State, importer, broker.
- **Where:** `web/src/lib/sila/regulation/requirements.ts:130` (gcc-origin: certificate of origin authenticated by the
  producing State, citing the 1981 Agreement's Art. 3); `law.ts:221` (gcc-ea-2001, reference only).
- **Rule:** GCC Economic Agreement 2001 Art. 1 (customs union; GCC goods treated as national) (Text, gcc-sg.org
  Documents/1274258747.pdf); GCC Secretariat, Process of the customs union (2012), item 4: national goods move under
  local invoices bearing the origin and producer marking without a certificate of origin, a certificate only where
  marks cannot be affixed (Body); Customs Instruction 58/2015: "اعتبار الفاتورة الصادرة من أي من المؤسسات او الشركات
  الوطنية للسلع الوطنية بدول المجلس المثبت عليها دلالة و اسم المنتج فاتورة محلية" (Text, subject line; text not held).
- **Evidence:** M1.1-EA2001-1, -3; M1.1-CU-NATIONAL; M1.4-C799; M2-GCC-01.
- **Severity:** medium (a GCC exporter asked a certificate customs may not require).
- **Fix:** hold the 2001 Agreement; once a broker confirms practice, let a GCC producer's marked invoice stand for the
  certificate, as Sila already does for an exporter's certified invoice (origin-certified.test.ts).
- **Guarding test:** `origin-certified.test.ts`: a GCC national product's invoice bearing origin and producer marking.
- **Waits on:** BQ-LKW-03; U-LKW-04.

## LKW-006 Food and meat bans by origin that customs' circulars show in force are not in Sila

- **Party:** importer (goods refused at the border), customs and PAFN (no ban shown), supplier.
- **Where:** `research/kuwait/` holds PAAF's live-animal decisions (T1) and MOCI 138-143, 216, 217/2026 (T2) only;
  nothing else in `law.ts`, the curated files or the seed (the seed's Polish poultry measure is demo data,
  `seed.ts:343-347`).
- **Rule:** Principle 9 (a full prohibition blocks); the decisions themselves. Customs' list shows 30 poultry and
  meat bans with no later lift in their chain (derived), among them Instr. 44/2025 (Spain), 47/2025 (Argentina),
  27/2025, Circ. 56/2026 (Portugal) and 57/2026 (Mexico, United States), Instr. 42/2023 (Denmark), 97/2022 (Algeria),
  the 2021 instructions 36-41 (Belgium, Niger, Scotland, Czechia, Romania, Slovakia), Circ. 58/2022 and 57/2021
  (ruminant meat), 130/2020 (Laos), 102/2018 (Korean beef), 70/2018 (Russian meat). PAFN's public list holds 59
  decisions 2024-2026 (T2-PAFN-banlist excerpt: 2166 Mexico, 2167 Portugal Santarem of 27 Nov 2025; 926 and 565/2025;
  1444, 1445/2024); Sila holds six of them. Grade: Text for subjects and the PAFN list entries read; in-force status
  derived (not Text).
- **Evidence:** M1.4 rows C026, C032, C038, C040, C045, C118, C172, C218, C277, C281, C307-C312, C333, C337-C339, C354,
  C391, C392, C395, C409, C477, C611, C694, C726, C768 (missing); 15 more Unknown (C336 Kenya, fish, vegetables,
  live-animal bans not matched by number in T1).
- **Severity:** high.
- **Fix:** research task to settle each chain's status from the texts and PAFN's full list; curate the in-force ones
  into a T2 file; the reviewer loads and approves (existing path, `research-load.test.ts`).
- **Guarding test:** a data test: every ban chain the curated research marks in force has a decision on Sila or a
  stated reason (lifted, superseded, out of scope).
- **Waits on:** U-LKW-05 (Fawaz), then the reviewer's approval on the local stack.

## LKW-007 The import licence is asked on every file, though the Import Law excludes fresh produce, livestock, diplomatic and State imports

- **Party:** importer of fresh fruit and vegetables or live animals for meat; diplomatic missions; State bodies.
- **Where:** `web/src/lib/sila/regulation/requirements.ts:118` (`import-licence`, `{ always: true }`, citing Art. 1-2,
  unmet citing Art. 6); `engine.ts:1739-1748` (consignee check needs the importer's licence); `review.ts:102` (IL paper
  for every importing company).
- **Rule:** Law 43/1964 Art. 4: "لا يخضع لأحكام هذا القانون: 1 – استيراد الخضار والفواكه الطازجة والمواشي والأغنام
  وأي حيوانات حية تستعمل لحومها للأكل ... 2 – ما تستورده لحسابها مباشرة هيئات السلك السياسي والدبلوماسي الأجنبي ... 3-
  ما تستورده الدولة وهيئاتها الإدارية لحسابها" (corpus kw-law-43-1964; Text).
- **Evidence:** M1.2-IMP-4.
- **Severity:** medium.
- **Fix:** the requirement fires only where the Import Law applies (not Art. 4's goods or importers); the consignee
  check reads the licence only then.
- **Guarding test:** `regulation.test.ts`: fresh tomatoes (0702) and live sheep (0104) carry no import-licence
  requirement; frozen beef does.
- **Waits on:** BQ-LKW-01 (whether MicroClear still asks a licence for Art. 4 goods in practice).

## LKW-008 Customs' release is recorded without customs' reference

- **Party:** importer, broker, customs (the record says "Released by customs" with nothing of customs').
- **Where:** `web/src/lib/sila/actions.ts:6593-6604` (`recordRelease`: `ref` optional);
  `components/sila/released-mark.tsx:25`.
- **Rule:** Principle 7 (Sila records the decision with that body's reference); CCL Art. 63 (release only after the
  procedures and payment); the exit gate pass customs gives per vehicle (research/24 §2; Body).
- **Evidence:** `server/test/arrival.test.ts` "without a release reference it reads as before": `recordRelease(st,
  owner, OPEN)` with no reference succeeds and the event reads "Released by customs".
- **Severity:** medium. The declaration's number is required first (PRC-01), which limits the harm.
- **Fix:** ask for customs' release or exit-pass reference when the release is marked (or state on the record that the
  importer marked it without one); check `OWNER-DECISIONS.md` first, as PRC-01 shaped this act.
- **Guarding test:** `arrival.test.ts`: marked without a reference, the record names who marked it and that customs'
  reference is not on it; or refused.
- **Waits on:** owner (whether the reference becomes required).

## LKW-009 Data protection: CITRA's regulation is not in the corpus and the privacy policy names no Kuwaiti instrument

- **Party:** every user (personal data of contacts and signatories).
- **Where:** `law.ts` (no CITRA DPPR); `web/src/lib/legal.ts:96, 121-127, 141, 189-193` (privacy policy: storage outside
  the country including the EU; rights to access and deletion; no instrument named).
- **Rule:** CITRA Decision 26/2024 issuing the Data Privacy Protection Regulation (Text, citra.gov.kw; breach notice to
  CITRA within 24 hours, transfers abroad disclosed by country); Law 20/2014 Arts. 32-36 bind companies holding
  personal data (corpus; Text). Whether DPPR binds a platform that holds no CITRA licence is disputed between law firms
  (Practice).
- **Evidence:** M1.2-DP-1, DP-3.
- **Severity:** low (applicability open; the security side is M10's).
- **Fix:** register DPPR 26/2024 with its scope note; cite Law 20/2014 Arts. 32-36 in the privacy policy; name the
  countries of storage.
- **Guarding test:** `law-corpus.test.ts` instrument present; `legal-*` test that the policy names the law.
- **Waits on:** U-LKW-09 (a Kuwaiti lawyer's view on DPPR scope).

## LKW-010 Customs regimes other than home use, and the statistical declaration, are not carried

- **Party:** importer, broker, forwarder.
- **Where:** no regime but home use (`acts.ts`, `declaration-form.ts` box 15, 46 "notImport").
- **Rule:** CCL Arts. 67-97 (transit, warehouses, free zones, temporary admission, re-export, transshipment); RoI Arts.
  2-18; GCC single declaration for customs and statistics. Grade: Text.
- **Evidence:** M1.1-CCL-14, 15, 67, 69-84, 89-96; M2-SUSP-01..07, M2-GCC-03, M2-TYPES-01; 17 circulars on free zones,
  warehouses and transit (M1.4).
- **Severity:** low (owner's decision: out of the MVP, transit to Iraq the large one; `WORKFLOW-GAPS.md` #7).
- **Fix:** none now; stage "later" in the roadmap, transit to Iraq first.
- **Guarding test:** none until built.
- **Waits on:** roadmap.

## LKW-011 The steps after the filing are missing or switched off

- **Party:** broker, importer.
- **Where:** `actions.ts:6617` `recordAfterFiling` and `:6659` `recordStep`, behind `afterFilingOn()` (`env.ts:105`,
  never set by the web client); declaration states "audited" and "released" read, never written.
- **Rule:** CCL Arts. 52-59 (examination), 61-62 and 149 (valuation committee, appeal), 66 (release against guarantee),
  97 and 174 (drawback and refunds, 3-year bar); Instr. 6/2025 (refunds through MicroClear: re-exported goods,
  settlement annexes, the deposit for missing documents) (OCR, unverified); Instr. 50/2024 (missing-documents
  undertaking form). Grade: Text.
- **Evidence:** M2-HU-SEA-09, 10, 13, 14, M2-AFT-01, 02, 05, 06; M1.4-C062, C073. `procedure.ts:368-376` says the
  undertaking but not the deposit alternative.
- **Severity:** medium.
- **Fix:** decide when after-filing switches on; when it does, record customs' audit, examination, release, refund and
  appeal each with customs' reference; say the deposit beside the undertaking.
- **Guarding test:** `filed.test.ts` with the switch as it will ship.
- **Waits on:** owner (switch decision); BQ-LKW-05.

## LKW-012 Exemption bases missing: personal effects, samples, SMEs, disability and relief

- **Party:** importer, broker.
- **Where:** `web/src/lib/sila/exemptions.ts:11-41` (industry, investment, military, diplomatic, charity, returned,
  repaired only); KDIPA's Law 116/2013 cited as text, not in `law.ts`.
- **Rule:** CCL Art. 103 and RoI Arts. 19-21 (personal effects, household goods); amended Art. 104 and 104 bis
  (disability, relief, samples up to SAR 5,000; Kuwait's adoption unknown); SME exemption regulation 41/2021 and
  Instr. 11/2025 (customs' link with the National Fund) (subject lines). Instr. 94/2020 sets a minimum value below
  which no duty is collected (subject line). Grade: Text (CCL); Text, subject line only (the instructions).
- **Evidence:** M1.1-CCL-103, M2-EX-PERS, EX-SAMPLE, EX-SME; M1.4-C296, C058, C374.
- **Severity:** medium (the duty estimate charges goods customs exempts).
- **Fix:** add the bases with their bodies and references; the minimum value once its text is read.
- **Guarding test:** `duty-exempt.test.ts` per basis.
- **Waits on:** U-LKW-06 (texts of 41/2021, 11/2025, 94/2020; Kuwait's 104 bis).

## LKW-013 The broker's register of transactions is not offered

- **Party:** broker; customs (access to the register).
- **Where:** no register or export for a brokerage (broker workspace).
- **Rule:** CCL Art. 115: the broker keeps a register of the transactions completed for others, with duties paid,
  fees and expenses, open to the director at any time (Text). Instr. 125/2020 on keeping original customs data (subject
  only).
- **Evidence:** M1.1-CCL-115, M2-WHO-04, M1.4-C356.
- **Severity:** low (value for brokers; principle 3).
- **Fix:** a brokerage's register from its filed declarations (number, date, importer, duty estimate, fee field).
- **Guarding test:** a broker test that the register lists every filed file once.
- **Waits on:** BQ-LKW-06 (the register's form in practice).

## LKW-014 GCC authorised economic operator status is not held

- **Party:** importer, broker, customs.
- **Where:** `declaration-form.ts:53` (box 44 "notHeld").
- **Rule:** Circular 25/2026 (clearance guidance for GCC AEO companies) and Instr. 2/2025 (AEO benefits) (held texts;
  subjects read). Grade: Text (subject line).
- **Evidence:** M1.1-CU-AEO, M1.4-C004, C066, M2-WHO-05.
- **Severity:** low.
- **Fix:** record a company's AEO number with its issuing administration; show it in box 44.
- **Guarding test:** `declaration-boxes.test.ts` box 44.
- **Waits on:** reading the two held texts (wave 3 or Fawaz).

## LKW-015 No certified time-stamp; signatures are not protected signatures under Law 20/2014

- **Party:** every signer (broker's approval, importer's appointment).
- **Where:** `parties.ts:16-19, 72-80` (relies on the parties' agreement, Arts. 4-5); sign flow (`sign.test.ts`).
- **Rule:** Law 20/2014 Art. 17 (time-stamp by a certification provider), Arts. 19-20 (protected signature with a
  certificate), Reg. Arts. 5-6 (corpus; Text).
- **Evidence:** M1.2-ETL-17, 19, 20, R25, R26.
- **Severity:** low (by design; the legal effect between parties rests on agreement).
- **Fix:** RFC 3161 time-stamps from a licensed provider when one is chosen (already on the later list); PACI Mobile
  ID for acts where a protected signature matters.
- **Guarding test:** none until chosen.
- **Waits on:** a Kuwaiti lawyer's view (U-LKW-09).

## LKW-016 Bars by substance or product in customs' circulars have no place in the registry; the boycott law is not held

- **Party:** importer, customs.
- **Where:** `regulation/requirements.ts` (no entry for any of them); `law.ts:233` (kw-law-21-1964, reference only).
- **Rule:** customs' circulars (subject lines; texts held for 2021-2026): R22 air conditioners (Circ. 16/2026), gas
  cylinders (Instr. 45/2025 amending MOCI 33/1986), methanol (Instr. 14/2023), cosmetic ingredients (Instr. 102/2022),
  MDA-19 (Circ. 21/2022), OIC States trading with Israel (Instr. 52/2022), offensive logos (Circ. 76/2021), Quran
  copies (Circ. 63/2021), LPG cylinders only through KOTC (Circ. 61/2021), ethanol (Circ. 36, 37/2021), magnetic beads
  (Circ. 24/2021), Minamata mercury (Circ. 5/2021), explosive look-alikes (Circ. 93/2018), military clothing and laser
  devices (2007-2008), melamine tableware (Instr. 79/2007). Grade: Text (subject lines); in force: not established.
- **Evidence:** M1.4 rows C014, C039, C157, C168, C224, C243, C253, C268, C274, C283, C314, C315, C319, C349, C731,
  C812, C821, C825, C830, C831 (Unknown); M1.2-BOY-1, BOY-2.
- **Severity:** medium (none can block today; whether any still applies is open).
- **Fix:** read each held text; for one in force, a requirement (a condition where the code cannot tell, as the
  registry does for bars that turn on what the file doesn't show); hold Law 21/1964.
- **Guarding test:** `law-bars.test.ts` per adopted bar.
- **Waits on:** U-LKW-07.

## LKW-017 The declaration sheet has no producer per line, which customs makes mandatory

- **Party:** broker (keys MicroClear), customs.
- **Where:** `web/src/lib/sila/filing.ts` (sheet rows; the producer is read from the certificate of origin only for
  anti-dumping, `filing.ts:71-92`); `wco.ts` (no manufacturer element).
- **Rule:** Customs Instruction 143/2017 "الزامية كتابة الشركة المصنعة المنتجة في النظام الجمركي الالي من قبل المخلص
  الجمركي" and Circular 140/2018 (stricter enforcement, auditor to verify) (Text, subject lines; texts not held).
- **Evidence:** M1.4-C780, C667; M2-FORM-03.
- **Severity:** medium (the broker keys a field Sila doesn't give).
- **Fix:** the producer per line on the sheet (from the certificate of origin, the invoice or the supplier), with its
  box once the form's box is known.
- **Guarding test:** `declaration-boxes.test.ts`: each item shows its producer.
- **Waits on:** BQ-LKW-02 (which MicroClear field, which box).

## LKW-018 Preferential origin under the GCC-EFTA free trade agreement is not carried

- **Party:** importer of Swiss, Norwegian, Icelandic or Liechtenstein goods; exporter.
- **Where:** `web/src/lib/sila/tariff.ts:1017-1023` (duty-free only for GCC and GAFTA origin);
  `regulation/requirements.ts:125` (origin proof only for GCC and Arab origin).
- **Rule:** Customs Instruction 70/2015: "مباشرة العمل بأتفاقية التجارة الحرة بين دول مجلس التعاون لدول الخليج العربية و
  دول رابطة الاتحاد الاوروبية ( إفتا ) اعتبارا من تاريخ 2015/07/01" (Text, subject line). GCC-Singapore FTA (in force
  2013) to verify.
- **Evidence:** M1.4-C798.
- **Severity:** medium (duty estimate overstated; the proof of origin not asked).
- **Fix:** register the agreement; an origin rule for EFTA goods with the proof it requires; the preferential rate.
- **Guarding test:** `tariff.test.ts`: a Swiss-origin line with the proof gets the preferential rate.
- **Waits on:** U-LKW-08 (Kuwait's applied schedule under the FTA).

---

## Earlier items confirmed in passing (not new findings)

1. PLATFORM-REVIEW §6.1 (a file at sea led "Mark the goods released"): the act's due states require the filing
   (`acts.ts:418`); the lead wording itself is M11's to reproduce. Listed in M2-P7-03 as to verify.
2. The 30-day lapse of a land pre-clearance is said in `guide.ts:160` only; no test (M2-HU-LAND-02, wave 3).
3. Customs Instruction 64: Sila calls it 64/2025; customs' list dates it 4 January 2026 as a circular. Same measure
   (from 13 Jan 2026); the year in its number to verify (M1.4-C025).
