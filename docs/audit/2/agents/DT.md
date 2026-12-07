# DT: the declaration and reference data (second audit)

Agent DT, second audit of Sila. Commit audited: `7f1b7a95` (branch `sila-redesign`, 7 December 2026), checked out at
`/home/user/wt` (its head `2006f416` adds only the audit's prompt). Stand: the core rules run locally under vitest
(`cd server && npx vitest run test/zz-audit/DT/<file>`), and the database lane on `sila_test_dt`
(`TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_dt`). Keycloak was not used. No product code was
changed.

**Findings: 11.** High 2, medium 2, low 7. Every card has a proof test in `server/test/zz-audit/DT/<ID>.test.ts`; all
eleven fail on `7f1b7a95` for the reason the card gives (run of 7 December 2026: 11 files, 12 tests, 12 failed).

| ID | Severity | Section | Title |
|---|---|---|---|
| DT-01 | High | The declaration | With invoices in two currencies, the filing package and the sheet's items put every item's value under the first invoice's currency, and total it as 0 |
| DT-02 | High | The declaration | Under EXW, FCA, FAS and FOB the licensed broker can approve with the freight missing from the customs value (box 28) |
| DT-03 | Medium | The declaration | A filed declaration's duty and numbers change when the tariff or an account changes after the filing |
| DT-04 | Medium | Reference data | The regulation watcher loses a change to a text it reported once before (first audit CR2-002, still open; the watcher is now on) |
| DT-05 | Low | Reference data | The rate Sila shows as the Central Bank of Kuwait's is a five-figure mirror's inverse, not the Bank's figure |
| DT-06 | Low | The declaration | The duty boxes are not each rounded half up from the item's CIF value (a half fils lost; box 31 off by a fils beside an anti-dumping duty) |
| DT-07 | Low | The declaration | The sheet states two different box 28 totals, a fils apart |
| DT-08 | Low | The declaration | The WCO data's trade terms are the file's, while the sheet declares and values on the invoice's |
| DT-09 | Low | The declaration | The filing package's items leave out each item's producer, which the sheet and the WCO data carry |
| DT-10 | Low | The declaration | The filing package prints dinars without their fils ("153.5", "3,070") |
| DT-11 | Low | The declaration | An air file's sheet gives box 11 nothing and no reason; sea and air sheets the same for box 8 |

---

## DT-01 With invoices in two currencies, the filing package and the sheet's items put every item's value under the first invoice's currency, and total it as 0

- **ID:** DT-01
- **Severity:** High
- **Section:** The declaration
- **Title:** A file with invoices in two currencies: the filing package's items (and the declaration sheet's and the
  package page's) label every item's value with the first invoice's currency, and give the items' value total as 0.
- **Where:** Broker → file → Declaration sheet → Items (table and phone list); Broker → file → Filing package (page and
  its PDF, page "Items" / "البنود").
- **What it's about:** Box 25 of the declaration is each item's value in the foreign currency it was invoiced in, and
  boxes 26-27 that currency and its rate (Customs Instruction 19/2024's form). The broker keys each item into the customs
  system from the sheet, and attaches the filing package, which the owner set to carry the sheet's items (CR7-003). A
  file with two suppliers can carry an invoice in dollars and another in euros.
- **What's wrong:** The first audit's CR6-003 fixed this in the WCO data only (`wco.ts` reads each line's currency). The
  items tables still take the currency from the merged invoice (`docOf(st, s, "INV").currency`, the first invoice's) for
  the column header, and its total (`shipped.total`, undefined across currencies) as 0. Probe: a USD 10,000 invoice
  (fans, 1,000 at 10) and a second supplier's EUR 5,000 invoice. The PDF's items read "Value (USD) / القيمة (USD)" over
  "10,000" and "5,000", and "Total … 0"; nowhere in the items does "EUR" appear. The CIF beside each is right (KWD 3,070
  and 1,650, each at its own rate), so the euro item reads as USD 5,000 = KWD 1,650.
- **What it threatens:** A broker keying box 25/26 item by item may key the euro item as USD 5,000; customs would then
  convert it at the dollar's rate (KWD 1,535 instead of 1,650 at the rates of the probe) and the duty may be assessed on
  a wrong value (CCL Art. 57: duty is levied on the declaration's contents). The package attached to the declaration
  states a euro amount as dollars and a total of 0.
- **How it should be:** Each item states its value with its own currency ("EUR 5,000", or a currency column per item);
  the items' value total is given per currency ("USD 10,000 + EUR 5,000", as the sheet's "Invoice value" row already
  says) or left out when the items are in more than one currency; no column header names one currency over items in two.
- **The fix:** In `server/src/pdf/filing.ts` `leadPages`: drop `cur` from the value header when
  `new Set(lines.map((l) => l.currency ?? inv.currency)).size > 1`, print each item's value as
  `` `${l.currency ?? inv.currency} ${num(l.value)}` ``, and print the total from `customsValue(st, s).invoice.byCurrency`
  joined with " + " (or nothing) instead of `num(shipped?.total ?? 0)`. The same three changes in
  `web/src/app/broker/declaration/page.tsx` (phone list line 287 and total line 294; table header line 302 and total
  line 338) and `web/src/app/broker/package/page.tsx` (header line 180).
- **The test:** `server/test/zz-audit/DT/DT-01.test.ts`: the two-invoice file's filing PDF; the items section must say
  the euro item's value in euros (`/EUR\s?5,000|5,000\s?EUR/`) and carry no single-currency header "(USD)". Fails today
  (no "EUR" among the items).
- **Basis:** Customs Instruction 19/2024 (the developed GCC declaration form: box 25 foreign value, 26 currency type, 27
  rate), as `declaration-form.ts` records it; GCC Common Customs Law (CCL) Art. 47 (a detailed declaration with all
  information needed to levy the duty) and Art. 57; the owner on CR7-003 (the package is the sheet's).
- **How checked:** Local core stand, `createShipment` + two `submitDocument` (USD, then `addInvoice` and a EUR invoice),
  `filingPdf`, text read back with `pdfText`. Proof `server/test/zz-audit/DT/DT-01.test.ts`.
- **Confidence:** Checked.
- **For the developer:** `server/src/pdf/filing.ts:99`, `:102`, `:112`, `:118`; `web/src/app/broker/declaration/page.tsx:287`,
  `:294`, `:302`, `:338`, `:349`; `web/src/app/broker/package/page.tsx:180`.
- **Screenshot:** `docs/audit/2/shots/DT/DT-01-filing-package-items.png` (filing package PDF, page 5, the value column
  circled; local core stand of 7f1b7a95).

## DT-02 Under EXW, FCA, FAS and FOB the licensed broker can approve with the freight missing from the customs value (box 28)

- **ID:** DT-02
- **Severity:** High
- **Section:** The declaration
- **Title:** Under a rule where the buyer books the carriage, the freight invoice the customs value needs only flags the
  licensed broker's approval: the declaration is approved and filed with box 28 "without the freight".
- **Where:** Broker → file → Declaration sheet → Approve (licensed broker); the sheet's row "Customs value (CIF),
  approximate" (box 28).
- **What it's about:** Kuwait charges duty on the CIF value: the invoice price plus the freight, insurance and other
  charges up to the port of destination. Under EXW, FCA, FAS and FOB the price leaves the freight out, so the buyer's
  forwarder's freight invoice supplies it. Sila asks the forwarder for it "before the declaration" (catalog.ts rule
  T-FREIGHT). The owner set what stops the approval (batch 3, Q1): a full ban, an empty box the declaration needs, a
  document whose figures are on the sheet out for correction; only a certificate or permit not yet in warns.
- **What's wrong:** `approveBlockers` treats every document not in `SHEET_TYPES` (`INV, PL, COO, DO, PRE, WEIGHT` and the
  transport documents) as "a certificate or permit" that only flags (`procedure.ts:306`). The freight invoice fills box
  28, but is not in the list. Seed SF-26-0409 (air, FCA Hamburg), prepared by the licensed broker p-khalid: the value's
  freight is `owed`, the sheet's box 28 reads "KWD 19,641.600 without the freight", and the one blocker on the FREIGHT
  row is a flag (`refusals` of it: 0), while the missing air waybill refuses. `approveDeclaration` takes flags
  (`needNone`), so the declaration is approved and its rates kept on a value without the freight.
- **What it threatens:** A declaration filed on the FOB or FCA value understates the customs value and Sila's duty
  estimate; customs may add the freight on audit and may treat the understatement as a violation (CCL Arts. 139-160;
  the fine itself is customs' to decide). The importer is told the estimate with no freight in it.
- **How it should be:** While the customs value owes the freight (`customsValue(st, s).freight.state === "owed"`, i.e.
  the rule leaves it out and no freight invoice is in), the licensed broker's approval is held on the FREIGHT row, with
  the reason; once the freight invoice is in, the approval goes ahead. Insurance the buyer chose not to take stays a
  flag (no premium to add).
- **The fix:** In `web/src/lib/sila/procedure.ts` `approveBlockers`, line 306, change
  `const optional = optionalAsked(s, it.rule) || !SHEET_TYPES.includes(it.type);` to
  `const optional = optionalAsked(s, it.rule) || (!SHEET_TYPES.includes(it.type) && !(it.type === "FREIGHT" && valuationUses(st, s, "FREIGHT")));`
  (import `valuationUses` from `./value`), so a missing freight invoice the value uses holds the approval like a
  missing packing list does. Update the comment at lines 303-304 (the freight invoice fills box 28).
- **The test:** `server/test/zz-audit/DT/DT-02.test.ts`: SF-26-0409 prepared; at least one blocker on the FREIGHT row
  must be a refusal. Fails today (0 refusals).
- **Basis:** GCC CCL Rules of Implementation, I. Value, Art. 1(I)(5): "Freight, insurance and other relevant charges
  shall be added up to the customs value of the imported goods until arrival to the port of destination in the GCC
  States" (GCC Secretariat's English reference text, in Sila's corpus `web/public/law/gcc-ccl.json`; in force in
  Kuwait by Law 10/2003); Incoterms 2020 A4/B4 (under E and F rules the buyer contracts the carriage); the owner's
  approval stops (OWNER-ANSWERS batch 3, Q1; OD-05).
- **How checked:** Seed SF-26-0409 in the sandbox seed, `COMMANDS.prepareDeclaration` as p-khalid, `approveBlockers`,
  `refusals`, `customsValue`, `sheetRows`. Proof `server/test/zz-audit/DT/DT-02.test.ts`.
- **Confidence:** Checked (the code path). The size of a fine for undervaluation is not stated: customs decides it.
- **For the developer:** `web/src/lib/sila/procedure.ts:49` (`SHEET_TYPES`), `:303-306`; `web/src/lib/sila/value.ts:47`
  (`valuationUses`, the rule to reuse); `web/src/lib/sila/actions.ts:6736` (`approveDeclaration` takes flags, `needNone`).
- **Screenshot:** none taken (no web stand in this agent's lane); the screen is the broker's declaration sheet, box 28
  row "without the freight" and the approve button enabled.

## DT-03 A filed declaration's duty and numbers change when the tariff or an account changes after the filing

- **ID:** DT-03
- **Severity:** Medium
- **Section:** The declaration
- **Title:** After the filing, the declaration sheet, its duty estimate and the parties' numbers on it are worked out
  again from today's tariff and accounts: a later tariff version triples a filed file's duty.
- **Where:** Broker, importer and customs → a filed file → Declaration sheet (boxes 12, 29, 31, 39, 43, 48), the filing
  package made again, the WCO data.
- **What it's about:** Once the broker files the declaration in the customs system, the owner set that nothing on the
  file changes (DOC-001: "after filing, nothing on the file changes"). Sila keeps the exchange rates on the declaration
  at approval and at filing (audit DAT-06), so its figures don't move with a later table.
- **What's wrong:** Only the rates are kept. Every other figure is read live when the sheet is read: the tariff line
  (`tariff.ts:1027` `lineOf(l.hs)` in `dutyLine`), and the importer's CR, customs code and the broker's licence
  (`filing.ts:285`, `:288`, `:292`, from `st.orgs`). Seed SF-26-0377 (filed; fridges 841810000000 and 841830000000 at
  5%): duty KWD 1,125.155. A tariff version with those lines at 15% (`setTariff`, as an import of a new
  `kw-tariff.json` would do): the filed sheet's duty reads KWD 3,375.465. The importer's customs code changed on its
  account: box 43 of the filed sheet changes with it.
- **What it threatens:** The record Sila keeps of what was filed no longer shows what was filed: a later read (the
  importer, customs' look-up, a post-clearance question, the filing package made again) shows a duty and numbers the
  declaration never had. A party may act on the wrong figure (a duty payment request compared with Sila's estimate,
  `dutyGap`, flags a difference that isn't one).
- **How it should be:** At filing, Sila keeps on the declaration everything its sheet reads that can change outside the
  file: each item's tariff line as it stood (rate, unit, agencies, prohibition), and the parties' numbers (importer's CR,
  customs code, import licence; broker's licence). A filed sheet reads them from the declaration, as it reads its rates.
- **The fix:** Extend the kept-rates mechanism: in `web/src/lib/sila/actions.ts` `keptRatesNow` (line 6750, used by
  `approveDeclaration` and `recordFiled`) also keep `lines: Object.fromEntries(goodsLines(st, s).map((l) => [l.hs, lineOf(l.hs)]))`
  and `parties: { cr, customsCode, importLicence, brokerLicence }`; in `web/src/lib/sila/tariff.ts` let `atRates(r, fn)`
  also swap a kept-lines table that `lineOf` reads first while `fn` runs; in `filing.ts` `sheetRowsNow` read the four
  numbers from `s.declaration.parties` when present. Add the two fields to `Shipment["declaration"]` in `types.ts`.
- **The test:** `server/test/zz-audit/DT/DT-03.test.ts`: SF-26-0377, a new tariff at 15% and a new customs code; the
  filed duty must stay KWD 1,125.155 and box 43 its filed value. Fails today (KWD 3,375.465).
- **Basis:** The owner, DOC-001 (OWNER-ANSWERS, batch 1, Q3: "after filing, nothing on the file changes"); CCL Art. 49
  (the declaration's contents may not be modified after registration).
- **How checked:** Sandbox seed, `sheetDuty`, `sheetRows`, `setTariff` with a copy of `kw-tariff.json` whose two lines
  read 15%. Proof `server/test/zz-audit/DT/DT-03.test.ts`.
- **Confidence:** Checked.
- **For the developer:** `web/src/lib/sila/tariff.ts:997-1003` (`atRates` swaps rates only), `:1027`;
  `web/src/lib/sila/actions.ts:6750`; `web/src/lib/sila/filing.ts:285`, `:288`, `:292`, `:572-586`.
- **Screenshot:** none (core test); the screen is any party's view of a filed file's declaration sheet.

## DT-04 The regulation watcher loses a change to a text it reported once before (first audit CR2-002, still open; the watcher is now on)

- **ID:** DT-04 (reopens CR2-002)
- **Severity:** Medium
- **Section:** Reference data
- **Title:** A page that changes back and then forward again (a ban notice added, lifted, added again) is recorded as
  changed, but the second change to the same text never reaches Sila's reviewer.
- **Where:** Server: not on a screen (the reviewer's regulation changes list shows one change fewer).
- **What it's about:** The regulation watcher reads the government pages Sila's rules rest on each week and sends each
  change to Sila's reviewer, who decides what it means for the rules (ADR 0016). The owner has it on at launch (OD-29,
  batch 3, Q5). The first audit found the loss (CR2-002); it is not on the roadmap and the code is unchanged.
- **What's wrong:** `checkSources` runs `regulationChanged` under the idempotency key `reg:<source>:<digest of the new
  text>` (`watch.ts:145`). The command log answers a key it holds with its first result. Four forced reads of one page,
  A, B, A, B: the watcher reports the page changed at reads 2, 3 and 4 (`[0, 1, 1, 1]`), but `reg_changes` holds
  `[0, 1, 2, 2]` rows after each: the fourth change (back to B) is a replay, with no row and no notice.
- **What it threatens:** A measure re-imposed with the same wording as before (a ban that comes back, a list that shows
  a decision again) may pass unseen by Sila's reviewer, against the principle that every flow leaves verified data and
  that a change reaches everyone it concerns.
- **How it should be:** Every change the watcher finds reaches the reviewer: A, B, A, B is three changes.
- **The fix:** In `server/src/regulation/watch.ts` `checkSources`, key the command by the change, not its destination:
  `` `reg:${s.id}:${was.sha256}:${digest}:${was.changed_at ?? was.checked_at}` `` (the previous digest and the time it
  was read), keeping the `reg_sources` update after it as now.
- **The test:** `server/test/zz-audit/DT/DT-04.test.ts` (database lane): four reads A, B, A, B must leave
  `[0, 1, 2, 3]` rows in `reg_changes`. Fails today (`[0, 1, 2, 2]`).
- **Basis:** ADR 0016 (the watcher sends each change to Sila's reviewer); the owner's switch decision OD-29 (on at
  launch); first audit CR2-002.
- **How checked:** `TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_dt npx vitest run
  test/zz-audit/DT/DT-04.test.ts`, a fake source and getter. Proof as named.
- **Confidence:** Checked.
- **For the developer:** `server/src/regulation/watch.ts:145`.
- **Screenshot:** none (server).

## DT-05 The rate Sila shows as the Central Bank of Kuwait's is a five-figure mirror's inverse, not the Bank's figure

- **ID:** DT-05
- **Severity:** Low
- **Section:** Reference data
- **Title:** The exchange rates the sheet names as the Central Bank of Kuwait's (boxes 26-27) are worked out from a
  mirror that rounds each rate to about five significant figures, so they differ from the Bank's published figure.
- **Where:** Broker → file → Declaration sheet → "Currency" row (boxes 26, 27): "USD · 1 USD = 0.309502 KWD (Central
  Bank of Kuwait (CBK), …)"; every dinar figure converted from a foreign currency.
- **What it's about:** Sila converts invoice amounts with the Central Bank of Kuwait's daily table and says so on the
  sheet. The Bank publishes each currency in fils per unit (3 December 2026: US dollar 309.500, euro 334.755, pound
  sterling 401.174, yen 1.9246, Saudi riyal 82.533).
- **What's wrong:** `fx.ts` reads Frankfurter's mirror (provider CBKKW) in units per dinar and stores `1 / x.rate`
  (`fx.ts:26`). The mirror rounds: on 3 December 2026 it gives USD 3.231, EUR 2.9873, GBP 2.4927, JPY 519.59, SAR
  12.1164. Sila's rates are then USD 0.309502 (Bank: 0.309500), EUR 0.334751 (0.334755), GBP 0.401171 (0.401174), JPY
  0.00192459 (0.0019246), SAR 0.0825328 (0.082533). A four-figure quote (USD 3.231) leaves the dollar's rate uncertain
  by up to about ±0.015%.
- **What it threatens:** Small differences in every converted figure (on a USD 1,000,000 invoice, up to about KWD 46 of
  CIF and KWD 2.3 of duty at 5%), under a label that says they are the Bank's. A broker keying box 27 from the sheet
  keys a rate that isn't the Bank's.
- **How it should be:** The rate shown and used is the Bank's own figure for the day (fils per unit, divided by 1,000),
  or, if a mirror is used, the sheet says the rate is approximate and from the mirror.
- **The fix:** In `server/src/reference/fx.ts` `refreshRates`, read the Bank's own table (its "Foreign Currencies
  Exchange Rates" export, cbk.gov.kw, XML or Excel, fils per unit) and store `kwd = fils / 1000`; keep the mirror only
  as a fallback, then with `source` naming it so that `filing.ts` `rates` doesn't call it the Central Bank's.
- **The test:** `server/test/zz-audit/DT/DT-05.test.ts` (database lane): `refreshRates` with the mirror's rows of
  3 December 2026; `toKwd(1, c)` must equal the Bank's figure for USD, EUR, GBP, JPY and SAR. Fails today (USD 0.309502).
- **Basis:** The Central Bank of Kuwait, Foreign Currencies Exchange Rates (cbk.gov.kw, 3 December 2026, read 7 December
  2026); Frankfurter `v2/rates?base=KWD&providers=cbkkw&date=2026-12-03` (read 7 December 2026).
- **How checked:** Both sources read on 7 December 2026; the database lane on `sila_test_dt`. Proof as named.
- **Confidence:** Checked.
- **For the developer:** `server/src/reference/fx.ts:19`, `:26`; `web/src/lib/sila/tariff.ts:982-986`;
  `web/src/lib/sila/filing.ts:245-253`.
- **Screenshot:** none (core and database tests).

## DT-06 The duty boxes are not each rounded half up from the item's CIF value

- **ID:** DT-06 (the class of first audit CR7-005, DEF-002: money to its smallest unit; one site left)
- **Severity:** Low
- **Section:** The declaration
- **Title:** A half fils of duty is lost on some amounts, and box 31 (customs duty) is off by a fils where an
  anti-dumping duty falls on the same item.
- **Where:** Broker → file → Declaration sheet → Items (boxes 31, 37B) and "Duty, Sila's estimate" (48); the filing
  package; the WCO data.
- **What it's about:** Each item's duties are a rate of its CIF value in dinars (box 28): the customs duty (box 29 rate,
  box 31 amount) and an anti-dumping duty apart (box 37B). Dinars are counted to the fils (three decimals). The code's
  own money rule is half up, read at twelve significant digits (`format.ts` `roundTo`, audit CR1-004, CR7-005, DEF-002).
- **What's wrong:** (1) `tariff.ts` `dutyLine` (`:1043`), `dutyEstimate` (`:1066`), `filing.ts` `sheetDutyNow` (`fils`,
  `:126`, `:133`) and `value.ts` `round3` (`:53`) round with a bare `Math.round(x * 1000) / 1000`, which a binary
  fraction pushes under the half: KWD 1.130 at 5% is 0.0565, half up 0.057, Sila 0.056 (a sweep of KWD 0.001 to 2,000 at
  5%: 7,672 of 2,000,000 values, about 1 in 260). (2) Box 31 is the item's total duty less its anti-dumping duty, each
  rounded first (`filing.ts:135`): CIF KWD 3,070.014 on ceramic tiles 690722000000 from China (5% and 76% under Customs
  Instruction 22/2025): 5% is 153.5007, so 153.501; Sila's box 31 is 2,486.711 − 2,333.211 = 153.500.
- **What it threatens:** A fils of difference from customs' own figure on some items; the duty payment request and
  Sila's estimate then differ by a fils.
- **How it should be:** Each item's box 28 rounded half up to the fils, then box 31 = half up (box 28 × rate), box 37B =
  half up (box 28 × anti-dumping rate), each on its own; box 48 the sum of the boxes 31, box 48C of the boxes 37B.
- **The fix:** In `web/src/lib/sila/filing.ts` `sheetDutyNow`, compute `cifKwd = roundTo("KWD", value * up * share)`,
  `dutyKwd = roundTo("KWD", cifKwd * x.rate / 100)`, `antiDumpingKwd = roundTo("KWD", cifKwd * ad / 100)`,
  `kwd = dutyKwd + antiDumpingKwd`; in `tariff.ts` `dutyLine` and `dutyEstimate`, and `value.ts` `round3`, use
  `roundTo(HOME.currency.code, …)` instead of `Math.round(x * 1000) / 1000`.
- **The test:** `server/test/zz-audit/DT/DT-06.test.ts`: `dutyEstimate` on a KWD 1.130 line at 5% is 0.057; the tiles at
  CIF KWD 3,070.014 give box 31 = 153.501 and box 37B = `roundTo("KWD", 3070.014 × 0.76)`. Both fail today (0.056;
  153.5).
- **Basis:** Sila's own money rule (`format.ts:139-144`, first audit CR1-004, CR7-005, DEF-002); Customs Instruction
  19/2024's boxes 28, 29, 31, 37B. The rounding rule customs' system applies is not published: uncertain beyond the
  code's own rule.
- **How checked:** Core test; a node sweep of every fils from 0.001 to 2,000.000 at 5% against integer half-up.
- **Confidence:** Checked against the code's rule; customs' own rounding: uncertain.
- **For the developer:** `web/src/lib/sila/tariff.ts:1043`, `:1066`; `web/src/lib/sila/filing.ts:126`, `:133`, `:135`,
  `:138-140`; `web/src/lib/sila/value.ts:53`.
- **Screenshot:** none (core test).

## DT-07 The sheet states two different box 28 totals, a fils apart

- **ID:** DT-07
- **Severity:** Low
- **Section:** The declaration
- **Title:** The value row's "Customs value (CIF)" (box 28) and the items' box 28 total differ by a fils on the same
  sheet.
- **Where:** Broker → file → Declaration sheet → "Value and duty" row "Customs value (CIF), approximate" against the
  Items total; the filing package (the same two places).
- **What it's about:** Box 28 is the CIF value in dinars; the sheet shows it for the declaration and for each item, and
  the items add up to the declaration's.
- **What's wrong:** The value row comes from `value.ts` `customsValue` (the invoice's total converted, then rounded; the
  freight and insurance each converted and rounded), the items' total from `filing.ts` `sheetDutyNow` (each item
  converted and rounded, then added). Three USD lines (1,235.567, 89.99, 0.333) CIF Shuwaikh at USD 0.30675: the value
  row says KWD 406.717, the items' total 406.716. In the hand calculation below, 6 of 48 files with a freight invoice
  showed the same one-fils split.
- **What it threatens:** A broker sees two figures for one box and may key either; small, but the sheet contradicts
  itself.
- **How it should be:** One box 28 figure: the sum of the items' box 28 values, on the value row and under the items.
- **The fix:** In `web/src/lib/sila/filing.ts` `sheetRowsNow` (line 347), state the value row's figure from
  `est.cifKwd` when the items are rated (`est.each.length && est.rated`), falling back to `v.kwd`; the PDF and the page
  read the row.
- **The test:** `server/test/zz-audit/DT/DT-07.test.ts`: `sheetDuty(...).cifKwd` equals `customsValue(...).kwd` (both
  406.717). Fails today (406.716).
- **Basis:** Customs Instruction 19/2024 (box 28, per item and in total); internal consistency of the sheet.
- **How checked:** Core test, `createShipment` + `submitDocument`.
- **Confidence:** Checked.
- **For the developer:** `web/src/lib/sila/filing.ts:135`, `:140`, `:347`; `web/src/lib/sila/value.ts:75-76`, `:92`.
- **Screenshot:** none (core test).

## DT-08 The WCO data's trade terms are the file's, while the sheet declares and values on the invoice's

- **ID:** DT-08
- **Severity:** Low
- **Section:** The declaration
- **Title:** Where the supplier invoices on another Incoterms rule than the file was opened on, the WCO declaration data
  states the file's rule, while the sheet states and values on the invoice's.
- **Where:** Broker → file → Declaration sheet → "Declaration data (WCO)" download; Customs → pre-arrival file → the
  same data.
- **What it's about:** The terms of delivery decide what the customs value adds (freight, insurance). Sila's sheet and
  its customs value take the invoice's rule, the file's only where the invoice states none (`filing.ts:334`,
  `value.ts:61`). An invoice on another rule only flags (open.ts: only a full ban holds the approval).
- **What's wrong:** `wco.ts:101` builds `TradeTerms` from `s.incoterm`. A file opened "CIF Shuwaikh" whose invoice says
  "CFR Shuwaikh": the sheet's "Terms of delivery" reads CFR Shuwaikh and the value is worked on CFR; the WCO data says
  `{ ConditionCode: "CIF", LocationName: "Shuwaikh" }`.
- **What it threatens:** A system or officer taking in the WCO data reads CIF (insurance in the price) for goods whose
  value Sila worked on CFR; the data contradicts the sheet it is meant to carry.
- **How it should be:** The WCO data's trade terms are the sheet's: the invoice's rule and place, the file's where the
  invoice states none.
- **The fix:** In `web/src/lib/sila/wco.ts` `wcoDataset`, line 101:
  `const terms = incotermOf(inv?.incoterm).rule ? inv!.incoterm! : s.incoterm;` then
  `TradeTerms: { ConditionCode: incotermOf(terms).rule || terms.split(" ")[0], LocationName: incotermOf(terms).place }`
  (import `incotermOf` from `./incoterms`).
- **The test:** `server/test/zz-audit/DT/DT-08.test.ts`: the CIF file with a CFR invoice; WCO `TradeTerms` must be
  `{ ConditionCode: "CFR", LocationName: "Shuwaikh" }`. Fails today ("CIF").
- **Basis:** WCO Data Model, goods declaration (TradeTerms); Incoterms 2020 (CIF A5 insurance by the seller, CFR none);
  the sheet's own rule.
- **How checked:** Core test.
- **Confidence:** Checked.
- **For the developer:** `web/src/lib/sila/wco.ts:101`.
- **Screenshot:** none (data file).

## DT-09 The filing package's items leave out each item's producer, which the sheet and the WCO data carry

- **ID:** DT-09 (first audit LKW-017's fix, one place left; CR7-003's rule that the package's items are the sheet's)
- **Severity:** Low
- **Section:** The declaration
- **Title:** The producer of each item is on the declaration sheet and in the WCO data, but not in the filing package's
  items.
- **Where:** Broker → file → Filing package (PDF, page "Items").
- **What it's about:** The customs system asks the producing company of each item (Customs Instruction 143/2017, first
  audit LKW-017, fixed on the sheet and in the WCO data by commit 4f94c6a1). The owner set the package's items to be the
  sheet's (CR7-003).
- **What's wrong:** `server/src/pdf/filing.ts` `leadPages` prints description, code, origin, packages, quantity,
  weights, value, CIF, rate and duty; no producer. A maker's own fans: the sheet names "Ningbo Everbright Lighting Co.,
  Ltd." as producer (`producerOf`); the PDF's items section doesn't contain it.
- **What it threatens:** Customs' copy of the package lacks a field the sheet gives the broker; a reader of the package
  can't see whose goods each item is, or that it was not stated.
- **How it should be:** Each item in the package names its producer, or "not stated: ask the supplier", as the sheet
  does.
- **The fix:** In `server/src/pdf/filing.ts` `leadPages`, after `const packed = …` add `const producer = producerOf(st, s);`
  and print under each item's description (line 109) `t2(...)` of `producer(l, i)` or the sheet's
  `DECLARATION_UI.producerNotStated` words.
- **The test:** `server/test/zz-audit/DT/DT-09.test.ts`: the filing PDF's items section contains the producer
  `producerOf` names. Fails today.
- **Basis:** Customs Instruction 143/2017 (as LKW-017 records it); the owner on CR7-003.
- **How checked:** Core test, `filingPdf` and `pdfText`.
- **Confidence:** Checked (the instruction itself was not re-read: its effect is as LKW-017 and commit 4f94c6a1 record).
- **For the developer:** `server/src/pdf/filing.ts:105-115`.
- **Screenshot:** `docs/audit/2/shots/DT/DT-09-filing-package-no-producer.png`.

## DT-10 The filing package prints dinars without their fils

- **ID:** DT-10 (the class of the first audit's three-decimal dinar findings, CR7-005, DEF-002)
- **Severity:** Low
- **Section:** The declaration
- **Title:** The filing package's items print box 28 and 31 figures, their totals and the anti-dumping lines with
  trailing zeros dropped: "153.5", "3,070", "236".
- **Where:** Broker → file → Filing package (PDF, page "Items", and the anti-dumping lines under it).
- **What it's about:** Dinar amounts are stated to the fils, three decimals; the sheet on screen does so
  (`fmtFilsNum`).
- **What's wrong:** `server/src/pdf/filing.ts:22` `num` uses `maximumFractionDigits: 3` with no minimum, for weights and
  dinars alike: KWD 153.500 prints "153.5", 3,070.000 prints "3,070", 82.500 "82.5".
- **What it threatens:** A reader may take "153.5" for a figure in another unit or with lost precision; the package
  differs from the sheet's "153.500".
- **How it should be:** Every dinar figure in the package with three decimals ("153.500", "3,070.000"); weights and
  counts as now.
- **The fix:** In `server/src/pdf/filing.ts` add `const fils = (x: number) => x.toLocaleString("en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 3 });`
  and use it instead of `num` for `est.each[i].cifKwd`, `dutyKwd`, `est.cifKwd`, `est.dutyKwd`, `est.antiDumpingKwd` and
  `e.antiDumpingKwd` (lines 113, 114, 119, 120, 126, 127).
- **The test:** `server/test/zz-audit/DT/DT-10.test.ts`: the items section of the PDF contains "153.500" and "3,070.000".
  Fails today.
- **Basis:** Sila's money rule (three-decimal dinars, ROADMAP definition of done 4; `HOME.currency.decimals = 3`).
- **How checked:** Core test, `filingPdf` and `pdfText`.
- **Confidence:** Checked.
- **For the developer:** `server/src/pdf/filing.ts:22`, `:113-114`, `:119-120`, `:126-128`.
- **Screenshot:** `docs/audit/2/shots/DT/DT-10-filing-package-dinars.png`.

## DT-11 An air file's sheet gives box 11 nothing and no reason; sea and air sheets the same for box 8

- **ID:** DT-11
- **Severity:** Low
- **Section:** The declaration
- **Title:** The sheet accounts for every box only across modes: an air file's sheet has no value and no reason for box 11
  (Carrier's name), and no sea or air sheet has either for box 8 (Carrier / captain / driver).
- **Where:** Broker → air file → Declaration sheet → Transport; Broker → sea file → Declaration sheet → Transport.
- **What it's about:** The sheet promises that every box of the form is either on it or left out with its reason
  (`declaration-form.ts` `NOT_ON_SHEET`, research/24 §5). Box 11 takes the vessel by sea and the road carrier by land;
  box 8 the truck's plate by land.
- **What's wrong:** `filing.ts:299` gives box 11 by land, `:303` boxes 11 and 14 by sea, only 14 by air, and box 8 only
  by land; `NOT_ON_SHEET` has no entry for 8 or 11. Seed SF-26-0398 (air; its air waybill 229-41877301, flight KU 382,
  the prefix 229 being the issuing airline's): its sheet's boxes include neither 11 nor 8, and nothing says why. The
  existing guard (`declaration-boxes.test.ts`) unions a sea file's boxes with a land file's, so it doesn't see it.
- **What it threatens:** The broker keying an air declaration finds no value for box 11 and no reason, and may leave it
  empty or guess.
- **How it should be:** Per mode, each box is on the sheet or carries its reason: by air box 11 the airline (the air
  waybill's issuing carrier, by its name or its prefix) or "not held"; by sea and air box 8 "not held" (the master's
  name) or the value where Sila has it.
- **The fix:** In `web/src/lib/sila/declaration-form.ts` add `NOT_ON_SHEET_BY_MODE: Record<Mode, Partial<Record<FormBox, NotFilled>>> = { sea: { "8": "notHeld" }, air: { "8": "notHeld" }, land: {} }`
  and read it with `NOT_ON_SHEET` wherever a box's reason is said; in `filing.ts` `sheetRowsNow` add for air a row
  `{ k: "Carrier", v: L(tr.issuingBody) or the airline of the waybill's prefix, from: tr, box: ["11"] }`. Make
  `declaration-boxes.test.ts` check each mode's sheet on its own.
- **The test:** `server/test/zz-audit/DT/DT-11.test.ts`: on SF-26-0398 box 11 and box 8, and on SF-26-0377 box 8, are on
  the sheet or have a reason. Fails today (air box 11).
- **Basis:** Customs Instruction 19/2024's form, boxes 8 and 11, as `declaration-form.ts` labels them; the sheet's own
  contract (`NOT_ON_SHEET`). The specimen's legend for each box is not published (research/24 §5): what box 11 holds by
  air is read from its label: uncertain.
- **How checked:** Core test on the sandbox seed.
- **Confidence:** Medium (the gap is checked; the content box 11 expects by air rests on its label only).
- **For the developer:** `web/src/lib/sila/filing.ts:299`, `:303`; `web/src/lib/sila/declaration-form.ts:35-62`;
  `server/test/declaration-boxes.test.ts` ("accounts for every box").
- **Screenshot:** none (core test).

---

## The declaration, box by box

The boxes of the developed GCC declaration (Customs Instruction 19/2024), in the order the form numbers them, as the
broker keys them into MicroClear from the sheet (`declaration-form.ts`, `filing.ts` `sheetRows`, the filing package and
`wco.ts`). Labels are Sila's (`msg-catalogue.ts` `declForm.box`); the specimen itself is not in the repository, so
where a label's meaning decides the verdict it says "label only".

| Box | Label | What Sila gives (sheet / package / WCO) | Verdict | Finding |
|---|---|---|---|---|
| 1, 2 | Declaration no., date | Not on the sheet: MicroClear's | Right | |
| 3 | Declaration type | "Import for home use" (the only regime carried) | Right for home use; code list unpublished | (LKW-003, LKW-010) |
| 4 | Port type | The customs post's name (Shuwaikh Port…); WCO office by UN/LOCODE | Label only: whether a post name or a type code is meant is not published | |
| 5 | Delivery order no. | The DO's number (sea, air); by land the pre-clearance reference, no box | Right; approval waits for the DO (OD-01, OD-06) | |
| 6 | Importer / exporter | The importer's name | Right | |
| 7, 10, 16 | Net, gross, packages | Totals from the packing list, else the invoice, else the weight certificate (bulk) | Right | |
| 8 | Carrier / captain / driver | Land: the truck's plate; sea, air: nothing, no reason | Wrong (sea, air) | DT-11 |
| 9 | (intercessor) | Not on the sheet: content unpublished | Right | |
| 11 | Carrier's name | Sea: the vessel; land: the road carrier; air: nothing, no reason | Wrong (air) | DT-11 |
| 12 | Commercial reg. no. | The importer's CR | Right; read live after filing | DT-03 |
| 12A | (tax number) | Not held: Kuwait has no VAT | Right | |
| 13 | (volume) | Not held | Right (only Sila-made bills hold a volume) | |
| 14 | Voyage / flight no. | Vessel and voyage; flight | Right | |
| 15 | (export or transit only) | Not on the sheet; "Country of export" shown with no box | Label only | |
| 17 | B/L or AWB / manifest | The transport document's number; the master air waybill beside a house one (OD-79) | Right | |
| 18, 20 | Ports of loading, discharge | From the transport document, with UN/LOCODE | Right | |
| 19 | Marks and numbers | From the packing list, else the invoice | Right | |
| 21 | (unknown) | Not on the sheet: content unpublished | Right | |
| 22 | H.S. code | Each item's 12-digit code; approval held on a shorter one | Right | |
| 23 | Goods description | Each item's description | Right | |
| 24 | Origin | Each item's origin; the header names several where they differ | Right | |
| 25 | Foreign value | Each item's value | Wrong label with invoices in two currencies | DT-01 |
| 26, 27 | Currency, rate | Each currency and its rate, with the source and day | Rate not the Bank's own figure | DT-05 |
| 28 | CIF local value | Per item and in total, worked as the hand calculation below confirms | Wrong under E/F rules without the freight invoice; total stated twice | DT-02, DT-07 |
| 29 | Duty rate | The tariff line's rate; 0% GCC / GAFTA where the claim is met | Right | |
| 30 | (income type) | Not on the sheet: code list unpublished | Right | |
| 31 | Total duty in local currency | Each item's customs duty | Right to the fils in 46 of 48 hand checks; a fils off in the cases of DT-06; changes after filing | DT-06, DT-03 |
| 32, 33 | Packages: quantity, type | Per item | Right | |
| 34, 35 | Item quantity, unit | In the tariff's unit (Rec. 20 code in the WCO data) | Right | |
| 36, 37 | Net, gross per item | Per item, matched to the packing list by code and goods | Right | |
| 37A, 37B | Anti-dumping bulletin, duty | The TSAIP bulletin where held, the instruction named; the duty apart | Right (37B a fils off in DT-06's case) | DT-06 |
| 38, 39 | Clearing agent, licence no. | The brokerage and its licence | Right; read live after filing | DT-03 |
| 40, 41 | (agencies' releases) | Not on the sheet: customs' system | Right | |
| 42 | (exemption code) | Not on the sheet: code list unpublished; the exemption and its body's reference are | Right | |
| 43 | Unified customs code | The importer's customs code | Right; read live after filing | DT-03 |
| 44 | (AEO code) | Not held | Right | (LKW-014) |
| 45 | Other remarks | The Sila file number | Right | |
| 46, 47 | (export; customs) | Not on the sheet | Right | |
| 48 | Total duty | The customs duty, Sila's estimate | Right as estimate; changes after filing | DT-03, DT-06 |
| 48A, 48B | VAT, excise | Shown empty, never computed (Kuwait levies neither) | Right | |
| 48C | Anti-dumping | The total anti-dumping duty | Right | |
| 49-59 | Charges, totals, payment | Not on the sheet: customs' and eServices' | Right | |

## What holds (good things)

- **The duty by hand.** 48 files built through the commands (createShipment, the supplier's invoice, the forwarder's
  freight invoice under E and F rules), 144 lines: 8 tariff lines (0%, 5%, 100% tobacco, the 42% anti-dumping duty on
  rocker switches 853650900001, the 76% on ceramic tiles 690722000000), 6 currencies (USD, EUR, CNY, JPY, KWD, SAR) at
  CBK-style rates, 6 Incoterms rules (CIF, CFR, DAP with the freight in the price; FOB, FCA, EXW with the freight
  invoice added). Against a hand calculation (CIF = invoice + freight where the rule leaves it out, converted; each
  line's duty = its share of the CIF × (rate + anti-dumping rate), rounded to the fils): the CIF matched to the fils in
  42 of 48 and within one fils in all 48 (the six split as DT-07 says); the duty matched to the fils in 46 of 48 and
  within one fils in all (the two on generated values sitting on a half fils, DT-06). The anti-dumping duty apart
  (37B) and the customs duty (31) added up to the line's duty in every case.
- **Kuwait's 2026 holidays** in `home.ts` match the Central Bank of Kuwait's announced closures (cbk.gov.kw
  announcements, and NBK's and Boursa Kuwait's lists): 1 January; 18 January (Isra and Mi'raj in lieu); 25-26 February;
  19, 22, 23 March (Eid al-Fitr, closed 19-23); 26, 27, 28 and 31 May (Arafat and Eid al-Adha, closed 26-31); 16 June;
  27 August. The weekend is Friday and Saturday. 2027's Hijri holidays are not yet announced and, as OD-47 decided, are
  added on announcement.
- **Ports:** the four ports' UN/LOCODEs are right against UNECE's Kuwait list (KWSWK Shuwaikh, KWSAA Shuaiba, KWDOH
  Doha, KWKWI Kuwait); the land posts (Nuwaiseeb, Salmi facing Saudi Arabia; Abdali facing Iraq) carry none, and none of
  UNECE's Kuwaiti entries is one of those posts.
- **WCO code lists:** UN/EDIFACT 1001 document codes (380 invoice, 271 packing list, 861 certificate of origin, 705 bill
  of lading, 710 sea waybill, 740 air waybill, 730 road consignment note, 830 export declaration, 911 import licence,
  851, 852, 853 certificates), Rec. 19 mode codes (1 sea, 3 road, 4 air) and Rec. 20 units (KGM, C62, LTR, MTR, MTK, MTQ,
  PR, CTM, T3, MWH) are the lists' own codes.
- **The tariff file:** 13,467 lines, all 12 digits; rates 0%, 5% and 100% only (46 lines at 100%, tobacco and nicotine;
  the four nicotine cartridge and liquid lines estimated at 5% under Customs Instruction 101/2022, as the code records
  it, not re-read at source); 11 units; no specific duties held, so none estimated at a guessed rate. A tariff code typed
  in Arabic-Indic digits now finds its line (first audit CR5-007 fixed).
- **The law corpus:** the 43 texts in `web/public/law` each belong to an instrument in `law.ts`; none marked "reference"
  holds a text and none marked "full" lacks one (138 instruments).
- **Changes after approval and filing (DOC-001):** a document the approved declaration is made from, corrected, sends it
  back to draft and tells the broker; filed, the documents it was filed with can't be replaced (`declaration-changes.test.ts`
  passes); the file's details can't be changed once approved (`needAmend`). DT-03 is the one gap: the sheet itself is
  recomputed.
- **Approval:** only a licensed broker of the file's brokerage approves (`not_licensed` for p-mona and p-ravi on
  SF-26-0409), a lapsed licence holds, the delivery order holds by sea and air, a ban after approval lets the filing go
  ahead flagged (HLD-001 as the owner set it). DT-02 is the one gap.
- **Rates kept (DAT-06):** the table in use is kept at approval and at filing; the sheet converts at it after
  (`kept-rates.test.ts`).
- **First audit findings in this area confirmed fixed** (their guarding tests pass on 7f1b7a95: research-lifts,
  calendar, declaration-changes, parts-currencies, fils-rounding, arabic-digits, declaration-boxes, customs-value,
  kept-rates, wco-data, watch-sources, law-corpus, tariff: 13 files, 86 tests): DOC-001, CR5-001, CR8-001, DEF-004
  (back to draft / prepared again), CR7-003 (the package's items are the shipped part, with "claim not met"), CR6-003
  and DEF-001 (WCO currencies; DT-01 is what is left on the sheet and package), RUN-008 (papers with their items),
  LKW-017 (producer on the sheet and in the WCO data; DT-09 the package), CR10-002 (codes confirmed only when they can
  be), CR5-007, DAT-14 (fils kept on dinar sums), CR9-001 and W1-002 (lifts), OD-47, PST-001, DEF-008 (holidays),
  OD-79 (master air waybill).

## First audit findings in this area still open on 7f1b7a95

| First audit ID | State on 7f1b7a95 | Here |
|---|---|---|
| CR2-002 | Open, code unchanged; the watcher is now on at launch | DT-04 |
| PST-008 | The tariff is still a copy refreshed by hand (`npm run ref:tariff`), not a watched source (`sources.ts` header) | Not re-carded |
| LKW-002 | The corpus still holds the 2003 text of the CCL; the 2021 and 2024 amendments not recorded (on the roadmap as later) | Not re-carded |
| LKW-003, LKW-010, LKW-011, LKW-014 | Code lists unpublished; only home use; steps after filing off (OD-23); no AEO | Decided or later |
| U-AGT-02, U-AGT-03 (M4 unknowns) | E.g. 7213/7214 steel at 5% where the GCC tariff v3.3 shows 10%; GCC 2025 new subheadings (870323900001…) absent from Kuwait's copy. Not settled without KGAC's own figure | Not re-carded (unknown) |

## Observations (not findings)

- The code says customs converts "at the rate of the day the declaration is registered" (`tariff.ts:991`); the CCL's
  Rules of Implementation, I. Value, Art. 1(I)(6) read (English reference text): "The time of payment of the customs
  taxes 'duties' shall be the time approved for currency exchange rate." Sila keeps the rate of the day the filing is
  recorded in Sila. The difference is a day or two of rate movement; the Arabic authentic text was not read: uncertain.
- Matrices: M2's rows on the form (FORM-01, -02), the procedure (SEA-05 to -08, -15, P7-01 to -05), GCC first entry
  (GCC-02, -04, LAND-03) were re-checked on 7f1b7a95; SEA-15 ("correction after registration: unknown") is now settled:
  documents frozen after filing (DOC-001) but the sheet recomputed (DT-03). M4: the file-wide checks above (format,
  rates, units) and the duty on 8 lines by hand; the 13,467 line-by-line agency rows are the agents' AG and LW. M5:
  valuation by rule re-checked by the hand calculation (E, F, C, D rules); sea rules by air and road are accepted and
  read like FCA, CPT and CIP, as the owner decided (OD-46, batch 3 Q3), so INT-001 is closed by decision.
