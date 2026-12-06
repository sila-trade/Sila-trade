# M7 documents: unknowns and what is not reached (agent DOC, 6 December 2026)

Each item names its matrix rows (`docs/audit/matrices/M7-documents.csv`) and what would settle it.

## For Kuwait (research brief)

1. M7-OI-49: whether customs asks a GCC statistical declaration for GCC national goods on files Sila carries.
2. M7-G-08: whether PAFN refuses a packing list issued by a trading company rather than the food establishment of origin
   (Resolution 6/2023 Arts. 15, 18(6) say "صادرة من المنشأة الغذائية المصدرة").
3. M7-G-14: whether Kuwait is party to the CMR Convention, and so whether Art. 6's particulars bind a road note into
   Kuwait.
4. M7-G-27: whether an import licence limits the goods or activities it covers (Law 43/1964), so a check could compare
   them.
5. DOC-007: which weight PAFN's inspectors compare on a health certificate ("الوزن الإجمالي", Art. 19).
6. M7-CK-03: MOCI Resolution 59/2010 (the vehicle age rule) is cited by the `vehicle-age` check but its text is not
   in the corpus (`docs/build/REGULATORY-GAPS.md`).

## For a licensed broker (broker questions)

1. M7-G-01: does customs refuse an invoice made out to a company other than the importer of record, outside a credit?
   (هل ترفض الجمارك فاتورة صادرة باسم شركة غير المستورد صاحب الرخصة، في غير الاعتماد المستندي؟)
2. M7-G-10: does the declaration or an agency need the container seal numbers from the importer's side?
   (هل يحتاج البيان الجمركي أو جهة رقابية أرقام أختام الحاويات؟)
3. M7-G-32: do customs or KPA need the dangerous goods declaration's UN numbers and classes at clearance?
   (هل تحتاج الجمارك أو مؤسسة الموانئ أرقام الأمم المتحدة وفئات البضائع الخطرة عند التخليص؟)

## Settled only by a run (wave 3)

1. Reader accuracy on the packs (`scripts/packs/`): never measured. The packs are replayed with typed values
   (`server/test/packs-*.test.ts`, all 41 planted defects caught, run here), never read; their PDFs print through a
   browser (`web/tests/e2e-live/scenario/docs.cjs` `printPdf`), which this agent may not drive. Run: print each pack,
   read each PDF with `readWithRules`, compare to the pack's data files, per type and field.
2. The local OCR path: `tesseract` is not installed here; accuracy is from the recorded OCR answers
   (`server/test/fixtures/ocr/measured.json.gz`, 81 documents) only. Per-field numbers merge English and Arabic; the
   Arabic floors are 57 and 67 of 84 (`reader-measured.test.ts`).
3. 465 matrix rows are "Works, unproven": fields the table reads (and the form asks) that no measured document states,
   most of them on certificate, company-paper and number-and-date types. The asking side is exercised by
   `reader-fields.test.ts`; the reading side needs documents of those types.
4. M7-C-07: whether an agency's "checked" mark survives a corrected document as customs' does (DOC-002). Needs agencies
   acting (`agenciesAct`).
5. M7-C-17, M7-C-20, M7-C-27: the bill amendment in Sila, the telex change and the dates a corrected transport document
   moves. Covered by `journeys.test.ts` (walks, not run by this agent) or by no isolated test.
6. Origin proofs `issued` and `zone` (M7-CK-29): no test names them.

## Not reached

1. Every scenario crossing (M9) of a correction with payment, mode and bill form: only the seeded files SF-26-0398,
   0412 and 0415 were probed.
2. The e-mails a correction sends (F2 method 11): only the notices table was read.
3. The screens that show a corrected version (M11).
