# CR7: code review of the screens, continued (F2 method 1)

Scope: the files under `web/src/components` and `web/src/app` that CR3 left `partly` reviewed (186 files,
`docs/audit/matrices/F2-code-web.csv`), biggest and riskiest first. 22 read line by line, 7 read in part, 157 left at
CR3's scan with a grep pass for results ignored, digit stripping and clickable non-buttons (per-file status in
`docs/audit/matrices/F2-code-web-2.csv`). CR3's findings and unknowns are not raised again. Branch
`audit/completion-2026-12-06` at 8f77638d.

Probes: `server/test/zz-audit-CR7-probe.test.ts`, run alone (7 tests passed), then removed from the repo. Copy and its
output: `/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/CR7/`
(`zz-audit-CR7-probe.test.ts`, `probe-out.json`; cited below as `scratchpad/audit/CR7/`). Each probe runs the screen's
own expression, copied from the line cited, on the seed the local stack loads (`seed("2026-12-06T09:00:00Z")`,
`fabricate: true`), or on what a person types.

Severity as in CR3: high (wrong data, wrong decision or a party misled about a legal or customs act), medium (a party
misled or blocked on a working path), low (misleading or untidy, with a way round).

## Findings

### CR7-001 A supplier can't move its ship date past the old arrival date
- Where: `web/src/components/sila/party-screen.tsx:770-771` (the form's state starts from the file's dates), `:783`
  (the supplier's one date field), `:785` (the button's disabled test `eta < etd`), `:787-789` (the click: "a later
  sailing pushes the arrival back by the same days"); the card `web/src/lib/sila/file-page.ts:226-233` (`datesCard`:
  a supplier under C or D terms with a forwarder on the file gets `ship` only, no arrival field).
- What happens: the supplier types a ship date after the file's current arrival. The arrival it can't see or change
  stays in the form's state, so `eta < etd` holds and "Update" stays disabled with no reason given. The shift the click
  would make (arrival moved by the same days) is never reached. The forwarder, which has both fields, must change the
  arrival by hand too.
- What should happen: the button enables, and the arrival moves by the same days as the code intends; the test compares
  the shifted arrival, not the old one.
- Evidence: proved-by-probe. SF-26-0412 (CFR Shuwaikh, no bill yet), order accepted, forwarder wafra: `datesCard` gives
  `{ ship: true, arrive: false }`; form state ETD 2026-12-09, ETA 2026-12-25; typed ETD 2026-12-30: `disabled: true`.
  The act the click would send (`updateDates` with ETA shifted 21 days) is taken by the rules: ETD 30 Dec, ETA 15 Jan
  (`scratchpad/audit/CR7/probe-out.json`, `dates`).
- Severity: medium (a supplier on its link is blocked from stating a delayed sailing, the commonest change; deadlines
  hang off it).
- Fix: in `DatesUpdate`, compute the arrival the click would send (shifted when unchanged) and test that against the
  new ship date; show the shifted arrival to the supplier before it saves.
- Guarding test: a component or page-model test: a supplier-only date card with ETD moved past ETA enables Update and
  sends ETA + the same days.

### CR7-002 Naming a new forwarder when its invitation is refused removes the file's forwarder
- Where: `web/src/components/sila/file-view.tsx:706` (`forwarder = f.forwarder === "__new" ? await invite("fwd") : …`),
  `:707` (`forwarder: forwarder === (s.forwarder ?? "") ? undefined : forwarder || null`); `invite` is `inviteOrg`
  through `store.ts` `command()`, which resolves `undefined` when the rules or the server refuse or the request fails
  (`web/src/lib/sila/store.ts:166-167`, `lib/live/state.ts:256-259`); the act `correctDetails`
  (`web/src/lib/sila/actions.ts:3517`) takes `null` as "no forwarder".
- What happens: the importer picks "A new forwarder" in "Correct the details" and saves. If the invitation is refused
  (or the connection drops for that request), `forwarder` is `undefined`, `undefined || null` is `null`, and the
  correction sent removes the forwarder the file had, with the rest of the corrections, while the screen shows only the
  refusal toast.
- What should happen: a failed invitation stops the save, the form stays open with its values.
- Evidence: proved-by-probe for the expression and its effect: SF-26-0409 (forwarder wafra, untouched): the expression
  gives `null`, and `correctDetails(…, { forwarder: null })` is taken: the file's forwarder is then none
  (`probe-out.json`, `forwarder`). The refusal path is proved-by-trace (store.ts:166-167).
- Severity: low (needs a refused invitation; the forwarder can be named again).
- Fix: `if (f.forwarder === "__new" && !forwarder) return;` (and the same for the supplier) before `correctDetails`.
- Guarding test: DetailsModal with a refusing `inviteOrg`: no `correctDetails` sent.

