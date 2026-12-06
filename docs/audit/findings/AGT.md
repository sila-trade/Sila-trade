# Findings AGT: the agencies' law, their procedures, the tariff (M1.3, M3, M4)

Audit of `release0` (worktree at d14ee94d, 6 December 2026). Each finding below is proved by a probe run on the code
(vitest probes `server/test/zz-audit-AGT-*.test.ts`, run once and deleted), by the mechanical comparison
(`scratchpad/audit/AGT/m4.py`, `m4h.py`), or, for a gap in the law, by the text Sila lacks. Grades as Fawaz's research:
Text, Body, Practice, Not found. Severity: high (goods held or a wrong figure), medium (a party told the wrong thing or
not told), low (a citation, wording or demo data).

Mechanical results the findings rest on:
1. Sila's 13,467 lines against the GCC tariff (Dubai Customs HS Code Master v3.3, the file `scripts/tariff/build.py`
   reads, 13,449 lines, downloaded 6 December): 13,426 codes in both; 41 Kuwait-only splits; 23 GCC lines Sila holds
   whole (U-AGT-02). Duty differs on 143 lines; 117 of them are lines Kuwait prohibits or customs' own search confirms
   Sila's duty; 26 stay open (U-AGT-03). Unit differs on 168 lines (U-AGT-03).
2. Against customs' own HS search capture (969 twelve-digit and about 1,160 eight-digit codes): every duty matches;
   every line customs shows is in Sila. 2,185 lines are confirmed this way.
3. Per line, the requirements that fire (non-GCC origin by sea, GCC origin by land) were computed from the registry
   itself (116 requirements on `release0`, not 117 as PLATFORM-REVIEW counts).

---

## AGT-001 New tyres, vehicles and motorcycles: Sila shows a KUCAS inspection report missing where PAI's procedure has none

- **Party:** importer, customs, PAI (desk preview).
- **Where:** `web/src/lib/sila/regulation/requirements.ts:278` (pai-report fires on every line naming 5, 51, 52, 53 or
  a decree); `web/src/lib/sila/conformity.ts:164` (`standingOf`: "Inspection report for this shipment" missing on
  every PAI file without a KTIR); `conformity.ts:248` (`testsOwed`, the customs card); `regulation/tests.ts:166`
  (tyres group, scheme "gcc", lists "Inspection report for each shipment").
- **Rule:** KUCAS Group III (new vehicles without a GCC Conformity Certificate, used vehicles, new tyres) "goes through
  the local customs procedure, no TER or TIR" (SGS KUCAS datasheet, 26/06/2026; Practice). New motor vehicles holding
  GCC Conformity Certificates are exempt from any KUCAS procedure (KUCAS guidelines §D, the 2008 copy Sila holds;
  Body, not an official copy). Customs list 3.3 item 2 (1982 condition) superseded, as RESEARCH-INTEGRATION settled.
- **Evidence:** probe on a fresh file of 401110100000 (tyres) and 870323110001 (car) from Thailand: customs' card
  reads "PAI inspects the shipment at the arrival port: no inspection report on the file" and "PAI tests a sample on
  arrival: no lab test report on the file"; PAI's desk shows "Inspection report for this shipment" and "GCC
  certificate or lab test report" (tyres), "Lab test report or CB certificate" (car) missing. The fresh file itself
  does not add the optional KTIR to the checklist (only MANDATE, PROFORMA). Size: 200 lines (8703: 100, 8704: 53,
  8705: 21, 8711: 10, 4011: 9, 8702: 7).
- **Severity:** medium.
- **Fix:** a KUCAS Group III list in `lists.ts` (4011.10-.20 and the bus, truck lines of 4011; 8702-8705, 8711):
  pai-report does not fire on it; `standingOf` and `testsOwed` say "PAI inspects at the port (local procedure)" with no
  "no report on the file"; for vehicles, the GCC Conformity Certificate as the proof that exempts (a field on the
  invoice or a document), not a lab report.
- **Guarding test:** `regulation.test.ts`: G-KTIR counts exclude Group III; a conformity test that a tyre file's
  `testsOwed` names no missing report.
- **Waits on:** nothing for tyres; for used vehicles, the owner (BV's "second-hand goods not allowed" against SGS's
  III-01b, U-AGT-06).

## AGT-002 Demo file SF-26-0415 asks the supplier a KUCAS report for new tyres

