# VF: the verifier's report (second audit)

Agent VF, 7 December 2026. Commit verified: `7f1b7a95` on `sila-redesign` (checkout `/home/user/wt`, head `2006f416`
adds only the prompt). Database `sila_test_vf` only; Keycloak at :8180 touched only by SC-06's own test, which makes
and deletes its own `@example.com` user. No product code, auditor file or auditor test was changed.

## How every card was reproduced

1. **Every proof test, from the cards alone, on VF's database:**
   `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_vf npx vitest run test/zz-audit/`
   (63 files, 93 tests): **87 failed, 6 passed**. The 6 that pass are the controls the cards name (LW-01, LW-02, LW-03,
   LW-08, UI-02's prefix case, UI-04's importer case). Each of the 87 failures was read: every one fails on the
   assertion its card names, with the value the card gives (or, for timings and memory, a value of the same order).
   None fails on setup, a missing fixture or another cause.
2. **The code** at every `file:line` the cards name was read on `7f1b7a95` (the lines quoted below are the ones that
   carry the defect).
3. **The law, dates and figures** were read at their sources on 7 December 2026 where reachable (UN documents,
   ICC library, cbk.gov.kw, Kuwaiti gazette copies, Sila's own law corpus `web/public/law/*.json`). Where a source was
   not reached it is said, and the card's "uncertain" is kept.
4. **Owner's decisions**: `OWNER-ANSWERS.md` and `OWNER-DECISIONS.md` read in full for every card.
5. **VF's own check**: `server/test/zz-audit/VF/VF-FL-02-od18.test.ts` (passes on `7f1b7a95`; must keep passing after
   FL-02's fix, see FL-02).

Severity was weighed against §5 of the prompt. Where a card's severity is kept, it is because the consequence it
names follows from the rule and stays "may".

---

## LW-01 Goods shipped from Israel, or bought from a supplier in Israel, open and pass

**Verdict: CORRECTED** (the penalty's wording). Severity stays **critical**.

- Ran `LW-01.test.ts`: the control (origin IL refused `prohibited`) passes; Haifa loading and an IL supplier both fail
  `expected false to be true`, as the card says.
- Read: `requirements.ts:138` (`boycott` = `{ country: ["IL"] }`), `engine.ts:2619-2621` (`BARRED_ORIGINS` built from
  `country` triggers only), `engine.ts:2851` (origin check reads origins only), `actions.ts:376, 1108, 1114, 3475`
  (`barredOrigin` on the origin alone). The fix is concrete and would work (a `shippedFrom` trigger already exists, as
  the Somali charcoal rule uses it).
- Law checked: Law 21/1964, text read at almohami.com and aljarida.com (secondary), and eastlaws.com's record (Kuwait
  Al-Youm No. 479, 31 May 1964; issued 20 May 1964). Art. 1 (no agreement with persons resident in Israel or of its
  nationality, directly or through others): as the card says. Art. 2 (goods "المعاد شحنها من إسرائيل", re-shipped from
  Israel, are deemed Israeli): as the card says. In force: the Government's 2021 position to the National Assembly
  (Arab Times, 28 June 2021) found.
- **Correction (Art. 6):** temporary hard labour of three to ten years; a fine of up to KD 5,000 **may** be added
  ("ويجوز مع الحكم بالأشغال الشاقة الحكم بغرامة"); the seized goods are always confiscated, the means of transport
  **only where their owners knew** ("متى علم أصحابها بذلك"). The card's "a fine of up to KD 5,000, and the goods and
  the means of transport used are confiscated" reads as automatic: replace with the above.
- Not a duplicate; no owner decision on it.

## LW-02 Goods the UN bars from North Korea open and pass

**Verdict: CORRECTED** (law reference settled). Severity stays **high**.

- Ran: four KP files fail as described; the Chinese control passes. Read `requirements.ts:135-139` (only IL and SO carry
  countries), `engine.ts:1488-1497` (`lawBars`: every prohibition without an age limit becomes a condition).
- Law checked at the UN's own texts (documents.un.org, OFAC's copies): Res. 2397 (2017) para. 6 (HS 12, 08, 07, 84, 85,
  25, 44, 89; "all States shall prohibit the procurement"), Res. 2371 (2017) para. 8 (coal, iron, iron ore) and para. 9
  (seafood in all forms), as the card says. **Correction:** the textiles ban is **Res. 2375 (2017) para. 16** (read at
  the UN's text; the card left it "to verify"); the card's basis and the fix's citation take it. The 1718 Committee's
  page (main.un.org) confirms the measures stand. Kuwait's own implementing instrument: not found by VF either, stays
  uncertain.
- The fix's `full` flag is the same mechanism LW-05 needs; the two cards are distinct defects (a rule missing; a rule
  that only warns) and share that part of the fix.

## LW-03 A ban on "processed" poultry or ruminant meat "and its derivatives" misses sausages and animal fats

**Verdict: CORRECTED** (law reference). Severity stays **high**.

- Ran: the control (Spanish frozen chicken held) passes; poultry sausages 1601.00.30, poultry fat 1501.90.10, Russian
  beef sausages 1601.00.20 fail as described. Read `kuwait-curate.mjs:151-153` (POULTRY, RUMINANT, BEEF) and `:230`.
- Sources checked in `research/kuwait/source-2026-11-13/customs-circulars-list-841.tsv`: Instruction 44/2025 (5 Oct
  2025, Spain): "جميع لحوم الطيور (الطازجة / المبردة / المجمدة / المصنعة) بكافة انواعها ومشتقاتها ومنتجاتها وبيض المائدة
  فيما عدا المعالجة حراريا على درجة حرارة 70"; Circular 70/2018 (24 Apr 2018, Russia): "لحوم الأبقار و الأغنام و الماعز و
  منتجاتها (الطازجة - المبردة - المجمدة - المصنعة)". The subject lines are as the card quotes them. Tariff lines checked in
  `web/public/data/kw-tariff.json` (1601.00.30 "Of poultry Sausages", 1601.00.20 "Of bovine animals Sausages",
  1501.90.10 "Poultry fat").