### CR7-003 The filing package's items differ from the declaration sheet's
- Where: `web/src/app/broker/package/page.tsx:60` (`lines = inv?.lines`, the first invoice whole), `:203` (total
  `inv?.total`), `:190-192` (CIF, rate and duty from `est.each[i]`, which `sheetDuty` builds from `goodsLines`,
  `web/src/lib/sila/filing.ts:106`), `:191` (`est.each[i]?.gcc ? "0% GCC"`); the sheet
  `web/src/app/broker/declaration/page.tsx:107-108` (`goodsLines`, `shippedInvoice`), `:284`, `:319`
  (`e.gcc && !unmet ? gccRate : rate + "claim not met"`), `:289`, `:333` (`shipped?.total`). `shippedInvoice`
  (`web/src/lib/sila/engine.ts:1260-1270`) gives a partial invoice's part, which `docOf(…, "INV")` does not.
- What happens: (1) on a file that carries part of an invoice (partial shipments), the package's Items page lists the
  whole invoice's lines and total, while its CIF, rate and duty columns come from the part's lines, row by row: the
  figures sit against the wrong lines, and the total is the whole invoice's. (2) Where a GCC or Arab origin claim isn't
  borne out by the certificate, the package shows "0% GCC" as the rate beside the tariff duty the estimate charges; the
  sheet says the rate and "claim not met". The package is what the broker attaches to the declaration in MicroClear
  (its own heading, `:36-38`).
- What should happen: the package's items are the sheet's: `goodsLines` and `shippedInvoice`, and the rate as the sheet
  says it.
- Evidence: proved-by-trace (both pages, the two sources and `shippedInvoice`, cited above). The probe found no seeded
  file with a partial invoice or a mismatch (`probe-out.json`, `package: []`), so no seeded file shows it today.
- Severity: high (the document attached to the customs declaration states lines, total and a rate the sheet doesn't).
- Fix: build the package's table from the same rows as the sheet (one function in `filing.ts` both pages read), and
  render the rate with the sheet's `unmet` rule.
- Guarding test: a page-model test: for a file with a partial invoice and for one with an unmet GCC claim, the
  package's rows equal the sheet's rows (lines, total, rate text).

### CR7-004 Six more fields drop Arabic-Indic digits (CR3-010's class, elsewhere)
- Where:
  1. `web/src/components/sign-drawer.tsx:260`: the six-digit code e-mailed to sign (`replace(/\D/g, "")`);
  2. `web/src/components/sila/entry.tsx:293`: a goods line's HS code on every document form;
  3. `web/src/components/sila/change-email.tsx:105`: an industry certificate's tariff codes;
  4. `web/src/components/sila/circulars.tsx:112`: the codes of a measure the reviewer records from a circular;
  5. `web/src/app/broker/declaration/page.tsx:132`: MicroClear's temporary declaration number (`noOk` regex refuses
     them, the button stays disabled with no reason);
  6. the goods search in every goods picker, `web/src/components/sila/tariff-codes.tsx:82` into
     `web/src/lib/sila/tariff.ts:449` (`/^[\d .]+$/` reads codes in Western digits only).
- What happens: on an Arabic keyboard, the signer types "١٢٣٤٥٦" and the field stays empty; an HS code or a list of
  codes typed in Arabic digits is erased as typed; a declaration number in Arabic digits can't be recorded; a search for
  "٨٥١٧٦٢" finds nothing where "851762" finds three lines.
- What should happen: each reads Arabic-Indic and Persian digits as 0-9, as `amountText`/`latinDigits` already do
  (`web/src/lib/format.ts:190`, `lib/sila/paper-number.ts`).
- Evidence: proved-by-probe, each line's own expression (`probe-out.json`, `digits`): sign code `""`, HS `""`,
  industry codes `[]`, circular codes `[]`, declaration number `false` (Latin `true`), search Arabic `[]`, Latin
  `851762100000, 851762200001, 851762200002`; `parseAmount` reads the same text as 123456.
- Severity: medium (signing by the e-mailed code is blocked for a phone set to Arabic; the rest have a way round).
- Fix: `latinDigits` before each `\D` strip, the regex and the search.
- Guarding test: each field fed "١٢٣٤٥٦" (or the code) keeps the digits; `searchTariff("٨٥١٧٦٢")` equals
  `searchTariff("851762")`.

