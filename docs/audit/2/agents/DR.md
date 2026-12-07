# DR: documents and reading (second audit)

Agent DR. Commit audited: `7f1b7a95` on `sila-redesign` (checkout `/home/user/wt`, head `2006f416` adds only the audit's
prompt). No stand of its own: every finding is proved by a core test in `server/test/zz-audit/DR/` (no database needed),
each failing on this commit for the reason its card gives:

```
cd /home/user/wt/server && npx vitest run test/zz-audit/DR/     # 12 files, 19 tests, all fail today on their assertions
```

Twelve findings: **2 high, 6 medium, 4 low**. Most severe first. No screenshots: DR had no server of its own (prompt §3),
and every finding is in the reader, the upload checks or a rule, proved by its test; where a finding shows on a screen,
the card names the screen.

How the reader was run: Sila's reader (`server/src/reader/rules.ts`, `RULES_VERSION` r53, `FIELDS_VERSION` v10) on
synthetic PDFs drawn as `server/test/reader-rules.test.ts` draws them, and on every document of every pack in
`scripts/packs/` (8 packs, 359 PDFs, 246 of them documents the reader reads), with Sila's own OCR as Production runs it
(`{ local: true }`: Tesseract 5.3.4 with its Arabic and English models, installed on the audit machine as the
`Dockerfile` installs it). The pack reads were compared field by field with the packs' own data modules
(`nour-23-32-data.cjs`, `nour-33-42-data.cjs`, `nour-43-47-data.cjs`, `vas-48-52-data.cjs`, `vas-12-16.cjs`). The real
broker's pack (`humoud-1-3.cjs`, built with an `@example.com` `PACK_EMAIL`) was read too; nothing from it is quoted here.

---

## DR-01 An Indian or Swiss invoice is read a hundred thousand times too small, and marked sure