- **Correction:** PAFN Resolution 6/2023 Arts. 41-42 concern a sample found harmful or non-conforming after analysis, not
  banned food. What applies to food under a ban is **Art. 58** (PAFN prevents the entry of food banned by the competent
  bodies' decisions), with Art. 5 and Art. 29 as the card cites (read in `web/public/law/pafn-res-6-2023.json`).
  Replace "Arts. 41-42, 54" in What it threatens and Basis by "Arts. 5, 29, 54, 58".

## LW-04 Twelve curated poultry bans carry an exception their source doesn't state

**Verdict: CORRECTED** (law reference, as LW-03). Severity stays **medium**.

- Ran: the first assertion lists exactly the twelve ids the card names (T3-CZ, T3-GB-ENG, … T3-LS); Dutch prepared
  chicken under 15/2021 shows no `measures` ban. Read `kuwait-curate.mjs:223, 230, 236`.
- Source checked: Circular 15/2021's subject line "حظر استيراد جميع انواع لحوم الطيور بكافة انواعها من هولندا" states no
  exception. The circulars' PDFs were not read by VF either: whether their full texts carry the 70 °C exception stays
  unknown, so the card's "medium" confidence is right; what is checked is that Sila adds an exception no text it read
  states.
- **Correction:** as LW-03, the consequence rests on PAFN Res. 6/2023 Art. 58 (and 54), not Arts. 41-42.
- Not a duplicate of AG-01: AG-01's record (T3-ES, Instruction 44/2025) **does** state the exception in its subject line
  (checked above).

## LW-05 Charcoal of Somali origin is only named as a condition

**Verdict: CORRECTED** (law reference). Severity stays **medium**.

- Ran: fails as described (`conditions` / `warn`, no `ban`). Read `requirements.ts:135-137`, `engine.ts:1488-1497`,
  `server/test/somali-charcoal.test.ts` (asserts `ban` falsy on purpose).
- Law checked at the UN: Res. 2036 (2012) para. 22 ("all Member States shall take the necessary measures to prevent the
  direct or indirect import of charcoal from Somalia, whether or not such charcoal originated in Somalia"); Res. 2776
  (2025) para. 14 reaffirms it (read). **Correction:** the latest reaffirmation in force is **Res. 2806 (2025), 12
  December 2025, para. 14** (read at digitallibrary.un.org); the basis names it beside 2776, and `law.ts` registers it.
- Owner check: the flag-only design comes from the earlier EAA-04 fix ("flags, does not block (Kuwait's implementing act
  not found)", `matrices/M17-earlier.csv:41`), a developer's call, not an owner's decision. The owner's later rule
  (batch 3, Q1, OD-04/OD-05) stops approval on "a full ban". The card stands; Kuwait's implementing instrument stays
  uncertain, as the card says.

## LW-06 Nothing tells the supplier, before shipping, that food must carry its Arabic label

**Verdict: CONFIRMED.** Medium.

- Ran: fails "no requirement cites PAFN Resolution 6/2023 Art. 12". Read `requirements.ts:158-192`, `tests.ts:63`.
- Law checked in `pafn-res-6-2023.json` (Official Gazette text as naserlawyer.com publishes it): Art. 12 (the label
  written by the maker abroad before the food enters), Art. 13 (small packs carry the outer packs' particulars),
  Art. 14 (an unintended error corrected in the customs zone under supervision), Art. 42 (fit but non-conforming food
  re-exported within 30 days): as the card says. GSO 9's clause not read by VF: stays uncertain.

## LW-07 Iraqi and Syrian antiquities: the UN's trade bans are not named

**Verdict: CONFIRMED.** Low. Confidence raised to **checked** for the law.

- Ran: both cases fail (`conditions` absent). Read `requirements.ts:135-139`.
- Law checked at the UN's texts: Res. 1483 (2003) para. 7 (Iraqi cultural property removed since 6 August 1990,
  "including by establishing a prohibition on trade in or transfer of such items and items with respect to which
  reasonable suspicion exists"); Res. 2199 (2015) para. 17 (Iraq since 6 August 1990, Syria since 15 March 2011,
  "including by prohibiting cross-border trade"). The paragraphs the card cites are right.

## LW-08 Meat extracts and food made with animal fats are not asked a halal certificate

**Verdict: CONFIRMED.** Low.

- Ran: three lines fail, gelatin control passes. Read `lists.ts:14`. Tariff descriptions checked (1603.00.10 "Meat
  extracts and meat juices", 1516.10.10/20 animal fats hydrogenated / re-esterified, 1517.90.11 "Liquid margarine of
  animal origin", all agency 2).
- Law checked: PAFN Res. 6/2023 Art. 26 (food containing meat, fats or any ingredient of animal origin needs an original
  halal certificate from a body Kuwait accredits) and Art. 18 (documents with the consignment): as the card says.

---

## DR-01 An Indian or Swiss invoice is read a hundred thousand times too small, and marked sure

**Verdict: CONFIRMED.** High.

- Ran: `amountIn("1,50,000.00")` is 1.5; the INR invoice is wrong and unmarked. Read `rules.ts:437-453` (the generic
  match), `fields.ts:257` (the 0.9 mark). The fix is concrete. Indian digit grouping is practice (no source needed); the
  consequence at customs stays "may", as the card says.

## DR-02 A weight with a dot for thousands is read a thousand times too small, and marked sure

**Verdict: CONFIRMED.** High.

- Ran: both cases fail (grossKg 21.61 at 0.9; packing-list lines 9.6 / 10.56 at 0.9). Read `rules.ts:433-453`,
  `:1659-1690`, `:1840-1843` (CR11-003's mark on certificates only). Not a duplicate of CR11-003: that fix covers
  certificates' net weight only.

## DR-03 A credit's insurance, certificate of origin or packing list is read as the invoice

**Verdict: CONFIRMED.** Medium.

- Ran: `["INV","PL"]` and `["INV"]` as the card says. Read `fields.ts:216-236` (first pattern wins, the invoice's first).
- Law: UCP 600 Art. 14(a) (examination of the presentation on the documents alone) and Art. 16(a) (refusal of a
  non-complying presentation): the articles say what the card uses them for. (Art. 2's "complying presentation" and
  Art. 15 are the closer basis for "a document missing is a discrepancy"; the card's references are not wrong.)

## DR-04 A goods table over several pages is read on its first page only

**Verdict: CONFIRMED.** Medium. Ran (both fail: one line of three); read `rules.ts:576` (the page condition),
`text.ts:18` and `engine.ts:38` (`MAX_PAGES = 12`).

## DR-05 A wrapped country of origin beside wrapped units ends the goods table (pack 51)

**Verdict: CONFIRMED.** Medium. Ran (one line of two); read `rules.ts:629-648` (`wraps` has no case for the origin
column) and `:604-610`.

## DR-06 A weight in pounds is read as that many kilograms

**Verdict: CONFIRMED.** Medium. Ran (both fail). Read `rules.ts:433-436`: only tonnes are converted. 1 lb =
0.45359237 kg (the 1959 international yard and pound): right; 24,251 lb = 11,000 kg (11,000.07): right.

## DR-07 In a column of labels, a value beside its label loses to the next label under it

**Verdict: CONFIRMED.** Medium. Ran (fails on pack 51's layout). Read `rules.ts:316-322` (`boxed`), `bank.ts:182`
(`creditNames`), `act-words.ts:172`, `bank-words.ts:893`.

## DR-08 A TIFF or WebP document is taken at upload but doesn't reach the filing package or the bank's set

**Verdict: CONFIRMED.** Medium.

- Ran (both `forPdf` null). Read `image.ts:14-16` (only JPEG and PNG), `kit.ts:101-131` (the details page "an image a
  PDF can't carry (TIFF or WebP)": a deliberate fallback, but no owner decision covers it), `sniff.ts:8`,
  `api.ts:402` (TIFF and WebP accepted). The browser half (TIFF in `<img>` drawn by Safari only) is general knowledge,
  not run by VF; the card's "medium" for it stands.

## DR-09 A Hijri date is read as a Gregorian day of the year 1448

**Verdict: CONFIRMED.** Low. Ran (both fail). Read `rules.ts:402-431`.

## DR-10 The master air waybill number is never checked against its check digit

**Verdict: CONFIRMED.** Low.

- Ran (detail names 12345675 only). Read `engine.ts:1662-1682`, `entry.tsx:130`, `filing.ts:306`. The check digit rule
  (the serial's first seven digits modulo 7) is the one `awbOk` already applies; 1234567 mod 7 = 5, so 12345670 fails:
  right. The citation "IATA Resolution 600a … Cargo Agent's Handbook, Edition 49 (September 2026)" was not reached by
  VF (IATA's handbook is not public): left as the card gives it.

## DR-11 A line read without its unit still shows "pcs", unmarked (reopens CR4-007)

**Verdict: CONFIRMED.** Low. Ran (the server's doubt is there; the form's marks drop it). Read
`form-reading.ts:39-42`, `entry-rules.ts:305-308`. A reopening in part of CR4-007, not a duplicate of another card.

## DR-12 The AI reader the owner barred can still be switched on by a setting

**Verdict: CONFIRMED.** Low.

- Ran (`readerFrom(...).engine` is `claude`). Read `config.ts:100`, `reader.ts:30-33`. The owner's answer is batch 3,
  Q5: "no AI reader … the AI provider stays off for good". Note for the lead: `CLAUDE.md`'s principle "AI only reads
  uploads into fields (research/21_AI_SCOPE.md)" predates that answer; the owner's later answer governs, and the card
  rightly rests on it. Today the setting is off on both platforms, so low is right.

---

## DT-01 With invoices in two currencies, the filing package's items put every value under the first currency

**Verdict: CONFIRMED.** High.

- Ran (no "EUR" among the items). Read `filing.ts:99-118` (header from `docOf(...,"INV").currency`, total from
  `shipped?.total ?? 0`) and the two page files the card names. Figure checked: USD 5,000 × 0.307 = KWD 1,535 against
  EUR 5,000 × 0.33 = KWD 1,650, as the card says.
- Law: CCL Arts. 47 and 57 read in `web/public/law/gcc-ccl.json` (GCC Secretariat's English reference text): as the card
  uses them.

## DT-02 Under EXW, FCA, FAS and FOB the licensed broker can approve with the freight missing from box 28

**Verdict: CONFIRMED.** High.

- Ran (0 refusals on the FREIGHT row). Read `procedure.ts:49` (`SHEET_TYPES` without FREIGHT) and `:306` (every other
  type flags only).
- Law checked in `gcc-ccl.json`: Rules of Implementation, I. Value, item 5 ("Freight, insurance and other relevant charges
  shall be added up to the customs value … until arrival to the port of destination"): as the card quotes. Incoterms
  2020 A4/B4 is the carriage article: right.
- Owner check: batch 3, Q1 lets only "a certificate or permit not in yet" warn; the freight invoice fills box 28, so a
  missing one is not that case. The card matches the owner's rule.

## DT-03 A filed declaration's duty and numbers change when the tariff or an account changes after the filing

**Verdict: CONFIRMED.** Medium. Ran (KWD 3,375.465 against the filed 1,125.155). Read `tariff.ts:997-1003` (`atRates`
swaps rates only), `filing.ts:285-292`. CCL Art. 49 read in the corpus ("Contents of the customs declarations may not be
modified after registration"); the owner's DOC-001 answer (batch 1, Q3) checked.

## DT-04 The regulation watcher loses a change to a text it reported once before (reopens CR2-002)

**Verdict: CONFIRMED.** Medium. Ran on `sila_test_vf` (`[0,1,2,2]`). Read `watch.ts:145` (key `reg:<source>:<digest>`).
CR2-002 is not on `ROADMAP.md`; reopening it is right. The fix's key (previous digest and its time) makes each change
distinct and keeps a retry of the same change idempotent.

## DT-05 The rate Sila shows as the Central Bank of Kuwait's is a mirror's inverse

**Verdict: CORRECTED** (one figure). Severity stays **low**.

- Ran on `sila_test_vf` (USD 0.309502 against 0.3095). Read `fx.ts:19, 26` (`1 / x.rate`).
- Sources read 7 December 2026: cbk.gov.kw's table for Thursday 3 December 2026 (USD 309.500, EUR 334.755, GBP 401.174,
  JPY 1.9246, SAR 82.533 fils per unit): exactly the card's figures. Frankfurter
  `v2/rates?base=KWD&providers=cbkkw&date=2026-12-03`: USD 3.231, EUR 2.9873, GBP 2.4927, JPY 519.59, SAR 12.1164: as the
  card says.
- **Correction:** 1 / 2.9873 = 0.3347504…, so Sila's euro rate is **0.334750**, not 0.334751. The other inverses
  (0.309502, 0.401171, 0.00192459, 0.0825328) are right. The "up to about KWD 46 of CIF on USD 1,000,000" is the bound of
  a ±0.015% quote error (309,500 × 0.00015 = 46.4): right as a bound; the actual gap on 3 December was KWD 1.70.

## DT-06 The duty boxes are not each rounded half up from the item's CIF value

**Verdict: CONFIRMED.** Low. Ran (0.056 against 0.057; box 31 153.500 against 153.501). Read `tariff.ts:1043, 1066`,
`filing.ts:126-140`, `value.ts:53`. Figures: 1.130 × 5% = 0.0565; 3,070.014 × 5% = 153.5007: right. Customs' own
rounding stays uncertain, as the card says. Not a duplicate of DT-07 (another cause: binary rounding, not the order of
summation).

## DT-07 The sheet states two different box 28 totals, a fils apart

**Verdict: CONFIRMED.** Low. Ran (406.716 against 406.717). Read `filing.ts:135, 140, 347`, `value.ts:75-92`.

## DT-08 The WCO data's trade terms are the file's, while the sheet values on the invoice's

**Verdict: CONFIRMED.** Low. Ran (`CIF` against `CFR`). Read `wco.ts:101`. Incoterms 2020 A5 (insurance) is right for
CIF against CFR.

## DT-09 The filing package's items leave out each item's producer

**Verdict: CONFIRMED.** Low. Ran (producer absent from the PDF's items). Read `filing.ts:105-115`. Customs Instruction
143/2017 not read by VF (as by DT): its effect rests on LKW-017 as recorded.

## DT-10 The filing package prints dinars without their fils

**Verdict: CONFIRMED.** Low. Ran (no "153.500"). Read `filing.ts:22` (`num`, no minimum fraction digits).

## DT-11 An air file's sheet gives box 11 nothing and no reason; box 8 the same by sea and air

**Verdict: CONFIRMED.** Low (confidence medium, as the card says: box 11's content by air rests on its label).
Ran (air box 11 fails). Read `filing.ts:299, 303`, `declaration-form.ts:35-62`.

---

## FL-01 The seller closes the importer's file after being paid, or while the importer holds the bills

**Verdict: CORRECTED** (law reference). Severity stays **high**.

- Ran (both cases: `sellerEnds` true, the file cancelled). Read `policy.ts:650, 659, 632`, `actions.ts:3105-3112`.
- Owner check: OD-17 (batch 3, Q2): the file ends "when cleared, or when the seller takes the goods elsewhere", with the
  logic "to be worked through thoroughly when it is built". The card does not contradict the decision; it names when the
  seller can no longer take the goods elsewhere. Its "How it should be" for the sea-waybill case stays the owner's to
  settle, as the card says (medium).
- **Law, the card's "uncertain" resolved:** Kuwait's Maritime Commercial Law (Decree-Law 28/1980), read in
  `web/public/law/kw-dl-28-1980.json` (Gazette text via naserlawyer.com, secondary): **Art. 177(2)** (the original given
  to the shipper entitles its lawful holder to take delivery of the goods and dispose of them) and **Art. 185(1)** (the
  carrier delivers to the lawful holder of the bill of lading or the delivery order). Art. 178 concerns how a bill is
  made out and transferred: cite it only for that. **Correction:** the Hague Rules 1924 Art. 3(3)-(4) say the carrier
  issues a bill on demand and that it is prima facie evidence of receipt; they do not say the carrier delivers against
  the document. Replace "as the code itself cites: the carrier delivers against the transport document" by the two
  Kuwaiti articles above. Incoterms 2020 CIF A6 (the transport document enables the buyer to claim the goods): right.

## FL-02 The broker files a declaration after the importer has ended its appointment

**Verdict: CORRECTED** (the fix, and the law reference). Severity stays **high**.

- Ran (`recordFiled` by the ended broker succeeds). Read `actions.ts:5829-5875` (`brokerOff` skips declared files),
  `procedure.ts:438-442` (`fileBlockers` reads no appointment), `chooseBroker` refusing `not_your_file`.
- **Law, the card's "uncertain" resolved:** Kuwait's Civil Code (Decree-Law 67/1980) **Art. 717(1)**: "للموكل في أي وقت أن
  يعزل وكيله أو يقيد وكالته ولو وجد اتفاق يخالف ذلك" (the principal may dismiss its agent at any time); Art. 719(1) asks
  the agent to bring work begun to a point where the principal is not harmed. Read at eastlaws.com, lawskw.com and
  kuwaitlawyer.net (secondary copies, agreeing). CCL Arts. 110-111 read in the corpus: as the card uses them.
- **Correction to the fix:** the owner decided (batch 2, Q7, OD-18; `actions.ts:6596-6603` `closeCompany`) that a
  company may close its account with declarations approved and still to file: its appointments are set `ended` and the
  broker files them. The card's `fileBlockers` line (`m.state === "ended" && !inForce(...)`) would refuse that filing
  too. The fix must tell the two apart: `endMandate` records who ended it and how (`m.endedBy = a.org`,
  `m.endedHow = "ended"`; `closeCompany` sets `"closed"`), and `fileBlockers` refuses only an appointment the importer
  ended with `endMandate` while its account stays open. VF's check
  `server/test/zz-audit/VF/VF-FL-02-od18.test.ts` (an importer closes its company; the broker still records the filing)
  passes on `7f1b7a95` and must keep passing after the fix. The rest of the fix (`brokerOff` taking approved files back
  to draft, the English notice saying "not yet filed") stands.

## FL-03 Under a credit, the importer records a release the bank hasn't examined

**Verdict: CONFIRMED.** Medium. Ran (`canRecordBankReleaseFromNotice` true after `receiveOriginals`). Read
`policy.ts:941-962` (`!acted.length`). UCP 600 Art. 14(b) (five banking days to examine), Art. 15 (honour of a
complying presentation), Art. 16(c)(iii) (refused documents held or returned): right. Not a duplicate of FL-04 (FL-03:
the importer records too early; FL-04: the bank contradicts the importer's record; two causes, two fixes).

## FL-04 After the importer records the release, the bank can still record the documents unpaid and return them

**Verdict: CONFIRMED.** Medium. Ran (`unpaid` accepted after the release record). Read `actions.ts:4524-4528`,
`:5030-5048`. URC 522: Art. 7 (release against payment or acceptance as instructed; documents released only against
payment where the instruction says nothing) and Art. 26(c) (advice of non-payment): right for what the card uses them
for.

## FL-05 A credit that pays at maturity tells the importer to settle now

**Verdict: CONFIRMED.** Medium. Ran (`importerAsk` is `settle`). Read `bank.ts:585-596`, `actions.ts:4593, 4636-4649`.
UCP 600 Art. 2 ("honour" (b) deferred payment undertaking, (c) acceptance) and Art. 7(a)(iii)-(iv): right. Owner check:
batch 5, Q1 (credits paid later added, "to be thought through properly when built"): the card is within it.

## FL-06 A credit "available with any bank" isn't extended when it expires on Kuwait's weekend

**Verdict: CONFIRMED.** Medium. Ran (both `2027-01-08`). Read `bank.ts:232-246`. Dates checked: 8 January 2027 is a
Friday, 10 January a Sunday (the first banking day). UCP 600 Art. 29(a) (expiry or last day for presentation on a day the
bank to which presentation is made is closed: extended to its first following banking day): right. OD-47 (batch 3, Q4):
right.

## FL-07 A credit's maturity is counted from the wrong date

**Verdict: CONFIRMED.** Medium. Ran (both `2027-01-03`). Read `bank.ts:603-616`. Dates: on board 1 Oct + 90 days =
30 Dec 2026; issue 5 Oct + 90 = 3 Jan 2027: right. Law checked at library.iccwbo.org (ISBP 745): **B2(c)** (the on-board
date is deemed the bill of lading date) and **B5(a)** (at X days sight, a complying presentation matures X days after the
day of presentation to the drawee bank): as the card says; **B6** (the same method applies to deferred payment credits)
also supports it and may be added. ISBP 821's own paragraphs were not opened by VF; the card's statement that they
carry the same text is left as the card gives it.

## FL-08 The importer's notice of a credit honoured at maturity runs two sentences together

**Verdict: CONFIRMED.** Low. Ran (`/\.[A-Z]/` matches "2027.It"). Read `events.ts:305-308`.

---

## AG-01 PAFN's desk reads a ban the goods may be excepted from as a ban outright

**Verdict: CONFIRMED.** High.

- Ran (PAFN's `measure` check `fail`, no path). Read `agency.ts:461-465` (`ms.find(m => m.action === "ban")`), `:700`,
  `:718`, `:804`, and `engine.ts:1476-1534` (`wholeBan`, which the trade side uses).
- Sources: the T3-ES record's exception is in the subject line of Instruction 44/2025 itself ("فيما عدا المعالجة حراريا على
  درجة حرارة 70"), checked in customs' list. PAFN Res. 6/2023 Art. 58 (read in the corpus): PAFN prevents entry of food
  banned "according to the ban decisions issued", so as each decision reads, exceptions included: right.
- Severity: the decision stays PAFN's, in its own system; the desk aid stating "Not admitted" for goods the instruction
  admits may lead to goods held: high per §5, "may" kept.

## AG-02 The Ministry of Health's desk closes its samples and results once it records the warehouse release

**Verdict: CONFIRMED.** Medium. Ran (samples step `skipped`). Read `agency-page.ts:44` (`agencyDecides(s, org.id)`
without `st`) and `procedure.ts:470-473` (`finalFor(undefined, …)`). MOH Resolution 340/2025 Art. 4 read in
`web/public/law/moh-340-2025.json` (release to the agent's licensed warehouse, then the permission to circulate): the
card's model is right.

## AG-03 An agency's "documents checked" mark survives a corrected certificate it read

**Verdict: CONFIRMED.** Medium. Reopens **M7-C-07** in part.

- Ran (`checked` still set after a version 2 health certificate). Read `actions.ts:1474, 1694-1695` (only a document that
  `changesDeclaration` lapses the review), `:656-663` (`reviewLapsed` clears agencies' marks), and
  `agency-desks.test.ts:77-82` (the M7-C-07 test uses the invoice).
- **On the M7-C-07 claim (OD-22, "M7-C-07 fixed", 7 December):** M7-C-07 asked whether an agency's checked mark
  survives "a corrected document as customs' does" (`matrices/M7-documents.csv:774`). The fix ties the agency's mark to
  customs' rule, so it comes off only for documents the declaration is made from. A certificate only the agency reads
  (PAFN's health certificate with its desk acting, `gov.ts forTheAgencies`) is not covered. The OD-22 note "M7-C-07
  fixed" holds for the invoice and the sheet's documents only; AG-03 is the remaining part, not a duplicate.
- The fix is feasible (`agencyScope` is exported by `agency.ts:58`). PAFN Res. 6/2023 Art. 19 and Art. 54 items 2-5
  (read in the corpus): right.

## AG-04 A desk moved from preview to acting reads, and counts, files nobody sent it

**Verdict: CONFIRMED.** Medium. Ran on `sila_test_vf` (SF-26-0389 still on PAFN's desk with nothing sent). Read
`ops/columns.ts:28-43` (`if (!agencyPreview()) return 0`).

## AG-05 Once PAFN's desk acts, the importer and broker lose PAFN's sampling line

**Verdict: CONFIRMED.** Medium. Ran (`testsOwed` empty with `pafn=act`). Read `conformity.ts:264`. Owner check: OD-56
("Decided by the audit" 12: the importer and its broker see PAFN's sampling line); the commit that built it
(`14f5f694`) scoped it "while the agencies aren't on Sila", which OD-56 doesn't: the card rightly reads that as a
departure from the decision. PAFN Arts. 6, 34, 49 read in the corpus: right.

## AG-06 A head of one post removes the pre-arrival desk's officers

**Verdict: CONFIRMED.** Low. Ran (`removeMember` by p-fahad on p-noura `ok`). Read `actions.ts:6466-6477`.

---

## UI-01 The importer can't end its broker's appointment: "End" opens a signing panel the server refuses

**Verdict: CONFIRMED.** High.

- Ran (the scan finds `endMandate` in `app/trade/partners/page.tsx`). Read `partners/page.tsx:135-139` (`SignDrawer`
  with `act.name: "endMandate"`), `actions.ts:8775-8780` (`SIGNED` lacks it), `routes/sign.ts:21` (`refine(isSigned,
  "not a signed act")`). Screenshot `UI-01-sign-raw-code-en.png` read: the raw "act.name: not a signed act" and the
  disabled button.
- **With SCR-013:** the owner's answer (round 0 follow-up 4; batch 2, Q0) was one confirmation naming the open files;
  the fix in `04867180` used the signing drawer instead and so made the act impossible from the importer's screen. UI-01
  is a defect of that fix, not a duplicate; the card's Modal fix matches the owner's answer and batch 5, Q3 ("anything
  that ends, removes or cancels asks to confirm"). Related to FL-02 (what happens after the appointment ends), not the
  same cause.

## UI-02 A date typed with its year cut short is saved as a day years back

**Verdict: CONFIRMED.** Medium.

- Ran: `dayFromTyped("4/12/20")` is 2020-12-04 (control passes as the card says), and `updateDates` accepts 2020-12-04
  on SF-26-0409. Read `date-field.tsx:50-53` (`typed` commits any prefix that reads as a day), `day-typed.ts:31`
  (two-digit year read as 20xx), `actions.ts:2922-2952` (no lower bound; `year: false`). Screenshot `UI-02-saved.png`
  read: the step dated "4 Dec 2020", "Due to ship 4 Dec".
- **On the new date field:** the field is OD-66's (built in `6b20c098`); the owner's decision is that date fields write
  the day as Sila does, not that a prefix is taken while typing: the defect is in the implementation.

## UI-03 The e-mail that corrects an earlier one about the same file is held for good

**Verdict: CONFIRMED.** Medium. Ran on `sila_test_vf` (ML-AUDIT-2 `held` / `same` while ML-AUDIT-1 is `pending`). Read
`mail/burst.ts:52-60`.

## UI-04 Banks, shipping agents and lines are offered "Ask Sila's team", and every question is refused

**Verdict: CONFIRMED.** Medium. Ran (bank, agent, line refused; importer passes). Read `help.tsx:43`,
`actions.ts:8679-8681`. OD-24 (help on at launch) and OD-69 (help tailored to each party): right.

## UI-05 The verify page promises who signed a document; the public is never shown the signer

**Verdict: CONFIRMED.** Medium. Ran (the page still says "who sent and signed it"). Read `verify/page.tsx:35`,
`live-verify.tsx:98`, `verify.ts:32, 64, 111`. WRD-010 is not among the site items the owner left to launch (batch 1,
Q6 names WRD-002, 003, 005, 012, 037): right.

## UI-06 E-mails that never went (timed out, held) are counted nowhere and told to no one

**Verdict: CORRECTED** (one statement, and its relation to the first audit). Severity stays **medium**.

- Ran on `sila_test_vf` (no outbox check names the expired invitation). Read `ops/status.ts:64-74` (`expired` and
  `held` not among the statuses read).
- **With OD-20:** OD-20 was decided by the audit ("Decided by the audit" 4): the person told on screen, the e-mail
  counted on the health page. It sits in `ROADMAP.md` R4, item 4. **Correction:** "R4 shipped without it" is not
  established: R4 is being delivered item by item (commits `da0879a9`, `f7942817`, `14f5f694`, `7f34303`), and no
  commit or build note claims OD-20 done. The card is the first audit's **CR11-008** (low), still open and widened (held
  e-mails, the person not told), against a decision not yet built. It keeps its place as a reopening of CR11-008 (the
  register's "first audit's ID" column), with OD-20 as its basis. Medium stays: an invitation that never left is
  extra work and confusion for the company and for Sila's admin, in part of the cases.

## UI-07 Everyone who joins from an invitation gets every later e-mail English-first

**Verdict: CONFIRMED.** Low. Ran on `sila_test_vf` (Keycloak's admin API mocked, nothing made at Keycloak):
`users.lang` is `en`. Read `routes/auth.ts:526, 531`, `accounts.ts:66`.

## UI-08 "Your client registered" takes the broker to its desk, not to the client

**Verdict: CONFIRMED.** Low. Ran (`/broker/clients/`). Read `events.ts:71`.

---

## SC-01 A change of APP_SECRET, done as the runbook says, stops every command

**Verdict: CONFIRMED.** Critical.

- Ran on `sila_test_vf`: after the runbook's steps the next command throws "Unsupported state or unable to authenticate
  data". Read `yearly.ts:26-33` (`keyOf` opens the year key under `APP_SECRET` / `_PREVIOUS`), `main.ts:150-160`
  (resealing moves links and Gmail, not `retention_keys`), `ops/keys.ts:13-20` (`keysHold` never reads
  `retention_keys`), `MOVING-SERVERS.md` "Changing the secret on purpose" steps 1-3 (as the card quotes).
- Severity: every party left without the service until the previous secret is put back: critical per §5.

## SC-02 The retention sweep fails on the first used signature made before the year keys

**Verdict: CORRECTED** (law reference). Severity stays **high**.

- Ran on `sila_test_vf` ("a used signature does not change"). Read `drizzle/0026_signature_act.sql:16` (any update of a
  `used` row refused), `yearly.ts:65-66` (the update; the `y1.` test on `ip` only), `ops/retention.ts:87-95`,
  `main.ts:341` (`.catch(() => {})`).
- **Correction to the basis:** CITRA's Data Privacy Protection Regulation (Decision 26/2024, 7 February 2024, Gazette
  18 February 2024) applies, since that decision, to service providers **licensed by CITRA** (telecommunications and
  internet providers), as the secondary sources agree (CITRA's record at cybersecuritydatabase.org; Chambers 2025 and
  2026; Al Tamimi, May 2024; DataGuidance, November 2024). Nothing shows Sila is such a licensee, so the regulation's
  storage limitation is **not shown to bind Sila**. The breach the card proves is of Sila's own published privacy
  notice (`legal.ts:127, 134`) and OD-73; the Electronic Transactions Law 20/2014 and its Executive Regulations
  (Art. 2(3): records kept for the periods the parties' policies and agreements set, as secondary sources summarise it;
  not read at source by VF) are the general frame. Replace "storage limitation under the data protection regulation
  Sila cites (CITRA DPPR 26/2024…)" by that. The severity rests on the notice and on every file's records outliving
  ten years unseen: kept.
- Distinct from SC-01, SC-04, SC-05 and SC-09 (see the retention note below).

## SC-03 A busy brokerage's whole state holds the server's one thread for seconds (reopens SEC-A021)

**Verdict: CONFIRMED.** High. Ran on `sila_test_vf`: the projection held the thread **3,163 ms** (the card's run:
3,739 ms; same order, machine-dependent). Read `projection.ts:53, 71-104`, `kept.ts:13, 74-81`. The stand figures
(14.6 s for 30 MB) were not re-run by VF (SC's own stand); the test's figure alone shows the stall.

## SC-04 The e-mails swept after twelve months leave the ledger check reporting tampering

**Verdict: CONFIRMED.** Medium. Ran on `sila_test_vf` (three `mails:` problems). Read `ops/retention.ts:18` (plain
`delete from mails`), `rows.ts:69`. Law 20/2014's evidence basis is as the first audit graded it; not re-read.

## SC-05 A file's signatures and audit lines are kept for ever, though the notice says they end with the file

**Verdict: CORRECTED** (law reference, as SC-02). Severity stays **medium**.

- Ran on `sila_test_vf` (the signature and two audit lines remain). Read `ops/retention.ts:36-45` (`OF_FILE` without
  `signatures` or `audit`), `legal.ts:127` ("A shipment file, with its documents, messages and signatures, is kept for
  ten years … then deleted") and `:134`.
- **Correction:** drop CITRA DPPR 26/2024 from the basis (scope: CITRA licensees, see SC-02); the basis is the published
  notice and OD-73.

## SC-06 Taking an account back leaves its API keys working for up to a year

**Verdict: CONFIRMED.** Medium. Ran on `sila_test_vf` with the shared Keycloak (the test's own `@example.com` user,
deleted by the test): 200 where 401 is expected. Read `accounts.ts:100-107`, `routes/auth.ts:364-381`,
`apikeys.ts:32-39`. ASVS 4.0.3 V3.3.3 (terminate other sessions after a password change, "including change via password
reset/recovery", effective across the application): right.

## SC-07 A Keycloak that doesn't answer holds every signed-in request

**Verdict: CONFIRMED.** Medium. Ran (still waiting after 20 s). Read `oidc.ts:97-106` (`tokenCall` without a signal;
discovery has 15 s at `:61`).

## SC-08 One filing package of large scans takes some 300 MB of memory, on 512 MB hosts

**Verdict: CONFIRMED.** Medium (confidence medium, as the card says). Ran on `sila_test_vf`: **368 MB** taken while
the package was built (the card's run: 418 MB). Read `routes/api.ts:103` (`JOIN_BYTES` 150 MB), `kit.ts:102-112`.

## SC-09 A year's key made in a command that rolls back is kept and used, but never stored

**Verdict: CONFIRMED.** Medium. Ran on `sila_test_vf` (`openYearly` null where 203.0.113.7 was sealed). Read
`yearly.ts:26-33` (insert through the command's `q`, `cache.set` before commit). Medium for a rare trigger ("an error in
part of the cases"): right.

## SC-10 A redirect to an internal address written as IPv4-mapped IPv6 is still followed (reopens SEC-A014 in part)

**Verdict: CONFIRMED.** Low. Ran (`privateAddress("::ffff:7f00:1")` false; the redirect passes the check and fails only
on `EAFNOSUPPORT`). Read `lib/get.ts:25-45`.

---

## The overlaps the lead asked about

- **AG-03 against the M7-C-07 claim:** M7-C-07 is fixed only for documents the declaration is made from (the invoice in
  `agency-desks.test.ts`); a certificate only the agency reads keeps the mark. AG-03 reopens M7-C-07 in part; the OD-22
  note "M7-C-07 fixed" is to read "fixed for the sheet's documents". Not a duplicate.
- **UI-06 with OD-20:** OD-20 is decided (by the audit) and planned in R4 item 4, not yet built; UI-06 is CR11-008 still
  open and widened. Kept as one card reopening CR11-008; the statement that R4 shipped without it is struck.
- **SC-01, SC-02, SC-04, SC-05, SC-09 (the retention work of 7 December, `15a547b9`, `a4034367`, `3c221da4`):** five
  causes in five places, five fixes; none is a duplicate.
  - SC-01: year keys not moved when `APP_SECRET` changes (`main.ts`, `ops/keys.ts`).
  - SC-02: the signatures' guard refuses the sweep's erasure, and one failing part stops the sweep (`0026` guard,
    `yearly.ts:66`, `retention.ts`).
  - SC-04: mails deleted without their ledger events (`retention.ts:18`).
  - SC-05: signatures and audit lines outside what a file's end deletes (`OF_FILE`).
  - SC-09: a year key inserted inside a command's transaction and cached before commit (`keyOf`).
  SC-01 and SC-09 share `keyOf` but not the cause; SC-02 and SC-05 both touch signatures, one erasing personal parts at
  five years, the other ending rows at ten years. The lead may group them under one heading in the report.
- **UI-01 with SCR-013:** a defect in SCR-013's fix (`04867180`), not a duplicate; related to FL-02 but another cause.
- **UI-02 on the new date field:** the field is OD-66's (`6b20c098`); the defect is the field's typing rule and the
  server's missing lower bound, not the decision.
- **Other pairs checked and found distinct:** LW-02 and LW-05 (share the "full ban" mechanism in their fixes); LW-04 and
  AG-01; FL-03 and FL-04; FL-05, FL-07 and FL-08; DT-06 and DT-07; DT-01, DT-09 and DT-10 (all in the package's items,
  three causes); DR-03 and DR-07; UI-03 and UI-06.

## Summary

| ID | Auditor's severity | Verdict | Final severity | Reason |
|---|---|---|---|---|
| LW-01 | Critical | Corrected | Critical | Reproduced; Art. 6's fine is discretionary and transport confiscated only where owners knew |
| LW-02 | High | Corrected | High | Reproduced; textiles ban is Res. 2375 para. 16 (read at the UN) |
| LW-03 | High | Corrected | High | Reproduced; consequence rests on PAFN Art. 58 (and 5, 29, 54), not Arts. 41-42 |
| LW-04 | Medium | Corrected | Medium | Reproduced (the twelve ids); same law reference correction as LW-03 |
| LW-05 | Medium | Corrected | Medium | Reproduced; latest reaffirmation is Res. 2806 (2025) para. 14 |
| LW-06 | Medium | Confirmed | Medium | Reproduced; PAFN Arts. 12-14 read |
| LW-07 | Low | Confirmed | Low | Reproduced; Res. 1483 para. 7 and 2199 para. 17 read at the UN |
| LW-08 | Low | Confirmed | Low | Reproduced; PAFN Arts. 18, 26 read |
| DR-01 | High | Confirmed | High | Lakh and apostrophe grouping misread, sure |
| DR-02 | High | Confirmed | High | Dot-thousands weights misread at 0.9 outside certificates |
| DR-03 | Medium | Confirmed | Medium | First pattern wins in `callsIn` |
| DR-04 | Medium | Confirmed | Medium | Table stops at the page break |
| DR-05 | Medium | Confirmed | Medium | Wrapped origin ends the table (pack 51) |
| DR-06 | Medium | Confirmed | Medium | Pounds read as kilograms |
| DR-07 | Medium | Confirmed | Medium | Label under a label taken as the value |
| DR-08 | Medium | Confirmed | Medium | TIFF/WebP become a details page in Sila's PDFs |
| DR-09 | Low | Confirmed | Low | Hijri year read as Gregorian |
| DR-10 | Low | Confirmed | Low | Master AWB check digit never checked |
| DR-11 | Low | Confirmed | Low | The form drops the unit's doubt (CR4-007 in part) |
| DR-12 | Low | Confirmed | Low | AI reader one setting away, against batch 3 Q5 |
| DT-01 | High | Confirmed | High | Items labelled with the first invoice's currency, total 0 |
| DT-02 | High | Confirmed | High | Missing freight invoice only flags; owner's batch 3 Q1 makes it a stop |
| DT-03 | Medium | Confirmed | Medium | Filed sheet recomputed from today's tariff and accounts |
| DT-04 | Medium | Confirmed | Medium | Watcher's idempotency key loses a repeated change (CR2-002) |
| DT-05 | Low | Corrected | Low | CBK figures confirmed at cbk.gov.kw; Sila's EUR rate is 0.334750, not 0.334751 |
| DT-06 | Low | Confirmed | Low | Bare `Math.round` and box 31 by subtraction |
| DT-07 | Low | Confirmed | Low | Two box 28 totals a fils apart |
| DT-08 | Low | Confirmed | Low | WCO trade terms from the file, not the invoice |
| DT-09 | Low | Confirmed | Low | Producer missing from the package's items |
| DT-10 | Low | Confirmed | Low | Package prints dinars without fils |
| DT-11 | Low | Confirmed | Low | Air box 11 and sea/air box 8 neither filled nor explained |
| FL-01 | High | Corrected | High | Reproduced; basis is Maritime Commercial Law Arts. 177(2), 185(1), not Hague Rules 3(3)-(4) |
| FL-02 | High | Corrected | High | Reproduced; Civil Code Art. 717(1); fix must spare OD-18's closure case (VF test) |
| FL-03 | Medium | Confirmed | Medium | Release recorded before the bank decides |
| FL-04 | Medium | Confirmed | Medium | Bank's contrary acts accepted after the release record |
| FL-05 | Medium | Confirmed | Medium | Deferred credit asks the importer to settle now |
| FL-06 | Medium | Confirmed | Medium | UCP 600 Art. 29(a) not applied when 41a names a bank |
| FL-07 | Medium | Confirmed | Medium | ISBP 745 B2(c), B5(a) read; maturity from wrong dates |
| FL-08 | Low | Confirmed | Low | Two sentences run together |
| AG-01 | High | Confirmed | High | Desk reads an excepted ban as whole; trade side uses `wholeBan` |
| AG-02 | Medium | Confirmed | Medium | `agencyDecides` without `st` closes MOH's steps |
| AG-03 | Medium | Confirmed | Medium | M7-C-07 fixed only for the sheet's documents |
| AG-04 | Medium | Confirmed | Medium | Preview's desk entries kept when acting |
| AG-05 | Medium | Confirmed | Medium | OD-56 line gone once PAFN acts |
| AG-06 | Low | Confirmed | Low | Head of one post removes no-post officers |
| UI-01 | High | Confirmed | High | SCR-013's fix opens a signing drawer for an unsigned act |
| UI-02 | Medium | Confirmed | Medium | Prefix of a typed date taken; no lower bound on the server |
| UI-03 | Medium | Confirmed | Medium | A different e-mail held as "same" |
| UI-04 | Medium | Confirmed | Medium | Help offered to parties it refuses |
| UI-05 | Medium | Confirmed | Medium | Verify page promises the signer |
| UI-06 | Medium | Corrected | Medium | CR11-008 still open against OD-20 (R4 item 4, not built); "R4 shipped without it" struck |
| UI-07 | Low | Confirmed | Low | Accounts from invitations stored `en` |
| UI-08 | Low | Confirmed | Low | Notice links to the desk, not the client |
| SC-01 | Critical | Confirmed | Critical | Year keys not moved on secret rotation; every command fails |
| SC-02 | High | Corrected | High | Reproduced; CITRA DPPR 26/2024 binds CITRA licensees only: basis is Sila's notice and OD-73 |
| SC-03 | High | Confirmed | High | Whole-state read holds the thread (3.2 s on VF's run) |
| SC-04 | Medium | Confirmed | Medium | Mail sweep leaves ledger "deleted outside the rules" |
| SC-05 | Medium | Corrected | Medium | Reproduced; CITRA DPPR dropped from the basis |
| SC-06 | Medium | Confirmed | Medium | API keys survive a reset |
| SC-07 | Medium | Confirmed | Medium | Token call has no time limit |
| SC-08 | Medium | Confirmed | Medium | 368 MB on VF's run (card 418 MB) |
| SC-09 | Medium | Confirmed | Medium | Year key cached before its insert commits |
| SC-10 | Low | Confirmed | Low | Mapped IPv6 forms read as public |

**Counts:** 63 cards. **Confirmed 52, corrected 11, refuted 0.**

The eleven corrected cards: LW-01, LW-02, LW-03, LW-04, LW-05, DT-05, FL-01, FL-02, UI-06, SC-02, SC-05 (a law
reference, a figure or a statement; FL-02 also in its fix). LW-07 and FL-07 are counted as confirmed: their references
were right as given (VF only raised LW-07's confidence to checked and named ISBP B6 as an optional addition to FL-07).

**Final by severity (unchanged by the verification):** critical 2, high 12, medium 31, low 18 (total 63). No severity
was changed: in each case the consequence follows from the rule the card names, kept as "may".