- **Party:** supplier, customs (demo and films).
- **Where:** `web/src/lib/sila/seed.ts:165` and `:169` (`{ type: "KTIR", at: -13 }`).
- **Rule:** as AGT-001 (Practice).
- **Evidence:** probe: SF-26-0415's checklist holds KTIR, owner `siam`, state `needs_correction`; PLATFORM-REVIEW §6.2
  saw it on screen.
- **Severity:** low.
- **Fix:** drop the KTIR from the tyre file's seed (or make the file a Group II appliance).
- **Guarding test:** a seed test that no seeded file carries a document its lines don't ask.
- **Waits on:** AGT-001.

## AGT-003 Agencies named on a line with only the generic release: nothing of their own asked or shown

- **Party:** importer, broker, customs.
- **Where:** `requirements.ts:245` (moh, agency 4: 41 lines: spectacles 9004, contact lenses 9001, wadding 5601,
  polishes 3405, 3403, 3404, 3808, 3301, 9018, 9021), `:345` (MOI forensic 81: 92 lines of precursor chemicals and
  explosives 2811, 3102, 2841, 2915, 3601-3603), `:354` (MOI traffic 86: 13 silencer lines 8708), `:356` (Ministry of
  Communications 11: 19 lines, phones 8517 and boats 8903).
- **Rule:** the owner's rule in PROMPT §5 M4: a line naming an agency without a specific rule of that agency for that
  goods is a finding. GCC Common Customs Law Art. 24 (Text) only says restricted goods need the competent body's
  approval.
- **Evidence:** `m4.py` per line: on these 165 line-agency pairs the only requirement of that authority firing is the
  `release()` helper's (cite: CCL Art. 24, the tariff, Cabinet 73/2015; no `ask`).
- **Severity:** medium (the importer learns at the border what the body wants).
- **Fix:** per body, its own rule where a text exists (MOH: the drug law's devices and optics, once registered,
  AGT-010; forensic: the explosives and precursor licence of the weapons and narcotics laws); else a G-AGENCY ask
  naming the body's approval, as the others have.
- **Guarding test:** `regulation.test.ts`: every agency number on a line brings a requirement of its own authority
  other than the generic release.
- **Waits on:** the bodies' texts (U-AGT-13).

## AGT-004 Agencies whose only rule is a generic "approval from another agency" document

- **Party:** importer.
- **Where:** `requirements.ts:341` (72 broadcasting, 54 lines), `:342` (8 MOI, 6 lines), `:346` (82, 5), `:347` (83,
  23), `:355` (10 CBK, 2), `:357` (12 MOD, 3), `:358` (88 CWC committee, 167), `:359` (13 DGCA, 70), `:368` (15 KPC,
  79): 409 line-agency pairs.
- **Rule:** as AGT-003. For 72 a text exists: Media Law (Decree-Law 102/2026) Art. 27: "يجوز حيازة أو استيراد معدات
  وأجهزة البث وإعادة البث وذلك بعد الحصول على موافقة مسبقة من الوزارة المختصة والهيئة" (Text, held partial,
  `web/public/law/kw-dl-102-2026.json`), uncited.
