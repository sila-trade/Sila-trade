# Sila, second audit: findings for the developers

Commit audited: `7f1b7a95` on `sila-redesign`, 7 December 2026 (the hosted Test site runs `b40a7c8` and was not audited).
63 findings: critical 2, high 12, medium 31, low 18. Every finding was reproduced by the
verifier (VF): 52 confirmed, 11 corrected, none refuted; its corrections are binding and are already
written into the fixes, tests and bases below.

In the order to fix them: the critical ones, the high ones, then by section (medium before low). Each finding has its
proof test, which fails on `7f1b7a95` for the reason given and passes once the fix lands. The proofs stay out of CI
until then. Run one with the command under "Steps to reproduce"; the database ones need a test database of your own.

The report for everyone else is `docs/audit/2/REPORT.html`; one row per finding is in `docs/audit/2/REGISTER.csv`.

## Contents

1. [LW-01](#lw-01) Critical: Goods shipped from Israel, or bought from a supplier in Israel, open and pass as any other file
2. [SC-01](#sc-01) Critical: A change of APP_SECRET, done as Sila's runbook says, stops every command for every party
3. [LW-02](#lw-02) High: Goods the UN bars from North Korea open and pass
4. [LW-03](#lw-03) High: A ban on "processed" poultry or ruminant meat "and its derivatives" misses sausages and animal fats
5. [AG-01](#ag-01) High: PAFN's desk reads a ban the goods may be excepted from as a ban outright: "Not admitted: re-exported", no plan to make
6. [DT-02](#dt-02) High: Under EXW, FCA, FAS and FOB the licensed broker can approve with the freight missing from the customs value (box 28)
7. [DT-01](#dt-01) High: With invoices in two currencies, the filing package and the sheet's items put every item's value under the first invoice's currency, and total it as 0
8. [FL-02](#fl-02) High: The broker files a declaration after the importer has ended its appointment, and the file can't go to another broker
9. [UI-01](#ui-01) High: The importer can't end its broker's appointment: "End" opens a signing panel the server refuses
10. [FL-01](#fl-01) High: The seller closes the importer's file after the importer has paid for the goods, or while it holds the original bills
11. [DR-01](#dr-01) High: An Indian or Swiss invoice is read a hundred thousand times too small, and marked sure
12. [DR-02](#dr-02) High: A weight with a dot for thousands is read a thousand times too small, and marked sure
13. [SC-03](#sc-03) High: A busy brokerage's whole state holds the server's one thread for 12 to 15 seconds, and every party waits (reopens SEC-A021)
14. [SC-02](#sc-02) High: The retention sweep fails on the first signature made before the year keys, and then no file ever ends
15. [LW-04](#lw-04) Medium: Twelve curated poultry bans carry an exception their source doesn't state
16. [LW-05](#lw-05) Medium: Charcoal of Somali origin is only named as a condition; nothing stops it
17. [LW-07](#lw-07) Low: Iraqi and Syrian antiquities: the UN's trade bans are not named
18. [LW-06](#lw-06) Medium: Nothing tells the supplier, before shipping, that food must carry its Arabic label
19. [LW-08](#lw-08) Low: Meat extracts and food made with animal fats are not asked a halal certificate
20. [DR-08](#dr-08) Medium: A TIFF or WebP document is taken at upload, but doesn't reach the filing package or the bank's set
21. [DR-10](#dr-10) Low: The master air waybill number on the declaration sheet is never checked against its check digit
22. [DT-03](#dt-03) Medium: A filed declaration's duty and numbers change when the tariff or an account changes after the filing
23. [DT-06](#dt-06) Low: The duty boxes are not each rounded half up from the item's CIF value
24. [DT-07](#dt-07) Low: The sheet states two different box 28 totals, a fils apart
25. [DT-08](#dt-08) Low: The WCO data's trade terms are the file's, while the sheet declares and values on the invoice's
26. [DT-09](#dt-09) Low: The filing package's items leave out each item's producer, which the sheet and the WCO data carry
27. [DT-10](#dt-10) Low: The filing package prints dinars without their fils
28. [DT-11](#dt-11) Low: An air file's sheet gives box 11 nothing and no reason; sea and air sheets the same for box 8
29. [UI-02](#ui-02) Medium: A date typed with its year cut short is saved as a day years back, and the notices hide the year
30. [AG-02](#ag-02) Medium: The Ministry of Health's desk closes its samples and results once it records the release to the licensed warehouse
31. [AG-03](#ag-03) Medium: An agency's "documents checked" mark survives a corrected certificate it read
32. [AG-04](#ag-04) Medium: A desk moved from preview to acting reads, and counts, files nobody sent it
33. [AG-05](#ag-05) Medium: Once PAFN's desk acts, the importer and broker lose PAFN's sampling line until PAFN plans, and on files not sent to customs for good
34. [AG-06](#ag-06) Low: A head of one post removes the pre-arrival desk's officers
35. [FL-03](#fl-03) Medium: Under a credit, the importer records that its bank released documents the bank hasn't examined yet
36. [FL-04](#fl-04) Medium: After the importer records that its bank released the documents, the bank can still record them unpaid and return them
37. [FL-05](#fl-05) Medium: A credit that pays at maturity tells the importer to settle now, and says the documents are released only after it pays
38. [FL-06](#fl-06) Medium: A credit "available with any bank" (or with the issuing bank) isn't extended when it expires on Kuwait's weekend
39. [FL-07](#fl-07) Medium: A credit's maturity is counted from the wrong date ("after B/L date", "after sight"), and the bank's correct date is flagged
40. [DR-03](#dr-03) Medium: A credit's insurance, certificate of origin or packing list is read as the invoice when its clause mentions the invoice
41. [DR-04](#dr-04) Medium: A goods table over several pages is read on its first page only
42. [DR-06](#dr-06) Medium: A weight in pounds is read as that many kilograms
43. [DR-07](#dr-07) Medium: In a column of labels, a value beside its label loses to the next label under it
44. [DR-09](#dr-09) Low: A Hijri date is read as a Gregorian day of the year 1448
45. [DR-11](#dr-11) Low: A line read without its unit still shows "pcs", unmarked (reopens CR4-007)
46. [DR-12](#dr-12) Low: The AI reader the owner barred can still be switched on by a setting
47. [UI-03](#ui-03) Medium: The e-mail that corrects an earlier one about the same file is held for good
48. [UI-04](#ui-04) Medium: Banks, shipping agents and lines are offered "Ask Sila's team", and every question is refused
49. [UI-06](#ui-06) Medium: E-mails that never went (timed out, held) are counted nowhere and told to no one (OD-20, CR11-008)
50. [FL-08](#fl-08) Low: The importer's notice of a credit honoured at maturity runs two sentences together
51. [UI-07](#ui-07) Low: Everyone who joins from an invitation gets every later e-mail English-first, for good
52. [UI-08](#ui-08) Low: "Your client registered" takes the broker to its desk, not to the client
53. [DR-05](#dr-05) Medium: A wrapped country of origin beside wrapped units ends the goods table: Sila's own pack 51 loses a line
54. [DT-04](#dt-04) Medium: The regulation watcher loses a change to a text it reported once before (first audit CR2-002, still open; the watcher is now on)
55. [DT-05](#dt-05) Low: The rate Sila shows as the Central Bank of Kuwait's is a five-figure mirror's inverse, not the Bank's figure
56. [SC-04](#sc-04) Medium: The e-mails swept after twelve months leave the ledger check reporting tampering
57. [SC-05](#sc-05) Medium: A file's signatures and audit lines are kept for ever, though the privacy policy says they end with the file
58. [SC-06](#sc-06) Medium: Taking an account back leaves the API keys made on it working for up to a year
59. [SC-07](#sc-07) Medium: A Keycloak that doesn't answer holds every signed-in request
60. [SC-08](#sc-08) Medium: One filing package of large scans takes some 300 MB of the server's memory, on 512 MB hosts
61. [SC-09](#sc-09) Medium: A year's key made in a command that rolls back is kept and used, but never stored
62. [SC-10](#sc-10) Low: A redirect to an internal address written as IPv4-mapped IPv6 is still followed (reopens SEC-A014 in part)
63. [UI-05](#ui-05) Medium: The verify page promises who signed a document; the public is never shown the signer (WRD-010, widened)


---

## Critical

<a id="lw-01"></a>
### 1. LW-01 · Critical · Goods shipped from Israel, or bought from a supplier in Israel, open and pass as any other file

- **Section:** Countries
- **Where:** Importer → New shipment (wizard) → Origin, Shipped from, Supplier → Open; then every check on the file. Server: `createShipment`, `runChecks`
- **Verifier:** Corrected. Reproduced (shipped from Israel and a supplier in Israel pass; origin IL refused). Law 21/1964 Arts. 1 and 2 as the card says. Corrected: Art. 6's fine of up to KD 5,000 may be added to the hard labour; the goods are always confiscated, the means of transport only where their owners knew.
- **Confidence:** Checked (code and test). The law's text from a secondary copy of the Gazette; whether customs today applies Art. 2's "re-shipped" limb to a third-country product transhipped at Haifa: not confirmed in practice.

**What's wrong.**

Sila bars a file only when its stated origin is `IL`. `BARRED_ORIGINS` is built from the `boycott` requirement's `{ country: ["IL"] }` and `barredOrigin(cc)` is asked only of the origin country (at opening, for other suppliers' goods, in the origin check). Proved: `createShipment` with `country: "CN", from: "IL", locode: "ILHFA"` (cotton fabric 520821000000 loaded at Haifa) opens as `SF-26-0417`, and its checks show no ban (the origin check reads "Waiting for the invoice"). An importer can `inviteOrg(…, "Haifa Trading", "IL", "sales@example.com")` and open a file with that supplier and origin `CN`: no ban either. The control (origin `IL`) is refused with `prohibited`. The port of loading the bill of lading gives later (`origin.from` from `polCode`) is not read by the origin check either.

**Steps to reproduce.**

1. Where it shows: Importer → New shipment (wizard) → Origin, Shipped from, Supplier → Open; then every check on the file. Server: `createShipment`, `runChecks`
2. What the auditor did: Core test on `7f1b7a95`: `cd server && npx vitest run test/zz-audit/LW/LW-01.test.ts` (2 of 3 fail: shipped from Israel, supplier in Israel; the control passes). File `SF-26-0417` in the seeded state.
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-01.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/regulation/requirements.ts:138`
- `web/src/lib/sila/engine.ts:2619`, `:2621`, `:2851`
- `web/src/lib/sila/actions.ts:376`, `:1108`, `:1114`, `:3475`, `:5882` (`inviteOrg` takes any country)
- `web/src/lib/sila/wizard-page.ts:154`

**How it should be.**

A file is barred, at opening and on every check, when (a) its origin or any line's origin is `IL` (as now), (b) the goods are shipped from Israel (`origin.from === "IL"`, or the place of loading is an Israeli UN/LOCODE, by the wizard or from the transport document), or (c) a supplier on the file is a company whose country is `IL`. The same refusal code and words as today (`prohibited`, citing Law 21/1964 Art. 1 or Art. 2 as the case is).

**The fix.**

1) `web/src/lib/sila/regulation/requirements.ts:138`: `R("boycott", "kgac", { any: [{ country: ["IL"] }, { shippedFrom: ["IL"] }] }, …)` and cite `kw-law-21-1964` Arts. 1, 2. 2) `web/src/lib/sila/engine.ts:2619`: build `BARRED_ORIGINS` from every country a prohibition's `country` or `shippedFrom` trigger names at top level or inside a top-level `any`; add `barredFrom(cc)` for the shipped-from countries and `barredParty(st, orgId)` = `barredOrigin(st.orgs[orgId]?.country)`. 3) `engine.ts:2851` (`originCheck`): fail with `ban: true` also when `barredFrom(s.origin.from ?? s.origin.locode?.slice(0, 2))` or `barredParty(st, s.exporter)` or any `s.suppliers` is barred. 4) `actions.ts:1114` (`createShipment`): `needSaid(!barredOrigin(d.country) && !barredFrom(d.from ?? d.locode?.slice(0, 2)) && !barredParty(st, d.exporter ?? ""), "prohibited", …)`; `actions.ts:1108` the same for each `others[].exporter`; `actions.ts:376` and `:3475` (supplier added, origin changed) the same for the supplier named and the place. 5) `wizard-page.ts:154`: show the bar for the shipped-from country and the supplier too.

**The test.**

`server/test/zz-audit/LW/LW-01.test.ts`: a file of Chinese goods loaded at Haifa (`from: "IL"`, `ILHFA`), and a file with a supplier invited with country `IL`, are each refused `prohibited` or carry a check with `ban: true`; a file of Israeli origin stays refused (control). Move it into `server/test/full-bans.test.ts` once fixed.

Proof test: `server/test/zz-audit/LW/LW-01.test.ts`.

**Basis.** Law 21 of 1964 on the Unified Law for the Boycott of Israel (Official Gazette Kuwait Al-Youm No. 479, 31 May 1964; in force, the Government told the National Assembly's foreign affairs committee in June 2021 it holds to it), Art. 1 (no agreement with bodies or persons resident in Israel or of its nationality), Art. 2 (Israeli goods: made in Israel or containing any Israeli part, "whether they come from Israel directly or indirectly"; "goods re-shipped from Israel" are deemed Israeli), Art. 5 (free zones and transit), Art. 6 (temporary hard labour of three to ten years; a fine of up to KD 5,000 may be added; the seized goods confiscated, the means of transport only where their owners knew). Text read from almohami.com's copy of the Gazette text (secondary; Sila's registry holds the law by reference only, `law.ts:238`); read again by the verifier at aljarida.com and in eastlaws.com's record (issued 20 May 1964).

<a id="sc-01"></a>
### 2. SC-01 · Critical · A change of APP_SECRET, done as Sila's runbook says, stops every command for every party

- **Section:** Server, data and security
- **Where:** Server: not on a screen (every act on every screen answers 500)
- **Related:** With SC-02, SC-04, SC-05 and SC-09: the retention work of 7 December (15a547b9, a4034367, 3c221da4); five causes, five fixes.
- **Verifier:** Confirmed. Reproduced: after the runbook's steps the next command throws "Unsupported state or unable to authenticate data". Critical: every party left without the service until the previous secret is put back.
- **Confidence:** Checked

**What's wrong.**

Nothing moves the year keys. At start, `main.ts:155-160` reseals request links and the Gmail connection, `rewrapFiles` the files' keys; `retention_keys` is never resealed, and `keysHold` (`ops/keys.ts:13`, which `npm run check-keys` prints) never reads it, so step 3 of the runbook ("check-keys shows nothing left under the previous value") passes. Once `APP_SECRET_PREVIOUS` is removed, `keyOf` (`yearly.ts:30`) can't open the year's key and throws; `execute` seals every command's arguments inside its transaction (`core/execute.ts:223`), so every command fails with 500 ("Unsupported state or unable to authenticate data"); so does every signature begun (`auth/signing.ts:178`), the replay of a command sent twice (`execute.ts:131`) and the person's data export (`routes/auth.ts:238`). Reproduced: `SC-01.test.ts` runs the runbook's steps (old secret, a command; new secret with the old as previous, the start's `resealTokens`, a command; `keysHold` clean, `previousOnly` 0; previous removed) and the next `sendMessage` throws. The same follows from moving to a new host with a wrong `APP_SECRET` on a database with no file or link yet sampled: `keysHold` says nothing, commands fail.

**Steps to reproduce.**

1. Where it shows: Server: not on a screen (every act on every screen answers 500)
2. What the auditor did: `sila_test_sc`; `SC-01.test.ts` fails on 7f1b7a95 with "Unsupported state or unable to authenticate data" at `execute`; code read: `main.ts:141-161`, `ops/keys.ts`, `scripts/check-keys.ts`, `yearly.ts`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-01.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/auth/yearly.ts:28-31`
- `server/src/main.ts:155-160`
- `server/src/ops/keys.ts:13-20`
- `server/scripts/check-keys.ts:20-24`
- `server/src/core/execute.ts:223`
- `server/src/auth/signing.ts:178`
- `docs/build/MOVING-SERVERS.md:35-38`

**How it should be.**

Replacing `APP_SECRET` moves the year keys like every other sealed value: at start, with `APP_SECRET_PREVIOUS` set, each `retention_keys.sealed` that opens only under the previous secret is sealed again under the current one; `keysHold` counts year keys that open under neither secret (`wrongKey` when none opens) and those still needing the previous one, and check-keys prints them; a year key that can't be opened makes the start stop with the same plain message as files and links. Better still, the year keys are sealed under their own key (`FILES_KEY` or a `RETENTION_KEY`), not the app secret that sessions and CSRF use.

**The fix.**

`server/src/auth/yearly.ts`: add `export async function resealYearKeys(pool: Pool, n = 200)` that selects `period, sealed from retention_keys where sealed is not null`, skips a row that `open(secrets[0], PURPOSE, sealed)` opens, opens it with `open(secrets[1]!, …)` and writes `seal(secrets[0]!, PURPOSE, key)`; and `export async function yearKeysHeld(pool)` returning `{ sample, lost, previousOnly }` the same way as `core/sealed.ts tokensHeld`. `server/src/main.ts:155`: inside `if (config.APP_SECRET_PREVIOUS)`, after `resealTokens`, loop `resealYearKeys` and log how many moved. `server/src/ops/keys.ts keysHold`: add `years: await yearKeysHeld(pool)` to the report, count it in `wrongKey` (`years.sample > 0 && years.lost === years.sample`) and in `keysMessage`; `scripts/check-keys.ts`: print it and fail on `years.lost`. `docs/build/MOVING-SERVERS.md` step 3: name the year keys.

**The test.**

`server/test/zz-audit/SC/SC-01.test.ts` (as is, it passes after the fix): after the runbook's steps a command is written and the first year's sealed arguments open. Add to `server/test/retention.test.ts`: `keysHold` reports a year key that opens under neither secret as `wrongKey`.

Proof test: `server/test/zz-audit/SC/SC-01.test.ts`.

**Basis.** ASVS 4.0.3 V6.4.2 (keys can be replaced), V1.6.3 (key rotation without loss); the owner's retention decision OD-73 (erasure by destroying the year's key: the keys must survive everything else); Sila's own runbook `docs/build/MOVING-SERVERS.md`.

---

## High

<a id="lw-02"></a>
### 3. LW-02 · High · Goods the UN bars from North Korea open and pass

- **Section:** Countries
- **Where:** Importer → New shipment → Origin "North Korea" → goods → Open; the file's checks. Server: `createShipment`, `runChecks`
- **Related:** Shares the "full ban" mechanism of its fix with LW-05.
- **Verifier:** Corrected. Reproduced (four KP files open; the Chinese control passes). Res. 2397 para. 6 and Res. 2371 paras. 8-9 read at the UN. Corrected: the textiles ban is Res. 2375 (2017) para. 16. Kuwait's implementing instrument: not found, stays uncertain. Shares the "full ban" mechanism with LW-05; two distinct defects.
- **Confidence:** Checked for the code and for Res. 2397 para. 6 and Res. 2371 paras. 8-9; medium for Kuwait's implementing measure (not found). The textiles paragraph, Res. 2375 para. 16, was read at source by the verifier.

**What's wrong.**

No requirement names `KP` (`requirements.ts`: only `IL` and the Somali charcoal carry countries). Proved: files of origin `KP` for cotton T-shirts `610910000001`, shrimps `030617000000`, iron ore `260111000001` and engines `840734100000` all open; their checks carry no ban and no condition. Sila knows the DPRK is under UN sanctions: `diligence.ts:80, 94, 102` fail a bank account there (FATF call for action; "Iran and North Korea are under UN sanctions too") but nothing reaches goods.

**Steps to reproduce.**

1. Where it shows: Importer → New shipment → Origin "North Korea" → goods → Open; the file's checks. Server: `createShipment`, `runChecks`
2. What the auditor did: Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-02.test.ts` (4 fail, control passes).
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-02.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/regulation/requirements.ts:135-139` (where the other UN ban and the boycott sit)
- `web/src/lib/sila/engine.ts:1488-1497` (`lawBars`: every prohibition without an age limit becomes a condition), `:2619`
- `web/src/lib/sila/actions.ts:1114`
- `web/src/lib/sila/law.ts:434-437` (the UN instruments registered)

**How it should be.**

Goods of North Korean origin (any line's origin `KP`, or shipped from `KP`) under a code the resolutions list are refused at opening like a boycotted origin (a full ban: no condition the goods can meet). The ban names each resolution and paragraph. A line outside the lists is unaffected.

**The fix.**

`web/src/lib/sila/regulation/lists.ts`: `export const DPRK_BANNED` with the codes the resolutions name, each entry commented with its paragraph: `"07", "08", "12", "25", "44", "84", "85", "89"` (Res. 2397 para. 6); `"03", "1604", "1605"` (seafood in all forms, Res. 2371 para. 9); `"2601", "7201", "7202", "7203"` (iron ore and iron) and `"2701"` (coal) (Res. 2371 para. 8); chapters `"50"` to `"63"` (textiles, Res. 2375 para. 16); the metals, ores and statues of Res. 2270 paras. 29-30 and Res. 2321 once those paragraphs are read at source. `requirements.ts`: `R("unsc-dprk", "kgac", { all: [{ hs: DPRK_BANNED }, { any: [{ country: ["KP"] }, { shippedFrom: ["KP"] }] }] }, "prohibition", …, cite("unsc-2397-2017", "6"), …)`, and register the resolutions in `law.ts` (as `unsc-2036-2012` is). `engine.ts`: a prohibition whose trigger is a list of codes plus a country (no other condition) is a full ban: give `Requirement` a `full?: true` flag, set it here, and in `lawBars` (`engine.ts:1497`) push a `{ key: "measures", state: "fail", ban: true }` check for a `full` prohibition instead of adding it to `conditions`; in `createShipment` (`actions.ts:1114`) refuse `prohibited` when a `full` prohibition meets the opening's lines.

**The test.**

`server/test/zz-audit/LW/LW-02.test.ts`: four files of `KP` origin (T-shirts, shrimps, iron ore, engines) are refused `prohibited` or carry a ban; the same T-shirts of Chinese origin do not (control).

Proof test: `server/test/zz-audit/LW/LW-02.test.ts`.

**Basis.** UN Security Council Res. 2397 (22 December 2017) para. 6 (food and agricultural products HS 12, 08, 07; machinery 84; electrical equipment 85; earth and stone 25; wood 44; vessels 89: "all States shall prohibit the procurement of the above-mentioned commodities and products from the DPRK"), text read (securitycouncilreport.org copy of S/RES/2397); Res. 2371 (5 August 2017) para. 8 (coal, iron, iron ore: its operative words read) and para. 9 (seafood in all forms), both read at the UN's text by the verifier; Res. 2375 (11 September 2017) para. 16 (textiles; read at the UN's text by the verifier). In force: the DPRK measures carry no end date (the Panel of Experts' mandate ended in 2024, the measures did not). Kuwait's own implementing instrument: not found (uncertain).

<a id="lw-03"></a>
### 4. LW-03 · High · A ban on "processed" poultry or ruminant meat "and its derivatives" misses sausages and animal fats

- **Section:** Goods and permits
- **Where:** Sila admin → Rules → Research records → Load `T3-pafn-food-bans-2018-2026.json` → Changes at the sources → Approve; then importer → file of Spanish chicken sausages → Checks
- **Related:** Comes from the answer to LKW-006 (the curated food bans, commit f4799678).
- **Verifier:** Corrected. Reproduced (sausages and poultry fat pass; frozen chicken held). Circular subject lines and tariff lines checked. Corrected: PAFN Res. 6/2023 Arts. 41-42 concern a sample found harmful after analysis; banned food rests on Art. 58 (with Arts. 5, 29, 54).
- **Confidence:** Checked for the code and data. The reach of "derivatives" to fats is the plain reading of the subject lines (medium); sausages are "processed meat" without doubt.

**What's wrong.**

`scripts/research/kuwait-curate.mjs:151-153` gives every poultry ban `0207, 1602.31, 1602.32, 1602.39` (+ `0407.21`) and every ruminant ban `0201, 0202, 0204, 0206.x, 0210.20, 1602.50, 1602.90`. Left out: sausages of poultry (`1601.00.30`, "Of poultry Sausages", "Franks", "Mortadella") and of bovine animals (`1601.00.20`), poultry fat (`0209.90`, `1501.90.10/20`), tallow of cattle, sheep and goats (`1502`), salted, dried or smoked poultry and mutton (`0210.99`). Proved: with Instruction 44/2025 (Spain) approved as read, Spanish poultry sausages `160100300013` and poultry fat `150190100000` show no ban and no condition; with Circular 70/2018 (Russia) approved, Russian beef sausages `160100200019` show nothing. Spanish frozen chicken `020714000015` is held (control).

**Steps to reproduce.**

1. Where it shows: Sila admin → Rules → Research records → Load `T3-pafn-food-bans-2018-2026.json` → Changes at the sources → Approve; then importer → file of Spanish chicken sausages → Checks
2. What the auditor did: Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-03.test.ts` (3 fail, control passes).
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-03.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `scripts/research/kuwait-curate.mjs:151`, `:152`, `:153`, `:228`, `:230`
- `research/kuwait/T3-pafn-food-bans-2018-2026.json` (every record's `scope.hs`)
- `research/kuwait/T2-moci-poultry-2026.json`
- `server/test/research-load.test.ts:49`

**How it should be.**

A ban on poultry meat "processed, of all kinds, its derivatives and products" reaches every tariff line of poultry meat in any form: 0207, 0209.90, 0210.99 (poultry), 1501.90, 1601.00.30, 1602.31-39; one on ruminant meat reaches 0201, 0202, 0204, 0206, 0210.20, 0210.99 (sheep, goat), 1502, 1601.00.20, 1602.50, 1602.90. Where the circular excepts heat-treated products, the cooked forms (1601, 1602, 1501, 1502) are the exception's codes (`except_hs`), shown as a condition, not dropped.

**The fix.**

`scripts/research/kuwait-curate.mjs:151-153`: `POULTRY = ["0207", "020990", "160100300", "160231", "160232", "160239", "150190"]`, `RUMINANT = [...RUMINANT, "1502", "160100200"]`, `BEEF = [...BEEF, "150210", "150290", "160100200"]`, and `except_hs: ["1601", "1602", "1501"]` where `meat` (line 230); rerun the script to regenerate `research/kuwait/T3-pafn-food-bans-2018-2026.json`; MOCI's 2026 poultry decisions in `T2-moci-poultry-2026.json` (same goods words) take the same codes, and `server/test/research-load.test.ts:49` then expects the new `hs`.

**The test.**

`server/test/zz-audit/LW/LW-03.test.ts`: after approval as read, Spanish poultry sausages and poultry fat are held or named as a condition citing 44/2025; Russian beef sausages are held under 70/2018; frozen chicken stays held (control).

Proof test: `server/test/zz-audit/LW/LW-03.test.ts`.

**Basis.** Customs Instruction 44/2025 (5 October 2025) and Circular 70/2018 (24 April 2018), subject lines as customs' list gives them (`research/kuwait/source-2026-11-13/customs-circulars-list-841.tsv`; Instruction 44/2025's PDF read in OCR); PAFN Resolution 6/2023 Arts. 5, 29, 54, 58 (corpus `pafn-res-6-2023`, text); Kuwait's 12-digit tariff (`web/public/data/kw-tariff.json`) for the lines.

<a id="ag-01"></a>
### 5. AG-01 · High · PAFN's desk reads a ban the goods may be excepted from as a ban outright: "Not admitted: re-exported", no plan to make

- **Section:** Agencies and customs
- **Where:** Agency (PAFN) → file → Review → "Arrival plan" (`AgencyReview`, preview) and the plan step's form (`PlanForm`, acting); Documents → "Goods not under a precautionary measure"
- **Verifier:** Confirmed. Reproduced (PAFN's measure check fails, no path). The exception is in Instruction 44/2025's own subject line; PAFN Art. 58 read. High kept: the decision stays PAFN's, but a desk aid stating "Not admitted" for goods the instruction admits may lead to goods held.
- **Confidence:** Checked (code and test). The legal exception's wording is as Sila's record holds it.

**What's wrong.**

Sila's trade-side check reads such a measure correctly: `engine.ts wholeBan` is false when every code is under the exception, so the file gets "Conditions the law sets on these goods" (warn) and no "No ban" failure. PAFN's desk reads the same measure as a whole ban: `agency.ts pafnChecks` takes `ms.find(m => m.action === "ban")` and fails its check "Goods not under a precautionary measure"; `pafnFacts` (`ban:` the same find) makes `STEPS["pafn-ban"]` return a call with no path and `required` "Not admitted: the consignment is re-exported"; `PlanForm` then shows only `NoEntry` (agency.tsx:245) and no plan can be made. Proof: a file of prepared chicken 1602.32.10.00.00 from Spain under that measure: trade check `conditions` = warn, `measures` absent; PAFN check `measure` = **fail**; `suggestPath(...).path` = **undefined**. The same `find` ignores regions and conditions for every desk (`STEPS.ban`, agency.ts:700).

**Steps to reproduce.**

1. Where it shows: Agency (PAFN) → file → Review → "Arrival plan" (`AgencyReview`, preview) and the plan step's form (`PlanForm`, acting); Documents → "Goods not under a precautionary measure"
2. What the auditor did: Core test, seed `2026-10-01`, `AGENCY_DESKS pafn=preview`; `publishBan` by Sila's reviewer, `createShipment` for 1602.32.10.00.00 from ES.
3. Run the proof: `cd server && npx vitest run test/zz-audit/AG/AG-01.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/agency.ts:461-465` (pafnChecks measure), `:700` (STEPS.ban), `:718` (STEPS["pafn-ban"]), `:804` (pafnFacts)
- `web/src/components/sila/agency.tsx:245` (PlanForm NoEntry)
- compare `web/src/lib/sila/engine.ts:1476-1534`

**How it should be.**

The desk reads a measure as the trade's check does: a ban the goods can't be excepted from (`wholeBan` true) fails and has no plan; a ban with an exception, regions or a condition the file doesn't settle is a warning naming the exception, and the plan the rules give otherwise stands (sampling, the inspection), with the measure shown as a reason.

**The fix.**

In `web/src/lib/sila/agency.ts`: in `pafnChecks` (line 462) take `const ban = ms.find((m) => m.action === "ban" && wholeBan(st, s, m))`, and state `warn` with the measure text when only a partial ban is in force; in `pafnFacts` (line 804) `ban: ms.find((m) => m.action === "ban" && wholeBan(st, s, m))`; in `STEPS.ban` (line 700) the same condition. Import `wholeBan` from `./engine`. A partial ban goes into the call's `triggers` as a reason, not as the plan.

**The test.**

`server/test/zz-audit/AG/AG-01.test.ts`: under the ES poultry measure with `exceptOn: ["1602"]`, a 1602.32 file: PAFN's `measure` check is not `fail` and `suggestPath(...).path` is defined (while the trade's `conditions` check stays `warn`). Add a case with a whole ban (0207 chicken) that still fails and has no path.

Proof test: `server/test/zz-audit/AG/AG-01.test.ts`.

**Basis.** PAFN Resolution 6/2023 Art. 58 (Arabic text in Sila's corpus, `web/public/law/pafn-res-6-2023.json`, gazetted, in force 1 Sep 2023); KGAC Instruction 44/2025 as recorded in `research/kuwait/T3-pafn-food-bans-2018-2026.json` (grade Text, checked 13 Nov 2026; the instruction itself was not re-read by AG); Sila's own rule `engine.ts wholeBan`.

<a id="dt-02"></a>
### 6. DT-02 · High · Under EXW, FCA, FAS and FOB the licensed broker can approve with the freight missing from the customs value (box 28)

- **Section:** The declaration
- **Where:** Broker → file → Declaration sheet → Approve (licensed broker); the sheet's row "Customs value (CIF), approximate" (box 28).
- **Verifier:** Confirmed. Reproduced (0 refusals on the FREIGHT row). CCL Rules of Implementation, Value item 5, as quoted. The owner's batch 3, Q1 lets only a certificate or permit warn; the freight invoice fills box 28, so the card matches the owner's rule.
- **Confidence:** Checked (the code path). The size of a fine for undervaluation is not stated: customs decides it.

**What's wrong.**

`approveBlockers` treats every document not in `SHEET_TYPES` (`INV, PL, COO, DO, PRE, WEIGHT` and the transport documents) as "a certificate or permit" that only flags (`procedure.ts:306`). The freight invoice fills box 28, but is not in the list. Seed SF-26-0409 (air, FCA Hamburg), prepared by the licensed broker p-khalid: the value's freight is `owed`, the sheet's box 28 reads "KWD 19,641.600 without the freight", and the one blocker on the FREIGHT row is a flag (`refusals` of it: 0), while the missing air waybill refuses. `approveDeclaration` takes flags (`needNone`), so the declaration is approved and its rates kept on a value without the freight.

**Steps to reproduce.**

1. Where it shows: Broker → file → Declaration sheet → Approve (licensed broker); the sheet's row "Customs value (CIF), approximate" (box 28).
2. What the auditor did: Seed SF-26-0409 in the sandbox seed, `COMMANDS.prepareDeclaration` as p-khalid, `approveBlockers`, `refusals`, `customsValue`, `sheetRows`. Proof `server/test/zz-audit/DT/DT-02.test.ts`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-02.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/procedure.ts:49` (`SHEET_TYPES`), `:303-306`
- `web/src/lib/sila/value.ts:47` (`valuationUses`, the rule to reuse)
- `web/src/lib/sila/actions.ts:6736` (`approveDeclaration` takes flags, `needNone`)

**How it should be.**

While the customs value owes the freight (`customsValue(st, s).freight.state === "owed"`, i.e. the rule leaves it out and no freight invoice is in), the licensed broker's approval is held on the FREIGHT row, with the reason; once the freight invoice is in, the approval goes ahead. Insurance the buyer chose not to take stays a flag (no premium to add).

**The fix.**

In `web/src/lib/sila/procedure.ts` `approveBlockers`, line 306, change `const optional = optionalAsked(s, it.rule) || !SHEET_TYPES.includes(it.type);` to `const optional = optionalAsked(s, it.rule) || (!SHEET_TYPES.includes(it.type) && !(it.type === "FREIGHT" && valuationUses(st, s, "FREIGHT")));` (import `valuationUses` from `./value`), so a missing freight invoice the value uses holds the approval like a missing packing list does. Update the comment at lines 303-304 (the freight invoice fills box 28).

**The test.**

`server/test/zz-audit/DT/DT-02.test.ts`: SF-26-0409 prepared; at least one blocker on the FREIGHT row must be a refusal. Fails today (0 refusals).

Proof test: `server/test/zz-audit/DT/DT-02.test.ts`.

**Basis.** GCC CCL Rules of Implementation, I. Value, Art. 1(I)(5): "Freight, insurance and other relevant charges shall be added up to the customs value of the imported goods until arrival to the port of destination in the GCC States" (GCC Secretariat's English reference text, in Sila's corpus `web/public/law/gcc-ccl.json`; in force in Kuwait by Law 10/2003); Incoterms 2020 A4/B4 (under E and F rules the buyer contracts the carriage); the owner's approval stops (OWNER-ANSWERS batch 3, Q1; OD-05).

<a id="dt-01"></a>
### 7. DT-01 · High · With invoices in two currencies, the filing package and the sheet's items put every item's value under the first invoice's currency, and total it as 0

- **Section:** The declaration
- **Where:** Broker → file → Declaration sheet → Items (table and phone list); Broker → file → Filing package (page and its PDF, page "Items" / "البنود").
- **Reopens (first audit):** CR6-003, DEF-001 (what their fix left on the sheet and package)
- **Verifier:** Confirmed. Reproduced (no "EUR" among the items). USD 5,000 × 0.307 = KWD 1,535 against EUR 5,000 × 0.33 = KWD 1,650, as the card says. CCL Arts. 47 and 57 read.
- **Confidence:** Checked.

**What's wrong.**

The first audit's CR6-003 fixed this in the WCO data only (`wco.ts` reads each line's currency). The items tables still take the currency from the merged invoice (`docOf(st, s, "INV").currency`, the first invoice's) for the column header, and its total (`shipped.total`, undefined across currencies) as 0. Probe: a USD 10,000 invoice (fans, 1,000 at 10) and a second supplier's EUR 5,000 invoice. The PDF's items read "Value (USD) / القيمة (USD)" over "10,000" and "5,000", and "Total … 0"; nowhere in the items does "EUR" appear. The CIF beside each is right (KWD 3,070 and 1,650, each at its own rate), so the euro item reads as USD 5,000 = KWD 1,650.

**Steps to reproduce.**

1. Where it shows: Broker → file → Declaration sheet → Items (table and phone list); Broker → file → Filing package (page and its PDF, page "Items" / "البنود").
2. What the auditor did: Local core stand, `createShipment` + two `submitDocument` (USD, then `addInvoice` and a EUR invoice), `filingPdf`, text read back with `pdfText`. Proof `server/test/zz-audit/DT/DT-01.test.ts`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-01.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/pdf/filing.ts:99`, `:102`, `:112`, `:118`
- `web/src/app/broker/declaration/page.tsx:287`, `:294`, `:302`, `:338`, `:349`
- `web/src/app/broker/package/page.tsx:180`

**How it should be.**

Each item states its value with its own currency ("EUR 5,000", or a currency column per item); the items' value total is given per currency ("USD 10,000 + EUR 5,000", as the sheet's "Invoice value" row already says) or left out when the items are in more than one currency; no column header names one currency over items in two.

**The fix.**

In `server/src/pdf/filing.ts` `leadPages`: drop `cur` from the value header when `new Set(lines.map((l) => l.currency ?? inv.currency)).size > 1`, print each item's value as `` `${l.currency ?? inv.currency} ${num(l.value)}` ``, and print the total from `customsValue(st, s).invoice.byCurrency` joined with " + " (or nothing) instead of `num(shipped?.total ?? 0)`. The same three changes in `web/src/app/broker/declaration/page.tsx` (phone list line 287 and total line 294; table header line 302 and total line 338) and `web/src/app/broker/package/page.tsx` (header line 180).

**The test.**

`server/test/zz-audit/DT/DT-01.test.ts`: the two-invoice file's filing PDF; the items section must say the euro item's value in euros (`/EUR\s?5,000|5,000\s?EUR/`) and carry no single-currency header "(USD)". Fails today (no "EUR" among the items).

Proof test: `server/test/zz-audit/DT/DT-01.test.ts`.

**Basis.** Customs Instruction 19/2024 (the developed GCC declaration form: box 25 foreign value, 26 currency type, 27 rate), as `declaration-form.ts` records it; GCC Common Customs Law (CCL) Art. 47 (a detailed declaration with all information needed to levy the duty) and Art. 57; the owner on CR7-003 (the package is the sheet's).

<a id="fl-02"></a>
### 8. FL-02 · High · The broker files a declaration after the importer has ended its appointment, and the file can't go to another broker

- **Section:** The file's flow and roles
- **Where:** Importer → Partners → broker → End. Then Broker → file → Record the filing. Importer → file → Choose broker.
- **Verifier:** Corrected. Reproduced (recordFiled by the ended broker succeeds). Corrected basis: Civil Code Art. 717(1) (and 719(1)). Corrected fix: the owner decided (OD-18) that a company closing its account has its approved declarations filed; the fix tells an importer's End apart from a closure. Check: server/test/zz-audit/VF/VF-FL-02-od18.test.ts passes now and must keep passing.
- **Confidence:** The behaviour is checked. That the ended appointment should also stop the filing is medium: MicroClear keeps its own delegation, but Sila should not record the filing as authorised or keep the importer from moving the file.

**What's wrong.**

File `SF-26-0398`: the licensed broker approves the declaration. The importer then ends the appointment (`endMandate`, state `ended`).
- `brokerOff` takes the broker off only files that are not declared (`!isDeclared`). An approved declaration counts as declared, so the ended broker stays on the file.
- `fileBlockers` does not check the appointment. Its comment reads: "the appointment counts when the declaration was approved under it: one that lapses … doesn't undo the approval". The ended broker then records the filing (`recordFiled … "TD-26-778899"` succeeds), and the declaration is filed.
- The importer tries to give the file to another broker: `chooseBroker` refuses with `not_your_file`, because the file is declared.
- The notice tells the importer to "Name another broker for your files not yet declared". The Arabic says "لم يُقدَّم بيانها بعد", which means "not yet filed", so it promises the importer that this file is back with it. It is not.

**Steps to reproduce.**

1. Where it shows: Importer → Partners → broker → End. Then Broker → file → Record the filing. Importer → file → Choose broker.
2. What the auditor did: Core stand, seed file `SF-26-0398` (importer dhow, broker mirqab). Commands: `approveDeclaration`, `endMandate`, `chooseBroker` (refused `not_your_file`), `recordFiled` (accepted).
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-02.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/actions.ts:5829` (`endMandate`), `:5863` (`brokerOff`, `!isDeclared(x)`), `:5310` (`chooseBroker`), `:6756` (`recordFiled`)
- `web/src/lib/sila/procedure.ts:438-442` (`fileBlockers`)
- `web/src/lib/sila/msg-catalogue.ts:607`, `:609`

**How it should be.**

Ending an appointment counts at once for every file not yet filed. On a file whose declaration is approved and not filed, the declaration goes back to `not_ready` and the broker comes off the file, as on a draft. The importer is told that this file waits for a broker. Recording the filing is refused when the importer ended the appointment (with End, its account still open). A company that closes its account with declarations approved and still to file has them filed by its broker, as the owner decided (OD-18). An appointment that merely lapses can keep today's rule if the owner wants it.

**The fix.**

- `web/src/lib/sila/actions.ts` `brokerOff` (`:5854`): in the second loop, take files with `declStage(x) === "approved"` as well as those not declared. For those, reset the declaration as the draft branch does, and also delete `approvedBy`, `approvedAt` and `rates`.
- `web/src/lib/sila/actions.ts` `endMandate` (`:5829`): record who ended the appointment and how, `m.endedBy = a.org`, `m.endedHow = "ended"`; `closeCompany` (`:6596-6603`, OD-18) sets `m.endedHow = "closed"` on the appointments it ends.
- `web/src/lib/sila/procedure.ts` `fileBlockers` (`:438`): push `NOT_APPOINTED` only for an appointment the importer ended with `endMandate` (`m.state === "ended" && m.endedHow === "ended"`) while its account stays open, and none in force (`!inForce(st, s.importer, a.org)`). An appointment ended by `closeCompany` still lets the broker file the approved declarations (OD-18). (Verifier's correction: the card's line `m.state === "ended" && !inForce(...)` would refuse that filing too.)
- `msg-catalogue.ts` `notice.endMandate.2` and `.4`: say "not yet filed" in English too, matching the Arabic.

**The test.**

`server/test/zz-audit/FL/FL-02.test.ts`. It approves the declaration, ends the appointment, and asserts that `recordFiled` by the ended broker throws and the declaration is not `filed`. It fails on `7f1b7a95`. The verifier's check `server/test/zz-audit/VF/VF-FL-02-od18.test.ts` (an importer closes its company; the broker still records the filing) passes on `7f1b7a95` and must keep passing after the fix.

Proof test: `server/test/zz-audit/FL/FL-02.test.ts`; keep passing: `server/test/zz-audit/VF/VF-FL-02-od18.test.ts`.

**Basis.** GCC Common Customs Law Arts. 110–111 (the broker acts under the owner's authorisation), as the code cites at `procedure.ts:290-291` and `:415`. The owner on DOC-001 (before filing, the declaration is still corrected in Sila). Kuwait's Civil Code (Decree-Law 67/1980) Art. 717(1) (the principal may dismiss its agent at any time, even against an agreement) and Art. 719(1) (the agent brings work begun to a point where the principal is not harmed), read at secondary copies (eastlaws.com, lawskw.com, kuwaitlawyer.net, agreeing). The owner's OD-18 (a company that closes its account has its approved declarations filed).

<a id="ui-01"></a>
### 9. UI-01 · High · The importer can't end its broker's appointment: "End" opens a signing panel the server refuses

- **Section:** The file's flow and roles
- **Where:** Importer → Partners and broker → "Your broker" → End → "Review and sign" panel
- **Related:** A defect in the fix of SCR-013 (04867180), not a duplicate. Related to FL-02 (another cause).
- **Verifier:** Confirmed. Reproduced; screenshot read. A defect in SCR-013's fix (04867180), not a duplicate: the owner asked for one confirmation, and batch 5, Q3 asks a confirmation for anything that ends. Related to FL-02, another cause.
- **Confidence:** Checked

**What's wrong.**

The fix (commit `04867180`) opens the signing drawer with the act `endMandate` (`partners/page.tsx:135`). `endMandate` is not in the signed acts (`actions.ts` `SIGNED`, 8775-8780), so `POST /api/sign/begin` answers 422 `{"error":"invalid","message":"act.name: not a signed act"}` (`routes/sign.ts:21`). The panel prints that raw text in red under "Sign with" / "التوقيع بواسطة", and its button "End the appointment" / "أنهوا التفويض" stays disabled. On the stand, Fatima (Gulf Horizon) pressed End for Al-Mirqab: the panel named SF-26-0412 and SF-26-0418, and nothing could be confirmed; the appointment stayed `active`. The broker's own side ends it without signing (`broker/clients/page.tsx:111`), so only the importer is stuck. Every other act a screen opens the drawer for is a signed act (checked by the test).

**Steps to reproduce.**

1. Where it shows: Importer → Partners and broker → "Your broker" → End → "Review and sign" panel
2. What the auditor did: Stand `sila_stand_ui`, demo; `node docs/audit/2/scripts/UI/end-sign.cjs` (logs the 422 on `/api/sign/begin`, the disabled button) in English and Arabic; `select data->>'state' from mandates where data->>'importer'='gulf'` stays `active`. Test `server/test/zz-audit/UI/UI-01.test.ts`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-01.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/app/trade/partners/page.tsx:135`
- `web/src/lib/sila/actions.ts:8775`
- `server/src/routes/sign.ts:21`
- `web/src/components/sign-drawer.tsx:263`

**How it should be.**

Pressing End opens one confirmation naming the open files and what happens to them, as the owner decided; confirming it ends the appointment. No raw server text is shown in the panel: a refusal is said in the reader's language.

**The fix.**

In `web/src/app/trade/partners/page.tsx` replace the `SignDrawer` for `ending` (lines 135-139) with a `Modal` titled `ending.title`, body `ending.what`, buttons Cancel and `T_PARTNERS_UI.endTheAppointment` (`btn.danger` or `btn.primary`), whose confirm calls `endMandate(me.actor, ending.id)` and closes on success. (Alternatively add `"endMandate"` to `SIGNED` in `actions.ts`, but then the broker's unsigned End on `broker/clients/page.tsx:111` is refused; the owner asked for a confirmation, not a signature.) In `components/sign-drawer.tsx:263` show a refusal through the same words the store uses for refused acts (`useSay` of the server's code), never `error` as the server sent it.

**The test.**

`server/test/zz-audit/UI/UI-01.test.ts`: scans `web/src/**/*.tsx` for `act={{ name: "…"` and asserts each is `isSigned`; fails with `endMandate (app/trade/partners/page.tsx)`. After the fix (a Modal) the act is gone from the scan; add a live-suite step in `web/tests/e2e-live` where the importer ends an appointment from Partners and the mandate reads `ended`.

Proof test: `server/test/zz-audit/UI/UI-01.test.ts`.

**Basis.** The owner, OWNER-ANSWERS round 0 follow-ups 4 and batch 2 answer 0 (SCR-013: "End opens one confirmation naming the broker's open files and what happens to them"); CLAUDE.md design (no raw codes; Arabic-first).

<a id="fl-01"></a>
### 10. FL-01 · High · The seller closes the importer's file after the importer has paid for the goods, or while it holds the original bills

- **Section:** The file's flow and roles
- **Where:** Seller → file → Close the file (the seller's "End"), on a file whose goods are at sea. Server: `cancelShipment`.
- **Related:** A new defect in the fix of SCN-001 (da0879a9), not a reopening.
- **Verifier:** Corrected. Reproduced (sellerEnds true; the file cancelled in both cases). OD-17 checked: the card names when the seller can no longer take the goods elsewhere; the sea-waybill case stays the owner's to settle. Corrected basis: Kuwait's Maritime Commercial Law Arts. 177(2) and 185(1); the Hague Rules 3(3)-(4) say a bill is issued on demand and is prima facie evidence of receipt, not that the carrier delivers against it. Incoterms 2020 CIF A6: right.
- **Confidence:** The behaviour is checked. The exact conditions under which the seller still controls the goods (the sea waybill case) are medium: they are the owner's to settle as OD-17 said.

**What's wrong.**

`policy.ts sellerEnds` lets the seller close any file whose goods are on their way. It does not check whether the seller was paid or whether it has given up title. Two cases, both proved:
1. The file is paid in advance. The seller confirmed that the importer's money reached it (`confirmPayment`). The goods are shipped on a sea waybill naming the importer as consignee. The seller then calls `cancelShipment(…, "Sold to another buyer")`, and the file is cancelled for everyone.
2. The file is on open account with a paper bill of lading. The seller recorded sending the full set of originals to the importer (`sendOriginals`), and the importer recorded receiving them (`receiveBills`). The seller still closes the file.

In both cases the importer cannot reopen the file or stop the closing. Its broker loses the file. Every party is told the file was closed "Sold to another buyer".

**Steps to reproduce.**

1. Where it shows: Seller → file → Close the file (the seller's "End"), on a file whose goods are at sea. Server: `cancelShipment`.
2. What the auditor did: Core stand, seed `seed(AT)`, new files opened with `createShipment` (gulf ← ningbo, CIF Shuwaikh). The full sequence is in `server/test/zz-audit/FL/FL-01.test.ts`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-01.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/policy.ts:659` (`sellerEnds`), `:650` (`goodsUnderway`), `:632` (`canClose`)
- `web/src/lib/sila/actions.ts:3105-3112` (`cancelShipment`)

**How it should be.**

After shipment, the seller may close the file only while it still holds the goods' title and has not been paid:
- paid in advance (`advanceReceived` recorded): refused;
- the original bills sent to the importer or received by it, or an eBL whose holder is the importer: refused;
- a sea waybill naming the importer as consignee on a file paid in advance or on open account: refused, unless the importer agrees;
- under a collection or a credit, the existing bank rules apply (`bankHolds`, `creditStands`).

When refused, the file ends only by clearance. The importer may still close the file with the seller's agreement. Where the importer has neither paid nor received the title, today's behaviour stays.

**The fix.**

In `web/src/lib/sila/policy.ts`, function `sellerEnds`, add to the condition: `&& !s.advanceReceived && !s.advanceSent && !s.originals?.receivedAt && !s.originalsSent?.what?.bills && !(eblHolderOf(eblDoc) === s.importer)`, where `eblDoc` is the file's active eBL. Do this with a helper `titleWithImporter(st, s)` in `bills.ts`. `cancelShipment` (`actions.ts:3109`) reads `sellerEnds`, so the seller falls back to `needAmend` and is refused with `not_importer`. Give it its own code, `paid_or_title_passed`, with words that say why. `canClose` (`policy.ts:632`) follows `sellerEnds` and needs no change.

**The test.**

`server/test/zz-audit/FL/FL-01.test.ts`. It asserts that in both cases `sellerEnds` is false, `cancelShipment` by the seller throws, and `s.cancelled` stays undefined. It fails on `7f1b7a95`: `sellerEnds` is true and the file is cancelled.

Proof test: `server/test/zz-audit/FL/FL-01.test.ts`.

**Basis.** OD-17 (batch 3: the file ends when cleared "or when the seller takes the goods elsewhere"; the owner said the logic was still to be worked through). Incoterms 2020 CIF A2 (delivery on board) and A6/B6 (the usual transport document enables the buyer to claim the goods from the carrier). Kuwait's Maritime Commercial Law (Decree-Law 28/1980) Art. 177(2) (the original given to the shipper entitles its lawful holder to take delivery of the goods and dispose of them) and Art. 185(1) (the carrier delivers to the lawful holder of the bill of lading or the delivery order), read in `web/public/law/kw-dl-28-1980.json` (Gazette text via naserlawyer.com, secondary).

<a id="dr-01"></a>
### 11. DR-01 · High · An Indian or Swiss invoice is read a hundred thousand times too small, and marked sure

- **Section:** Reading documents
- **Where:** Supplier (or importer) → file → Documents → Commercial invoice (or proforma) → upload → Autofill; then the declaration sheet
- **Verifier:** Confirmed. Reproduced: amountIn("1,50,000.00") is 1.5; the INR invoice is wrong and unmarked. Lakh and apostrophe grouping misread, as sure.
- **Confidence:** Checked (the code and the read). How many Indian invoices print lakhs: uncertain.

**What's wrong.**

`amountIn` knows only groups of three separated by a comma, dot or space. "1,50,000.00" reads 1.5, "12,34,567.89" reads 12.34, "1'234.50" reads 1. On an invoice whose lines and total are all printed in lakhs, every figure is cut the same way, the line's quantity × price still equals its amount and the lines still add to the total, so each is "checked" and sure: an INR invoice for a CNC lathe, 2 pcs at 1,25,000.00 = 2,50,000.00, total "INR 2,50,000.00", is read unitPrice 1.25, value 2.5, total 2.5, confidence 1, 1 and 0.92, `doubt: []`. Nothing on the form is marked. The engine's "Invoice adds up" check passes (the figures agree with each other), and so does the proforma check where the proforma prints the same way.

**Steps to reproduce.**

1. Where it shows: Supplier (or importer) → file → Documents → Commercial invoice (or proforma) → upload → Autofill; then the declaration sheet
2. What the auditor did: Core test, no stand: `npx vitest run test/zz-audit/DR/DR-01.test.ts` (fails: `expected 1.5 to be 150000`; `wrongAndUnmarked` true). Probe output: `unitPrice 1.25 @1, value 2.5 @1, total 2.5 @0.92, doubt []`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-01.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/rules.ts:437-453` (`amountIn`), `:442` (the match), `:1616`, `:1642` (an invoice's total "checked" when it equals the misread lines)
- `server/src/reader/fields.ts:257` (the mark at 0.9)

**How it should be.**

A figure in the Indian grouping (`\d{1,2}(,\d{2})+,\d{3}` before its decimals) is read whole; a figure grouped by apostrophes (`\d{1,3}('\d{3})+`) too. A figure whose grouping fits no known pattern is not read, or is read and marked.

**The fix.**

`server/src/reader/rules.ts` `amountIn` (l. 437-453): before the generic match, take `/-?\d{1,3}(?:,\d{2})+,\d{3}(?:\.\d+)?/` (Indian) and `/-?\d{1,3}(?:['’]\d{3})+(?:[.,]\d+)?/` (apostrophe) and strip their separators; in the generic regex (l. 442) add `'’` to the separators and refuse a match that leaves a comma-separated run of two digits before more digits ("1,50" followed by ",000"): return `undefined` so the field is left for the sender.

**The test.**

`server/test/zz-audit/DR/DR-01.test.ts`: `amountIn("1,50,000.00") === 150000`, `amountIn("12,34,567.89") === 1234567.89`, `amountIn("1'234.50") === 1234.5`; the INR invoice above read with no line price, line amount or total that is wrong and unmarked.

Proof test: `server/test/zz-audit/DR/DR-01.test.ts`.

**Basis.** Sila's reader contract: a value is sure only when its label or a check of its own proves it (`rules.ts` `WAY`, l. 33-55; ADR 0012; research/21 §1). Indian digit grouping: practice (Indian numbering system). What customs does with an undervalued declaration: uncertain (not checked at its source by DR).

<a id="dr-02"></a>
### 12. DR-02 · High · A weight with a dot for thousands is read a thousand times too small, and marked sure

- **Section:** Reading documents
- **Where:** Carrier / supplier → file → Documents → Bill of lading, Packing list (any transport document; an invoice's weights) → upload → Autofill
- **Related:** CR11-003 made the same figure marked on certificates only.
- **Verifier:** Confirmed. Reproduced (grossKg 21.61 at 0.9; packing-list lines 9.6 / 10.56 at 0.9). Not a duplicate of CR11-003, whose fix covers certificates' net weight only.
- **Confidence:** Checked.

**What's wrong.**

`amountIn` treats one dot followed by three digits as decimals ("21.610" → 21.61; `kgIn` uses it). A bill's "Gross weight 21.610 KGS" is read `grossKg 21.61 @0.9`, not marked (marks are below 0.9). A packing list with lines "9.600 / 10.560" and "10.200 / 11.050" and total "19.800 / 21.610" is read 9.6, 10.56, 10.2, 11.05 kg at 0.9, unmarked; its totals agree with its lines. The bill and the packing list then agree with each other, so the engine's "Weights and packages agree" check passes. Only a bill that prints a date that can be read two ways was marked, for its date. (CR11-003's card said `kgIn` reads "18.000" right; it reads 18.)

**Steps to reproduce.**

1. Where it shows: Carrier / supplier → file → Documents → Bill of lading, Packing list (any transport document; an invoice's weights) → upload → Autofill
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-02.test.ts` (both fail). Probe: `EUBL {"value":21.61,"confidence":0.9}`; `EUPL [[9.6@0.9, 10.56@0.9], [10.2@0.9, 11.05@0.9]]`, doubt `["date"]`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-02.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/rules.ts:433-436` (`kgIn`), `:437-453` (`amountIn`), `:1600-1610`, `:1659-1690`
- `server/src/reader/fields.ts:257`

**How it should be.**

A figure with one dot and exactly three digits after it, and no comma, is either thousands or decimals: read in the convention the same document uses elsewhere (an amount "46.080,00" settles it: thousands), and otherwise marked for the sender (below 0.9), as the certificate cover already is (`rules.ts:1843`).

**The fix.**

`server/src/reader/rules.ts`: give `amountIn` (l. 437) a second result, `ambiguous: true`, when the match is `^\d{1,3}\.\d{3}$`; in `readRows` (l. 1041) work out the document's convention once (any figure `\d\.\d{3},\d{1,2}` → dot thousands; `\d,\d{3}\.\d` → dot decimal) and read ambiguous figures by it; where none, cap the value's confidence at 0.6 in `goodsLines` (the line weights), at `:1659-1690` (transport weights) and `:1600-1610` (`totalOf`).

**The test.**

`server/test/zz-audit/DR/DR-02.test.ts`: the bill's `grossKg` is 21610 or in `doubt`; the packing list's first line's `grossKg` is 10560 or `lines.0.grossKg` is in `doubt`.

Proof test: `server/test/zz-audit/DR/DR-02.test.ts`.

**Basis.** Sila's reader contract (`rules.ts` `WAY`; ADR 0012; research/21 §1); the first audit's CR11-003 (marked on certificates only). The consequence at customs: uncertain (not checked at source).

<a id="sc-03"></a>
### 13. SC-03 · High · A busy brokerage's whole state holds the server's one thread for 12 to 15 seconds, and every party waits (reopens SEC-A021)

- **Section:** Server, data and security
- **Where:** Any desk with many current files: a large brokerage, a busy customs post, Sila's admin (who sees every file): opening the app, `GET /api/state`
- **Reopens (first audit):** SEC-A021
- **Verifier:** Confirmed. Reproduced: the projection held the thread 3,163 ms on the verifier's run (the card's 3,739 ms; same order, machine-dependent). The stand's 14.6 s for 30 MB was not re-run.
- **Confidence:** Checked (local machine; Render's 0.5 CPU would be slower, not faster)

**What's wrong.**

The read is built and serialised in the server's single JavaScript thread. Stand (`npm run scale -- prepare --files 2000 --people 60` on `sila_test_sc`, the server on it): one broker's `GET /api/state` 30,105 KB, 14.6 s; an unrelated public request (`GET /api/ref/tariff-version`, normally 3 ms) sent meanwhile waited 14.0 s. `npm run scale -- measure`: 29,544 KB, built in 12.3 s (median of 7, slowest 13.8 s); a message to a client with 1,000 shared files 624 ms; the day's reminders 8.1 s. The kept read (`http/kept.ts`) is reused for 60 s at most and dropped on any change to the desk's files, so the stall comes back while the desk works. `SC-03.test.ts`: the projection alone held the thread 3.7 s (a timer due every 50 ms fired 3,739 ms late).

**Steps to reproduce.**

1. Where it shows: Any desk with many current files: a large brokerage, a busy customs post, Sila's admin (who sees every file): opening the app, `GET /api/state`
2. What the auditor did: Stand on `sila_test_sc` (port 8107, `block.mjs`), `npm run scale`, `SC-03.test.ts` failing on 7f1b7a95 (3,739 ms).
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-03.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/core/projection.ts:53,71-104,196-215`
- `server/src/routes/api.ts:188-222`
- `server/src/http/kept.ts:13,74-81`

**How it should be.**

No single read holds the thread for more than a fraction of a second, at any desk size: the whole state is paged (files by page, newest first, as the reminders' round already pages), with the rest loaded on scroll or search; or built off the main thread. Target, as research/23 §12.5 states for slices: p95 under 300 ms, and no other request delayed by more than a second.

**The fix.**

`server/src/core/projection.ts projection`/`projectionSince`: take `reach.page` (`limit` 200, `before` cursor on `opened_at`) and read `shipments` with `order by opened_at desc limit $n`, their docs and requests only for those ids; `routes/api.ts:188` (`/api/state`) passes `?page=` and returns `next`; `web/src/lib/live` loads the next page on scroll and search asks the server (`/api/lookup` exists for desks). Until then, cap the whole read (`CURRENT` files over 500: answer the first 500 and `more: true`).

**The test.**

`server/test/zz-audit/SC/SC-03.test.ts` (2,000 files; the thread held under 1 s while the first page is read); a load test in `server/scripts/load-test.ts` with 2,000 files asserting the p95 of a parallel small request under 300 ms while a desk reads.

Proof test: `server/test/zz-audit/SC/SC-03.test.ts`.

**Basis.** research/23 §12.5 targets (p95 under 300 ms); ASVS 4.0.3 V11.1.4 (resource exhaustion), V1.11.x availability; SEC-A021 (first audit, Low) reopened with the effect on others measured.

<a id="sc-02"></a>
### 14. SC-02 · High · The retention sweep fails on the first signature made before the year keys, and then no file ever ends

- **Section:** Server, data and security
- **Where:** Server: not on a screen (the hourly sweep, `main.ts:341`)
- **Related:** With SC-01, SC-04, SC-05 and SC-09: the retention work of 7 December; five causes, five fixes.
- **Verifier:** Corrected. Reproduced ("a used signature does not change"). Corrected basis: CITRA's Data Privacy Protection Regulation (26/2024) binds CITRA licensees; nothing shows Sila is one. The breach is of Sila's own notice and OD-73. Severity kept.
- **Confidence:** Checked

**What's wrong.**

`destroyOldKeys` (`auth/yearly.ts:66`) runs `update signatures set ip = null, user_agent = null where … created_at < now - 5 years` in one statement. The signatures' guard refuses any change to a used signature (`drizzle/0026_signature_act.sql:16`: `IF OLD.state = 'used' THEN RAISE EXCEPTION 'a used signature does not change'`), and every signature that went with its command is "used". The statement fails, `destroyOldKeys` throws, and `sweepRetention` (`ops/retention.ts:91-93`) never reaches `endFiles`. `main.ts:341` swallows the error (`void f(pool).catch(() => {})`), and no check on the health page covers the sweep. Reproduced: `SC-02.test.ts` adds a used signature six years old with its address in the clear and a file cancelled eleven years ago; `sweepRetention` throws "a used signature does not change", the address stays and the file stays. (A signature with a browser but no address, sealed after the keys, is caught the same way: the clause tests only `ip` for the `y1.` mark.)

**Steps to reproduce.**

1. Where it shows: Server: not on a screen (the hourly sweep, `main.ts:341`)
2. What the auditor did: `sila_test_sc`; `SC-02.test.ts` fails on 7f1b7a95 with the guard's message; `drizzle/0009_signatures.sql:42`, `0026:16`; `main.ts:339-342`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-02.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/auth/yearly.ts:65-66`
- `server/drizzle/0026_signature_act.sql:10-24`
- `server/src/ops/retention.ts:87-95`
- `server/src/main.ts:341`
- `server/src/ops/status.ts` (no retention check)

**How it should be.**

The sweep erases the clear address and browser of old signatures whatever their state, and one part failing never stops the others: each part runs on its own, and a failure is logged and shown on the health page (a `retention` check: last run, last error).

**The fix.**

A migration replacing `sila_signature_guard()` so that a used signature may change only by `ip` and `user_agent` becoming null: `IF OLD.state = 'used' AND (NEW.ip IS NOT NULL OR NEW.user_agent IS NOT NULL OR NEW.state <> OLD.state OR NEW.evidence IS DISTINCT FROM OLD.evidence OR NEW.method IS DISTINCT FROM OLD.method OR NEW.signed_at IS DISTINCT FROM OLD.signed_at OR NEW.used_at IS DISTINCT FROM OLD.used_at OR NEW.command IS DISTINCT FROM OLD.command) THEN RAISE EXCEPTION 'a used signature does not change'; END IF;` (the checks below it on what was signed stay). In `yearly.ts:66` test both columns for the mark: `… and coalesce(ip, '') not like 'y1.%' and coalesce(user_agent, '') not like 'y1.%'`. In `ops/retention.ts sweepRetention`, wrap each part in its own `try`, collect errors, write the last run and errors to `settings` (`retention_last`), and add a `retention` check in `ops/status.ts opsStatus` red when the last run failed or is older than two days. In `main.ts:341` log each sweep's error instead of `catch(() => {})`.

**The test.**

`server/test/zz-audit/SC/SC-02.test.ts` (passes after the fix: the sweep runs to its end, the old address is null, the old file is gone); add to `server/test/retention.test.ts` the same case and a failing part that leaves the others run and shows on `opsStatus`.

Proof test: `server/test/zz-audit/SC/SC-02.test.ts`.

**Basis.** OD-73 (owner's answers, "Decided by the audit" 16); the privacy policy as published (`legal.ts`); ASVS 4.0.3 V8.3.8 (retention applied), V7.4.1 / V8.1.4 (failures noticed); the Electronic Transactions Law 20/2014 and its Executive Regulations as the general frame (Art. 2(3): records kept for the periods the parties' policies and agreements set, as secondary sources summarise it; not read at source). The breach proved is of Sila's own published notice and OD-73. CITRA's Data Privacy Protection Regulation (Decision 26/2024) applies to service providers CITRA licenses; nothing shows Sila is one, so it is not the basis.

---

## Then by section: Countries

<a id="lw-04"></a>
### 15. LW-04 · Medium · Twelve curated poultry bans carry an exception their source doesn't state

- **Section:** Countries
- **Where:** Sila admin → Rules → Research records → Load T3 → Approve; importer → file of Dutch prepared chicken → Checks ("Conditions the law sets on these goods")
- **Verifier:** Corrected. Reproduced (exactly the twelve ids). Circular 15/2021's subject line states no exception; the circulars' PDFs were not read, so medium confidence stays. Corrected as LW-03: the consequence rests on PAFN Art. 58 (and 54). Not a duplicate of AG-01.
- **Confidence:** Medium: the code adds the exception without source (checked); whether the full texts of these circulars carry the exception is not known (their PDFs were not read).

**What's wrong.**

`kuwait-curate.mjs:223` gives every poultry record without a condition the exception `HEATED` ("products heat-treated at 70 °C") and `except_hs: ["1602"]` (line 230), and line 236 notes "The heat-treated exception is the one every avian influenza text read carries; this subject line doesn't state it." Twelve records carry it with no source: T3-CZ, T3-GB-ENG, T3-GB-SCT, T3-CA, T3-NL, T3-SE, T3-SN, T3-BE, T3-NE, T3-RO, T3-SK, T3-LS. Proved: the Netherlands' Circular 15/2021 ("حظر استيراد جميع انواع لحوم الطيور بكافة انواعها من هولندا") approved as read, a file of Dutch prepared chicken `160232100000` has no ban (`measures` absent), only a condition.

**Steps to reproduce.**

1. Where it shows: Sila admin → Rules → Research records → Load T3 → Approve; importer → file of Dutch prepared chicken → Checks ("Conditions the law sets on these goods")
2. What the auditor did: Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-04.test.ts` (2 fail).
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-04.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `scripts/research/kuwait-curate.mjs:223`, `:230`, `:236`
- `research/kuwait/T3-pafn-food-bans-2018-2026.json` (the twelve records' `exceptions`, `scope.except_hs`)

**How it should be.**

A record carries an exception only where the text read states it. Where the subject line names none and the full text isn't read, the record carries no exception and a `missing: ["except"]` note for the reviewer, who reads the circular and adds it, with its words, if it is there.

**The fix.**

`scripts/research/kuwait-curate.mjs:223`: set `exceptions`/`exceptions_ar` only when `/فيما عدا|المعالج/.test(subject)`; line 230: `except_hs` only then; line 236: replace the note by "The subject line states no exception: read the circular before approving."; `web/src/lib/sila/regulation/research.ts`: a poultry ban record without `exceptions` gets `missing: ["except"]` in its proposal so the reviewer is shown it. Regenerate T3.

**The test.**

`server/test/zz-audit/LW/LW-04.test.ts`: no T3 record carries `exceptions` unless its `text_ar` states one; Dutch prepared chicken under 15/2021 approved as read is held (`measures.ban === true`).

Proof test: `server/test/zz-audit/LW/LW-04.test.ts`.

**Basis.** The circulars' subject lines in customs' list (`research/kuwait/source-2026-11-13/customs-circulars-list-841.tsv`, rows for 15/2021, 11/2021, 12/2021, 13/2021, 36-41/2021, 67/2021, 83/2022, 27/2025); PAFN Resolution 6/2023 Arts. 54, 58 for the consequence (corpus `pafn-res-6-2023`); prompt rule 6 (law only at its source; otherwise uncertain).

<a id="lw-05"></a>
### 16. LW-05 · Medium · Charcoal of Somali origin is only named as a condition; nothing stops it

- **Section:** Countries
- **Where:** Importer → New shipment, origin Somalia, wood charcoal → file → Checks ("Conditions the law sets on these goods"); broker → Declaration → Approve
- **Related:** The flag-only design comes from the earlier EAA-04 fix.
- **Verifier:** Corrected. Reproduced (conditions/warn, no ban). Res. 2036 para. 22 and Res. 2776 para. 14 read. Corrected: the latest reaffirmation in force is Res. 2806 (2025), 12 December 2025, para. 14. The flag-only design was a developer's call (EAA-04), not an owner's decision; the owner's later rule stops approval on a full ban.
- **Confidence:** Checked for the code. Res. 2036 para. 22, Res. 2776 para. 14 and Res. 2806 para. 14 read at the UN by the verifier; Kuwait's implementing instrument stays uncertain.

**What's wrong.**

`requirements.ts:135` models it as a prohibition with a goods-and-country trigger; `engine.ts:1497` (`lawBars`) puts every prohibition without an age limit into the "conditions" check (`state: "warn"`, no `ban`). Proved: a file of wood charcoal `440290000001`, origin Somalia, opens; its only check on it is `conditions` / `warn`, `ban` falsy. There is no condition the goods could meet: charcoal (4402) of Somali origin is the ban's whole object.

**Steps to reproduce.**

1. Where it shows: Importer → New shipment, origin Somalia, wood charcoal → file → Checks ("Conditions the law sets on these goods"); broker → Declaration → Approve
2. What the auditor did: Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-05.test.ts` (fails).
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-05.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/regulation/requirements.ts:135-137`
- `web/src/lib/sila/engine.ts:1488-1497`, `:1534`
- `web/src/lib/sila/actions.ts:1114`
- `server/test/somali-charcoal.test.ts:33`

**How it should be.**

Wood charcoal (4402) of Somali origin, or shipped from Somalia, is a full ban: refused at opening, and a `measures`-style check with `ban: true` on an open file whose lines or origin change to it.

**The fix.**

As LW-02's mechanism: add `full: true` to `R("unsc-somali-charcoal", …)` at `requirements.ts:135`; in `engine.ts` `lawBars` (line 1497) a `full` prohibition met by the file's lines pushes `{ key: "measures", label: "No ban on these goods", state: "fail", ban: true, bars: "Only a document that states the origin or the place of loading wrongly, corrected by its sender, lifts it." }`; in `actions.ts:1114` (`createShipment`) refuse `prohibited` when a `full` prohibition meets the opening. `server/test/somali-charcoal.test.ts:33` (`expect(c.ban).toBeFalsy()`) changes with it. Register Res. 2806 (2025) para. 14 in `law.ts` beside Res. 2776 and cite it.

**The test.**

`server/test/zz-audit/LW/LW-05.test.ts`: Somali-origin charcoal is refused `prohibited` or carries a check with `ban: true`.

Proof test: `server/test/zz-audit/LW/LW-05.test.ts`.

**Basis.** UN Security Council Res. 2036 (2012) para. 22 ("all Member States shall take the necessary measures to prevent the direct or indirect import of charcoal from Somalia, whether or not such charcoal originated in Somalia"), reaffirmed by Res. 2776 (2025) para. 14 (as Sila cites it, `law.ts:434`, `:437`) and, latest in force, Res. 2806 (2025) of 12 December 2025, para. 14 (all read at the UN by the verifier); Kuwait's implementing instrument: not found (uncertain); the owner's decision OD-04/OD-05 (`docs/audit/OWNER-ANSWERS.md`, batch 3, Q1).

<a id="lw-07"></a>
### 17. LW-07 · Low · Iraqi and Syrian antiquities: the UN's trade bans are not named

- **Section:** Countries
- **Where:** Importer → New shipment, origin Iraq or Syria, goods 97.05/97.06 → file → Checks
- **Verifier:** Confirmed. Reproduced. Res. 1483 para. 7 and Res. 2199 para. 17 read at the UN: right. Confidence raised to checked.
- **Confidence:** Checked (the code; the paragraph numbers read at the UN by the verifier).

**What's wrong.**

No requirement reads 97.05/97.06 with origin IQ or SY. Proved: a collectors' piece of archaeological interest `970510000000` from Iraq and an antique over 250 years `970610000000` from Syria show no condition and no ban (`conditions` absent).

**Steps to reproduce.**

1. Where it shows: Importer → New shipment, origin Iraq or Syria, goods 97.05/97.06 → file → Checks
2. What the auditor did: Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-07.test.ts` (2 fail).
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-07.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/regulation/requirements.ts:135-139`, `:372`

**How it should be.**

For 9705 and 9706 lines of Iraqi or Syrian origin (or shipped from there), the conditions check names the prohibition with its resolution and asks nothing Sila checks.

**The fix.**

`requirements.ts` near line 372: `R("unsc-iraq-heritage", "kgac", { all: [{ hs: ["9705", "9706"] }, { any: [{ country: ["IQ"] }, { shippedFrom: ["IQ"] }] }] }, "prohibition", b("Iraqi cultural property removed illegally since 6 August 1990 may not be traded; customs decides on its provenance", "…"), "before-import", cite("unsc-1483-2003", "7"), "text")` and the same for Syria with `unsc-2199-2015` para. 17; register both resolutions in `law.ts`.

**The test.**

`server/test/zz-audit/LW/LW-07.test.ts`: the Iraqi piece's checks name 1483; the Syrian antique's name 2199.

Proof test: `server/test/zz-audit/LW/LW-07.test.ts`.

**Basis.** UN Security Council Res. 1483 (22 May 2003) para. 7; Res. 2199 (12 February 2015) para. 17. Both read at the UN's texts by the verifier: 1483 para. 7 (Iraqi cultural property removed since 6 August 1990, "including by establishing a prohibition on trade in or transfer of such items"); 2199 para. 17 (Iraq since 6 August 1990, Syria since 15 March 2011, "including by prohibiting cross-border trade").

---

## Then by section: Goods and permits

<a id="lw-06"></a>
### 18. LW-06 · Medium · Nothing tells the supplier, before shipping, that food must carry its Arabic label

- **Section:** Goods and permits
- **Where:** Supplier → request link → what is asked; importer → file (food) → Documents and Conditions; server: `requirementsAt("pafn", …)`
- **Verifier:** Confirmed. Reproduced. PAFN Arts. 12, 13, 14, 42 read as the card says. GSO 9's clause not read: stays uncertain.
- **Confidence:** Checked for the code and Art. 12.

**What's wrong.**

No requirement cites PAFN Resolution 6/2023 Art. 12 (searched: `pafn("12")` nowhere; the only label is `regulation/tests.ts:63` `LABEL`, an inspection item for PAFN's desk citing Arts. 17, 31). Proved: sweet biscuits `190531000000` (agency 2) bring in PAFN's requirements (release, registration, health certificate, packing list and the rest) and none on the label, due before shipment, from the exporter.

**Steps to reproduce.**

1. Where it shows: Supplier → request link → what is asked; importer → file (food) → Documents and Conditions; server: `requirementsAt("pafn", …)`
2. What the auditor did: Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-06.test.ts` (fails: "no requirement cites PAFN Resolution 6/2023 Art. 12"). First audit: M1-agencies rows `M1A-pafn-res-6-2023-12`, `-13` "Works, unproven" (label at the border only).
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-06.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/regulation/requirements.ts:158-192` (PAFN's requirements, none on the label)
- `web/src/lib/sila/regulation/tests.ts:63`

**How it should be.**

A food file (agency 2) asks the supplier, before shipping, to label every pack as Kuwait's technical regulations require (Arabic, GSO 9; small packs carrying what the outer ones do, Art. 13), shown on the supplier's request and the importer's file, citing Art. 12. It is a statement, not a document Sila checks: no check reads the label.

**The fix.**

`web/src/lib/sila/regulation/requirements.ts` after line 169: `R("pafn-label", "pafn", { kgac: [2] }, "document", b("Every pack labelled by its maker before shipping as Kuwait's technical regulations require: in Arabic (GSO 9), the same particulars on small packs as on the outer ones", "…"), "before-shipment", pafn("12", "13"), "text", { by: "exporter", unmet: { what: b("Held; re-exported or destroyed unless PAFN lets an unintended error be corrected", "…"), cite: pafn("14", "41", "42") } })`; register GSO 9 in `law.ts` by reference.

**The test.**

`server/test/zz-audit/LW/LW-06.test.ts`: biscuits (1905) bring in a PAFN requirement citing Resolution 6/2023 Art. 12, due before shipment or import, by the exporter.

Proof test: `server/test/zz-audit/LW/LW-06.test.ts`.

**Basis.** PAFN Resolution 6/2023 (Executive Regulation on imported food), Arts. 12, 13, 14, 17, 41, 42 (corpus `web/public/law/pafn-res-6-2023.json`, Arabic, from the Official Gazette via naserlawyer.com). GSO 9 (labelling of prepackaged food, Arabic): named as Sila names it in `tests.ts`; its clause not read (uncertain).

<a id="lw-08"></a>
### 19. LW-08 · Low · Meat extracts and food made with animal fats are not asked a halal certificate

- **Section:** Goods and permits
- **Where:** Supplier → request for a food file → documents asked; importer → file → Documents
- **Verifier:** Confirmed. Reproduced (three lines fail, gelatin passes). PAFN Arts. 18, 26 read.
- **Confidence:** Checked.

**What's wrong.**

`regulation/lists.ts:14` `HALAL_HS` = meat, offal, 15.01-15.03, 15.06, gelatin, soups, stuffed pasta. Missing lines the rule plainly covers: meat extracts and meat juices `160300100000`, animal fats hydrogenated or re-esterified `151610100000` / `151610200000`, liquid margarine of animal origin `151790110000`. Proved: none brings in `pafn-halal`; gelatin `350300100000` does (control).

**Steps to reproduce.**

1. Where it shows: Supplier → request for a food file → documents asked; importer → file → Documents
2. What the auditor did: Core test on `7f1b7a95`: `npx vitest run test/zz-audit/LW/LW-08.test.ts` (3 fail, control passes).
3. Run the proof: `cd server && npx vitest run test/zz-audit/LW/LW-08.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/regulation/lists.ts:14`
- `web/src/lib/sila/regulation/requirements.ts:167`

**How it should be.**

Those lines bring in PAFN's halal certificate like the other animal fats.

**The fix.**

`web/src/lib/sila/regulation/lists.ts:14`: `HALAL_HS = [...MEAT_HS, "0504", "1501", "1502", "1503", "1506", "151610", "15179011", "160300100", "3503", "2104", "190220"]`.

**The test.**

`server/test/zz-audit/LW/LW-08.test.ts`: the three lines bring in `pafn-halal`; gelatin still does.

Proof test: `server/test/zz-audit/LW/LW-08.test.ts`.

**Basis.** PAFN Resolution 6/2023 Arts. 18, 26 (corpus `pafn-res-6-2023`, text).

---

## Then by section: Documents

<a id="dr-08"></a>
### 20. DR-08 · Medium · A TIFF or WebP document is taken at upload, but doesn't reach the filing package or the bank's set

- **Section:** Documents
- **Where:** Any sender → file → Documents → upload (TIFF, WebP); Broker → file → Filing package; Bank → set PDF; any party → document → original
- **Verifier:** Confirmed. Reproduced (both forPdf null). The details page is a deliberate fallback, but no owner decision covers it. The browser half (TIFF drawn by Safari only) is general knowledge, not run: medium for it stands.
- **Confidence:** Checked for the PDFs; medium for the browsers (not run on a stand).

**What's wrong.**

`forPdf` carries only JPEG and PNG (`image.ts:15-16` returns `null` otherwise), so `documentPages` puts "The file of this document is an image a PDF can't carry (TIFF or WebP): open it in Sila…" in the document's place (`kit.ts:129`). The original's viewer shows an image as an `<img>` (`original.tsx:11`), which Chrome, Edge and Firefox can't draw for TIFF. The reader's OCR reads a TIFF's first page only (`engine.ts` `sharp(bytes)`, page 0). The upload screens still offer TIFF ("Use a PDF or photos (PNG, JPEG, TIFF, WebP)", `state.ts:361`).

**Steps to reproduce.**

1. Where it shows: Any sender → file → Documents → upload (TIFF, WebP); Broker → file → Filing package; Bank → set PDF; any party → document → original
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-08.test.ts` (`expected null not to be null`, twice). Browser support for TIFF in `<img>`: Safari only (medium: not run in a browser by DR).
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-08.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/lib/image.ts:14-16`
- `server/src/pdf/kit.ts:101-131`
- `server/src/lib/sniff.ts:8`
- `server/src/routes/api.ts:402`
- `web/src/components/live/original.tsx:11`
- `server/src/reader/engine.ts:252-260`
- `web/src/lib/live/state.ts:361`

**How it should be.**

What Sila takes, Sila carries: TIFF and WebP converted to PNG (every page of a multi-page TIFF) for the PDFs and the viewer; or TIFF and WebP refused at upload with what to do.

**The fix.**

`server/src/lib/image.ts` `forPdf` (l. 14): for `image/tiff` and `image/webp`, `sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS, pages: -1 })` per page `.png()` and return the pages; `server/src/pdf/kit.ts` `documentPages` (l. 101-128) to add each page; `GET /api/blobs/:sha` (`api.ts`) to serve a PNG rendition of a TIFF for `original.tsx`; `engine.ts` `engineText` to read each page (`sharp(bytes, { page: n })`).

**The test.**

`server/test/zz-audit/DR/DR-08.test.ts`: a TIFF and a WebP admitted by `admissible` give a non-null `forPdf`.

Proof test: `server/test/zz-audit/DR/DR-08.test.ts`.

**Basis.** `server/src/pdf/filing.ts:11-15` (what the filing package is for); UCP 600 Art. 14(a) (the bank examines the documents themselves).

<a id="dr-10"></a>
### 21. DR-10 · Low · The master air waybill number on the declaration sheet is never checked against its check digit

- **Section:** Documents
- **Where:** Forwarder / airline → file → Documents → Air waybill / House air waybill → "Master air waybill"; Broker → declaration sheet
- **Verifier:** Confirmed. Reproduced (the detail names 12345675 only). 1234567 mod 7 = 5, so 12345670 fails: right. The IATA handbook citation is not public and was not reached: left as the card gives it.
- **Confidence:** Checked.

**What's wrong.**

The form's slip (`awbSlip`) is shown only beside an air waybill's own number (`entry.tsx:130`, `ctx.type === "AWB"`), and the transport references check reads only `tr.number` of an `AWB` (`engine.ts:1664`). `masterNo` is checked nowhere, yet the sheet carries it as an identifier (`filing.ts:306`). An AWB submitted with number 176-12345675 and master 176-12345670 (1234567 mod 7 is 5) gives "Air waybill 176-12345675: check digits hold".

**Steps to reproduce.**

1. Where it shows: Forwarder / airline → file → Documents → Air waybill / House air waybill → "Master air waybill"; Broker → declaration sheet
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-10.test.ts` (`expected 'Air waybill 176-12345675: check digit…' to contain '12345670'`; the document keeps `masterNo`).
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-10.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/engine.ts:1662-1682`, `:3112-3115`
- `web/src/components/sila/entry.tsx:130`
- `web/src/lib/sila/filing.ts:306`
- `web/src/lib/sila/doc-fields.ts:193`

**How it should be.**

The master number is checked as the waybill's own is: on the form beside its field, and by the references check.

**The fix.**

`web/src/components/sila/entry.tsx:130`: show `awbSlip` for `r.key === "masterNo"` too; `web/src/lib/sila/engine.ts:1662-1682`: compute `badMaster` from `tr.masterNo` as `badAwb` is and add its fragment (`engine.runChecks.3` with the master number).

**The test.**

`server/test/zz-audit/DR/DR-10.test.ts`: the references check's detail names 12345670.

Proof test: `server/test/zz-audit/DR/DR-10.test.ts`.

**Basis.** IATA Resolution 600a, Attachment 'B', 2.1.3 and Appendix 'D' (unweighted modulus 7), as printed in IATA's Cargo Agent's Handbook, Resolution 801, Edition 49 (September 2026); OD-79.

---

## Then by section: The declaration

<a id="dt-03"></a>
### 22. DT-03 · Medium · A filed declaration's duty and numbers change when the tariff or an account changes after the filing

- **Section:** The declaration
- **Where:** Broker, importer and customs → a filed file → Declaration sheet (boxes 12, 29, 31, 39, 43, 48), the filing package made again, the WCO data.
- **Verifier:** Confirmed. Reproduced (KWD 3,375.465 against the filed 1,125.155). CCL Art. 49 read; the owner's DOC-001 answer checked.
- **Confidence:** Checked.

**What's wrong.**

Only the rates are kept. Every other figure is read live when the sheet is read: the tariff line (`tariff.ts:1027` `lineOf(l.hs)` in `dutyLine`), and the importer's CR, customs code and the broker's licence (`filing.ts:285`, `:288`, `:292`, from `st.orgs`). Seed SF-26-0377 (filed; fridges 841810000000 and 841830000000 at 5%): duty KWD 1,125.155. A tariff version with those lines at 15% (`setTariff`, as an import of a new `kw-tariff.json` would do): the filed sheet's duty reads KWD 3,375.465. The importer's customs code changed on its account: box 43 of the filed sheet changes with it.

**Steps to reproduce.**

1. Where it shows: Broker, importer and customs → a filed file → Declaration sheet (boxes 12, 29, 31, 39, 43, 48), the filing package made again, the WCO data.
2. What the auditor did: Sandbox seed, `sheetDuty`, `sheetRows`, `setTariff` with a copy of `kw-tariff.json` whose two lines read 15%. Proof `server/test/zz-audit/DT/DT-03.test.ts`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-03.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/tariff.ts:997-1003` (`atRates` swaps rates only), `:1027`
- `web/src/lib/sila/actions.ts:6750`
- `web/src/lib/sila/filing.ts:285`, `:288`, `:292`, `:572-586`

**How it should be.**

At filing, Sila keeps on the declaration everything its sheet reads that can change outside the file: each item's tariff line as it stood (rate, unit, agencies, prohibition), and the parties' numbers (importer's CR, customs code, import licence; broker's licence). A filed sheet reads them from the declaration, as it reads its rates.

**The fix.**

Extend the kept-rates mechanism: in `web/src/lib/sila/actions.ts` `keptRatesNow` (line 6750, used by `approveDeclaration` and `recordFiled`) also keep `lines: Object.fromEntries(goodsLines(st, s).map((l) => [l.hs, lineOf(l.hs)]))` and `parties: { cr, customsCode, importLicence, brokerLicence }`; in `web/src/lib/sila/tariff.ts` let `atRates(r, fn)` also swap a kept-lines table that `lineOf` reads first while `fn` runs; in `filing.ts` `sheetRowsNow` read the four numbers from `s.declaration.parties` when present. Add the two fields to `Shipment["declaration"]` in `types.ts`.

**The test.**

`server/test/zz-audit/DT/DT-03.test.ts`: SF-26-0377, a new tariff at 15% and a new customs code; the filed duty must stay KWD 1,125.155 and box 43 its filed value. Fails today (KWD 3,375.465).

Proof test: `server/test/zz-audit/DT/DT-03.test.ts`.

**Basis.** The owner, DOC-001 (OWNER-ANSWERS, batch 1, Q3: "after filing, nothing on the file changes"); CCL Art. 49 (the declaration's contents may not be modified after registration).

<a id="dt-06"></a>
### 23. DT-06 · Low · The duty boxes are not each rounded half up from the item's CIF value

- **Section:** The declaration
- **Where:** Broker → file → Declaration sheet → Items (boxes 31, 37B) and "Duty, Sila's estimate" (48); the filing package; the WCO data.
- **Reopens (first audit):** CR7-005, DEF-002 (same class, one site left)
- **Verifier:** Confirmed. Reproduced (0.056 against 0.057; box 31 153.500 against 153.501). 1.130 × 5% = 0.0565; 3,070.014 × 5% = 153.5007: right. Customs' own rounding stays uncertain. Not a duplicate of DT-07.
- **Confidence:** Checked against the code's rule; customs' own rounding: uncertain.

**What's wrong.**

(1) `tariff.ts` `dutyLine` (`:1043`), `dutyEstimate` (`:1066`), `filing.ts` `sheetDutyNow` (`fils`, `:126`, `:133`) and `value.ts` `round3` (`:53`) round with a bare `Math.round(x * 1000) / 1000`, which a binary fraction pushes under the half: KWD 1.130 at 5% is 0.0565, half up 0.057, Sila 0.056 (a sweep of KWD 0.001 to 2,000 at 5%: 7,672 of 2,000,000 values, about 1 in 260). (2) Box 31 is the item's total duty less its anti-dumping duty, each rounded first (`filing.ts:135`): CIF KWD 3,070.014 on ceramic tiles 690722000000 from China (5% and 76% under Customs Instruction 22/2025): 5% is 153.5007, so 153.501; Sila's box 31 is 2,486.711 − 2,333.211 = 153.500.

**Steps to reproduce.**

1. Where it shows: Broker → file → Declaration sheet → Items (boxes 31, 37B) and "Duty, Sila's estimate" (48); the filing package; the WCO data.
2. What the auditor did: Core test; a node sweep of every fils from 0.001 to 2,000.000 at 5% against integer half-up.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-06.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/tariff.ts:1043`, `:1066`
- `web/src/lib/sila/filing.ts:126`, `:133`, `:135`, `:138-140`
- `web/src/lib/sila/value.ts:53`

**How it should be.**

Each item's box 28 rounded half up to the fils, then box 31 = half up (box 28 × rate), box 37B = half up (box 28 × anti-dumping rate), each on its own; box 48 the sum of the boxes 31, box 48C of the boxes 37B.

**The fix.**

In `web/src/lib/sila/filing.ts` `sheetDutyNow`, compute `cifKwd = roundTo("KWD", value * up * share)`, `dutyKwd = roundTo("KWD", cifKwd * x.rate / 100)`, `antiDumpingKwd = roundTo("KWD", cifKwd * ad / 100)`, `kwd = dutyKwd + antiDumpingKwd`; in `tariff.ts` `dutyLine` and `dutyEstimate`, and `value.ts` `round3`, use `roundTo(HOME.currency.code, …)` instead of `Math.round(x * 1000) / 1000`.

**The test.**

`server/test/zz-audit/DT/DT-06.test.ts`: `dutyEstimate` on a KWD 1.130 line at 5% is 0.057; the tiles at CIF KWD 3,070.014 give box 31 = 153.501 and box 37B = `roundTo("KWD", 3070.014 × 0.76)`. Both fail today (0.056; 153.5).

Proof test: `server/test/zz-audit/DT/DT-06.test.ts`.

**Basis.** Sila's own money rule (`format.ts:139-144`, first audit CR1-004, CR7-005, DEF-002); Customs Instruction 19/2024's boxes 28, 29, 31, 37B. The rounding rule customs' system applies is not published: uncertain beyond the code's own rule.

<a id="dt-07"></a>
### 24. DT-07 · Low · The sheet states two different box 28 totals, a fils apart

- **Section:** The declaration
- **Where:** Broker → file → Declaration sheet → "Value and duty" row "Customs value (CIF), approximate" against the Items total; the filing package (the same two places).
- **Verifier:** Confirmed. Reproduced (406.716 against 406.717).
- **Confidence:** Checked.

**What's wrong.**

The value row comes from `value.ts` `customsValue` (the invoice's total converted, then rounded; the freight and insurance each converted and rounded), the items' total from `filing.ts` `sheetDutyNow` (each item converted and rounded, then added). Three USD lines (1,235.567, 89.99, 0.333) CIF Shuwaikh at USD 0.30675: the value row says KWD 406.717, the items' total 406.716. In the hand calculation below, 6 of 48 files with a freight invoice showed the same one-fils split.

**Steps to reproduce.**

1. Where it shows: Broker → file → Declaration sheet → "Value and duty" row "Customs value (CIF), approximate" against the Items total; the filing package (the same two places).
2. What the auditor did: Core test, `createShipment` + `submitDocument`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-07.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/filing.ts:135`, `:140`, `:347`
- `web/src/lib/sila/value.ts:75-76`, `:92`

**How it should be.**

One box 28 figure: the sum of the items' box 28 values, on the value row and under the items.

**The fix.**

In `web/src/lib/sila/filing.ts` `sheetRowsNow` (line 347), state the value row's figure from `est.cifKwd` when the items are rated (`est.each.length && est.rated`), falling back to `v.kwd`; the PDF and the page read the row.

**The test.**

`server/test/zz-audit/DT/DT-07.test.ts`: `sheetDuty(...).cifKwd` equals `customsValue(...).kwd` (both 406.717). Fails today (406.716).

Proof test: `server/test/zz-audit/DT/DT-07.test.ts`.

**Basis.** Customs Instruction 19/2024 (box 28, per item and in total); internal consistency of the sheet.

<a id="dt-08"></a>
### 25. DT-08 · Low · The WCO data's trade terms are the file's, while the sheet declares and values on the invoice's

- **Section:** The declaration
- **Where:** Broker → file → Declaration sheet → "Declaration data (WCO)" download; Customs → pre-arrival file → the same data.
- **Verifier:** Confirmed. Reproduced (CIF against CFR). Incoterms 2020 A5 (insurance) right for CIF against CFR.
- **Confidence:** Checked.

**What's wrong.**

`wco.ts:101` builds `TradeTerms` from `s.incoterm`. A file opened "CIF Shuwaikh" whose invoice says "CFR Shuwaikh": the sheet's "Terms of delivery" reads CFR Shuwaikh and the value is worked on CFR; the WCO data says `{ ConditionCode: "CIF", LocationName: "Shuwaikh" }`.

**Steps to reproduce.**

1. Where it shows: Broker → file → Declaration sheet → "Declaration data (WCO)" download; Customs → pre-arrival file → the same data.
2. What the auditor did: Core test.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-08.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/wco.ts:101`

**How it should be.**

The WCO data's trade terms are the sheet's: the invoice's rule and place, the file's where the invoice states none.

**The fix.**

In `web/src/lib/sila/wco.ts` `wcoDataset`, line 101: `const terms = incotermOf(inv?.incoterm).rule ? inv!.incoterm! : s.incoterm;` then `TradeTerms: { ConditionCode: incotermOf(terms).rule || terms.split(" ")[0], LocationName: incotermOf(terms).place }` (import `incotermOf` from `./incoterms`).

**The test.**

`server/test/zz-audit/DT/DT-08.test.ts`: the CIF file with a CFR invoice; WCO `TradeTerms` must be `{ ConditionCode: "CFR", LocationName: "Shuwaikh" }`. Fails today ("CIF").

Proof test: `server/test/zz-audit/DT/DT-08.test.ts`.

**Basis.** WCO Data Model, goods declaration (TradeTerms); Incoterms 2020 (CIF A5 insurance by the seller, CFR none); the sheet's own rule.

<a id="dt-09"></a>
### 26. DT-09 · Low · The filing package's items leave out each item's producer, which the sheet and the WCO data carry

- **Section:** The declaration
- **Where:** Broker → file → Filing package (PDF, page "Items").
- **Reopens (first audit):** LKW-017 (one place its fix left)
- **Verifier:** Confirmed. Reproduced (producer absent from the PDF's items). Customs Instruction 143/2017 not read: its effect rests on LKW-017 as recorded.
- **Confidence:** Checked (the instruction itself was not re-read: its effect is as LKW-017 and commit 4f94c6a1 record).

**What's wrong.**

`server/src/pdf/filing.ts` `leadPages` prints description, code, origin, packages, quantity, weights, value, CIF, rate and duty; no producer. A maker's own fans: the sheet names "Ningbo Everbright Lighting Co., Ltd." as producer (`producerOf`); the PDF's items section doesn't contain it.

**Steps to reproduce.**

1. Where it shows: Broker → file → Filing package (PDF, page "Items").
2. What the auditor did: Core test, `filingPdf` and `pdfText`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-09.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/pdf/filing.ts:105-115`

**How it should be.**

Each item in the package names its producer, or "not stated: ask the supplier", as the sheet does.

**The fix.**

In `server/src/pdf/filing.ts` `leadPages`, after `const packed = …` add `const producer = producerOf(st, s);` and print under each item's description (line 109) `t2(...)` of `producer(l, i)` or the sheet's `DECLARATION_UI.producerNotStated` words.

**The test.**

`server/test/zz-audit/DT/DT-09.test.ts`: the filing PDF's items section contains the producer `producerOf` names. Fails today.

Proof test: `server/test/zz-audit/DT/DT-09.test.ts`.

**Basis.** Customs Instruction 143/2017 (as LKW-017 records it); the owner on CR7-003.

<a id="dt-10"></a>
### 27. DT-10 · Low · The filing package prints dinars without their fils

- **Section:** The declaration
- **Where:** Broker → file → Filing package (PDF, page "Items", and the anti-dumping lines under it).
- **Reopens (first audit):** CR7-005, DEF-002 (same class)
- **Verifier:** Confirmed. Reproduced (no "153.500").
- **Confidence:** Checked.

**What's wrong.**

`server/src/pdf/filing.ts:22` `num` uses `maximumFractionDigits: 3` with no minimum, for weights and dinars alike: KWD 153.500 prints "153.5", 3,070.000 prints "3,070", 82.500 "82.5".

**Steps to reproduce.**

1. Where it shows: Broker → file → Filing package (PDF, page "Items", and the anti-dumping lines under it).
2. What the auditor did: Core test, `filingPdf` and `pdfText`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-10.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/pdf/filing.ts:22`, `:113-114`, `:119-120`, `:126-128`

**How it should be.**

Every dinar figure in the package with three decimals ("153.500", "3,070.000"); weights and counts as now.

**The fix.**

In `server/src/pdf/filing.ts` add `const fils = (x: number) => x.toLocaleString("en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 3 });` and use it instead of `num` for `est.each[i].cifKwd`, `dutyKwd`, `est.cifKwd`, `est.dutyKwd`, `est.antiDumpingKwd` and `e.antiDumpingKwd` (lines 113, 114, 119, 120, 126, 127).

**The test.**

`server/test/zz-audit/DT/DT-10.test.ts`: the items section of the PDF contains "153.500" and "3,070.000". Fails today.

Proof test: `server/test/zz-audit/DT/DT-10.test.ts`.

**Basis.** Sila's money rule (three-decimal dinars, ROADMAP definition of done 4; `HOME.currency.decimals = 3`).

<a id="dt-11"></a>
### 28. DT-11 · Low · An air file's sheet gives box 11 nothing and no reason; sea and air sheets the same for box 8

- **Section:** The declaration
- **Where:** Broker → air file → Declaration sheet → Transport; Broker → sea file → Declaration sheet → Transport.
- **Verifier:** Confirmed. Reproduced (air box 11 fails). Confidence medium, as the card says: box 11's content by air rests on its label.
- **Confidence:** Medium (the gap is checked; the content box 11 expects by air rests on its label only).

**What's wrong.**

`filing.ts:299` gives box 11 by land, `:303` boxes 11 and 14 by sea, only 14 by air, and box 8 only by land; `NOT_ON_SHEET` has no entry for 8 or 11. Seed SF-26-0398 (air; its air waybill 229-41877301, flight KU 382, the prefix 229 being the issuing airline's): its sheet's boxes include neither 11 nor 8, and nothing says why. The existing guard (`declaration-boxes.test.ts`) unions a sea file's boxes with a land file's, so it doesn't see it.

**Steps to reproduce.**

1. Where it shows: Broker → air file → Declaration sheet → Transport; Broker → sea file → Declaration sheet → Transport.
2. What the auditor did: Core test on the sandbox seed.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DT/DT-11.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/filing.ts:299`, `:303`
- `web/src/lib/sila/declaration-form.ts:35-62`
- `server/test/declaration-boxes.test.ts` ("accounts for every box")

**How it should be.**

Per mode, each box is on the sheet or carries its reason: by air box 11 the airline (the air waybill's issuing carrier, by its name or its prefix) or "not held"; by sea and air box 8 "not held" (the master's name) or the value where Sila has it.

**The fix.**

In `web/src/lib/sila/declaration-form.ts` add `NOT_ON_SHEET_BY_MODE: Record<Mode, Partial<Record<FormBox, NotFilled>>> = { sea: { "8": "notHeld" }, air: { "8": "notHeld" }, land: {} }` and read it with `NOT_ON_SHEET` wherever a box's reason is said; in `filing.ts` `sheetRowsNow` add for air a row `{ k: "Carrier", v: L(tr.issuingBody) or the airline of the waybill's prefix, from: tr, box: ["11"] }`. Make `declaration-boxes.test.ts` check each mode's sheet on its own.

**The test.**

`server/test/zz-audit/DT/DT-11.test.ts`: on SF-26-0398 box 11 and box 8, and on SF-26-0377 box 8, are on the sheet or have a reason. Fails today (air box 11).

Proof test: `server/test/zz-audit/DT/DT-11.test.ts`.

**Basis.** Customs Instruction 19/2024's form, boxes 8 and 11, as `declaration-form.ts` labels them; the sheet's own contract (`NOT_ON_SHEET`). The specimen's legend for each box is not published (research/24 §5): what box 11 holds by air is read from its label: uncertain.

---

## Then by section: The file's flow and roles

<a id="ui-02"></a>
### 29. UI-02 · Medium · A date typed with its year cut short is saved as a day years back, and the notices hide the year

- **Section:** The file's flow and roles
- **Where:** Importer → file → Key facts → Change dates → Leaves around; the same field on every form that takes a day (documents' entry forms, the bill of lading form, the agencies' and banks' dates)
- **Related:** The date field is OD-66's (6b20c098).
- **Verifier:** Confirmed. Reproduced (dayFromTyped("4/12/20") is 2020-12-04; updateDates accepts it). The field is OD-66's; the defect is its typing rule and the server's missing lower bound, not the decision.
- **Confidence:** Checked

**What's wrong.**

`date-field.tsx` `typed` (line 50-53) makes the value whatever the text reads as at each keystroke. `day-typed.ts` reads a two-digit year as 20xx, so "4/12/2026" passes through "4/12/20" = 4 Dec 2020. A year left one digit short ("4/12/202") keeps 4 Dec 2020 as the value; "Write the day as 4 Dec 2026" only appears on leaving the field, and Save stays enabled. On the stand Hamad (Sahara) typed "4/12/202" for SF-26-0409 and pressed "Save the new dates": the file's `etd` became `2020-12-04T07:37:00.000Z`. The server took it (`updateDates` checks only that arrival follows departure, `actions.ts:2934`). Everyone on the file was told "By Sahara Building Materials: shipped 4 Dec, not 8 Dec" (the notice and e-mail write both days without their year, `actions.ts:2952` `year: false`), and the file's bar reads "Due to ship 4 Dec".

**Steps to reproduce.**

1. Where it shows: Importer → file → Key facts → Change dates → Leaves around; the same field on every form that takes a day (documents' entry forms, the bill of lading form, the agencies' and banks' dates)
2. What the auditor did: Stand, demo, SF-26-0409; `node docs/audit/2/scripts/UI/date-partial.cjs en 0409` (resets to 8 Dec 2026, types "4/12/202", saves, reads `shipments.data->>'etd'`); the outbox rows for the broker and supplier ("shipped 4 Dec, not 8 Dec"). The file was put back to 8 Dec 2026 afterwards.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-02.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/components/date-field.tsx:50`
- `web/src/lib/sila/day-typed.ts:39`
- `web/src/components/sila/file-view.tsx:470-481`
- `web/src/components/sila/entry.tsx:137,330,331`
- `web/src/lib/sila/actions.ts:2934,2952`

**How it should be.**

While typing, a two-digit year is never taken; the value changes only to a whole day with a four-digit year (two digits only when the field is left or Enter pressed). A form's save is refused while a date field holds text that isn't a day. The server refuses a departure or arrival more than a year before the file was opened. A notice naming a moved date names the year whenever the two days are in different years.

**The fix.**

`web/src/components/date-field.tsx` `typed`: commit only when `dayFromTyped(t)` is set and the text's year has four digits (`/\d{4}\s*$/.test(latinDigits(t))` or the ISO form); keep two-digit years for `commit`. Expose the field's `problem` (an `onInvalid` callback or `aria-invalid` read by the form) and disable `DatesModal`'s save while it is set (`file-view.tsx:476`, `ok`). `actions.ts updateDates` (2922): `need(!etd || Date.parse(etd) > Date.parse(s.opened ?? s.at) - 365 * 86_400_000, "dates_far_back", …)` and the same for `eta`. `actions.ts:2952`: `year: to.slice(0, 4) !== from?.slice(0, 4)` for both days.

**The test.**

`server/test/zz-audit/UI/UI-02.test.ts`: `updateDates` on SF-26-0409 with `etd` 2020-12-04 must be refused (fails: accepted). The browser half: `docs/audit/2/scripts/UI/date-partial.cjs` types "4/12/202" and saves; after the fix the `etd` stays as it was.

Proof test: `server/test/zz-audit/UI/UI-02.test.ts`.

**Basis.** OD-66 (date fields write the day as Sila does, as the audit decided it); CLAUDE.md principle "every flow leaves verified data behind".

---

## Then by section: Agencies and customs

<a id="ag-02"></a>
### 30. AG-02 · Medium · The Ministry of Health's desk closes its samples and results once it records the release to the licensed warehouse

- **Section:** Agencies and customs
- **Where:** Agency (Ministry of Health, acting) → file → Review → Steps (Inspection, Samples, Laboratory results, Plan); the desk's row
- **Verifier:** Confirmed. Reproduced (samples step skipped). MOH Resolution 340/2025 Art. 4 read: the card's model is right.
- **Confidence:** Checked.

**What's wrong.**

`agency-page.ts agencyStepList` computes `before = agencyDecides(s, org.id) && !released` without the state, so `procedure.ts agencyDecides` calls `finalFor(undefined, "released")`, which falls back to `finalOutcome("released") = true`. Once the desk records the warehouse release, `before` and `open` are false: Inspection, Samples and Laboratory results turn `skipped` ("Not recorded here") with no form, and the plan reads "Not planned before the declaration" though nothing was filed. The commands still accept a sample (`canRecordSamples`); only the page shuts. Same call at `agency-page.ts:145` (the row hides document problems) and `agency-words.ts:97`. Proof: penicillin 3004.10.00.00.01, MOH acting, plan `sample`, outcome `released` ref `MOH-WH-26-0101`: samples step `current` before, `skipped` after.

**Steps to reproduce.**

1. Where it shows: Agency (Ministry of Health, acting) → file → Review → Steps (Inspection, Samples, Laboratory results, Plan); the desk's row
2. What the auditor did: Core test, seed, `AGENCY_DESKS moh=act`, MOH added by `addOrg` with one inspector.
3. Run the proof: `cd server && npx vitest run test/zz-audit/AG/AG-02.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/agency-page.ts:44`, `:145`
- `web/src/lib/sila/agency-words.ts:97`
- `web/src/lib/sila/procedure.ts:470-473`

**How it should be.**

An interim outcome (one its desk marks `final: false`) leaves the steps that follow it open: the samples and results forms stay, and the plan keeps its status.

**The fix.**

Pass the state: `agencyDecides(s, org.id, st)` in `agency-page.ts:44`, `agency-page.ts:145` and `agency-words.ts:97`; make `st` a required parameter of `procedure.ts agencyDecides` so no caller can omit it.

**The test.**

`server/test/zz-audit/AG/AG-02.test.ts`: after `recordOutcome(..., "released", ...)` by the MOH desk, `agencyStepList(...)` has `samples.state !== "skipped"`, `samples.form === true`, and the plan's status isn't "Not planned before the declaration".

Proof test: `server/test/zz-audit/AG/AG-02.test.ts`.

**Basis.** Ministry of Health Resolution 340/2025 Art. 4 as Sila's desk cites it (`desk.ts`, `moh-340-2025`); the desk's own record `final: false`. AG did not re-read the resolution: the defect stands on Sila's own model.

<a id="ag-03"></a>
### 31. AG-03 · Medium · An agency's "documents checked" mark survives a corrected certificate it read

- **Section:** Agencies and customs
- **Where:** Agency (PAFN, acting) → desk tabs and file steps ("Documents checked"); Importer and broker → file → Customs → the agencies' card ("checked the documents")
- **Reopens (first audit):** M7-C-07 (in part)
- **Verifier:** Confirmed. Reproduced. M7-C-07 was fixed only for documents the declaration is made from; a certificate only the agency reads keeps the mark. Reopens M7-C-07 in part; OD-22's "M7-C-07 fixed" holds for the sheet's documents only.
- **Confidence:** Checked.

**What's wrong.**

`submitDocument` clears marks only through `reviewLapsed`, and only when the new document `changesIt` (a sheet document or one customs uses: actions.ts:1474, 1694-1695). With PAFN's desk on Sila the health certificate is PAFN's, not customs' (`gov.ts forTheAgencies`), so a version 2 health certificate leaves `s.agencies.pafn.checked` in place. The fix tested only the invoice (`agency-desks.test.ts`). Proof: SF-26-0389, PAFN acting, `markAgencyChecked`, then the supplier sends a new health certificate (version 2): `checked` still `{ by: "p-dana", … }`, and the importer's view still carries it.

**Steps to reproduce.**

1. Where it shows: Agency (PAFN, acting) → desk tabs and file steps ("Documents checked"); Importer and broker → file → Customs → the agencies' card ("checked the documents")
2. What the auditor did: Core test, seed `SF-26-0389`, `AGENCY_DESKS pafn=act`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/AG/AG-03.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/actions.ts:1474`, `:1694-1695`, `:656-663`
- `web/src/lib/sila/gov.ts` `forTheAgencies`

**How it should be.**

A new version of any document the agency reads (its desk's `reads`: the invoice, the packing list, its certificates and own documents) takes that agency's checked mark off, and the file returns to its "to check" tab.

**The fix.**

In `web/src/lib/sila/actions.ts` `submitDocument`, after line 1695: `if (doc.version > 1) for (const [o, side] of Object.entries(s.agencies ?? {})) if (st.orgs[o] && agencyScope(st.orgs[o])?.reads.concat(["INV", "PL"]).includes(type)) delete side.checked;` (keep `reviewLapsed` for customs).

**The test.**

`server/test/zz-audit/AG/AG-03.test.ts`: after a version 2 health certificate on SF-26-0389, `agencies.pafn.checked` is undefined, in the file and in the importer's view.

Proof test: `server/test/zz-audit/AG/AG-03.test.ts`.

**Basis.** First audit M7-C-07 (DOC unknowns 4) and OD-22 ("CR7-008, CR8 own 4, M7-C-07 and RUN-010 fixed"); PAFN Resolution 6/2023 Art. 19, 54.2-54.5 (the certificate checks). Reopens M7-C-07.

<a id="ag-04"></a>
### 32. AG-04 · Medium · A desk moved from preview to acting reads, and counts, files nobody sent it

- **Section:** Agencies and customs
- **Where:** Server: the agency desk's state and post counts (`/api/state`, the location picker); Agency (PAFN) → desk, look-up, file pages
- **Verifier:** Confirmed. Reproduced on the verifier's database (SF-26-0389 still on PAFN's desk with nothing sent).
- **Confidence:** Checked.

**What's wrong.**

`agency_orgs` is written when a file is saved. On start the server rewrites it only while some desk is in preview (`ops/columns.ts fillPreviewDesks`: `if (!agencyPreview()) return 0`). Outside the sandbox (`AGENCY_PREVIEW` off), moving PAFN from `pafn=preview` to `pafn=act` leaves the preview's entries: the acting desk reads them. Proof (database `sila_test_ag`, demo scenario): in preview PAFN reads SF-26-0389 and SF-26-0398; restarted with `pafn=act`, `fillPreviewDesks` writes nothing and PAFN still reads both, with `customs.agencies` empty on each (nothing was sent to PAFN), and its post counts include them (`agencies_live`).

**Steps to reproduce.**

1. Where it shows: Server: the agency desk's state and post counts (`/api/state`, the location picker); Agency (PAFN) → desk, look-up, file pages
2. What the auditor did: Database test on `sila_test_ag` (`freshDb`, `loadScenario(demo)` with no password: no Keycloak account made), `projection`, `postCounts`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/AG/AG-04.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/ops/columns.ts:28-43`
- `server/src/main.ts:109-112`
- `server/src/core/rows.ts:28-33`
- `server/src/core/projection.ts` `scopeOf` (agency: `$1 = any(agency_orgs)`)

**How it should be.**

Every start rewrites `agency_orgs` and `agencies_live` for the shared, live files whenever the computed value differs, whatever the preview setting: a desk then reads exactly the files the rules give it.

**The fix.**

`server/src/ops/columns.ts fillPreviewDesks`: drop the `if (!agencyPreview()) return 0;` guard (the loop already writes only rows that differ), and rename it `fillAgencyDesks`; `server/src/main.ts:109-112` calls it on every start.

**The test.**

`server/test/zz-audit/AG/AG-04.test.ts` (database): after `pafn=preview` → `pafn=act` and the start's fill, PAFN's projection holds no file whose `customs.agencies` lacks `pafn`, and `postCounts` sums to 0.

Proof test: `server/test/zz-audit/AG/AG-04.test.ts`.

**Basis.** `policy.ts atAgency` and its comment; owner's order of 29 November and OD-22 (desks one at a time, preview then act).

<a id="ag-05"></a>
### 33. AG-05 · Medium · Once PAFN's desk acts, the importer and broker lose PAFN's sampling line until PAFN plans, and on files not sent to customs for good

- **Section:** Agencies and customs
- **Where:** Importer and broker → file → Customs → the agencies' card
- **Verifier:** Confirmed. Reproduced (testsOwed empty with pafn=act). OD-56 does not limit the line to agencies off Sila, so the card rightly reads its removal as a departure from the decision. PAFN Arts. 6, 34, 49 read.
- **Confidence:** Checked for the data; the card's gate read from `agency.tsx:620` (a React component, not run).

**What's wrong.**

The line comes from `conformity.ts testsOwed`, which skips every body whose desk is on Sila (`if (deskOn(id)) continue`, line 264); the agencies' card then shows that body's own side only on a file at customs (`agency.tsx:620`: `if (!atCustoms(s) …) return null`), and until it plans, only "Not planned yet". Proof: a beef file (0201.10.00.00.01, India, first import) not sent to customs: with no desk on Sila the importer reads the line; with `pafn=act` `testsOwed` is empty and the card returns nothing.

**Steps to reproduce.**

1. Where it shows: Importer and broker → file → Customs → the agencies' card
2. What the auditor did: Core test, seed, with and without `AGENCY_DESKS pafn=act`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/AG/AG-05.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/conformity.ts:264`
- `web/src/components/sila/agency.tsx:613-620`
- `web/src/lib/sila/own-page.ts:80`

**How it should be.**

Until the acting desk has planned on the file (or where the file hasn't reached it), the importer and broker read the line the rules give, as before; once the desk plans, its plan replaces it.

**The fix.**

`web/src/lib/sila/conformity.ts testsOwed(st, s)`: skip a body with its desk on Sila only when the file's side for it has a plan: `if (deskOn(id) && Object.entries(s.agencies ?? {}).some(([o, x]) => authority(st.orgs[o] ?? { id: o }) === id && !!x.plan)) continue;`; in `web/src/components/sila/agency.tsx` `AgenciesCard`, show `tests` when `!atCustoms(s)` instead of returning null.

**The test.**

`server/test/zz-audit/AG/AG-05.test.ts`: with `pafn=act`, the unshared beef file's `testsOwed` includes the PAFN sampling line.

Proof test: `server/test/zz-audit/AG/AG-05.test.ts`.

**Basis.** OD-56 (OWNER-DECISIONS §8, OWNER-ANSWERS "Decided by the audit" 12); PAFN Resolution 6/2023 Art. 6, 34, 49 (high risk on first import: samples, held until the results).

<a id="ag-06"></a>
### 34. AG-06 · Low · A head of one post removes the pre-arrival desk's officers

- **Section:** Agencies and customs
- **Where:** Customs head → Account → Officers and access → Remove
- **Verifier:** Confirmed. Reproduced (removeMember by p-fahad on p-noura is ok).
- **Confidence:** Checked for the behaviour; medium on intent (the comment names only people who joined from a link).

**What's wrong.**

`removeMember` says "A head of post removes officers of that post only", but allows `p.post === by.post || !p.post` (actions.ts:6475), taking every officer at no post for "who joined from a link". Proof: `removeMember` by p-fahad (head, Shuwaikh) on p-noura: `ok`, `left` set.

**Steps to reproduce.**

1. Where it shows: Customs head → Account → Officers and access → Remove
2. What the auditor did: Core test, seed.
3. Run the proof: `cd server && npx vitest run test/zz-audit/AG/AG-06.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/actions.ts:6466-6477`

**How it should be.**

A head removes officers of its own post; officers at no post are removed by a head at no post (the pre-arrival desk's), or by Sila.

**The fix.**

`web/src/lib/sila/actions.ts removeMember` line 6475: `need(ws !== "customs" || ((p.post ? p.post === by.post : !by.post) && !p.admin), …)`; mark people who joined from a link (`decideJoin` sets e.g. `joined: true`) if heads of post are to remove those too.

**The test.**

`server/test/zz-audit/AG/AG-06.test.ts`: `removeMember(p-fahad, p-noura)` is refused and `p-noura.left` stays unset.

Proof test: `server/test/zz-audit/AG/AG-06.test.ts`.

**Basis.** The code's own rule (docstring at actions.ts:6466) and the seed's roles; the owner's 1 November rule on joins (every officer invites, a head approves) doesn't cover removal across posts.

---

## Then by section: Banks and money

<a id="fl-03"></a>
### 35. FL-03 · Medium · Under a credit, the importer records that its bank released documents the bank hasn't examined yet

- **Section:** Banks and money
- **Where:** Importer → file → Banks → "Record its release" (`recordBankRelease`), while the issuing bank, working on Sila, holds the originals.
- **Verifier:** Confirmed. Reproduced. UCP 600 Arts. 14(b), 15, 16(c)(iii): right. Not a duplicate of FL-04 (two causes, two fixes).
- **Confidence:** Checked.

**What's wrong.**

`policy.ts bankReleaseDue` returns true when the bank has not yet acted on any set (`return !acted.length || …`). File `SF-26-0415`:
- the seller presents;
- the bank, working on Sila, records the originals received (`receiveOriginals`, `QB-IN-1`), and its next acts are `["complying","discrepant"]`;
- `canRecordBankReleaseFromNotice` is true, and `recordBankRelease(…, "QB-REL-1")` succeeds;
- the bank then refuses the documents and returns them (`discrepant` with `returning`, then `returned`), and the importer's "released" record stays on the file.

The same holds under a collection before the bank has presented the documents to the importer.

**Steps to reproduce.**

1. Where it shows: Importer → file → Banks → "Record its release" (`recordBankRelease`), while the issuing bank, working on Sila, holds the originals.
2. What the auditor did: Core stand, seed file `SF-26-0415` (kap, siam, qibla). Commands: `makeBankSet`, `presentBankSet`, `receiveOriginals`, `recordBankRelease`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-03.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/policy.ts:941-962`
- `web/src/lib/sila/actions.ts:5030` (`recordBankRelease`)

**How it should be.**

Where the bank has recorded the originals received in Sila, the importer's record of their release waits for the bank's decision: honoured under a credit, presented under a collection. In both cases the release must be among the set's next acts (`nextActs` includes `released`, `accepted` or `delivered`). Where the bank works outside Sila and has acted on no set there, today's rule stays.

**The fix.**

In `web/src/lib/sila/policy.ts` `bankReleaseDue` (`:951-962`), compute the sets the bank received (`receivedOf(x)`) or acted on. Return true only if every such set's `nextActs` includes `released`, `accepted` or `delivered`. Keep `!acted.length` only for a bank that has neither received nor acted on any set in Sila.

**The test.**

`server/test/zz-audit/FL/FL-03.test.ts`. After the originals are received and before any decision, it asserts that `canRecordBankReleaseFromNotice` is false, `recordBankRelease` throws, and `bankRelease` stays undefined. It fails on `7f1b7a95`.

Proof test: `server/test/zz-audit/FL/FL-03.test.ts`.

**Basis.** UCP 600 Arts. 14(b), 15, 16(c)(iii) (ICC, 2007 revision, in force). CLAUDE.md principle 7 (decisions stay with whoever owns them).

<a id="fl-04"></a>
### 36. FL-04 · Medium · After the importer records that its bank released the documents, the bank can still record them unpaid and return them

- **Section:** Banks and money
- **Where:** Bank → file → set → "Not paid by the importer" / "Documents returned", after Importer → "Record its release".
- **Verifier:** Confirmed. Reproduced (unpaid accepted after the release record). URC 522 Arts. 7 and 26(c): right for what the card uses them for.
- **Confidence:** Checked.

**What's wrong.**

`bankAct` checks only `nextActs` and never reads `s.bankRelease`. File `SF-26-0415`, set to D/P:
- the bank presents the documents (advice `PAY-1`);
- the importer records the bank's release from its notice (`QB-REL-9`);
- the same bank then records `unpaid` (`QB-UNP`) and `returned` (`QB-RET`). Both are accepted.

The file ends with `bankRelease` (released, paid) and the set's acts `["presented","unpaid","returned"]`, with `bankSettled` set.

**Steps to reproduce.**

1. Where it shows: Bank → file → set → "Not paid by the importer" / "Documents returned", after Importer → "Record its release".
2. What the auditor did: Core stand, seed file `SF-26-0415` set to `cad`/`dp`. Commands: `answerCollection`, `setCollectionTerms`, `makeBankSet`, `presentBankSet`, `receiveOriginals`, `sendAdvice`, `recordBankRelease`, `recordBankAct unpaid` (accepted), `recordBankAct returned` (accepted).
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-04.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/actions.ts:4524-4528` (`bankAct`), `:5030-5048` (`recordBankRelease`)
- `web/src/lib/sila/bank.ts:826-847` (`nextActs`, collection branch)

**How it should be.**

Once the importer has recorded the release from the bank's notice, that is the bank's act on the set. Either record it on the set as `released` (with the bank's reference and `recordedBy` the importer), or refuse the bank's contrary acts with a clear code (`released_recorded`) that names the importer's record and lets the bank correct it.

**The fix.**

In `web/src/lib/sila/actions.ts` `recordBankRelease` (`:5030`), when a set at `s.bank` has `released` (or `accepted`) among its `nextActs`, append that act to the set: `{ kind, ref: theirs, at: t, by: a.person, recordedBy: a.org }`. `nextActs` then moves on to `remitted`, and `unpaid` is no longer offered. In `bankAct` (`:4524`), add `needSaid(!s.bankRelease || !["unpaid","returned","discrepant","dishonoured"].includes(kind), "released_recorded", …)`.

**The test.**

`server/test/zz-audit/FL/FL-04.test.ts`. It asserts that after the importer's record, `recordBankAct(…, "unpaid")` throws and the set's acts don't include `unpaid`. It fails on `7f1b7a95`.

Proof test: `server/test/zz-audit/FL/FL-04.test.ts`.

**Basis.** URC 522 Arts. 7(a)–(b), 26(c) (ICC Publication 522, 1995 revision, in force). CLAUDE.md principle 7.

<a id="fl-05"></a>
### 37. FL-05 · Medium · A credit that pays at maturity tells the importer to settle now, and says the documents are released only after it pays

- **Section:** Banks and money
- **Where:** Importer → file (lead "settle the documents"), and its notice "Qibla Bank accepted the documents as complying".
- **Verifier:** Confirmed. Reproduced (importerAsk is settle). UCP 600 Arts. 2 and 7(a)(iii)-(iv): right. Within the owner's batch 5, Q1 (credits paid later, to be thought through when built).
- **Confidence:** The behaviour is checked. "How it should be" is medium (bank practice; the owner said to think it through).

**What's wrong.**

File `SF-26-0415`, credit set to `availableBy: "deferred"`, 90 days after sight. The bank honours it with maturity 7 March 2027.
- `importerAsk` returns `"settle"`: under a credit it is always "settle" once the set complies (`bank.ts:588`).
- The importer's notice reads: "Reference QB-EX-1. It pays at maturity, on 7 Mar 2027.It sends you its request for payment, and releases the documents to you once you have settled."
- The lead reads: "Next for you: settle the documents".
- Nothing marks the bank's payment at maturity. A release by the bank ends its part (`bankSettled`) at once (`actions.ts:4593`, and `:2575` for an eBL).

**Steps to reproduce.**

1. Where it shows: Importer → file (lead "settle the documents"), and its notice "Qibla Bank accepted the documents as complying".
2. What the auditor did: Core stand, seed `SF-26-0415`. Commands: `makeBankSet`, `presentBankSet`, `receiveOriginals`, `recordBankAct complying` with maturity. Then `importerAsk`, the notices, and `planFor` for kap (title "Waiting for Qibla Bank to send its request for payment", body "Next for you: settle the documents").
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-05.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/bank.ts:585-596`
- `web/src/lib/sila/actions.ts:4593`, `:4636-4649`, `:2575`, `:7078-7093`

**How it should be.**

For a credit that matures, after `complying` the importer is not asked to settle at once. Its line says the bank pays the seller at maturity on that date and releases the documents as its agreement with the importer provides. The reimbursement is due at the maturity, and the importer is reminded before it, as for an accepted draft (`remindDue`). The bank's part runs until the maturity.

**The fix.**

- `web/src/lib/sila/bank.ts` `importerAsk` (`:588`): for `s.payment === "lc"` and a complying act with a `maturity`, return `"maturity"` once `kwDay(now) >= kwDay(maturity) - 7`, else `undefined`.
- `web/src/lib/sila/actions.ts` `bankAct` (`:4642-4645`): when `maturing`, choose `next = b("It releases the documents to you as its agreement with you provides; you reimburse it at maturity.", …)`.
- `remindDue` (`:7078-7093`): include `s.payment === "lc"` sets whose complying act has a `maturity`.
- `:4593` and `:2575`: don't set `bankSettled` before the maturity when `creditMatures(st, s)`.

**The test.**

`server/test/zz-audit/FL/FL-05.test.ts`. It asserts that `importerAsk` is not `"settle"` after the deferred credit is honoured, and that the importer's notice doesn't say "releases the documents to you once you have settled". It fails on `7f1b7a95` (`'settle'`).

Proof test: `server/test/zz-audit/FL/FL-05.test.ts`.

**Basis.** UCP 600 Arts. 2, 7(a)(iii)–(iv) (ICC, 2007, in force). The owner on OD-34 and INT-003 (credits paid later added, "to be thought through properly when built"). CLAUDE.md principle 7. The applicant's reimbursement term is bank practice: **uncertain** in its detail.

<a id="fl-06"></a>
### 38. FL-06 · Medium · A credit "available with any bank" (or with the issuing bank) isn't extended when it expires on Kuwait's weekend

- **Section:** Banks and money
- **Where:** Importer → file → Close (the credit counts as expired); Seller → Present (flagged late, not presented automatically); the credit's last day on every screen.
- **Reopens (first audit):** DEF-006, INT-002, CR1-001 (for credits that name a bank)
- **Verifier:** Confirmed. Reproduced (both 2027-01-08). 8 January 2027 is a Friday, 10 January a Sunday. UCP 600 Art. 29(a) and OD-47: right.
- **Confidence:** Checked.

**What's wrong.**

`bank.ts lastDayOf` extends the date only when the credit names no bank it is available with (`k.availableWith?.trim() ? iso : bankOpenFrom(iso)`). The reader fills `availableWith` from field 41a on almost every credit, with "Any bank" or the bank's name (`server/src/reader/rules.ts:1082`, `:1753`).

A credit expiring on Friday 8 January 2027:
- with `availableWith` empty: `presentBy` is 10 Jan and the credit stands on Saturday;
- with "Any bank", or with "Sila Test Bank" (the issuing bank itself): `presentBy` is 8 Jan and `creditStands` is false on Saturday 9 Jan.

So the importer's cancel then closes the file outright, with no cancellation of the credit (DEF-006). A presentation on Sunday 10 Jan is flagged late, and Sila doesn't present automatically (INT-002).

**Steps to reproduce.**

1. Where it shows: Importer → file → Close (the credit counts as expired); Seller → Present (flagged late, not presented automatically); the credit's last day on every screen.
2. What the auditor did: Core stand, a new credit file issued by the bank on its link (`shareWithBank` then `submitDocument` of the LC with `validUntil: 2027-01-08`), the clock moved to 9 January 2027.
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-06.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/bank.ts:232-246`, `:416`, `:436`
- `web/src/lib/sila/policy.ts:848-854`
- `web/src/lib/sila/actions.ts:4390-4392`

**How it should be.**

The extension applies whenever the presentation is to a bank whose closed days Sila knows: the file's issuing bank in Kuwait. The date is kept only when the credit names another bank (a nominated bank abroad) and the presentation goes there.

**The fix.**

In `web/src/lib/sila/bank.ts` `lastDayOf` (`:246`), use `creditNames(k) && !sameBank(creditNames(k), issuingBankName) ? iso : bankOpenFrom(iso)`. `creditNames` (`:179`) already treats "Any bank" as naming none. Pass the issuing bank's name (`k.bank`) to compare, or move the call sites (`bank.ts:241, 416, 436`, `policy.ts:853`) to a `lastDayFor(st, s, iso)` that reads the file.

**The test.**

`server/test/zz-audit/FL/FL-06.test.ts`. For "Any bank" and for the issuing bank's own name, it asserts `presentBy` is `2027-01-10` and `creditStands` is true on Saturday 9 January. It fails on `7f1b7a95` (`2027-01-08`).

Proof test: `server/test/zz-audit/FL/FL-06.test.ts`.

**Basis.** UCP 600 Art. 29(a) (ICC, 2007, in force). OD-47 (Kuwait's closed days for banks' deadlines).

<a id="fl-07"></a>
### 39. FL-07 · Medium · A credit's maturity is counted from the wrong date ("after B/L date", "after sight"), and the bank's correct date is flagged

- **Section:** Banks and money
- **Where:** Bank → set → "Complying presentation, honoured" (maturity field). The flag "The tenor in the credit gives …" on the act and in the parties' lines.
- **Verifier:** Confirmed. Reproduced (both 2027-01-03). ISBP 745 B2(c) and B5(a) read at library.iccwbo.org; B6 (the same method for deferred payment credits) also supports it and may be added. ISBP 821's own paragraphs were not opened: left as the card gives them.
- **Confidence:** Checked for credits. The collection's "bl" case is medium (URC 522 has no such rule; practice is read the same way).

**What's wrong.**

`bank.ts maturityFrom` (`:603-609`) uses the transport document's issue date (`.date`, never `onBoard`) for "bl", and, under a credit, the day the bank honours (`acceptedAt`, the act's time) for "sight". It does not use the presentation date.

- Bill of lading issued 5 Oct 2026, on board 1 Oct 2026, 90 days after B/L date: Sila gives 3 Jan 2027 instead of 30 Dec 2026. `maturityDiffers` flags the correct 30 Dec as "The tenor in the credit gives 3 Jan 2027".
- 90 days after sight, presented 1 Oct and honoured 4 Oct with maturity 30 Dec: the act is kept with `tenorDue: 2027-01-03`, so it is flagged.

**Steps to reproduce.**

1. Where it shows: Bank → set → "Complying presentation, honoured" (maturity field). The flag "The tenor in the credit gives …" on the act and in the parties' lines.
2. What the auditor did: Core stand, seed `SF-26-0415`; `maturityFrom` and `maturityDiffers` called directly, and `recordBankAct complying` with the clock moved.
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-07.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/bank.ts:603-616`
- `web/src/lib/sila/actions.ts:4512-4519`, `:4544-4545`

**How it should be.**

Under a credit:
- "after B/L date" counts from `shippedOn(tr)` (the on-board date where there is one);
- "after sight" counts from the set's presentation to the bank (`set.presentedAt`, or the day the bank received it where the presentation needs originals).

For a collection, "bl" also takes the on-board date (the same reading of the transport document's date).

**The fix.**

In `web/src/lib/sila/bank.ts` `maturityFrom`, change `?.date` to `shippedOn(tr)`, and add a `presentedAt` argument used for `from === "sight"` when `s.payment === "lc"`. Pass `set.presentedAt` from `acceptedMaturity` (`actions.ts:4512-4519`, which has the set) and from `maturityDiffers`.

**The test.**

`server/test/zz-audit/FL/FL-07.test.ts`. It asserts that the "bl" maturity is `2026-12-30` and not flagged, and that after a "sight" honour three days after presentation, the act has no `tenorDue`. It fails on `7f1b7a95` (`2027-01-03` in both).

Proof test: `server/test/zz-audit/FL/FL-07.test.ts`.

**Basis.** ISBP 821 (ICC, 2023) paras. B2(c) and B5(a), the same text as ISBP 745 B2(c) and B5. Wording checked at library.iccwbo.org (ISBP 745 and the ISBP 2023 page). UCP 600 Art. 20(a)(ii) (the on-board date is the date of shipment).

---

## Then by section: Reading documents

<a id="dr-03"></a>
### 40. DR-03 · Medium · A credit's insurance, certificate of origin or packing list is read as the invoice when its clause mentions the invoice

- **Section:** Reading documents
- **Where:** Bank (or importer) → file → Documents → Letter of credit → upload → Autofill → "Documents it calls for"; then the seller's checklist (`applyCredit`)
- **Verifier:** Confirmed. Reproduced (["INV","PL"] and ["INV"]). UCP 600 Arts. 14(a) and 16(a) say what the card uses them for; Art. 2 (complying presentation) and Art. 15 are a closer basis, and the card's references are not wrong.
- **Confidence:** Checked.

**What's wrong.**

`callsIn` splits the clause into parts and gives each part the first type whose pattern matches, the invoice's first (`/\bcommercial invoice|\binvoice/`). "+INSURANCE CERTIFICATE FOR 110 PCT OF INVOICE VALUE COVERING INSTITUTE CARGO CLAUSES (A)" is the invoice; so are "CERTIFICATE OF ORIGIN … STATING THE INVOICE NUMBER" and "PACKING LIST SHOWING INVOICE NUMBER". `callsIn("+SIGNED COMMERCIAL INVOICE IN 3 COPIES\n+INSURANCE CERTIFICATE FOR 110 PCT OF INVOICE VALUE …\n+PACKING LIST")` gives `["INV","PL"]`; the three-document numbered clause gives `["INV"]`. The clause is read at 0.9 (`rules.ts:1106`, `:1740`), which the form doesn't mark.

**Steps to reproduce.**

1. Where it shows: Bank (or importer) → file → Documents → Letter of credit → upload → Autofill → "Documents it calls for"; then the seller's checklist (`applyCredit`)
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-03.test.ts` (`expected [ 'INV', 'PL' ]`, `expected [ 'INV' ]`). Sila's own pack credits (vas-48-52, 51 and 52) list one document per semicolon and read right: the defect needs a clause that names the invoice inside another document's terms.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-03.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/fields.ts:216-236` (`CALLED`, `callsIn`), `:254` (the mark)
- `server/src/reader/rules.ts:1106`, `:1723-1741`

**How it should be.**

Each part is the document it opens with: the type whose name stands nearest the part's start, the invoice only where the part names no other document. Read as sure only when each part gave one type; otherwise marked.

**The fix.**

`server/src/reader/fields.ts` `callsIn` (l. 225-236): for each part, take the hit with the lowest match index over all `CALLED` patterns (`CALLED.map(([re, t]) => [re.exec(part)?.index, t]).filter(...).sort(...)[0]`), not the first pattern in the list; keep an invoice only when it is the earliest. In `rules.ts:1106` and `:1740`, read `calls` at 0.85 so the sender confirms the ticks.

**The test.**

`server/test/zz-audit/DR/DR-03.test.ts`: the two clauses give `INV, INSCERT, PL` and `INV, COO, PL`.

Proof test: `server/test/zz-audit/DR/DR-03.test.ts`.

**Basis.** UCP 600 Arts. 14(a), 16(a) (ICC Publication 600, in force since 1 July 2007); research/21 §1 (a filled field the sender can't see is uncertain is not marked).

<a id="dr-04"></a>
### 41. DR-04 · Medium · A goods table over several pages is read on its first page only

- **Section:** Reading documents
- **Where:** Supplier → file → Documents → Commercial invoice / Packing list (any goods document) → upload → Autofill
- **Verifier:** Confirmed. Reproduced (one line of three). The table stops at the page break; MAX_PAGES = 12.
- **Confidence:** Checked.

**What's wrong.**

`table` stops at the page break: `for (let r = best + 1; r < rows.length && rows[r].page === rows[best].page; r++)`. A three-page invoice with one line a page is read with "Spare part 1" only, headings repeated or not; its total (300.00, on page 3) is read and marked against the 100.00 the one line makes, but nothing says lines were left out. Past page 12 nothing is read at all (`text.ts:18`, `engine.ts:38` `MAX_PAGES = 12`), also unsaid.

**Steps to reproduce.**

1. Where it shows: Supplier → file → Documents → Commercial invoice / Packing list (any goods document) → upload → Autofill
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-04.test.ts` (`expected [ 'Spare part 1' ]`, `expected 1 to be 3`). A 14-page probe read 1 line of 14 and no total.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-04.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/rules.ts:576`, `:581`, `:610`
- `server/src/reader/text.ts:18`, `:169`
- `server/src/reader/engine.ts:38`, `:233`

**How it should be.**

A goods table carries on across pages: on each later page, from its repeated headings or, without them, from the first row whose cells stand under the first page's columns, until the total row. Where the file has more pages than Sila reads, the form says so (a mark on the lines).

**The fix.**

`server/src/reader/rules.ts` `table` (l. 528-622): replace the page condition at l. 576 by a page change that skips the next page's header rows (the rows above a repeated heading row, `heading(row)` with the same `column()` keys, or above the first row whose cells overlap `cols`) and continues; drop `wide gap ends the table` (l. 581) across a page break. In `readWithRules` (l. 802) return a `cut: true` when `t.pages > MAX_PAGES`, and in `fields.ts` `prefill` push `lines` into `doubt` when cut.

**The test.**

`server/test/zz-audit/DR/DR-04.test.ts`: both three-page invoices read with three lines.

Proof test: `server/test/zz-audit/DR/DR-04.test.ts`.

**Basis.** research/21 §1 (what the reader fills is what the document states, every filled field shown to check); ADR 0012.

<a id="dr-06"></a>
### 42. DR-06 · Medium · A weight in pounds is read as that many kilograms

- **Section:** Reading documents
- **Where:** Carrier → file → Documents → Bill of lading (any transport document, packing list) → upload → Autofill
- **Verifier:** Confirmed. Reproduced. 1 lb = 0.45359237 kg; 24,251 lb = 11,000 kg (11,000.07): right.
- **Confidence:** Checked.

**What's wrong.**

`kgIn` converts tonnes but reads any other unit as kilograms: `kgIn("24,251 LBS") === 24251`. The bill's box is read `grossKg 24251 @0.9`, not marked (24,251 lb is 11,000 kg). Nothing in the reader looks at "lb", "lbs" or "pounds".

**Steps to reproduce.**

1. Where it shows: Carrier → file → Documents → Bill of lading (any transport document, packing list) → upload → Autofill
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-06.test.ts` (both fail). Probe: `LBS … "grossKg":{"value":24251,"confidence":0.9}`.
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-06.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/rules.ts:433-436`, `:1683-1685` (the labelled box
- a table cell at `:1659-1682`)

**How it should be.**

A figure in pounds is converted (× 0.45359237) and marked, or not read; one printed in both units is read in kilograms.

**The fix.**

`server/src/reader/rules.ts` `kgIn` (l. 433-436): `if (/\d\s*(?:lbs?|pounds?)\b/i.test(s)) return n === undefined ? undefined : Math.round(n * 0.45359237 * 1000) / 1000;` and, in the callers that `put` a weight (`:1659-1690`, `goodsLines`), cap the confidence at 0.85 when the figure was in pounds; where a cell holds both ("11,000 KGS / 24,251 LBS") take the kilograms.

**The test.**

`server/test/zz-audit/DR/DR-06.test.ts`: `kgIn("24,251 LBS")` is about 11,000 (or undefined); the bill's `grossKg` is 11,000, absent, or in `doubt`.

Proof test: `server/test/zz-audit/DR/DR-06.test.ts`.

**Basis.** research/21 §1; the conversion: 1 lb = 0.45359237 kg (international yard and pound, 1959).

<a id="dr-07"></a>
### 43. DR-07 · Medium · In a column of labels, a value beside its label loses to the next label under it

- **Section:** Reading documents
- **Where:** Bank → file → Documents → Letter of credit → upload → Autofill → "Available with"; then the seller's plan ("present at …") and the bank space's seller-bank line
- **Verifier:** Confirmed. Reproduced on pack 51's layout: a label under a label taken as the value.
- **Confidence:** Checked for the credit; other label-table papers (certificates printed as label/value tables) follow the same rule: medium.

**What's wrong.**

`everyLabeled` takes the cell under the label first when the label has no colon, the cell under starts at the label's x and the cell beside is more than three line-heights away (`boxed`, l. 320). In a label column the cell under is the next label; if Sila doesn't know it as a label ("Partial shipments", "Transhipment", "Form of credit") it is taken as the value at 0.95. Pack credits 51 and 52 (`vas-48-52.cjs`) are read `availableWith="Partial shipments"@0.95`. `creditNames` then names "Partial shipments" as the bank the credit is available with: the seller's plan reads "present at Partial shipments" (`act-words.ts:172`) and the bank space says the credit is available with it (`bank-words.ts:893`).

**Steps to reproduce.**

1. Where it shows: Bank → file → Documents → Letter of credit → upload → Autofill → "Available with"; then the seller's plan ("present at …") and the bank space's seller-bank line
2. What the auditor did: Pack sweep: `vas-48-52/51-…/02 Letter of credit.pdf [LC] … availableWith="Partial shipments"@0.95` and the same on 52. Core test: `npx vitest run test/zz-audit/DR/DR-07.test.ts` (fails).
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-07.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/rules.ts:238-268` (`under`), `:316-322` (`boxed`, the choice), `:1749-1754` (availableWith)
- `web/src/lib/sila/bank.ts:182` (`creditNames`)
- `web/src/lib/sila/workflow/act-words.ts:172`
- `web/src/lib/sila/bank-words.ts:893`

**How it should be.**

A label with a value beside it in the same row, and a cell under it that begins a row of the same shape (a tag or label column, then a value), is a row of a label table: the value is the one beside. A cell under that holds no figure, no value-like text and itself has a value beside it is never a value.

**The fix.**

`server/src/reader/rules.ts` `everyLabeled` (l. 316-322): set `boxed` false when the row under has a cell beside the candidate below at the same x as `next` (`rows[r+1].cells.some((x) => Math.abs(x.x0 - next.x0) < 12)`), i.e. the rows are label/value pairs; and in `under` (l. 238) skip a cell that has a cell beside it at the value column.

**The test.**

`server/test/zz-audit/DR/DR-07.test.ts`: pack 51's credit layout read with `availableWith` "Any bank", absent, or marked.

Proof test: `server/test/zz-audit/DR/DR-07.test.ts`.

**Basis.** MT700 field 41a (SWIFT Category 7 standards); research/21 §1.

<a id="dr-09"></a>
### 44. DR-09 · Low · A Hijri date is read as a Gregorian day of the year 1448

- **Section:** Reading documents
- **Where:** Supplier / chamber → file → Documents → Certificate of origin (any certificate, halal certificate) → upload → Autofill
- **Verifier:** Confirmed. Reproduced: a Hijri year read as Gregorian.
- **Confidence:** Checked (the read); uncertain (frequency).

**What's wrong.**

`dateIn` takes the first `yyyy[-./]m[-./]d` it finds and checks it only as a Gregorian calendar day: `dateIn("1448/06/15")` is `{ s: "1448-06-15", conf: 1 }`; a certificate whose date cell reads "1448/06/15 H  (2026-11-26)" is read `date 1448-06-15 @0.95`, the Gregorian date beside it ignored. Nothing marks it.

**Steps to reproduce.**

1. Where it shows: Supplier / chamber → file → Documents → Certificate of origin (any certificate, halal certificate) → upload → Autofill
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-09.test.ts` (both fail).
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-09.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/rules.ts:402-431`

**How it should be.**

A year from 1300 to 1500 (or one followed by "هـ" or "H") is a Hijri year, never read as Gregorian: the Gregorian date beside it is read, or the field is left for the sender.

**The fix.**

`server/src/reader/rules.ts` `dateIn` (l. 404-431): skip a match whose year is below 1900 or followed by `\s*(هـ|H\b|AH\b)`, and look for the next date in the text (`/g` and loop) before giving up.

**The test.**

`server/test/zz-audit/DR/DR-09.test.ts`: `dateIn("1448/06/15")` doesn't start with 1448; the certificate's date is 2026-11-26, absent or marked.

Proof test: `server/test/zz-audit/DR/DR-09.test.ts`.

**Basis.** research/21 §1. How often Gulf certificates print Hijri dates today: uncertain.

<a id="dr-11"></a>
### 45. DR-11 · Low · A line read without its unit still shows "pcs", unmarked (reopens CR4-007)

- **Section:** Reading documents
- **Where:** Supplier → file → Documents → Commercial invoice / Packing list → upload → Autofill → goods line → Unit
- **Reopens (first audit):** CR4-007 (in part)
- **Verifier:** Confirmed. Reproduced (the server's doubt is there; the form's marks drop it). Reopens CR4-007 in part.
- **Confidence:** Checked.

**What's wrong.**

The form starts each line with unit "pcs" (`entry-rules.ts` `blank`, `form-reading.ts:41`), `withReading` keeps it when nothing was read, and `autofillMarks` keeps a doubt only for fields whose value Autofill changed (`entry-rules.ts:305-308`). The unit didn't change, so the mark is dropped: `marks.doubt` is `[]`, the unit "pcs" is neither tinted as filled nor marked.

**Steps to reproduce.**

1. Where it shows: Supplier → file → Documents → Commercial invoice / Packing list → upload → Autofill → goods line → Unit
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-11.test.ts` (the server's half passes: `doubt` contains `lines.0.unit`; the form's fails).
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-11.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/form-reading.ts:39-42`
- `web/src/lib/sila/entry-rules.ts:52`, `:305-308`
- `web/src/components/sila/autofill.tsx:55-62`
- `server/src/reader/fields.ts:269-270`

**How it should be.**

A unit the reader didn't read is empty on the form, or marked.

**The fix.**

`web/src/lib/sila/form-reading.ts:41`: `blank.unit = ""` for a line laid over from a reading, and in `withReading` set `unit: ""` when the reading has a quantity and no unit; or in `entry-rules.ts` `autofillMarks` keep the doubts whose field the reading named (`doubt.filter((k) => filled.includes(k) || /^lines\.\d+\.unit$/.test(k))`).

**The test.**

`server/test/zz-audit/DR/DR-11.test.ts`: after `withReading` and `autofillMarks`, the unit is empty or `lines.0.unit` is in the marks.

Proof test: `server/test/zz-audit/DR/DR-11.test.ts`.

**Basis.** research/21 §1 ("every filled field tinted for the sender to check"); the first audit's CR4-007.

<a id="dr-12"></a>
### 46. DR-12 · Low · The AI reader the owner barred can still be switched on by a setting

- **Section:** Reading documents
- **Where:** Server: not on a screen (configuration)
- **Verifier:** Confirmed. Reproduced (engine is claude). The owner's answer (batch 3, Q5: no AI reader, the provider off for good) governs; CLAUDE.md's "AI only reads uploads into fields" predates it. Off on both platforms today, so low is right.
- **Confidence:** Checked.

**What's wrong.**

`config.ts:100` still takes `READER_PROVIDER: z.enum(["off", "claude"])`; with it and a key, `readerFrom` returns the `claude` engine (`reader.ts:30`), which sends each document to the model (`claude.ts`) and fills the form from its answer (every type on Autofill by default, `byDefault`). It is off today on both platforms (HOSTED-SETTINGS.md); one setting turns it on.

**Steps to reproduce.**

1. Where it shows: Server: not on a screen (configuration)
2. What the auditor did: Core test: `npx vitest run test/zz-audit/DR/DR-12.test.ts` (`expected 'claude' not to be 'claude'`).
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-12.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/config.ts:100-111`, `:267-270`
- `server/src/reader/reader.ts:30-33`, `:107-110`
- `server/src/reader/claude.ts`

**How it should be.**

No setting turns on a model reader; the code path is removed or refused at start.

**The fix.**

`server/src/config.ts:100`: `READER_PROVIDER: z.enum(["off"]).default("off")` (and drop `READER_MODEL`, `ANTHROPIC_*`, `READER_ALLOW_ABROAD`); `server/src/reader/reader.ts:30-33`: remove the `claude` branch; remove `server/src/reader/claude.ts` and the fallback in `forForm` (l. 107-110).

**The test.**

`server/test/zz-audit/DR/DR-12.test.ts`: with `READER_PROVIDER=claude` and a key, `readerFrom(loadConfig(env)).engine` is not `"claude"` (or `loadConfig` refuses).

Proof test: `server/test/zz-audit/DR/DR-12.test.ts`.

**Basis.** OWNER-ANSWERS.md (answer 5 on OD-27); docs/audit/ROADMAP.md R3.

---

## Then by section: E-mails and notices

<a id="ui-03"></a>
### 47. UI-03 · Medium · The e-mail that corrects an earlier one about the same file is held for good

- **Section:** E-mails and notices
- **Where:** Server: the outbox (`mail/burst.ts`); seen by Sila's admin in Platform health → E-mail → Show recent e-mails
- **Verifier:** Confirmed. Reproduced on the verifier's database (the second mail held as same while the first is pending).
- **Confidence:** Checked

**What's wrong.**

`queueWorkflowMails` holds an e-mail as "same" when its subject went to this address in the last 30 minutes (`burst.ts:59`), even where `joins` (computed just above) shows an e-mail about the file still waiting to go to that address. Subjects carry no news ("New dates · SF-26-0409"), so a second, different event of the same kind is held even while the first is still waiting to go. On the stand the departure of SF-26-0409 moved to 4 Dec and back to 8 Dec within three minutes: the broker's three people, the forwarder and the supplier (Hansa) each received "shipped 4 Dec, not 8 Dec" (outbox rows 15-19, sent at 20:15); every later change (rows 21-36, the corrections "ships 8 Dec, not 4 Dec" among them) is `held` / `same`, though rows 15-19 were still `pending` in their batch when they came. The admin's list says "Held: the same e-mail to this address minutes before"; it wasn't the same e-mail.

**Steps to reproduce.**

1. Where it shows: Server: the outbox (`mail/burst.ts`); seen by Sila's admin in Platform health → E-mail → Show recent e-mails
2. What the auditor did: Stand, demo; the Change dates walk of UI-02 (`date-partial.cjs`, `restore-etd`), then `select o.id, o.status, o.payload->>'held', m.data->>'email', m.data->'body'->>'en' from outbox o join mails m on m.id = o.ref where o.id > 14`; `node docs/audit/2/scripts/UI/mail-view.cjs`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-03.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/mail/burst.ts:52-60`

**How it should be.**

An e-mail that joins a batch still waiting is never held for "same": it joins, and the batch goes with every event in it, newest first. The "same" rule holds only an e-mail identical in subject and body to one already sent.

**The fix.**

`server/src/mail/burst.ts` `queueWorkflowMails`: skip the `mailsame` check when `joins` is true (the e-mail joins the waiting batch); hash `subject` and `body.en` together for `same` (`createHash(...).update(`${to}\n${m.subject}\n${body}`)`, selecting `data->'body'->>'en' as body`).

**The test.**

`server/test/zz-audit/UI/UI-03.test.ts` (database): two `update` mails "New dates · SF-26-0409" with different bodies queued a moment apart with batching on; the second must be `pending` in the same batch (fails: `held`, `same`).

Proof test: `server/test/zz-audit/UI/UI-03.test.ts`.

**Basis.** `web/src/lib/sila/mail.ts` (the e-mail kinds: a file's news gathered into one e-mail, "not six"); CLAUDE.md principle "every flow leaves verified data behind"; F2 method 11 of the first audit ("sent to the right people only, once").

<a id="ui-04"></a>
### 48. UI-04 · Medium · Banks, shipping agents and lines are offered "Ask Sila's team", and every question is refused

- **Section:** E-mails and notices
- **Where:** Bank (Qibla), shipping agent (Gulf Maritime), line (Pearl Gulf) → header → Help → "Ask Sila's team" → Send
- **Verifier:** Confirmed. Reproduced (bank, agent, line refused; importer passes). OD-24 and OD-69: right.
- **Confidence:** Checked

**What's wrong.**

`HelpButton` shows for anyone in the trade or broker workspace (`help.tsx:43`), which banks, shipping agents and lines work in. `sendMessage` takes a question to Sila's team only from a trading company or a brokerage (`actions.ts:8679`), so for the others it falls to `messageable` and is refused: "Not done: Messages go between companies that work together on a file, or a broker and its client" / "لم يتم: تُرسل الرسائل بين الشركات…". Seen on the stand for Qibla Bank, Gulf Maritime Agencies and Pearl Gulf Line in both languages; an importer's question went (Al-Dhow, and Sila's two staff were e-mailed). These parties have no Messages page to read an answer in either.

**Steps to reproduce.**

1. Where it shows: Bank (Qibla), shipping agent (Gulf Maritime), line (Pearl Gulf) → header → Help → "Ask Sila's team" → Send
2. What the auditor did: Stand, demo; `node docs/audit/2/scripts/UI/help-ask.cjs en,ar`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-04.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/components/sila/help.tsx:43`
- `web/src/lib/sila/actions.ts:8679-8681`

**How it should be.**

Every company the Help button is shown to can ask, and reads the answer where it works; or the button is shown only to those who can.

**The fix.**

`web/src/lib/sila/actions.ts:8679`: `(asker?.kind === "trading" || asker?.kind === "broker" || asker?.kind === "bank" || asker?.kind === "carrier")`, and give banks and carriers the general conversation with Sila in their nav (`components/shell.tsx`, the trade nav's Messages for `me.org.kind` bank and carrier). If help is not for them: in `help.tsx:43` return null unless `me.org.kind` is `trading` or `broker`.

**The test.**

`server/test/zz-audit/UI/UI-04.test.ts`: `sendMessage` to `OPERATOR` with help on, from `qibla`, `gma` and `pearl`, each must be taken (fails: refused); the importer's is taken (passes). If the button is hidden instead, the test asserts `HelpButton` renders nothing for those kinds.

Proof test: `server/test/zz-audit/UI/UI-04.test.ts`.

**Basis.** OD-24 (help on at launch); OD-69 (help for each party); CLAUDE.md design ("a screen leads with … the one thing to do now": no act offered that is refused).

<a id="ui-06"></a>
### 49. UI-06 · Medium · E-mails that never went (timed out, held) are counted nowhere and told to no one (OD-20, CR11-008)

- **Section:** E-mails and notices
- **Where:** Sila's admin → Platform health (the outbox checks, the E-mail card); the person whose invitation or confirmation never went
- **Reopens (first audit):** CR11-008 (widened)
- **Verifier:** Corrected. Reproduced (no outbox check names the expired invitation). Corrected: "R4 shipped without it" is not established; R4 is delivered item by item and OD-20 is planned (item 4), not built. The card is the first audit's CR11-008, still open and widened. Medium stays.
- **Confidence:** Checked

**What's wrong.**

OD-20 is planned in ROADMAP R4 (item 4) and not built yet. `opsStatus` counts only `pending, working, sending, failed, unsure` (`status.ts:65`), and the E-mail card says "{sent} sent · {waiting} waiting" plus unsure (`platform-words.ts:33-37`). On the stand an invitation planted three hours old went `expired`; the health page stayed "Everything is keeping up" and the card read "22 sent · 0 waiting" with 16 held and 1 expired in the outbox. No screen tells the invited person's company that the invitation didn't go.

**Steps to reproduce.**

1. Where it shows: Sila's admin → Platform health (the outbox checks, the E-mail card); the person whose invitation or confirmation never went
2. What the auditor did: Stand: one `account` row inserted three hours old in `sila_stand_ui`, drained by the server to `expired`; `node docs/audit/2/scripts/UI/health-expired.cjs`; `select status, count(*) from outbox group by 1`. Test `UI-06.test.ts`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-06.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/ops/status.ts:64-74`
- `server/src/mail/outbox.ts:177,190`
- `web/src/lib/sila/platform-words.ts:33`

**How it should be.**

The health page counts expired and held e-mails (by kind) and turns the outbox check amber when any account e-mail expired in the last day; the screen that sent an account e-mail (Team for an invitation, the registration's "check your e-mail") says it couldn't be confirmed sent and offers "Send again".

**The fix.**

`server/src/ops/status.ts:65`: add `'expired'` and `'held'` to the statuses read (counted where `created_at > now() - interval '1 day'`), add `${expired} not sent in time` / `${held} held` to `detail`, `ok` false when account e-mails expired; `web/src/lib/sila/platform-words.ts mailCountsWords`: name `expired` and `held` counts; the Team page's invited row (`components/sila/team.tsx`) reads the invitation's outbox status (a field on `/api/state`'s person, `inviteMail: "expired"`) and shows the resend.

**The test.**

`server/test/zz-audit/UI/UI-06.test.ts` (database): an invitation queued three hours ago, `drainOutbox`, then `opsStatus`: an outbox check must name it (fails: no outbox check at all).

Proof test: `server/test/zz-audit/UI/UI-06.test.ts`.

**Basis.** OD-20 (OWNER-DECISIONS §2, 20; OWNER-ANSWERS "Decided by the audit" 4; ROADMAP R4 item 4); first audit CR11-008.

<a id="fl-08"></a>
### 50. FL-08 · Low · The importer's notice of a credit honoured at maturity runs two sentences together

- **Section:** E-mails and notices
- **Where:** The importer's notice and e-mail "… accepted the documents as complying".
- **Verifier:** Confirmed. Reproduced ("2027.It").
- **Confidence:** Checked.

**What's wrong.**

The body reads "Reference QB-EX-1. It pays at maturity, on 7 Mar 2027.It sends you its request for payment, …". The Arabic runs together the same way. The space that `edged(…, "", " ")` adds after the maturity sentence is trimmed when the fragment is rendered. Then `act.bankAct.5` (`"{said}{next}"`) joins it to the next sentence a second time with no space (`workflow/events.ts:305-308`).

**Steps to reproduce.**

1. Where it shows: The importer's notice and e-mail "… accepted the documents as complying".
2. What the auditor did: Core stand, seed `SF-26-0415`, credit set to acceptance at 60 days sight, then honoured.
3. Run the proof: `cd server && npx vitest run test/zz-audit/FL/FL-08.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/actions.ts:4646-4648`
- `web/src/lib/sila/workflow/events.ts:305-308`
- `web/src/lib/sila/msg-catalogue.ts:2563`

**How it should be.**

"… on 7 Mar 2027. It sends you …", and the same in Arabic.

**The fix.**

In `web/src/lib/sila/workflow/events.ts` `"credit.examined"`, join with a space: `body: edged(x.said, "", " ")` followed by `x.next`. Or change `act.bankAct.5` in `msg-catalogue.ts:2563` to `"{said} {next}"` and trim the result.

**The test.**

`server/test/zz-audit/FL/FL-08.test.ts`. It asserts the body matches neither `/\.[A-Z]/` (English) nor `/\.[؀-ۿ]/` (Arabic). It fails on `7f1b7a95`.

Proof test: `server/test/zz-audit/FL/FL-08.test.ts`.

**Basis.** Sila's own wording rules (CLAUDE.md, Design).

<a id="ui-07"></a>
### 51. UI-07 · Low · Everyone who joins from an invitation gets every later e-mail English-first, for good

- **Section:** E-mails and notices
- **Where:** Server: `/api/auth/invite/accept`; every e-mail after it (the daily e-mail, the file's notices, account e-mails)
- **Verifier:** Confirmed. Reproduced with Keycloak's admin API stood in for (users.lang is en).
- **Confidence:** Checked

**What's wrong.**

The invitation goes in the language asked or the company's (`hooks.ts invitePerson`), Arabic for Kuwait. Accepting it creates the account with no language (`auth.ts:526`), which `accounts.ts:66` stores as `"en"`; nothing in Sila changes `users.lang` afterwards (the language toggle stays in the browser). An officer who asked to join in Arabic, and every Kuwaiti colleague, reads every later e-mail English-first, subject included.

**Steps to reproduce.**

1. Where it shows: Server: `/api/auth/invite/accept`; every e-mail after it (the daily e-mail, the file's notices, account e-mails)
2. What the auditor did: Code read; test `UI-07.test.ts`; on the stand the demo's people (accounts made without a language) all receive English-first e-mail (outbox rows 1-14).
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-07.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/routes/auth.ts:526,531`
- `server/src/auth/accounts.ts:66`
- `server/src/mail/outbox.ts:125`
- `server/src/core/hooks.ts:68-72`

**How it should be.**

The account takes the invitation's language (the join request's `lang`, else the company's country), and the account page lets the person choose the language of Sila's e-mails.

**The fix.**

`server/src/routes/auth.ts:526` and `:531`: pass `lang: (t.data?.lang as "en" | "ar") ?? langOfCountry(at.country)`; `hooks.ts:68` store `data: { lang }` on the invite token; add `POST /api/auth/lang` writing `users.lang`, called by the language toggle (`components/lang-toggle.tsx`) when signed in.

**The test.**

`server/test/zz-audit/UI/UI-07.test.ts` (database, Keycloak's admin API stood in for with `vi.mock`, nothing made at Keycloak): an invitation to the demo's p-noura (customs, Kuwait) accepted; `users.lang` must be `ar` (fails: `en`).

Proof test: `server/test/zz-audit/UI/UI-07.test.ts`.

**Basis.** CLAUDE.md ("government-grade from day one (… Arabic-first)"); `server/src/mail/templates.ts` header ("the reader's language first when known").

<a id="ui-08"></a>
### 52. UI-08 · Low · "Your client registered" takes the broker to its desk, not to the client

- **Section:** E-mails and notices
- **Where:** Broker → notice and e-mail "{company} registered on Sila" → Open Sila
- **Verifier:** Confirmed. Reproduced (/broker/clients/).
- **Confidence:** Checked

**What's wrong.**

The event's link is `/broker/clients/` with no client (`events.ts:71`); the client page without `?id=` returns to the desk (seen on the stand: `/broker/clients/` lands on `/broker/`). The e-mail's button ("Open Sila") goes there too.

**Steps to reproduce.**

1. Where it shows: Broker → notice and e-mail "{company} registered on Sila" → Open Sila
2. What the auditor did: Code read; stand crawl (`crawl.cjs`): `/broker/clients/` → `/broker/` for Khalid and Mona; test `UI-08.test.ts`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-08.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/lib/sila/workflow/events.ts:71`

**How it should be.**

The notice and the e-mail open the client's page.

**The fix.**

`web/src/lib/sila/workflow/events.ts:71`: `href: \`/broker/clients/?id=${x.org}\``.

**The test.**

`server/test/zz-audit/UI/UI-08.test.ts`: `EVENTS["company.registered"]` for a pending mandate links `/broker/clients/?id=newco` (fails: `/broker/clients/`).

Proof test: `server/test/zz-audit/UI/UI-08.test.ts`.

**Basis.** CLAUDE.md design ("a screen leads with … the one thing to do now"); `mail.ts` (each e-mail's one button takes the reader there).

---

## Then by section: Real shipments

<a id="dr-05"></a>
### 53. DR-05 · Medium · A wrapped country of origin beside wrapped units ends the goods table: Sila's own pack 51 loses a line

- **Section:** Real shipments
- **Where:** Supplier → file 51 (pack `vas-48-52`) → Documents → Commercial invoice → upload → Autofill
- **Verifier:** Confirmed. Reproduced (one line of two on pack 51's layout).
- **Confidence:** Checked.

**What's wrong.**

`wraps` accepts a wrapped word under the description and a unit or kind under a figure, but not a word under the origin column: the row "pieces / Arabia / sets / cartons" is not a wrap. It then reads as a heading ("pieces" and "cartons" are labels of `LABEL.packages`) and `if (heading(row)) break` ends the table. Pack 51's commercial invoice (`scripts/packs/vas-48-52.cjs`, both the corrected and the defect copy) is read with one goods line of two; its total 78,720.00 is read and marked against 46,080.00. The existing `reader-wrapped-origin.test.ts` covers a wrapped origin with only the description beside it.

**Steps to reproduce.**

1. Where it shows: Supplier → file 51 (pack `vas-48-52`) → Documents → Commercial invoice → upload → Autofill
2. What the auditor did: Every pack PDF read with the local OCR and compared with its data module (`nour-23-32`, `33-42`, `43-47`, `vas-12-16`, `48-52`): `vas-48-52/51-tableware-sea-credit-broker/03 Commercial invoice (corrected).pdf [INV] lines: read 1 of 2`, the only line count wrong in the English packs. Core test: `npx vitest run test/zz-audit/DR/DR-05.test.ts` (`expected 1 to be 2`).
3. Run the proof: `cd server && npx vitest run test/zz-audit/DR/DR-05.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reader/rules.ts:629-648` (`wraps`), `:604-610` (the heading that ends the table)

**How it should be.**

A word under the origin column, right under a goods row whose origin cell it continues to a country's name, is a wrap, as the description's words are.

**The fix.**

`server/src/reader/rules.ts` `wraps` (l. 629-648): before `return false` at l. 647, accept a cell whose column is `origin` when the cell above it in that column joined with it names a country: `if (col.k === "origin" && last.cells.some((p) => colOf(cols, p)?.k === "origin" && countryIn(\`${p.s} ${c.s}\`))) { goes = true; continue; }`.

**The test.**

`server/test/zz-audit/DR/DR-05.test.ts`: pack 51's invoice layout read with two lines.

Proof test: `server/test/zz-audit/DR/DR-05.test.ts`.

**Basis.** research/21 §1; `scripts/packs/README.md` (every pack is replayed through Sila's rules; the replay types the values, so it doesn't read the PDFs).

---

## Then by section: Reference data

<a id="dt-04"></a>
### 54. DT-04 · Medium · The regulation watcher loses a change to a text it reported once before (first audit CR2-002, still open; the watcher is now on)

- **Section:** Reference data
- **Where:** Server: not on a screen (the reviewer's regulation changes list shows one change fewer).
- **Reopens (first audit):** CR2-002
- **Verifier:** Confirmed. Reproduced ([0,1,2,2]). CR2-002 is not on the roadmap: reopening it is right. The fix's key keeps a retry of the same change idempotent.
- **Confidence:** Checked.

**What's wrong.**

`checkSources` runs `regulationChanged` under the idempotency key `reg:<source>:<digest of the new text>` (`watch.ts:145`). The command log answers a key it holds with its first result. Four forced reads of one page, A, B, A, B: the watcher reports the page changed at reads 2, 3 and 4 (`[0, 1, 1, 1]`), but `reg_changes` holds `[0, 1, 2, 2]` rows after each: the fourth change (back to B) is a replay, with no row and no notice.

**Steps to reproduce.**

1. Where it shows: Server: not on a screen (the reviewer's regulation changes list shows one change fewer).
2. What the auditor did: `TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_dt npx vitest run test/zz-audit/DT/DT-04.test.ts`, a fake source and getter. Proof as named.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/DT/DT-04.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/regulation/watch.ts:145`

**How it should be.**

Every change the watcher finds reaches the reviewer: A, B, A, B is three changes.

**The fix.**

In `server/src/regulation/watch.ts` `checkSources`, key the command by the change, not its destination: `` `reg:${s.id}:${was.sha256}:${digest}:${was.changed_at ?? was.checked_at}` `` (the previous digest and the time it was read), keeping the `reg_sources` update after it as now.

**The test.**

`server/test/zz-audit/DT/DT-04.test.ts` (database lane): four reads A, B, A, B must leave `[0, 1, 2, 3]` rows in `reg_changes`. Fails today (`[0, 1, 2, 2]`).

Proof test: `server/test/zz-audit/DT/DT-04.test.ts`.

**Basis.** ADR 0016 (the watcher sends each change to Sila's reviewer); the owner's switch decision OD-29 (on at launch); first audit CR2-002.

<a id="dt-05"></a>
### 55. DT-05 · Low · The rate Sila shows as the Central Bank of Kuwait's is a five-figure mirror's inverse, not the Bank's figure

- **Section:** Reference data
- **Where:** Broker → file → Declaration sheet → "Currency" row (boxes 26, 27): "USD · 1 USD = 0.309502 KWD (Central Bank of Kuwait (CBK), …)"; every dinar figure converted from a foreign currency.
- **Verifier:** Corrected. Reproduced (USD 0.309502 against 0.3095). The Bank's table for 3 December 2026 and the mirror's figures read on 7 December: exactly the card's. Corrected: 1 / 2.9873 = 0.3347504, so Sila's euro rate is 0.334750, not 0.334751. "Up to about KWD 46 of CIF on USD 1,000,000" is right as the bound of a ±0.015% quote error; the actual gap on 3 December was KWD 1.70.
- **Confidence:** Checked.

**What's wrong.**

`fx.ts` reads Frankfurter's mirror (provider CBKKW) in units per dinar and stores `1 / x.rate` (`fx.ts:26`). The mirror rounds: on 3 December 2026 it gives USD 3.231, EUR 2.9873, GBP 2.4927, JPY 519.59, SAR 12.1164. Sila's rates are then USD 0.309502 (Bank: 0.309500), EUR 0.334750 (0.334755), GBP 0.401171 (0.401174), JPY 0.00192459 (0.0019246), SAR 0.0825328 (0.082533). A four-figure quote (USD 3.231) leaves the dollar's rate uncertain by up to about ±0.015%.

**Steps to reproduce.**

1. Where it shows: Broker → file → Declaration sheet → "Currency" row (boxes 26, 27): "USD · 1 USD = 0.309502 KWD (Central Bank of Kuwait (CBK), …)"; every dinar figure converted from a foreign currency.
2. What the auditor did: Both sources read on 7 December 2026; the database lane on `sila_test_dt`. Proof as named.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/DT/DT-05.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/reference/fx.ts:19`, `:26`
- `web/src/lib/sila/tariff.ts:982-986`
- `web/src/lib/sila/filing.ts:245-253`

**How it should be.**

The rate shown and used is the Bank's own figure for the day (fils per unit, divided by 1,000), or, if a mirror is used, the sheet says the rate is approximate and from the mirror.

**The fix.**

In `server/src/reference/fx.ts` `refreshRates`, read the Bank's own table (its "Foreign Currencies Exchange Rates" export, cbk.gov.kw, XML or Excel, fils per unit) and store `kwd = fils / 1000`; keep the mirror only as a fallback, then with `source` naming it so that `filing.ts` `rates` doesn't call it the Central Bank's.

**The test.**

`server/test/zz-audit/DT/DT-05.test.ts` (database lane): `refreshRates` with the mirror's rows of 3 December 2026; `toKwd(1, c)` must equal the Bank's figure for USD, EUR, GBP, JPY and SAR. Fails today (USD 0.309502).

Proof test: `server/test/zz-audit/DT/DT-05.test.ts`.

**Basis.** The Central Bank of Kuwait, Foreign Currencies Exchange Rates (cbk.gov.kw, 3 December 2026, read 7 December 2026); Frankfurter `v2/rates?base=KWD&providers=cbkkw&date=2026-12-03` (read 7 December 2026).

---

## Then by section: Server, data and security

<a id="sc-04"></a>
### 56. SC-04 · Medium · The e-mails swept after twelve months leave the ledger check reporting tampering

- **Section:** Server, data and security
- **Where:** Server: `GET /api/ledger/check` (Sila's admin, the platform's tamper evidence)
- **Related:** The same class as CR2-001, fixed for the outbox only.
- **Verifier:** Confirmed. Reproduced (three mails: problems).
- **Confidence:** Checked

**What's wrong.**

`sweepRetention` deletes them with a plain `delete from mails where at < now() - 12 months` (`ops/retention.ts:18`), without the ledger event `endFiles` writes beside it (and the outbox's clean-up writes since CR2-001). Reproduced: `SC-04.test.ts` loads the demo (ledger check clean), ages its e-mails 13 months, sweeps (all deleted), and `checkLedger` reports each as `mails:ML-…` "in the ledger, missing from the data": the same words a row deleted by hand gets.

**Steps to reproduce.**

1. Where it shows: Server: `GET /api/ledger/check` (Sila's admin, the platform's tamper evidence)
2. What the auditor did: `sila_test_sc`; `SC-04.test.ts` fails on 7f1b7a95 with three `mails:` problems shown (all e-mails swept were reported).
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-04.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/ops/retention.ts:18`
- `server/src/core/rows.ts:69`
- `server/src/ledger/check.ts:101-113`

**How it should be.**

Each e-mail swept goes with a ledger event saying so, in the same transaction, as `endFiles` does; the ledger check stays clean after any sweep.

**The fix.**

`server/src/ops/retention.ts sweepRetention`: in `tx(pool, …)`, `select id, data from mails where at < now() - make_interval(months => $1)`, `appendEvents(q, { at, cmd: "sweepMails", by: { org: OPERATOR, person: "", via: "system" }, changes: rows.map((r) => ({ table: "mails", id: r.id, op: "delete", was: r.data })) })`, then `delete from mails where id = any($1)`. Check every other sweep of a table in `COLLS` the same way (suggestions are not in it).

**The test.**

`server/test/zz-audit/SC/SC-04.test.ts`: after the sweep, `checkLedger` has no `mails:` problem.

Proof test: `server/test/zz-audit/SC/SC-04.test.ts`.

**Basis.** ADR 0009 (every change to a recorded row in the ledger); CR2-001 (first audit: the same class, fixed for the outbox); Law 20/2014 on Electronic Transactions, evidence integrity (Body grade, as in the first audit).

<a id="sc-05"></a>
### 57. SC-05 · Medium · A file's signatures and audit lines are kept for ever, though the privacy policy says they end with the file

- **Section:** Server, data and security
- **Where:** Server: `endFiles` (`ops/retention.ts`); the published privacy policy, Retention
- **Related:** With SC-01, SC-02, SC-04 and SC-09: the retention work of 7 December; five causes, five fixes.
- **Verifier:** Corrected. Reproduced (the signature and two audit lines remain). Corrected: CITRA's regulation dropped from the basis (see SC-02); the basis is the published notice and OD-73.
- **Confidence:** Checked

**What's wrong.**

`endFiles` deletes the rows of `OF_FILE` (`ops/retention.ts:36-45`): shipments, docs, requests, reviews, bank sets, messages, mails, notices. Not `signatures` (no file column; the guard refuses deleting any signed one: "signatures are kept") and not `audit` (append-only by trigger). A signature keeps the statement signed (`title`, `fields`: the file number, amounts, parties), the signer's typed name and the mailbox the code went to (`evidence`), and for a seat the Keycloak ID token, which carries the person's e-mail and name (`routes/oidc.ts:193`). Reproduced: `SC-05.test.ts` ends a file cancelled eleven years ago; the file goes, its signature (title and fields naming it, evidence with a name and an address) stays, and both audit lines naming the file stay.

**Steps to reproduce.**

1. Where it shows: Server: `endFiles` (`ops/retention.ts`); the published privacy policy, Retention
2. What the auditor did: `sila_test_sc`; `SC-05.test.ts` fails on 7f1b7a95 (the signature row returned; 2 audit lines left).
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-05.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/ops/retention.ts:36-45`
- `server/drizzle/0026_signature_act.sql:11-14`
- `server/drizzle/0001_audit_append_only.sql`
- `server/src/routes/oidc.ts:193`
- `web/src/lib/legal.ts:127,134`

**How it should be.**

When a file ends, its signatures and its audit lines end with it, each with a ledger event (the ledger keeps hashes only), or, if the evidence must outlive the file, the policy says so and the personal parts (name, mailbox, ID token) are erased.

**The fix.**

Migration: `signatures` gets a `shipment` column, filled by `beginSigning` (`auth/signing.ts:174`) from `act.subject` when it names a file (`SF-…`), and back-filled from `fields`/`title`; `audit` gets `shipment` (from `AuditEntry` where it names one). A function `sila_retention_end(ids text[])` (security definer, owned by the schema owner) deletes those rows with the guards lifted for its statement only. `ops/retention.ts OF_FILE`: add `["signatures", "shipment in (select id from ended_files)"]` and `["audit", "shipment in (select id from ended_files)"]`, the ledger event as for the others, the delete through the function.

**The test.**

`server/test/zz-audit/SC/SC-05.test.ts`: after `endFiles`, no signature and no audit line names the ended file.

Proof test: `server/test/zz-audit/SC/SC-05.test.ts`.

**Basis.** The privacy policy as published (`legal.ts`); OD-73; ASVS 4.0.3 V8.3.8.

<a id="sc-06"></a>
### 58. SC-06 · Medium · Taking an account back leaves the API keys made on it working for up to a year

- **Section:** Server, data and security
- **Where:** Account page → Forgot password → Set a new password; the e-mail "Your Sila e-mail was changed" → Take it back
- **Verifier:** Confirmed. Reproduced with the shared Keycloak (own @example.com user, deleted): 200 where 401 is expected. ASVS V3.3.3: right.
- **Confidence:** Checked

**What's wrong.**

`setPassword` (`auth/accounts.ts:100-107`) and `/api/auth/email/revert` (`routes/auth.ts:364-381`) delete the user's sessions and sign them out at Keycloak, and nothing touches `api_keys`; `readApiKey` (`auth/apikeys.ts:32`) checks only revocation and expiry. "Sign out everywhere else" (`routes/auth.ts:195`) leaves them too. Reproduced with the shared Keycloak (own user, deleted after): `SC-06.test.ts` makes a 365-day "act" key, resets the password through `POST /api/auth/password/reset` (200, sessions 0), and the key still answers `GET /api/state` 200.

**Steps to reproduce.**

1. Where it shows: Account page → Forgot password → Set a new password; the e-mail "Your Sila e-mail was changed" → Take it back
2. What the auditor did: `sila_test_sc` with the shared Keycloak (one `@example.com` user, removed; `kc-left.mts` counted 0 left after the run); `SC-06.test.ts` fails on 7f1b7a95 (200 where 401 expected).
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-06.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/auth/accounts.ts:100-107`
- `server/src/routes/auth.ts:364-381,469-484,195-198`
- `server/src/auth/apikeys.ts:32-39`

**How it should be.**

Taking an account back (a reset from the e-mailed link, an address reverted) revokes every API key of the account, says so in the e-mail, and the account page lists them as revoked; "sign out everywhere else" offers to revoke them too.

**The fix.**

`server/src/auth/accounts.ts setPassword`: after the sessions, `update api_keys set revoked_at = now() where user_id = $1 and revoked_at is null`; the same in `routes/auth.ts` `/api/auth/email/revert` after `endAllSessions`; a line in the `passwordChanged` and reset templates ("your API keys were revoked"); `/api/auth/sessions/end-others` takes `{ keys: boolean }` and revokes when true.

**The test.**

`server/test/zz-audit/SC/SC-06.test.ts`: after the reset the key answers 401. Add the revert case to `server/test/change-email.test.ts`.

Proof test: `server/test/zz-audit/SC/SC-06.test.ts`.

**Basis.** ASVS 4.0.3 V3.3.3 (after a password change, all other active sessions end "across the application"), V2.5.x (recovery), V3.5.2 (static API secrets).

<a id="sc-07"></a>
### 59. SC-07 · Medium · A Keycloak that doesn't answer holds every signed-in request

- **Section:** Server, data and security
- **Where:** Every screen for a signed-in person (each request reads the session, `auth/sessions.ts readSession`)
- **Verifier:** Confirmed. Reproduced (still waiting after 20 s).
- **Confidence:** Checked (the hold measured to 20 s; its length beyond depends on Node's HTTP client defaults)

**What's wrong.**

The discovery call has a 15-second limit (`auth/oidc.ts:61`); the token call has none (`tokenCall`, `oidc.ts:97-106`; `refresh` uses it, `kc-session.ts:24`). A Keycloak that accepts the connection and doesn't answer (a sleeping host waking, a stuck JVM, its database waiting) holds the request as long as Node's fetch waits for headers (five minutes by default); the grace never starts because nothing fails, and each request of each session due a check does the same. Reproduced: `SC-07.test.ts` points `idpCheck` at a stand-in Keycloak whose token endpoint never answers: after 20 s the check is still waiting.

**Steps to reproduce.**

1. Where it shows: Every screen for a signed-in person (each request reads the session, `auth/sessions.ts readSession`)
2. What the auditor did: `SC-07.test.ts` (no database), fails on 7f1b7a95 at 20,020 ms.
3. Run the proof: `cd server && npx vitest run test/zz-audit/SC/SC-07.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/auth/oidc.ts:97-106,125,153`
- `server/src/auth/kc-session.ts:22-28`
- `server/src/auth/sessions.ts:61`

**How it should be.**

Every call to Keycloak has a short limit (as discovery's 15 s, or 5 s for a refresh); past it the call counts as "unreachable" and the grace of SEC-A010 applies; one session's check runs once at a time, the other requests waiting on it or passing under the grace.

**The fix.**

`server/src/auth/oidc.ts tokenCall`: `fetch(idp.token, { …, signal: AbortSignal.timeout(10_000) })` (and `endAtIdp`, `signingKeyOf`, `kc-admin.ts` fetches the same); `server/src/auth/kc-session.ts idpCheck`: keep a `Map<sessionId, Promise<boolean>>` so concurrent requests share one check.

**The test.**

`server/test/zz-audit/SC/SC-07.test.ts`: the check answers within 20 s (kept, under the grace, for a session last checked six minutes ago).

Proof test: `server/test/zz-audit/SC/SC-07.test.ts`.

**Basis.** ASVS 4.0.3 V11.1.4 (resource exhaustion), V1.14.x (resilience); SEC-A010's own intent ("Keycloak being unreachable for a moment ends nobody's session").

<a id="sc-08"></a>
### 60. SC-08 · Medium · One filing package of large scans takes some 300 MB of the server's memory, on 512 MB hosts

- **Section:** Server, data and security
- **Where:** Broker → file → Declaration → Filing package (`GET /api/files/:id/package`); bank → set → PDF (`GET /api/bank-sets/:id/pdf`)
- **Verifier:** Confirmed. Reproduced: 368 MB taken on the verifier's run (the card's 418 MB). Confidence medium, as the card says.
- **Confidence:** Medium: the growth is measured; the hosted baseline isn't (a development server under tsx starts higher than the built one)

**What's wrong.**

The join loads every document whole into pdf-lib and saves the result in memory (`pdf/kit.ts:108` `PDFDocument.load`, `copyPages`, then `save`), the input buffers, the parsed objects and the output (147 MB) all held at once. Stand: a file with seven scanned PDFs of 20 MB (140 MB, under the cap; `heavy.mts`), the broker's package (200, 147,169,090 bytes, 7 s) took the server from 366 MB to 670 MB resident (sampled every 200 ms). `SC-08.test.ts`: building the same package took the process's peak 418 MB above its start.

**Steps to reproduce.**

1. Where it shows: Broker → file → Declaration → Filing package (`GET /api/files/:id/package`); bank → set → PDF (`GET /api/bank-sets/:id/pdf`)
2. What the auditor did: Stand `sila_stand_sc` (port 8107; RSS sampled from `/proc`); `SC-08.test.ts` fails on 7f1b7a95 (418 MB). The hosted instance's own baseline was not read, so whether 512 MB is passed is not proved.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-08.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/routes/api.ts:103-107,523-572`
- `server/src/pdf/kit.ts:102-112,152`
- `server/src/pdf/filing.ts:134-143`
- `server/src/pdf/bank-set.ts:106`

**How it should be.**

A package's build stays within a bounded share of the host's memory whatever the documents: the documents' pages streamed into the output one document at a time, or the build done in a child process with a memory limit; the cap set from the host's memory (`JOIN_BYTES` from a setting, 50 MB on 512 MB), and above it the package made as several parts.

**The fix.**

`server/src/routes/api.ts:103`: `JOIN_BYTES` from `config.JOIN_MB` (default 50); `joinable` over it answers 413 with "download in parts" and `?part=` builds parts of at most that size; or run `filingPdf`/`bankSetPdf` in a `worker_threads` Worker with `resourceLimits: { maxOldGenerationSizeMb: 192 }` and the bytes passed per document, failing alone.

**The test.**

`server/test/zz-audit/SC/SC-08.test.ts`: the package's build takes under 200 MB above the start (or, with parts, each part under the cap).

Proof test: `server/test/zz-audit/SC/SC-08.test.ts`.

**Basis.** ASVS 4.0.3 V12.1.x (file size and resource limits), V11.1.4; HOSTED-SETTINGS §1 (0.5 CPU, 512 MB).

<a id="sc-09"></a>
### 61. SC-09 · Medium · A year's key made in a command that rolls back is kept and used, but never stored

- **Section:** Server, data and security
- **Where:** Server: not on a screen (`auth/yearly.ts keyOf`, `core/execute.ts`)
- **Related:** With SC-01, SC-02, SC-04 and SC-05: the retention work of 7 December; SC-01 and SC-09 share keyOf but not the cause.
- **Verifier:** Confirmed. Reproduced (openYearly null where 203.0.113.7 was sealed). Medium for a rare trigger: right.
- **Confidence:** Checked (the trigger, a rollback after sealing in the year's first command of a process, is rare)

**What's wrong.**

`keyOf` (`yearly.ts:26-33`) inserts the key through the caller's `q`, the command's transaction (`execute.ts:223`), and puts it in the cache at once (`:31`), before the transaction commits. When that transaction rolls back after sealing (the same command sent twice at once hits the commands' unique key, `23505`, which `tx` turns into a retry; a lost connection at COMMIT), the row is gone and the cache keeps the key: every later command and signature of that process that year is sealed under it. After a restart, or on another instance, a new key is made for the year and everything sealed under the first reads as erased: the export shows no address, and a command sent again with its key is refused `key_reused` (`execute.ts:131-133`). Reproduced: `SC-09.test.ts` (a seal in a transaction that rolls back, then a seal outside, then the keys read again: `openYearly` gives null).

**Steps to reproduce.**

1. Where it shows: Server: not on a screen (`auth/yearly.ts keyOf`, `core/execute.ts`)
2. What the auditor did: `sila_test_sc`; `SC-09.test.ts` fails on 7f1b7a95 (null where the address was sealed).
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/SC/SC-09.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/auth/yearly.ts:26-33,36-41`
- `server/src/core/execute.ts:147,223,233-234`

**How it should be.**

A year's key is made and committed on its own, outside any command's transaction, and only a committed key is kept in memory.

**The fix.**

`server/src/auth/yearly.ts keyOf`: when `make`, run the insert through the pool (`useSecrets` also takes the pool, or `sealYearly` takes `pool` for the key and `q` for nothing else): `await pool.query("insert … on conflict do nothing")` outside the transaction, then the select through the pool; `cache.set` only after that read.

**The test.**

`server/test/zz-audit/SC/SC-09.test.ts`: after the rolled-back seal, a later seal opens once the keys are read again.

Proof test: `server/test/zz-audit/SC/SC-09.test.ts`.

**Basis.** OD-73 (five years, then erased by destroying the key: not earlier); ASVS 4.0.3 V6.4.1 (key management).

<a id="sc-10"></a>
### 62. SC-10 · Low · A redirect to an internal address written as IPv4-mapped IPv6 is still followed (reopens SEC-A014 in part)

- **Section:** Server, data and security
- **Where:** Server: the fetches of public data (sanctions lists, GLEIF, VIES, FX, Comtrade, FATF, the law watcher's sources), `lib/get.ts`
- **Reopens (first audit):** SEC-A014 (in part)
- **Verifier:** Confirmed. Reproduced (privateAddress("::ffff:7f00:1") false; the redirect passes the check).
- **Confidence:** Checked for the check; the connection itself not made here (no IPv6 in this container)

**What's wrong.**

The URL parser writes an IPv4-mapped IPv6 address in hex: `new URL("http://[::ffff:127.0.0.1]/").hostname` is `[::ffff:7f00:1]` (and `[::ffff:a9fe:a9fe]` for 169.254.169.254). `privateAddress` (`lib/get.ts:25-33`) reads a mapped address only in its dotted form and an IPv6 one only by `::`, `::1`, `fe8…`-`feb…`, `fc`, `fd`, so `::ffff:7f00:1`, `::ffff:a9fe:a9fe`, `::ffff:a00:1` and `::7f00:1` count as public. Reproduced: `SC-10.test.ts`, an upstream redirecting to `http://[::ffff:127.0.0.1]:<port>/latest/meta-data/`: the redirect is allowed (`get` goes on to connect; on this stand the connection failed `EAFNOSUPPORT` only because IPv6 is off in the container).

**Steps to reproduce.**

1. Where it shows: Server: the fetches of public data (sanctions lists, GLEIF, VIES, FX, Comtrade, FATF, the law watcher's sources), `lib/get.ts`
2. What the auditor did: `SC-10.test.ts` (no database) fails on 7f1b7a95: `privateAddress("::ffff:7f00:1")` false; the redirect passed the check (error `EAFNOSUPPORT`, not "redirect refused").
3. Run the proof: `cd server && npx vitest run test/zz-audit/SC/SC-10.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `server/src/lib/get.ts:25-33,36-45`

**How it should be.**

An address is judged by its bytes, in any notation: mapped and compatible IPv4 forms, NAT64 (`64:ff9b::/96`), 6to4 and every reserved range refused; and the address connected to is the one checked (no second look-up).

**The fix.**

`server/src/lib/get.ts privateAddress`: parse with `net.BlockList` (`blockList.addSubnet(...)` for 0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.0.0/24, 192.168/16, 198.18/15, 224/4, 240/4 in `ipv4`, and `::/128`, `::1/128`, `::ffff:0:0/96`, `64:ff9b::/96`, `fc00::/7`, `fe80::/10`, `2002::/16` in `ipv6`), checking a mapped address both ways; in `redirectAllowed` and `get`, resolve once and connect to that address (`lookup` option on the agent).

**The test.**

`server/test/zz-audit/SC/SC-10.test.ts` (mapped forms read as private; the redirect refused); add the forms to `server/test/lib-get.test.ts`.

Proof test: `server/test/zz-audit/SC/SC-10.test.ts`.

**Basis.** ASVS 4.0.3 V5.2.6, V12.6.1; SEC-A014.

---

## Then by section: Plan and site

<a id="ui-05"></a>
### 63. UI-05 · Medium · The verify page promises who signed a document; the public is never shown the signer (WRD-010, widened)

- **Section:** Plan and site
- **Where:** Public look-up → `/verify/` → a document's number, or its file's fingerprint
- **Reopens (first audit):** WRD-010 (widened)
- **Verifier:** Confirmed. Reproduced. WRD-010 is not among the site items the owner left to launch.
- **Confidence:** Checked

**What's wrong.**

The page still says "Its number shows who sent and signed it, when, and whether a newer version exists" (`verify/page.tsx:35`) and, before a search, "You will see who sent the document, who signed it, when, and whether your copy has changed" (`live-verify.tsx:98`, `library-ui.ts:284`), in English and Arabic. The service gives no signer by number (`verify.ts:111`, `describe(docs, false)`) and, by fingerprint, only to a company on the file, customs or an agency (`verify.ts:32,64`). On the stand, invoice MSE/EX/26/0457 looked up signed out, by number and by its fingerprint, shows "Sent by Mumbai Spice Exports", "Company checked by Sila", "When", and no signer.

**Steps to reproduce.**

1. Where it shows: Public look-up → `/verify/` → a document's number, or its file's fingerprint
2. What the auditor did: Stand, signed out; `node docs/audit/2/scripts/UI/verify-signer.cjs`; `curl /api/verify?q=…`.
3. Run the proof: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test database> npx vitest run test/zz-audit/UI/UI-05.test.ts`. It fails on `7f1b7a95` as described above.

**Files (file:line).**

- `web/src/app/verify/page.tsx:35`
- `web/src/app/verify/live-verify.tsx:98`
- `web/src/lib/sila/library-ui.ts:284`
- `server/src/routes/verify.ts:32,64,111`

**How it should be.**

The page says what the look-up shows: who sent it and when, whether a newer version exists, and that the copy is unchanged; the signer named only where it is shown (to the file's parties).

**The fix.**

`web/src/app/verify/page.tsx:35`: "Its number shows the company that sent it, when, and whether a newer version exists." (and the Arabic and Russian); `web/src/lib/sila/library-ui.ts:284` and `web/src/app/verify/live-verify.tsx:98`: "You will see who sent the document, when, and whether your copy has changed."

**The test.**

`server/test/zz-audit/UI/UI-05.test.ts`: the page's and the box's words don't promise the signer (fails).

Proof test: `server/test/zz-audit/UI/UI-05.test.ts`.

**Basis.** First audit WRD-010 (`docs/audit/findings/WRD.md`), not among the site items the owner left to launch (OWNER-ANSWERS batch 1, answer 6: WRD-002, 003, 005, 012, 037); SEC-A017 as built.