| Field | |
|---|---|
| **ID** | DR-01 |
| **Severity** | High |
| **Section** | Reading documents |
| **Title** | Amounts grouped in lakhs ("1,25,000.00") or with an apostrophe ("1'234.50") are read as a fraction of their value, as sure |
| **Where** | Supplier (or importer) → file → Documents → Commercial invoice (or proforma) → upload → Autofill; then the declaration sheet |
| **What it's about** | Sila reads an uploaded invoice into the form its sender signs (Autofill). Each value carries how sure the reader is; only values below 0.9 are marked for the sender to check (`READER_CHECK_BELOW`, research/21 §1). Indian accounting software prints amounts in the Indian grouping (lakh and crore: 1,25,000.00 is 125,000), and Swiss and Liechtenstein invoices group thousands with an apostrophe (1'234.50). |
| **What's wrong** | `amountIn` knows only groups of three separated by a comma, dot or space. "1,50,000.00" reads 1.5, "12,34,567.89" reads 12.34, "1'234.50" reads 1. On an invoice whose lines and total are all printed in lakhs, every figure is cut the same way, the line's quantity × price still equals its amount and the lines still add to the total, so each is "checked" and sure: an INR invoice for a CNC lathe, 2 pcs at 1,25,000.00 = 2,50,000.00, total "INR 2,50,000.00", is read unitPrice 1.25, value 2.5, total 2.5, confidence 1, 1 and 0.92, `doubt: []`. Nothing on the form is marked. The engine's "Invoice adds up" check passes (the figures agree with each other), and so does the proforma check where the proforma prints the same way. |
| **What it threatens** | The sender signs values the form presents as read with certainty. The declaration sheet's value, and the duty on it, may then be a hundred-thousandth of the real one: a wrong value filed may be treated as an undervaluation by customs. India is among Kuwait's main origins (rice, spices, textiles). |
| **How it should be** | A figure in the Indian grouping (`\d{1,2}(,\d{2})+,\d{3}` before its decimals) is read whole; a figure grouped by apostrophes (`\d{1,3}('\d{3})+`) too. A figure whose grouping fits no known pattern is not read, or is read and marked. |
| **The fix** | `server/src/reader/rules.ts` `amountIn` (l. 437-453): before the generic match, take `/-?\d{1,3}(?:,\d{2})+,\d{3}(?:\.\d+)?/` (Indian) and `/-?\d{1,3}(?:['’]\d{3})+(?:[.,]\d+)?/` (apostrophe) and strip their separators; in the generic regex (l. 442) add `'’` to the separators and refuse a match that leaves a comma-separated run of two digits before more digits ("1,50" followed by ",000"): return `undefined` so the field is left for the sender. |
| **The test** | `server/test/zz-audit/DR/DR-01.test.ts`: `amountIn("1,50,000.00") === 150000`, `amountIn("12,34,567.89") === 1234567.89`, `amountIn("1'234.50") === 1234.5`; the INR invoice above read with no line price, line amount or total that is wrong and unmarked. |
| **Basis** | Sila's reader contract: a value is sure only when its label or a check of its own proves it (`rules.ts` `WAY`, l. 33-55; ADR 0012; research/21 §1). Indian digit grouping: practice (Indian numbering system). What customs does with an undervalued declaration: uncertain (not checked at its source by DR). |
| **How checked** | Core test, no stand: `npx vitest run test/zz-audit/DR/DR-01.test.ts` (fails: `expected 1.5 to be 150000`; `wrongAndUnmarked` true). Probe output: `unitPrice 1.25 @1, value 2.5 @1, total 2.5 @0.92, doubt []`. |
| **Confidence** | Checked (the code and the read). How many Indian invoices print lakhs: uncertain. |
| **For the developer** | `server/src/reader/rules.ts:437-453` (`amountIn`), `:442` (the match), `:1616`, `:1642` (an invoice's total "checked" when it equals the misread lines); `server/src/reader/fields.ts:257` (the mark at 0.9) |
| **Screenshot** | None (no DR stand): the Autofill form shows the values untinted by doubt. |

## DR-02 A weight with a dot for thousands is read a thousand times too small, and marked sure

| Field | |
|---|---|
| **ID** | DR-02 |
| **Severity** | High |
| **Section** | Reading documents |
| **Title** | "21.610 KGS" on a bill of lading, "9.600" on a packing list's line, are read as 21.61 kg and 9.6 kg, as sure |
| **Where** | Carrier / supplier → file → Documents → Bill of lading, Packing list (any transport document; an invoice's weights) → upload → Autofill |
| **What it's about** | Turkish, continental European and Brazilian papers write thousands with a dot ("21.610 kg" is 21,610 kg) and decimals with a comma. The first audit's CR11-003 made a certificate's net weight in that form be marked for the sender (0.6); the same figure elsewhere is not. |
| **What's wrong** | `amountIn` treats one dot followed by three digits as decimals ("21.610" → 21.61; `kgIn` uses it). A bill's "Gross weight 21.610 KGS" is read `grossKg 21.61 @0.9`, not marked (marks are below 0.9). A packing list with lines "9.600 / 10.560" and "10.200 / 11.050" and total "19.800 / 21.610" is read 9.6, 10.56, 10.2, 11.05 kg at 0.9, unmarked; its totals agree with its lines. The bill and the packing list then agree with each other, so the engine's "Weights and packages agree" check passes. Only a bill that prints a date that can be read two ways was marked, for its date. (CR11-003's card said `kgIn` reads "18.000" right; it reads 18.) |
| **What it threatens** | The gross weight Sila carries to the declaration sheet may be a thousandth of the manifest's: a declaration whose weight differs from the carrier's manifest may be held at the port. Where only one document prints the dot, the weights check fails between two correct documents and sends one back to its sender. |
| **How it should be** | A figure with one dot and exactly three digits after it, and no comma, is either thousands or decimals: read in the convention the same document uses elsewhere (an amount "46.080,00" settles it: thousands), and otherwise marked for the sender (below 0.9), as the certificate cover already is (`rules.ts:1843`). |
| **The fix** | `server/src/reader/rules.ts`: give `amountIn` (l. 437) a second result, `ambiguous: true`, when the match is `^\d{1,3}\.\d{3}$`; in `readRows` (l. 1041) work out the document's convention once (any figure `\d\.\d{3},\d{1,2}` → dot thousands; `\d,\d{3}\.\d` → dot decimal) and read ambiguous figures by it; where none, cap the value's confidence at 0.6 in `goodsLines` (the line weights), at `:1659-1690` (transport weights) and `:1600-1610` (`totalOf`). |
| **The test** | `server/test/zz-audit/DR/DR-02.test.ts`: the bill's `grossKg` is 21610 or in `doubt`; the packing list's first line's `grossKg` is 10560 or `lines.0.grossKg` is in `doubt`. |
| **Basis** | Sila's reader contract (`rules.ts` `WAY`; ADR 0012; research/21 §1); the first audit's CR11-003 (marked on certificates only). The consequence at customs: uncertain (not checked at source). |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-02.test.ts` (both fail). Probe: `EUBL {"value":21.61,"confidence":0.9}`; `EUPL [[9.6@0.9, 10.56@0.9], [10.2@0.9, 11.05@0.9]]`, doubt `["date"]`. |
| **Confidence** | Checked. |
| **For the developer** | `server/src/reader/rules.ts:433-436` (`kgIn`), `:437-453` (`amountIn`), `:1600-1610`, `:1659-1690`; `server/src/reader/fields.ts:257` |
| **Screenshot** | None (no DR stand). |

## DR-03 A credit's insurance, certificate of origin or packing list is read as the invoice when its clause mentions the invoice

| Field | |
|---|---|
| **ID** | DR-03 |
| **Severity** | Medium |
| **Section** | Reading documents |
| **Title** | "Insurance certificate for 110 pct of invoice value" ticks the invoice, not the insurance; the documents asked of the seller miss it, unmarked |
| **Where** | Bank (or importer) → file → Documents → Letter of credit → upload → Autofill → "Documents it calls for"; then the seller's checklist (`applyCredit`) |
| **What it's about** | A credit lists the documents to be presented in its documents-required clause (MT700 field 46A). Sila reads the clause into the documents the credit "calls for", and asks the seller for each (`actions.ts` `applyCredit`). Most clauses name the invoice inside another document's terms: insurance "for 110% of the invoice value", a certificate of origin or a packing list "stating the invoice number". |
| **What's wrong** | `callsIn` splits the clause into parts and gives each part the first type whose pattern matches, the invoice's first (`/\bcommercial invoice|\binvoice/`). "+INSURANCE CERTIFICATE FOR 110 PCT OF INVOICE VALUE COVERING INSTITUTE CARGO CLAUSES (A)" is the invoice; so are "CERTIFICATE OF ORIGIN … STATING THE INVOICE NUMBER" and "PACKING LIST SHOWING INVOICE NUMBER". `callsIn("+SIGNED COMMERCIAL INVOICE IN 3 COPIES\n+INSURANCE CERTIFICATE FOR 110 PCT OF INVOICE VALUE …\n+PACKING LIST")` gives `["INV","PL"]`; the three-document numbered clause gives `["INV"]`. The clause is read at 0.9 (`rules.ts:1106`, `:1740`), which the form doesn't mark. |
| **What it threatens** | The credit's ticks may leave out the insurance or the certificate of origin; the seller is then not asked for it, and a presentation without a document the credit calls for is discrepant (UCP 600 Art. 14(a), 16): the bank may refuse it, delaying payment. |
| **How it should be** | Each part is the document it opens with: the type whose name stands nearest the part's start, the invoice only where the part names no other document. Read as sure only when each part gave one type; otherwise marked. |
| **The fix** | `server/src/reader/fields.ts` `callsIn` (l. 225-236): for each part, take the hit with the lowest match index over all `CALLED` patterns (`CALLED.map(([re, t]) => [re.exec(part)?.index, t]).filter(...).sort(...)[0]`), not the first pattern in the list; keep an invoice only when it is the earliest. In `rules.ts:1106` and `:1740`, read `calls` at 0.85 so the sender confirms the ticks. |
| **The test** | `server/test/zz-audit/DR/DR-03.test.ts`: the two clauses give `INV, INSCERT, PL` and `INV, COO, PL`. |
| **Basis** | UCP 600 Arts. 14(a), 16(a) (ICC Publication 600, in force since 1 July 2007); research/21 §1 (a filled field the sender can't see is uncertain is not marked). |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-03.test.ts` (`expected [ 'INV', 'PL' ]`, `expected [ 'INV' ]`). Sila's own pack credits (vas-48-52, 51 and 52) list one document per semicolon and read right: the defect needs a clause that names the invoice inside another document's terms. |
| **Confidence** | Checked. |
| **For the developer** | `server/src/reader/fields.ts:216-236` (`CALLED`, `callsIn`), `:254` (the mark); `server/src/reader/rules.ts:1106`, `:1723-1741` |
| **Screenshot** | None (no DR stand). |

## DR-04 A goods table over several pages is read on its first page only

| Field | |
|---|---|
| **ID** | DR-04 |
| **Severity** | Medium |
| **Section** | Reading documents |
| **Title** | The goods lines on an invoice's or packing list's later pages are dropped without a word |
| **Where** | Supplier → file → Documents → Commercial invoice / Packing list (any goods document) → upload → Autofill |
| **What it's about** | A large consignment's invoice or packing list runs over pages, each page repeating the headings or running on without them. The sender signs the lines Autofill fills; a packing list's totals on the form are its lines added up (`entry-rules.ts` `fromPrevious`, `doc-fields.ts`). |
| **What's wrong** | `table` stops at the page break: `for (let r = best + 1; r < rows.length && rows[r].page === rows[best].page; r++)`. A three-page invoice with one line a page is read with "Spare part 1" only, headings repeated or not; its total (300.00, on page 3) is read and marked against the 100.00 the one line makes, but nothing says lines were left out. Past page 12 nothing is read at all (`text.ts:18`, `engine.ts:38` `MAX_PAGES = 12`), also unsaid. |
| **What it threatens** | Extra work and errors in part of the cases: the sender may sign a packing list with a third of its lines, whose weights then disagree with the bill (the weights check fails between two correct documents), or an invoice whose lines don't make its total. |
| **How it should be** | A goods table carries on across pages: on each later page, from its repeated headings or, without them, from the first row whose cells stand under the first page's columns, until the total row. Where the file has more pages than Sila reads, the form says so (a mark on the lines). |
| **The fix** | `server/src/reader/rules.ts` `table` (l. 528-622): replace the page condition at l. 576 by a page change that skips the next page's header rows (the rows above a repeated heading row, `heading(row)` with the same `column()` keys, or above the first row whose cells overlap `cols`) and continues; drop `wide gap ends the table` (l. 581) across a page break. In `readWithRules` (l. 802) return a `cut: true` when `t.pages > MAX_PAGES`, and in `fields.ts` `prefill` push `lines` into `doubt` when cut. |
| **The test** | `server/test/zz-audit/DR/DR-04.test.ts`: both three-page invoices read with three lines. |
| **Basis** | research/21 §1 (what the reader fills is what the document states, every filled field shown to check); ADR 0012. |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-04.test.ts` (`expected [ 'Spare part 1' ]`, `expected 1 to be 3`). A 14-page probe read 1 line of 14 and no total. |
| **Confidence** | Checked. |
| **For the developer** | `server/src/reader/rules.ts:576`, `:581`, `:610`; `server/src/reader/text.ts:18`, `:169`; `server/src/reader/engine.ts:38`, `:233` |
| **Screenshot** | None (no DR stand). |

## DR-05 A wrapped country of origin beside wrapped units ends the goods table: Sila's own pack 51 loses a line

| Field | |
|---|---|
| **ID** | DR-05 |
| **Severity** | Medium |
| **Section** | Real shipments |
| **Title** | An invoice line whose "Saudi" wraps to "Arabia" beside "sets" and "cartons" under their figures drops every line after it |
| **Where** | Supplier → file 51 (pack `vas-48-52`) → Documents → Commercial invoice → upload → Autofill |
| **What it's about** | Narrow table columns wrap: the origin "Saudi Arabia" over two lines, the unit under the quantity, the kind of package under the count. The reader takes a row that continues the line above as part of it (`wraps`). |
| **What's wrong** | `wraps` accepts a wrapped word under the description and a unit or kind under a figure, but not a word under the origin column: the row "pieces / Arabia / sets / cartons" is not a wrap. It then reads as a heading ("pieces" and "cartons" are labels of `LABEL.packages`) and `if (heading(row)) break` ends the table. Pack 51's commercial invoice (`scripts/packs/vas-48-52.cjs`, both the corrected and the defect copy) is read with one goods line of two; its total 78,720.00 is read and marked against 46,080.00. The existing `reader-wrapped-origin.test.ts` covers a wrapped origin with only the description beside it. |
| **What it threatens** | The sender retypes the lost line, or signs an invoice with one line, which the math check then fails against its total; a pack the owner hands out reads wrong. |
| **How it should be** | A word under the origin column, right under a goods row whose origin cell it continues to a country's name, is a wrap, as the description's words are. |
| **The fix** | `server/src/reader/rules.ts` `wraps` (l. 629-648): before `return false` at l. 647, accept a cell whose column is `origin` when the cell above it in that column joined with it names a country: `if (col.k === "origin" && last.cells.some((p) => colOf(cols, p)?.k === "origin" && countryIn(\`${p.s} ${c.s}\`))) { goes = true; continue; }`. |
| **The test** | `server/test/zz-audit/DR/DR-05.test.ts`: pack 51's invoice layout read with two lines. |
| **Basis** | research/21 §1; `scripts/packs/README.md` (every pack is replayed through Sila's rules; the replay types the values, so it doesn't read the PDFs). |
| **How checked** | Every pack PDF read with the local OCR and compared with its data module (`nour-23-32`, `33-42`, `43-47`, `vas-12-16`, `48-52`): `vas-48-52/51-tableware-sea-credit-broker/03 Commercial invoice (corrected).pdf [INV] lines: read 1 of 2`, the only line count wrong in the English packs. Core test: `npx vitest run test/zz-audit/DR/DR-05.test.ts` (`expected 1 to be 2`). |
| **Confidence** | Checked. |
| **For the developer** | `server/src/reader/rules.ts:629-648` (`wraps`), `:604-610` (the heading that ends the table) |
| **Screenshot** | None (no DR stand). |

## DR-06 A weight in pounds is read as that many kilograms

| Field | |
|---|---|
| **ID** | DR-06 |
| **Severity** | Medium |
| **Section** | Reading documents |
| **Title** | "Gross weight 24,251 LBS" on a US carrier's bill is read 24,251 kg, unmarked |
| **Where** | Carrier → file → Documents → Bill of lading (any transport document, packing list) → upload → Autofill |
| **What it's about** | US shippers and carriers print weights in pounds, often beside or instead of kilograms. Sila's forms ask the gross weight in kilograms. |
| **What's wrong** | `kgIn` converts tonnes but reads any other unit as kilograms: `kgIn("24,251 LBS") === 24251`. The bill's box is read `grossKg 24251 @0.9`, not marked (24,251 lb is 11,000 kg). Nothing in the reader looks at "lb", "lbs" or "pounds". |
| **What it threatens** | The gross weight the sender signs, and the sheet carries, may be 2.2 times the real one; the weights check then fails between the bill and a packing list in kilograms, or passes against one misread the same way. |
| **How it should be** | A figure in pounds is converted (× 0.45359237) and marked, or not read; one printed in both units is read in kilograms. |
| **The fix** | `server/src/reader/rules.ts` `kgIn` (l. 433-436): `if (/\d\s*(?:lbs?|pounds?)\b/i.test(s)) return n === undefined ? undefined : Math.round(n * 0.45359237 * 1000) / 1000;` and, in the callers that `put` a weight (`:1659-1690`, `goodsLines`), cap the confidence at 0.85 when the figure was in pounds; where a cell holds both ("11,000 KGS / 24,251 LBS") take the kilograms. |
| **The test** | `server/test/zz-audit/DR/DR-06.test.ts`: `kgIn("24,251 LBS")` is about 11,000 (or undefined); the bill's `grossKg` is 11,000, absent, or in `doubt`. |
| **Basis** | research/21 §1; the conversion: 1 lb = 0.45359237 kg (international yard and pound, 1959). |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-06.test.ts` (both fail). Probe: `LBS … "grossKg":{"value":24251,"confidence":0.9}`. |
| **Confidence** | Checked. |
| **For the developer** | `server/src/reader/rules.ts:433-436`, `:1683-1685` (the labelled box; a table cell at `:1659-1682`) |
| **Screenshot** | None (no DR stand). |

## DR-07 In a column of labels, a value beside its label loses to the next label under it

| Field | |
|---|---|
| **ID** | DR-07 |
| **Severity** | Medium |
| **Section** | Reading documents |
| **Title** | A credit's "Available with" is read as "Partial shipments", sure, on Sila's own pack credits |
| **Where** | Bank → file → Documents → Letter of credit → upload → Autofill → "Available with"; then the seller's plan ("present at …") and the bank space's seller-bank line |
| **What it's about** | Many papers print fields as a table: a column of labels, the value beside each (Sila's own MT700 print: "41A · Available with · Any bank, by payment"). Forms of boxes print the label at the top of its box and the value under it; the reader tells them apart (`boxed`). |
| **What's wrong** | `everyLabeled` takes the cell under the label first when the label has no colon, the cell under starts at the label's x and the cell beside is more than three line-heights away (`boxed`, l. 320). In a label column the cell under is the next label; if Sila doesn't know it as a label ("Partial shipments", "Transhipment", "Form of credit") it is taken as the value at 0.95. Pack credits 51 and 52 (`vas-48-52.cjs`) are read `availableWith="Partial shipments"@0.95`. `creditNames` then names "Partial shipments" as the bank the credit is available with: the seller's plan reads "present at Partial shipments" (`act-words.ts:172`) and the bank space says the credit is available with it (`bank-words.ts:893`). |
| **What it threatens** | Confusion for the seller and the bank about where to present; a wrong term signed into the credit's record unless the bank notices an unmarked field. |
| **How it should be** | A label with a value beside it in the same row, and a cell under it that begins a row of the same shape (a tag or label column, then a value), is a row of a label table: the value is the one beside. A cell under that holds no figure, no value-like text and itself has a value beside it is never a value. |
| **The fix** | `server/src/reader/rules.ts` `everyLabeled` (l. 316-322): set `boxed` false when the row under has a cell beside the candidate below at the same x as `next` (`rows[r+1].cells.some((x) => Math.abs(x.x0 - next.x0) < 12)`), i.e. the rows are label/value pairs; and in `under` (l. 238) skip a cell that has a cell beside it at the value column. |
| **The test** | `server/test/zz-audit/DR/DR-07.test.ts`: pack 51's credit layout read with `availableWith` "Any bank", absent, or marked. |
| **Basis** | MT700 field 41a (SWIFT Category 7 standards); research/21 §1. |
| **How checked** | Pack sweep: `vas-48-52/51-…/02 Letter of credit.pdf [LC] … availableWith="Partial shipments"@0.95` and the same on 52. Core test: `npx vitest run test/zz-audit/DR/DR-07.test.ts` (fails). |
| **Confidence** | Checked for the credit; other label-table papers (certificates printed as label/value tables) follow the same rule: medium. |
| **For the developer** | `server/src/reader/rules.ts:238-268` (`under`), `:316-322` (`boxed`, the choice), `:1749-1754` (availableWith); `web/src/lib/sila/bank.ts:182` (`creditNames`); `web/src/lib/sila/workflow/act-words.ts:172`; `web/src/lib/sila/bank-words.ts:893` |
| **Screenshot** | None (no DR stand). |

## DR-08 A TIFF or WebP document is taken at upload, but doesn't reach the filing package or the bank's set

| Field | |
|---|---|
| **ID** | DR-08 |
| **Severity** | Medium |
| **Section** | Documents |
| **Title** | A document uploaded as TIFF or WebP is a page of details in the filing package the broker attaches in MicroClear, and a TIFF doesn't show in Chrome, Edge or Firefox |
| **Where** | Any sender → file → Documents → upload (TIFF, WebP); Broker → file → Filing package; Bank → set PDF; any party → document → original |
| **What it's about** | Uploads take PDF, PNG, JPEG, TIFF and WebP (`sniff.ts`, `api.ts:402`). Sila's PDFs (the filing package, "what the broker attaches to the declaration in MicroClear", `filing.ts`; the bank's document set) carry each document's own pages. Scanners and fax software commonly save TIFF, often several pages in one file. |
| **What's wrong** | `forPdf` carries only JPEG and PNG (`image.ts:15-16` returns `null` otherwise), so `documentPages` puts "The file of this document is an image a PDF can't carry (TIFF or WebP): open it in Sila…" in the document's place (`kit.ts:129`). The original's viewer shows an image as an `<img>` (`original.tsx:11`), which Chrome, Edge and Firefox can't draw for TIFF. The reader's OCR reads a TIFF's first page only (`engine.ts` `sharp(bytes)`, page 0). The upload screens still offer TIFF ("Use a PDF or photos (PNG, JPEG, TIFF, WebP)", `state.ts:361`). |
| **What it threatens** | Customs may get the filing package without the invoice or certificate itself, and a bank its set without the document; a party may be unable to see the document at all. Extra work, or a declaration held for the missing document. |
| **How it should be** | What Sila takes, Sila carries: TIFF and WebP converted to PNG (every page of a multi-page TIFF) for the PDFs and the viewer; or TIFF and WebP refused at upload with what to do. |
| **The fix** | `server/src/lib/image.ts` `forPdf` (l. 14): for `image/tiff` and `image/webp`, `sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS, pages: -1 })` per page `.png()` and return the pages; `server/src/pdf/kit.ts` `documentPages` (l. 101-128) to add each page; `GET /api/blobs/:sha` (`api.ts`) to serve a PNG rendition of a TIFF for `original.tsx`; `engine.ts` `engineText` to read each page (`sharp(bytes, { page: n })`). |
| **The test** | `server/test/zz-audit/DR/DR-08.test.ts`: a TIFF and a WebP admitted by `admissible` give a non-null `forPdf`. |
| **Basis** | `server/src/pdf/filing.ts:11-15` (what the filing package is for); UCP 600 Art. 14(a) (the bank examines the documents themselves). |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-08.test.ts` (`expected null not to be null`, twice). Browser support for TIFF in `<img>`: Safari only (medium: not run in a browser by DR). |
| **Confidence** | Checked for the PDFs; medium for the browsers (not run on a stand). |
| **For the developer** | `server/src/lib/image.ts:14-16`; `server/src/pdf/kit.ts:101-131`; `server/src/lib/sniff.ts:8`; `server/src/routes/api.ts:402`; `web/src/components/live/original.tsx:11`; `server/src/reader/engine.ts:252-260`; `web/src/lib/live/state.ts:361` |
| **Screenshot** | None (no DR stand). |

## DR-09 A Hijri date is read as a Gregorian day of the year 1448

| Field | |
|---|---|
| **ID** | DR-09 |
| **Severity** | Low |
| **Section** | Reading documents |
| **Title** | "1448/06/15 H (2026-11-26)" on a certificate is read as 15 June 1448, as sure |
| **Where** | Supplier / chamber → file → Documents → Certificate of origin (any certificate, halal certificate) → upload → Autofill |
| **What it's about** | Saudi and other Gulf papers may print the Hijri date, often beside the Gregorian one. Sila's dates are Gregorian. |
| **What's wrong** | `dateIn` takes the first `yyyy[-./]m[-./]d` it finds and checks it only as a Gregorian calendar day: `dateIn("1448/06/15")` is `{ s: "1448-06-15", conf: 1 }`; a certificate whose date cell reads "1448/06/15 H  (2026-11-26)" is read `date 1448-06-15 @0.95`, the Gregorian date beside it ignored. Nothing marks it. |
| **What it threatens** | A date checks then compare is centuries early: a halal certificate "issued before production" fails the halal-dates check (`engine.ts:1839`), a certificate reads as older than the goods, in part of the cases. |
| **How it should be** | A year from 1300 to 1500 (or one followed by "هـ" or "H") is a Hijri year, never read as Gregorian: the Gregorian date beside it is read, or the field is left for the sender. |
| **The fix** | `server/src/reader/rules.ts` `dateIn` (l. 404-431): skip a match whose year is below 1900 or followed by `\s*(هـ|H\b|AH\b)`, and look for the next date in the text (`/g` and loop) before giving up. |
| **The test** | `server/test/zz-audit/DR/DR-09.test.ts`: `dateIn("1448/06/15")` doesn't start with 1448; the certificate's date is 2026-11-26, absent or marked. |
| **Basis** | research/21 §1. How often Gulf certificates print Hijri dates today: uncertain. |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-09.test.ts` (both fail). |
| **Confidence** | Checked (the read); uncertain (frequency). |
| **For the developer** | `server/src/reader/rules.ts:402-431` |
| **Screenshot** | None (no DR stand). |

## DR-10 The master air waybill number on the declaration sheet is never checked against its check digit

| Field | |
|---|---|
| **ID** | DR-10 |
| **Severity** | Low |
| **Section** | Documents |
| **Title** | A mistyped master air waybill goes onto the declaration sheet unsaid, where the waybill's own number is checked |
| **Where** | Forwarder / airline → file → Documents → Air waybill / House air waybill → "Master air waybill"; Broker → declaration sheet |
| **What it's about** | An air waybill number is the airline's three-digit prefix and an eight-digit serial whose last digit is the first seven's remainder by seven. On a consolidation the declaration carries the master air waybill beside the house one (OD-79); a mistyped one won't match the airline's manifest. |
| **What's wrong** | The form's slip (`awbSlip`) is shown only beside an air waybill's own number (`entry.tsx:130`, `ctx.type === "AWB"`), and the transport references check reads only `tr.number` of an `AWB` (`engine.ts:1664`). `masterNo` is checked nowhere, yet the sheet carries it as an identifier (`filing.ts:306`). An AWB submitted with number 176-12345675 and master 176-12345670 (1234567 mod 7 is 5) gives "Air waybill 176-12345675: check digits hold". |
| **What it threatens** | A declaration keyed with a master number that matches no manifest may be held until corrected. |
| **How it should be** | The master number is checked as the waybill's own is: on the form beside its field, and by the references check. |
| **The fix** | `web/src/components/sila/entry.tsx:130`: show `awbSlip` for `r.key === "masterNo"` too; `web/src/lib/sila/engine.ts:1662-1682`: compute `badMaster` from `tr.masterNo` as `badAwb` is and add its fragment (`engine.runChecks.3` with the master number). |
| **The test** | `server/test/zz-audit/DR/DR-10.test.ts`: the references check's detail names 12345670. |
| **Basis** | IATA Resolution 600a, Attachment 'B', 2.1.3 and Appendix 'D' (unweighted modulus 7), as printed in IATA's Cargo Agent's Handbook, Resolution 801, Edition 49 (September 2026); OD-79. |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-10.test.ts` (`expected 'Air waybill 176-12345675: check digit…' to contain '12345670'`; the document keeps `masterNo`). |
| **Confidence** | Checked. |
| **For the developer** | `web/src/lib/sila/engine.ts:1662-1682`, `:3112-3115`; `web/src/components/sila/entry.tsx:130`; `web/src/lib/sila/filing.ts:306`; `web/src/lib/sila/doc-fields.ts:193` |
| **Screenshot** | None (no DR stand). |

## DR-11 A line read without its unit still shows "pcs", unmarked (reopens CR4-007)

| Field | |
|---|---|
| **ID** | DR-11 (reopens CR4-007) |
| **Severity** | Low |
| **Section** | Reading documents |
| **Title** | The server marks a missing unit, the form drops the mark: the line shows "pcs" as if read |
| **Where** | Supplier → file → Documents → Commercial invoice / Packing list → upload → Autofill → goods line → Unit |
| **What it's about** | CR4-007: a goods line read without its unit came onto the form as "pcs" with no mark. The fix made `prefill` push `lines.<i>.unit` into `doubt` (`fields.ts:269-270`). |
| **What's wrong** | The form starts each line with unit "pcs" (`entry-rules.ts` `blank`, `form-reading.ts:41`), `withReading` keeps it when nothing was read, and `autofillMarks` keeps a doubt only for fields whose value Autofill changed (`entry-rules.ts:305-308`). The unit didn't change, so the mark is dropped: `marks.doubt` is `[]`, the unit "pcs" is neither tinted as filled nor marked. |
| **What it threatens** | The unit feeds the tariff quantity on the sheet; a line in kilograms may be signed as pieces. |
| **How it should be** | A unit the reader didn't read is empty on the form, or marked. |
| **The fix** | `web/src/lib/sila/form-reading.ts:41`: `blank.unit = ""` for a line laid over from a reading, and in `withReading` set `unit: ""` when the reading has a quantity and no unit; or in `entry-rules.ts` `autofillMarks` keep the doubts whose field the reading named (`doubt.filter((k) => filled.includes(k) \|\| /^lines\.\d+\.unit$/.test(k))`). |
| **The test** | `server/test/zz-audit/DR/DR-11.test.ts`: after `withReading` and `autofillMarks`, the unit is empty or `lines.0.unit` is in the marks. |
| **Basis** | research/21 §1 ("every filled field tinted for the sender to check"); the first audit's CR4-007. |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-11.test.ts` (the server's half passes: `doubt` contains `lines.0.unit`; the form's fails). |
| **Confidence** | Checked. |
| **For the developer** | `web/src/lib/sila/form-reading.ts:39-42`; `web/src/lib/sila/entry-rules.ts:52`, `:305-308`; `web/src/components/sila/autofill.tsx:55-62`; `server/src/reader/fields.ts:269-270` |
| **Screenshot** | None (no DR stand). |

## DR-12 The AI reader the owner barred can still be switched on by a setting

| Field | |
|---|---|
| **ID** | DR-12 |
| **Severity** | Low |
| **Section** | Reading documents |
| **Title** | `READER_PROVIDER=claude` sends every uploaded document to a model and fills forms from it |
| **Where** | Server: not on a screen (configuration) |
| **What it's about** | The owner decided: "no AI reader. Sila reads documents by OCR and fixed rules only; the AI provider stays off for good" (OWNER-ANSWERS.md, OD-27, answer 5; ROADMAP R3). |
| **What's wrong** | `config.ts:100` still takes `READER_PROVIDER: z.enum(["off", "claude"])`; with it and a key, `readerFrom` returns the `claude` engine (`reader.ts:30`), which sends each document to the model (`claude.ts`) and fills the form from its answer (every type on Autofill by default, `byDefault`). It is off today on both platforms (HOSTED-SETTINGS.md); one setting turns it on. |
| **What it threatens** | A behaviour the owner barred is one environment variable away; documents would leave Sila's machines (the in-country check applies only in production to the public endpoint, `config.ts:269`). |
| **How it should be** | No setting turns on a model reader; the code path is removed or refused at start. |
| **The fix** | `server/src/config.ts:100`: `READER_PROVIDER: z.enum(["off"]).default("off")` (and drop `READER_MODEL`, `ANTHROPIC_*`, `READER_ALLOW_ABROAD`); `server/src/reader/reader.ts:30-33`: remove the `claude` branch; remove `server/src/reader/claude.ts` and the fallback in `forForm` (l. 107-110). |
| **The test** | `server/test/zz-audit/DR/DR-12.test.ts`: with `READER_PROVIDER=claude` and a key, `readerFrom(loadConfig(env)).engine` is not `"claude"` (or `loadConfig` refuses). |
| **Basis** | OWNER-ANSWERS.md (answer 5 on OD-27); docs/audit/ROADMAP.md R3. |
| **How checked** | Core test: `npx vitest run test/zz-audit/DR/DR-12.test.ts` (`expected 'claude' not to be 'claude'`). |
| **Confidence** | Checked. |
| **For the developer** | `server/src/config.ts:100-111`, `:267-270`; `server/src/reader/reader.ts:30-33`, `:107-110`; `server/src/reader/claude.ts` |
| **Screenshot** | None (no screen). |

---

## The first audit's findings in this area, on `7f1b7a95`

Confirmed fixed (re-run, not reported again):

- **CR4-005** impossible dates: `dateIn("31/02/2026")` and `dateIn("29/02/2027")` are undefined.
- **CR4-006** four decimals: `amountIn("0.0425")` is 0.0425.
- **PST-002** a decimal comma with three decimals: `amountIn("10310,840")` 10310.84, `amountIn("1250,375")` 1250.375.
- **CR11-003** a certificate's dot-thousands net weight is now marked (0.6) (`rules.ts:1840-1843`); the same figure elsewhere is DR-02.
- **CR4-002** protected PDFs refused at upload with what to do (`scan.ts` `encrypted`); **SEC-A022** polyglots and data past `%%EOF` refused.
- **DOC-004** insurance clauses read ("Institute Cargo Clauses (A)", "all risks" marked) and checked against CIF/CIP (`engine.ts:1814-1826`); **DOC-005** the on-board, flight and taking-over dates read and asked; **DOC-006** halal dates checked on the file (`engine.ts:1831-1840`); **DOC-002** customs' reviewed mark cleared by a correction (`actions.ts:1693`).
- **CR4-007** fixed on the server only: reopened as DR-11.

Still open as the first audit left them (not reported again): DOC-007 (health certificate net weight), DOC-008, DOC-009,
DOC-010 (TIR carnet), DOC-012, DOC-013, DOC-014, DOC-015, DOC-016.

## What holds (checked and right)

- **Check digits.** ISO 6346 (`engine.ts` `containerDigit`, `rules.ts` `containerOk`): letter values skip the multiples
  of 11, weights by powers of two, modulo 11 then 10; CSQU3054383 gives 3. IATA air waybill (`awbOk`, `awbSlip`, the
  references check): the serial's first seven modulo 7, against Resolution 600a Appendix 'D' (1234567 → 5). IBAN
  (ISO 13616 mod 97: GB82WEST12345698765432 and a Kuwaiti IBAN pass), LEI (ISO 17442, mod 97-10), BIC shape. A container
  or air waybill that fails is said, never sent back.
- **Uploads.** A file is what its first bytes say (PDF, PNG, JPEG, TIFF, WebP), never its name; 25 MB, said in the
  browser before sending; active content, embedded files, XFA, object-stream tricks, compression bombs, too many
  objects, damaged streams and protected PDFs refused with what to do; PNGs bounded by their header before decoding;
  the antivirus has the last word when configured; uploaders' daily budget; photos joined into one PDF.
- **The packs.** The ten pack replays (`packs-*.test.ts`, `run-packs-30oct`, `manual12-reader`, `reader-measured`)
  pass: 71 tests. Read by the reader with the OCR, the English packs (10-16, 48-52) gave no wrong sure value in
  numbers, dates, totals, line quantities, prices, weights, packages or containers except DR-05 and DR-07; the Arabic
  packs 23-47 read their invoices' lines and totals, packing lists and transport documents with no sure-wrong figure
  (fields not read were left for the sender: Arabic credits' numbers and amounts, some air waybills' weights).
- **Marks that work.** Dates that read two ways (08/10/2026) at 0.6; an air waybill failing its check digit at 0.8; an
  invoice total that disagrees with its lines at 0.85; values found by place or in prose at 0.85 or below; a line whose
  quantity × price isn't its amount at 0.6 (the Indian probe's lone line was marked so: DR-01 needs all three figures
  in lakhs).
- **Arabic.** Arabic-Indic and Persian digits and the Arabic decimal and thousands signs normalised (`text.ts:66-69`);
  figures beside Arabic words read only where the OCR sees them on the page.