- **Evidence:** `m4.py` tier 2: the only rule is the release with `ask` G-AGENCY and the generic citation.
- **Severity:** low (the importer is at least asked for the body's approval before shipping).
- **Fix:** cite DL 102/2026 Art. 27 on 72 (prior approval of the ministry and CITRA); the others as AGT-003.
- **Guarding test:** as AGT-003.
- **Waits on:** U-AGT-13 for 13, 15, 88.

## AGT-005 LPG cylinders and their regulators: only KOTC and KNPC may import them; Sila says nothing

- **Party:** importer, customs.
- **Where:** `web/public/data/kw-tariff.json` 7311 (4 lines, no agency, no mark); no rule in `requirements.ts`; no
  instrument in `law.ts`.
- **Rule:** MOCI Decision 169/2025 (Kuwait Al-Youm 1757, 21/9/2025), relayed by Customs Instruction 45/2025 (5/10/2025):
  «تختص شركة ناقلات النفط الكويتية وشركة البترول الوطنية الكويتية دون غيرهما باستيراد وتوزيع اسطوانات الغاز
  وملحقاتها داخل دولة الكويت» (Text, OCR unverified: PAI answer sheet A6); earlier Instruction 61/2021 (title, customs
  list 7/6/2021).
- **Evidence:** the tariff and the registry hold nothing on 7311; the text above.
- **Severity:** medium (a lawful-looking purchase refused at the border).
- **Fix:** register MOCI 169/2025 and Instruction 45/2025; a requirement on 7311 (and the regulators and hoses the
  decision names), shown as a condition: only KOTC and KNPC import LPG cylinders. A flag, not a block: a code can't tell
  an LPG cylinder from an oxygen one.
- **Guarding test:** `regulation.test.ts`: a 7311 file shows the condition.
- **Waits on:** the decision's text read clean (U-AGT-08).

## AGT-006 PAFN's arrival list: three items Sila never shows

- **Party:** broker, importer.
- **Where:** `web/public/law/pafn-arrival-docs.json` items 7, 9, 10 uncited; `desk.ts` PAFN `uses`.
- **Rule:** PAFN arrival documents list (Text, IPPC copy): item 7 «تقرير معاينة صحية يتضمن بيانات الشركة والإرسالية»,
  item 9 «رسوم طابع فئة عشرة دنانير», item 10 «صورة عن اعتماد التوقيع من الهيئة العامة للقوى العاملة ساري المفعول».
- **Evidence:** the cites probe: no requirement, desk check or test cites them.
- **Severity:** low.
- **Fix:** list them on the broker's sheet for food files as what PAFN's counter takes (shown, not asked on Sila).
- **Guarding test:** a declaration-sheet test for a food file.
- **Waits on:** nothing.

## AGT-007 PAFN's decisions on the desk carry no article, and one is missing

- **Party:** PAFN (desk), importer.
- **Where:** `web/src/lib/sila/desk.ts:99` (PAFN outcomes).
- **Rule:** Res. 6/2023 Art. 40 (release), 41-42 (re-export within 30 days or destruction), 47 (the owner may ask a
  re-test within 15 days), 48 (destruction once the period lapses), 56 (temporary release), 14 (a label corrected at
  the port under PAFN's supervision) (Text).
- **Evidence:** the outcomes match Art. 40-48 and 56 in substance but cite none; Art. 14 has no outcome; "Re-test
  within 15 days" is named as PAFN's outcome while Art. 47 makes it the owner's request.
- **Severity:** low (agencies act is off).
- **Fix:** cite each outcome's article; add the label correction under supervision; name the re-test as the owner's
  request.
- **Guarding test:** `desk-words.test.ts`: each PAFN outcome cites its article.
- **Waits on:** agencies acting (`agenciesAct`).

## AGT-008 Laws named in Sila's words but not registered

- **Party:** reviewer, every reader of a citation.
- **Where:** `requirements.ts:261` (moh-controlled names "Law 159/2025" in its `onList`); `requirements.ts:299`
  (epa-conventions cites the conventions, not Kuwait's Laws 11/2006 and 12/2006 that REGULATORY-GAPS names).
- **Rule:** PROMPT §3.5: a rule is cited by its instrument (Text/Not found: the texts are not held).
- **Evidence:** `law.ts` INSTRUMENTS (130) has neither.
- **Severity:** low.
- **Fix:** register each (reference), cite them.
- **Guarding test:** `law-corpus.test.ts`: no law number in a requirement's words that `law.ts` lacks.
- **Waits on:** nothing.

## AGT-009 Three agency requirements claim basis "text" on instruments Sila holds by reference only

- **Where:** `requirements.ts:246` moh-oh-release (Instruction 26/2026), `:303` epa-undertaking (Instruction 1/2025),
  `:306` chem-trader (Instruction 69/2022).
- **Rule:** `requirements.ts` header: "text" means "the article is in the corpus".
- **Evidence:** dump of the registry: their only instruments have `text: "reference"`.
- **Severity:** low.
- **Fix:** basis "list" (customs' instruction read, not held) until the texts are in the corpus.
- **Guarding test:** `law-corpus.test.ts`: basis "text" needs a held instrument.
- **Waits on:** the texts from Kuwait.

## AGT-010 The agencies' governing instruments Sila doesn't hold or register

- **Where:** `web/src/lib/sila/law.ts`.
- **Rule and evidence (titles from customs' register of 841 circulars, Text for number and date):**
  1. Customs Instruction 66/2020: PAI's updated lists of restricted goods, the KUCAS regulated list itself; and 65/2020
     (PAI's releases electronic). Sila's marks 51 to 53 rest on hscode-kw.com's copy instead.
  2. Standardization Law 128/1977 (activated by Circular 8/2020), PAI's basis for KUCAS.
  3. Customs Instruction 41/2022 (goods under EPA's release) and 23/2024 (EPA's chemical lists).
  4. Kuwait's law on pharmacy and the medicines trade (Law 28/1996, to confirm), on which MOH 340/2025 rests.
  5. The current KUCAS guidelines (Sila holds BV's 2008 copy, marked not official).
- **Severity:** medium (the agency marks on 2,000 lines can't be checked against the body's own list).
- **Fix:** register each; read 66/2020's table into the tariff marks' check (as `kgac-search.py` did for duties).
- **Guarding test:** a tariff test that every PAI-marked line is on 66/2020's list.
- **Waits on:** Fawaz (U-AGT-06).

## AGT-019 Desk gaps written down as "to build" (PAAF, EPA)

- **Where:** `desk.ts` PAAF checks; `desk.ts` EPA outcomes (released, refused).
- **Rule:** PAAF practice: the permit number on the health certificate (29_WAVE1 §3, Practice); EPA: re-export and
  release under undertaking (Circular 1/2025, title).
- **Severity:** low; **waits on:** agencies acting. Recorded so the switch-on decision carries them.

## AGT-020 Weighing and measuring instruments: the optional KUCAS report offered where PAI's calibration lab releases

- **Where:** `requirements.ts:278` on agency 53 (11 lines: ten of 8423, one of 9016).
- **Rule:** Instruction 95/2021 (OCR, Text): these go to PAI's Quality Labs, Measurement and Calibration Laboratory,
  for its automated release; a calibration release, not a KUCAS TIR.
- **Evidence:** dump: pai-report fires on all 11 lines; `standingOf` shows the TIR missing as in AGT-001.
- **Severity:** low. **Fix:** with AGT-001's list, 53's lines answered by the calibration lab's release.

## AGT-021 PAI's energy-efficiency registration not on Sila

- **Where:** nothing in `requirements.ts` or `tests.ts` for 8415, 8418, 8450, 8422, 8516.60, lighting.
- **Rule:** PAI's EERS (Body, PAI home page e-service); dates per SGS 26/06/2026 (Practice): air conditioners since
  5/8/2019; washers, dishwashers, refrigerators since March 2025; water heaters from November 2026; lighting from
  August 2026.
- **Severity:** medium (an air conditioner without a registered efficiency rating can't be sold).
- **Fix:** a requirement per product group, basis "practice", shown before shipping; flag only.
- **Waits on:** PAI's own text (U-AGT-06).

## AGT-023 Meat processed outside the raw meat's country: the processing country's halal certificate isn't asked

- **Where:** `requirements.ts:163` pafn-halal-slaughter.
- **Rule:** Res. 6/2023 Art. 25 (Text): «عند تصنيع منتجات لحوم في بلد غير بلد المنشأ للحوم الخام، فانه يتعين على
  الجهات المختصة ... في البلد الأخير (المُصنع) اصدار شهادات حلال تعادل تلك الشهادات الأصلية».
- **Severity:** low. **Fix:** on 1601-1602 where the invoice's maker country differs from the meat's origin, the
  halal certificate from the processing country too (a fixed rule on confirmed fields).

## AGT-024 Cinema equipment: the Ministry of Information's approval missing

- **Where:** `kw-tariff.json` 9007 (4 lines), 9008 (2): agency 52 only; no rule.
- **Rule:** Media Law (DL 102/2026) Art. 50 (Text, held): «لا يجوز استيراد المعدات والأجهزة اللازمة لدور العرض
  السينمائي إلا بعد الحصول على موافقة الوزارة المختصة».
- **Severity:** low (projectors for cinemas only; a code can't tell). **Fix:** a flag on 9007.20 and 9008 naming
  Art. 50.

---

Not findings (checked and dropped):
1. Customs' HS search against Sila: no duty differs, no line missing (2,185 lines confirmed).
2. 8708 carries no PAI mark: matches Circular 42/2021 (8708 removed from PAI's list).
3. 8423 and 9016 carry PAI's labs (53): match Instruction 95/2021.
4. Rebar at 5%: `law.ts:253` records Instruction 41/2024's 10% as lapsed on 30 May 2025; the GCC file's 10% is not
   proof (U-AGT-03).
5. MOH radiation gates (Circular 11/2026): a screening at the gate, nothing asked of the trade.