### CR7-005 Money rounded to two decimals whatever the currency
- Where: `web/src/components/sila/entry.tsx:253` (an invoice line's value from quantity times unit price,
  `r2` = `Math.round(n * 100) / 100`, `web/src/lib/sila/entry-rules.ts:53`); `web/src/components/sila/paper.tsx:148`,
  `:175` (the unit price on the document's paper and on "What Sila read from it", `unitPrice.toFixed(2)`).
  `minorUnits` (`web/src/lib/format.ts:122`) knows the dinar has three.
- What happens: an invoice in KWD (or BHD, OMR) with 3 at 0.125 fills the line's value as 0.38, not 0.375; a unit
  price of 0.125 shows "0.13", one of 0.0125 (small parts priced per piece) shows "0.01", in the view the sender checks
  against the document.
- What should happen: the value at the currency's own decimals (`minorUnits`), and the unit price as stated.
- Evidence: proved-by-probe (`probe-out.json`, `money`): `r2(3*0.125)` 0.38 against 0.375, `minorUnits("KWD")` 3,
  `(0.125).toFixed(2)` "0.13", `(0.0125).toFixed(2)` "0.01".
- Severity: medium (a computed figure goes into a signed document unless the sender retypes it; the read view misstates
  the price the sender is confirming).
- Fix: round to `minorUnits(currency)` in `LinesEditor`; show unit prices with `fmtNum` (no fixed decimals).
- Guarding test: a KWD invoice line 3 × 0.125 gives 0.375; Paper shows "0.0125".

### CR7-006 More screens show a refused act as done, or lose what was typed (CR3-003's class, elsewhere)
- Where: every one resolves through `store.ts` `command()`, which resolves `undefined` on a refusal or a failed request
  (`web/src/lib/sila/store.ts:166-167`, `lib/live/state.ts:256-259`); the screen goes on regardless:
  1. `components/sila/send-doc.tsx:44` then `:28`: "Sent. They see it in the file and are told." in green;
  2. `components/sila/party-screen.tsx:789` then `:781`: "Saved. Everyone on the file is told." (`datesNowWords`,
     `lib/sila/link-words.ts:321`);
  3. `components/sila/bl-screen.tsx:221`: the eBL draft's button reads "Saved";
  4. `components/sila/help.tsx:42`: "Sent. Sila's team answers…" (help is switched off, `helpOn`);
  5. typed work discarded: `components/sila/submit.tsx:227` and `add-document.tsx:174` (the whole document form, every
     field confirmed, closed on signing); `bank-acts.tsx:611` (a bank's discrepancies, reference, maturity);
  `file-view.tsx:986` (the reason a document is returned); `checklist.tsx:214` (another supplier's invoice),
  `:275` (a requested document), `:499` (the importer's answer to its broker); `kyb.tsx:203` (an IBAN and the bank's
  letter already uploaded); `financing.tsx:84, 89`; `app/admin/organisations/page.tsx:153, 226, 255` and
  `app/admin/verifications/page.tsx:126` (dialogs with a typed reason or note close).
- What happens: the toast says the act was not done while the page says it was, or the form a person filled is gone
  and must be typed again.
- What should happen: as CR3-003: the page moves on only on success; a refused form keeps its values.
- Evidence: proved-by-trace (each control to its command and the unconditional state change after it, lines above).
- Severity: medium (items 1-3 tell a party a document went or dates were saved when they didn't; item 5's document
  forms are the longest work on Sila).
- Fix: CR3-003's (`command()` resolves `{ ok, out }`), and each caller listed acts on it; `SignDrawer` keeps the form's
  owner open when `onSigned` returns a refusal.
- Guarding test: with a refusing transport, SendDoc shows no "Sent", DatesUpdate no "Saved", SubmitModal stays open with
  its values.

### CR7-007 A bank declining a collection from its request link is sent to a signed-in page
- Where: `web/src/components/sila/bank-acts.tsx:930` (`router.push("/trade/shipments/")` after declining), drawn on the
  request link by `components/sila/party-screen.tsx:210` and `:348` (`CollectionSteps` with the link's `token`);
  `AnswerCollection` (`bank-acts.tsx:909`) gets no token and doesn't know it is on a link.
- What happens: a collecting bank without an account (the link page, `party-screen.tsx:111` sends account holders to
  their account) declines and is pushed to the trade workspace, which it can't open: the sign-in page, not the
  "You declined" page other parties get (`party-screen.tsx:313`, `DeclineAsked`'s `onDone`).
- What should happen: on a link, the declined page, as for a forwarder or line declining.
- Evidence: proved-by-trace.
- Severity: low (the decline is recorded; the bank lands on sign-in).
- Fix: pass `token` to `AnswerCollection`; on a link call the page's `onDeclined` instead of `router.push`.
- Guarding test: PartyScreen for a collecting bank on a link: declining shows the declined words, no navigation.

### CR7-008 An agency's plan switched to quarantine keeps the other place's index
- Where: `web/src/components/sila/agency.tsx:221` (`place`: an index into the first path's places), `:219` (`places`
  follow the path picked), `:234` (`places[place]` sent); `placesFor` (`web/src/lib/sila/agency-words.ts:28-31`): two
  places for inspection, one for quarantine. `planAgency` (`lib/sila/actions.ts:7394-7410`) doesn't check the place.
- What happens: the inspector picks the second place, then switches the plan to quarantine: the select shows a
  value not among its options, and the booking is sent with no place.
- What should happen: the place resets when the path changes; the act refuses a booking without one.
- Evidence: proved-by-probe: `placesFor(s, "inspection").length` 2, `quarantine` 1, `placesFor(s, "quarantine")[1]`
  undefined (`probe-out.json`, `places`).
- Severity: low (agencies' acts are switched off in every build, `agenciesAct`; for launch).
- Fix: `setPlace(0)` with `setPath`; `need(booking.place)` in `planAgency`.
- Guarding test: PlanForm: inspection, second place, then quarantine, saves the quarantine's place.

### CR7-009 Sending an eBL to another platform shows the server's English reasons on Arabic screens
- Where: `web/src/components/sila/send-elsewhere.tsx:153` (`setProblems([e.message])`), `:161`
  (`(e as Error).message`), `:177` (each problem as the server wrote it); the problems are English sentences
  (`server/src/dcsa/pint.ts:334-337`, "attach the eBL to its shipment file first", and the DCSA mapper's messages).
- What happens: an Arabic holder reads why its eBL can't leave in English, or a raw error message.
- What should happen: codes worded in both languages, as CR3-009 asks of the other screens.
- Evidence: proved-by-trace.
- Severity: low (eBL exchange with other platforms is switched off).
- Fix: the readiness route returns codes; the screen words them from the catalogue.
- Guarding test: every readiness code has words in both languages.

### CR7-010 Choices that don't say which one is chosen, and an English label on the copy buttons
- Where: `web/src/components/sila/new-shipment.tsx:327` (how the goods travel), `:352`, `:356` (a new credit or one
  already issued), `:365` (D/P or D/A), `:415` (containers or bulk), `:424` (couriered or telex): buttons styled as
  chosen with no `aria-pressed` (the other choices on the same screen have it, `:259`, `:345`, `:379`);
  `web/src/app/broker/declaration/page.tsx:58`: every copy button's `aria-label="copy"`, in English, not from the
  catalogue.
- What happens: a screen reader hears a list of buttons with no state, on the steps that decide the file's transport
  document and payment; on the sheet, "copy" in English on Arabic.
- What should happen: `aria-pressed` on each choice; the label from the catalogue ("Copy" / "نسخ").
- Evidence: proved-by-trace.
- Severity: low (accessibility).
- Fix: as above.
- Guarding test: every choice button in the wizard carries `aria-pressed`.

### CR7-011 The originals' tracking number and the telex release reference share one field
- Where: `web/src/components/sila/party-screen.tsx:802` (one `ref` state), `:820` (the courier's tracking number),
  `:826` (the telex release's reference, both `value={ref}`); also `:821`, `:827`, `:919`: `try … catch` around a
  promise, so `err` never shows (the refusal goes to the toast).
- What happens: a supplier types a tracking number, then opens "released by telex": the telex reference is prefilled
  with the tracking number, and recording it sends that number as the carrier's release reference.
- What should happen: two fields, each empty until typed.
- Evidence: proved-by-trace.
- Severity: low.
- Fix: a second state for the telex reference; drop the dead `try`.
- Guarding test: OriginalsCard: tracking typed, telex opened: its field is empty.

## What this review found working
1. Every screen in scope that takes an amount uses `NumberField` or `parseAmount`, apart from CR3-010's three and the
   fields in CR7-004 (grep `inputMode|type="number"|Number(|parseFloat` over components and app).
2. Days chosen in date fields go to the rules as Kuwait noon (`T12:00:00Z`) or through `onDay`/`homeAt`, never as UTC
   midnight read back on the day before (bank-acts.tsx 611, bank-space.tsx 315, 358, title-pass.tsx 118,
   change-email.tsx 115, agency.tsx 234, 722, 752).
3. Controls checked against their policy rule on the pages read: Make a set (`canMakeBankSet` through `bankSetsCard`),
   Request a document (`canAskDocument`), Withdraw (`canWithdrawAsk`), Return for correction (`canReturn`), the
   customs switch (`canShare`), Send automatically (`canSetDistribution`), New version (`canReplace`), the eBL's acts
   (`holdsEbl`, `canAnswerSurrender`, `canSendEblAway`), decline a credit or an amendment: each shown only where its
   rule allows. No control found shown where the rule refuses beyond CR3-006/007.
4. Commands go to the server one at a time in the order made (`lib/live/state.ts:231-263`), so the screens that fire
   two in a row (NameBank 201-202, SubmitModal 227, the sheet's prepare then approve) reach Sila in order.
5. The sign drawer closes itself after `onSigned` (`sign-drawer.tsx:72`), so callers that don't close it are right.
