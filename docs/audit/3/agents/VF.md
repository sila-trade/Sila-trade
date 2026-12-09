# VF: the verifier's findings (third audit)

Verifier VF, on the audited commit `fbaa3707` (worktree `/home/user/sila-audit3`), tests' database `sila_test_vf`, no
stand. Checked on 9 December 2026. Every run below was made by VF on this commit; logs in `/tmp/audit3/VF/`
(`cards.log`, `recheck-core.log`, `recheck-db.log`, `journeys-reg.log`, `newtests-core.log`). Core runs were made
with `TEST_KEYCLOAK_URL` pointed at a closed port, so no core file could reach the shared Keycloak.

## 1. Covered and not covered

**Covered**
1. The 13 cards: each reproduced from its text in the code at `fbaa3707` (and its earlier finding read in
   `docs/audit/findings/`, `docs/audit/2/FINDINGS.md`, `CONSOLIDATED.csv`), each proof test run (all 13 fail, each on
   the assertion its card names, none on a setup error), each `file:line` opened, severity, fix, `Reopens` and the
   owner's decisions checked. Section 2.
2. The law, dates and figures of the cards, at the primary source where it could be reached: the UN's own texts of
   S/RES/1718 (2006), 1747 (2007), 1874 (2009), 2036 (2012), 2371 (2017), 2397 (2017), 2776 (2025) from
   documents.un.org; the UN Security Council's 1737 and 1718 Committee pages (main.un.org); the UN Charter
   (treaties.un.org); OWASP ASVS 4.0.3 and 5.0.0 at OWASP's own repository; UN/LOCODE (an unofficial mirror: UNECE's
   site blocks this machine). Section 3.
3. The re-checked rows: all 259 rows of `recheck-{RL,FD,PS}.csv`. Every proof file the auditors name for a "holds" row
   was run on `sila_test_vf` or in the core: 132 core files in one call (all passed but the five card files), 28
   database files one at a time (108 tests, all passed), the registry-coverage test of the walks
   (`journeys-regulated-1.test.ts`, run alone: it runs only in CI share regulated:1/3), `check-colours.mjs`, and the
   rules part of `removal.test.ts`. Each row's proof was read for whether it asserts what the finding needed; the
   auditors' own proofs in `zz-audit/` and the rows with "in part" or a note were read in full; the critical and high
   rows' proofs were opened. Section 4.
4. The auditors' other new tests: every file in `server/test/zz-audit/{RL,FD,PS,DT}/` that is not a card's proof.
   Section 5.

**Not covered, and why**
1. `sign.test.ts` (DEF-005's second proof), the server part of `removal.test.ts` (RUN-002), `accounts-hardening.test.ts`
   and `api.test.ts`: not run, because each deletes every user of the shared Keycloak in its `beforeAll` (the
   prompt's rule). Their rows rest on the other proof named and on the code (section 4).
2. The live proofs and suites in `web/tests/e2e-live/audit/` (`PS-recheck.cjs`, `PS-crawl.cjs`, `PS-functions.cjs`,
   `PS-strain.cjs`, `fd-pages.cjs`, the lead's shot scripts): not run. VF has no stand, and running them on FD's or PS's
   stand signs people in and changes it. Seven rows proved only by `PS-recheck.cjs` were checked in the code instead;
   one (SCR-004, overflow at 390 px) can't be read from code and is "not confirmed" for that reason.
3. The cards' screens on the stands: not opened (no card needed a screen to be reproduced; each reproduced in code
   and by its proof test). Screenshots are the lead's.
4. Law not reached at an official source, marked "uncertain" in section 3: Kuwait's Law 21/1964 (no official copy
   reached; search found only other states' versions of the unified boycott law), UNECE's UN/LOCODE pages (blocked
   from this machine), IATA's airport codes, SWIFT's MT700/MT707 handbook (members only), the ICC's UCP 600 (sold),
   CITRA's Data Privacy Protection Regulation 26/2024 (its PDF on citra.gov.kw answers 404), the UN press release
   SC/16316 (a script challenge the fetch couldn't pass) and the CRS paper RL-02 cites.

**Seen while verifying (for the lead; not a card)**
- Two auditors appear to have run tests that delete every user of the shared Keycloak, which the prompt forbids:
  RL's re-check list (`/tmp/audit3/RL/prooffiles.txt`) includes `test/sign.test.ts` (its `beforeAll`,
  `sign.test.ts:30`, deletes every non-service Keycloak user) and its run passed 462 tests; FD's database proofs
  (`/tmp/audit3/FD/proofs.txt:65`) include `test/removal.test.ts` (its server suite, `removal.test.ts:112`, does the
  same) and passed 30 tests. If the Keycloak was up, its users were deleted. VF did not check Keycloak (that needs its
  admin secret).
- `server/test/zz-audit/FD/G9-commands.test.ts` asserts the three commands no screen sends are exactly `endorseEbl`,
  `recordIndustry`, `renamePersonAt`: it encodes ACT-006's open state and will fail once the work branch's fix
  (202d61ed) is merged. Whoever moves it should change that line then.
- DT-05 still fails as the prompt says (`zz-audit/DT/DT-05.test.ts`: `USD: the Bank's 309.5 fils: expected 0.309502 to
  be 0.3095`), on `sila_test_vf` too.

## 2. Verdicts on the cards

All 13 proof tests were run on `fbaa3707` in one call (`SILA_AUDIT=1`, `TEST_DATABASE_URL=…/sila_test_vf`, Keycloak
unreachable): 21 tests fail, 5 controls pass, each failure on the assertion and with the value its card names
(`/tmp/audit3/VF/cards.log`). No failure is a setup error.

| id | verdict | what changed | reproduced? | proof fails for the reason? |
|---|---|---|---|---|
| RL-01 | corrected | The penalty under Art. 6 restated as the second audit's verifier fixed it; the law's text marked uncertain | yes: `actions.ts:1455` returns early when the file has a place, `engine.ts:2647`, `:2881-2883` read `origin.from` alone; Haifa waybill leaves origin `{CN, CNSGH}` | yes: `expected [ 'pass', undefined ] to deeply equal [ 'fail', true ]` (Haifa), `[ 'pending', undefined ]` (Nampo); Shanghai control passes |
| RL-02 | corrected | Basis and confidence: the law is now read at the UN's own texts (official) and stands in force; date made exact; the fix's link to the resolution replaced; the CRS paper dropped | yes: no requirement names `IR`; pistols `930200000001` of Iranian origin and rifles `930330000000` shipped from Iran open | yes: `expected 'SF-26-0417' to be 'refused:prohibited'` (twice); controls pass |
| RL-03 | corrected | Severity low to high; basis read at the UN's own text (official); Res. 1874 (2009) para. 9 added to the basis and to the fix's comment | yes: `lists.ts:13` gives `"93"` alone; no entry covers `8710` | yes: `871000000001: expected false to be true`; control passes |
| RL-04 | confirmed | none | yes: `actions.ts:1124` resolves with `placeOf`; a sea file at CNNGB is named "Ningbo Lishe International Airport" | yes: `expected 'Ningbo Lishe International Airport' to be 'Ningbo'`, the same for Shanghai; air control passes |
| FD-01 | confirmed | none | yes: `engine.ts:2936-2938` `exportDeclOf` takes the first EXPORTDECL; its readers at `engine.ts:2954`, `:2985`, `customs-card.ts:102`, `signals.ts:92`, `:143`, `wco.ts:59` | yes: `expected 'LED panel lights: 140 pcs on the expo…' not to contain '140 pcs'` |
| FD-02 | corrected | Severity low to medium | yes: `rules.ts:1085` (`SWIFT_TAG` needs a colon after the tag), `:1097-1107`; the pack credits' tag rows have none | yes: `expected '' to be '2026-12-15'`, `'2026-12-10'`, `'STB-ILC-26-1252'` |
| PS-01 | confirmed | none | yes: `customs-card.ts:123` takes every open item, documents in and flagged among them; `customs-words.ts:64` names them "still to come" | yes: `bill of lading: expected 'bill of lading, delivery order and te…' not to contain 'bill of lading'`; and the invoice and packing list |
| PS-02 | refuted | It is W1-013, open in REMAINING.md step 5, not a regression of CR3-008 | yes (the defect is there): no desk page reads `usePreview()`; `store.ts:164` refuses at the press | yes: `app/customs/pack/page.tsx: expected false to be true` |
| PS-03 | confirmed | none | yes: `client-page.ts:25` counts `stage(s) === "declared"`, approved ones among them; `:37` labels them "declared" / "قُدّم البيان" | yes: `expected 'declared' not to be 'declared'` |
| PS-04 | refuted | It is SCR-008 (open, REMAINING.md step 5) with CR3-009 (open) for the raw code | yes (the defect is there): `staff.ts:16` refuses with a bare code; `platform.tsx` and `admin/reviews/page.tsx` print `e.message` | yes: `/api/ops: expected undefined to be truthy`; `not to match /setProblem\(e\.message\)/` |
| PS-05 | corrected | Basis: OWASP ASVS 5.0.0 is the version in force, not 4.0.3; the card rests on SEC-A022's own fix | yes: `scan.ts:13` `ACTIVE` has no `/URI`; `admissible()` (`:195`) keeps an `/OpenAction /URI` PDF | yes: `expected { ok: true, mime: 'application/pdf' } to match object { ok: false, code: 'active_content' }` (twice); plain PDF kept |
| PS-06 | confirmed | none | yes: `account/page.tsx:129` and `:282` are `btn.primary` whatever the person has; `:106` is primary while two-step is off | yes: `expected [ …(2) ] to deeply equal []` |
| PS-07 | corrected | Basis: OWASP ASVS 5.0.0 V16.2.5 replaces 4.0.3 V7.1.2 | yes: `outbox.ts:283` and `:314` log `{ to: o.to, subject: o.mail.subject }`; `render.yaml:49-50` sets `MAIL_TRANSPORT: log` | yes: `expected [ 'outbox.ts:283', 'outbox.ts:314' ] to deeply equal []` |

For every card the `file:line`s in "For the developer" were opened and point at the defect (RL-02's `lists.ts:12-22` is
the whole DPRK list, with no Iranian entry; PS-04's and PS-02's at what their earlier findings already named). Every fix
was read: each is concrete and would make its proof test pass (RL-01: the ban is checked before the origin check's
"pending" return, so the Nampo case turns to `fail`; FD-01: the same latest-version rule as `value.ts:56`; PS-05: an
`/OpenAction` or page `/AA` action whose `/S` is not `/GoTo` refused, a link annotation left alone). PS-02's fix as
written (a fieldset in `shell.tsx`) would not make its own proof pass, which reads `usePreview()` in the desk pages or
their layout; moot, as the card is refuted. No card restates an owner's decision; the owner's answers of 9 December
(on the work branch, 90ed37a8) touch none of them.

**RL-01, corrected.** Replace the sentence in "What it threatens" with: "An importer may declare goods the boycott law,
or a UN resolution binding on Kuwait, bars; the licensed broker may approve and file them with Sila showing a clean
file. Under Law 21/1964 Art. 6, as the second audit's verifier read it (a secondary copy of the Gazette text; no
official copy was reached in this audit), the seized goods are confiscated, the means of transport only where their
owners knew, and a breach is punishable by temporary hard labour, to which a fine of up to KD 5,000 may be added. For
Sila: it shows as clean a file its own rule calls barred." In "Basis", after "Art. 6 (penalties, confiscation)", add:
"(Kuwait's official text not reached in the second audit or this one: uncertain)". The UN part of the basis holds at
the UN's own texts (section 3). Severity critical stands: LW-01's, and the harm (goods a law bars declared through a
clean file) is the same.

**RL-02, corrected.** Replace "Basis" with: "UN Security Council Res. 1747 (2007), para. 5: 'all States shall prohibit
the procurement of such items [arms or related materiel] from Iran by their nationals, or using their flag vessels or
aircraft, and whether or not originating in the territory of Iran' (S/RES/1747 (2007), documents.un.org, official).
Re-applied with the other provisions of Res. 1696, 1737, 1803, 1835 and 1929 'effective on 27 September [2025] at 8
p.m. Eastern Daylight Time' under Res. 2231 (2015) paras. 11-12; the 1737 Committee's page lists the arms embargo
('States shall prohibit the procurement of any arms or related materiel from Iran ...') among the measures in force,
with no exemption (main.un.org/securitycouncil/en/sanctions/1737, official, read on 9 December 2026). Binding on Kuwait
under the UN Charter, Art. 25 (official). Russia, China and Iran dispute the re-application; the UN's own pages treat
the measures as in force. Kuwait's own implementing measure: not found (uncertain)." Replace "Confidence" with:
"Checked (code, test and the UN's texts); Kuwait's own implementing act not found." In "What it's about", "completed
on 27-28 September 2025" becomes "effective on 27 September 2025 at 20:00 New York time (00:00 GMT on 28 September)".
In "The fix", the registry entry's address becomes
`https://documents.un.org/doc/undoc/gen/n07/281/40/pdf/n0728140.pdf` (S/RES/1747 (2007), reached; the
digitallibrary record number in the card was not checked). Severity high stands.

**RL-03, corrected.** Severity: high, not low. RL-02 (Iranian arms, the Minister of Interior's licence also asked)
and LW-02 (North Korean goods, the second audit) are high for the same harm: a UN procurement ban binding on Kuwait not
applied, so a file of barred goods runs clean and the goods may be seized. Heading 8710 is no different: its lines also
carry an approval Sila asks (the Ministry of Defence, tariff agency 12), as chapter 93's carry the Minister of
Interior's (agency 85). Under the prompt's table that is "goods held", high; "low" is for small things. Replace
"What it threatens" with: "A file of North Korean armoured vehicles or their parts opens with no ban: a UN prohibition
binding on Kuwait is not applied, and the goods may be seized. The Ministry of Defence's approval, which Sila asks for
these lines, is the importer's other gate." Replace "Basis" with: "UN Security Council Res. 1718 (2006), para. 8(a)(i)
('battle tanks, armoured combat vehicles, large calibre artillery systems, combat aircraft, attack helicopters,
warships, missiles or missile systems ... or related materiel including spare parts') and 8(b) (all Member States shall
prohibit the procurement of such items from the DPRK ... whether or not originating in the territory of the DPRK);
Res. 1874 (2009), para. 9 (8(b) applies to all arms and related materiel). Both read at the UN's own texts
(documents.un.org, official); in force, as the 1718 Committee's page lists the arms embargo among the current measures
(main.un.org, official)." The fix's comment becomes `"93", "8710", // arms and related materiel, tanks and armoured
combat vehicles and their parts (Res. 1718 (2006), para. 8(a)(i), (b); Res. 1874 (2009), para. 9)`. Confidence:
"Checked".

**FD-02, corrected.** Severity: medium, not low. What the card itself says follows is "extra work" (four of the
credit's terms typed by hand, nothing flagged) and "an error in part of the cases" (left empty, the latest day to ship
is not checked and the period for presentation defaults to 21 days where the credit says 15): the table's medium. The
rest of the card stands, its law marked uncertain as it says (section 3).

**PS-02, refuted.** The defect is real, but it is not new and not a regression: it is W1-013 ("Customs' and the
agencies' screens in Sila's admin preview offer acts the admin can't take"), open in `CONSOLIDATED.csv` and in
REMAINING.md step 5. CR3-008's fix (96e09565) claimed and built only "the preview's refusal in words", which holds
(PS's own re-check says so). So CR3-008 counts as holding, W1-013 stays open in the backlog, and PS-02's proof test can
serve as W1-013's.

**PS-04, refuted.** The defect is real, but it is SCR-008 ("A Sila staff seat without a permission gets raw codes and
failed calls on admin pages": the overview's `/api/ops` 403, Platform health's raw "no_permission", "The desks couldn't
be loaded"), open in REMAINING.md step 5, with CR3-009 ("Unlisted server codes are shown raw, in English, on Arabic
screens", open) for the raw code. CR10-008's fix line gave its "refusals raw" half to CR3-009; its gating half holds.
Suggestions' "couldn't be loaded" is the same cause as SCR-008's Desks line (one cause, one finding). PS-04's proof
test can serve as SCR-008's.

**PS-05, corrected.** Replace "Basis" with: "SEC-A022's own fix (first audit: 'refuse trailing data after %%EOF and
open actions of any kind'). OWASP ASVS 5.0.0 (May 2025), the version in force, replaced 4.0.3; it has no requirement
on a PDF's actions, its nearest being 5.2.2 (a file's contents correspond to the type its extension says) (OWASP's
repository, tag v5.0.0, official)." Severity low stands (SEC-A022's).

**PS-07, corrected.** Replace "Basis" with: "OWASP ASVS 5.0.0 (May 2025, in force; it replaced 4.0.3), 16.2.5: 'when
logging sensitive data, the application enforces logging based on the data's protection level' (OWASP's repository,
tag v5.0.0, official); SEC-A008's own fix ('log the outbox id, never the address and subject'). Kuwait's CITRA Data
Privacy Protection Regulation 26/2024: official text not reached (uncertain)." Severity low stands: SEC-A008 was medium
for two harms (nothing delivered, and the log); the first was answered by bba083d4 (the health page says so), so the
harm left is smaller, which the prompt allows.

## 3. Law, dates and figures

"Official" means the issuing body's own copy. Every source below was fetched on 9 December 2026; the UN PDFs are kept
in `/tmp/audit3/VF/` (`r1747.pdf`, `SRES17182006.pdf`, `r1874.pdf`, `r2036.pdf`, `SRES23712017.pdf`,
`SRES23972017.pdf`, `r2776.pdf`, `charter.pdf`).

| card | statement | source | official? | in force 9 Dec 2026? | verdict |
|---|---|---|---|---|---|
| RL-01 | Law 21/1964 Art. 2: goods "re-shipped from Israel" are Israeli goods | No Kuwaiti copy reached (search found only other states' versions of the unified law, numbered differently); the second audit read a secondary copy | not reached | in force per the second audit (the Government to the Assembly, 2021); not re-checked | uncertain |
| RL-01 | Law 21/1964 Art. 6: "the goods and the means of transport may be confiscated and a breach is punishable" | as above; the second audit's verifier, binding: goods confiscated, the means of transport only where their owners knew, hard labour with a fine up to KD 5,000 that may be added | not reached | as above | corrected (card RL-01), uncertain |
| RL-01 | Res. 2397 (2017) para. 6 and Res. 2371 (2017) paras. 8-9: procurement from the DPRK prohibited whether or not originating there (seafood in para. 9) | S/RES/2397 (2017), S/RES/2371 (2017), documents.un.org | yes | yes (1718 Committee page lists them as current) | confirmed |
| RL-01 | The UN's ban on Somali charcoal reaches charcoal shipped from Somalia whatever its origin | S/RES/2036 (2012) para. 22 ("whether or not such charcoal originated in Somalia"); reaffirmed by S/RES/2776 (2025) para. 14 | yes | yes (reaffirmed March 2025) | confirmed |
| RL-01 | Binding on Kuwait under the UN Charter Art. 25 | UN Charter, treaties.un.org | yes | yes | confirmed |
| RL-01 | ILHFA is Haifa (a seaport); KPNAM is Nampo | UN/LOCODE code list, unofficial mirror (datasets/un-locode): `IL HFA Haifa 1--45---`, `KP NAM Nampo 123-----`; Sila's `web/public/data/locode` agrees; UNECE's own site blocks this machine | no (official not reached) | current list | uncertain (consistent) |
| RL-02 | Res. 1747 (2007) para. 5: all States shall prohibit the procurement of arms and related materiel from Iran, whether or not originating there | S/RES/1747 (2007), documents.un.org (n0728140.pdf) | yes | yes: re-applied 27 Sept 2025, 20:00 EDT, per the 1737 Committee's page (main.un.org), which lists the arms embargo as a current measure with no exemption | confirmed (card read it from UN News; now at the resolution) |
| RL-02 | The snapback "completed on 27-28 September 2025" | 1737 Committee page: "effective on 27 September at 8 p.m. Eastern Daylight Time, all provisions of resolutions 1696 (2006), 1737 (2006), 1747 (2007), 1803 (2008), 1835 (2009) and 1929 (2010) have been re-applied" | yes | yes | corrected to 27 September 2025, 20:00 EDT (00:00 GMT 28 September) |
| RL-02 | The re-application is contested by Russia and China (UN press SC/16316; CRS IF11583 of 13 October 2026) | press.un.org (a script challenge stopped the fetch); the CRS paper not reached | not reached | n/a | uncertain; immaterial (the UN's pages treat the measures as in force); the CRS citation dropped |
| RL-02 | Kuwait's own implementing measure | not found | n/a | n/a | uncertain (as the card says) |
| RL-02 | Pistols `930200000001`, rifles `930330000000` under the Minister of Interior's weapons licence (agency 85) | Sila's tariff `web/public/data/kw-tariff.json` (lines and agency 85 "Ministry of Interior (weapons)") | Sila's copy (secondary, PST-008) | n/a | confirmed (as Sila holds it) |
| RL-03 | Res. 1718 (2006) para. 8(a)(i) lists battle tanks, armoured combat vehicles ... and related materiel including spare parts; 8(b) prohibits their procurement from the DPRK whether or not originating there | S/RES/1718 (2006), documents.un.org | yes (the card read Wikisource) | yes (1718 Committee page: arms embargo current) | confirmed; Res. 1874 (2009) para. 9 (all arms and related materiel) added |
| RL-03 | Heading 8710 is tanks and armoured fighting vehicles and parts, lines `871000000001` to `-003` | Sila's tariff (those three lines, agency 12, Ministry of Defence) | Sila's copy | n/a | confirmed (as Sila holds it) |
| RL-04 | UN/LOCODE gives CNSHA, CNNGB, CNTAO, CNXMN, CNDLC, CNSZX to airports and the ports to CNSGH, CNNBG, CNQDG, CNXMG, CNDAG, CNSZP | UN/LOCODE mirror: CNSHA "Shanghai Hongqiao International Apt" `---4----`, CNNGB "Ningbo Lishe International Apt" `---4----`, CNTAO Qingdao Jiaodong Apt, CNXMN Xiamen Gaoqi Apt, CNDLC Dalian Zhoushuizi Apt, CNSZX Shenzhen Baoan Apt (`---45---`); CNSGH Shanghai `12345---`, CNNBG Ningbo Pt, CNQDG Qingdao Pt, CNXMG Xiamen Pt, CNDAG Dalian Pt, CNSZP Shenzhen Pt | no (UNECE blocks this machine) | current list | uncertain (every code as the card says) |
| RL-04 | SHA and NGB are the IATA codes of Hongqiao and Lishe airports | IATA not reached; UN/LOCODE's IATA column is empty for both, which means the IATA code is the location code | no | n/a | uncertain (consistent) |
| RL-04 | The owner decided (8 November) that a sea or road document's carrier code means the port | `web/src/lib/sila/places.ts:151-160` | owner's decision as the code records it | n/a | confirmed |
| FD-02 | MT700 tags: 20 credit number, 31D date and place of expiry, 44C latest date of shipment, 46A documents required, 48 period for presentation in days; MT707: 26E number of amendment, 44C | Wells Fargo's summary of SWIFT's Standards Release for category 7 (a bank's copy); SWIFT's own handbook is for members only | no (secondary) | not checked | uncertain (consistent, as the card says) |
| FD-02 | UCP 600 Art. 14(c): 21 calendar days after shipment unless the credit says otherwise, within the expiry | ICC (sold, not reached); secondary sources agree on the 21-day default and that a credit may set its own period | no | UCP 600 in force (2007 revision) | uncertain (as the card says) |
| FD-02 | Figures: 51's credit 31D 2026-12-15, 44C 2026-11-20, 48: 21 days; 52's 2026-12-10, 2026-11-06, 15 days; amendment 1 to STB-ILC-26-1252 moving 44C to 2026-11-20 | `scripts/packs/vas-48-52-data.cjs:82`, `:102` and `vas-48-52.cjs:80-104` (made-up pack, "Everything is made up") | n/a | n/a | confirmed |
| FD-01 | 140 pcs on the export declaration, 100 on the invoice | the proof test's walk (its own data) | n/a | n/a | confirmed |
| PS-05 | OWASP ASVS 4.0.3 V12.2.1 and V12.5.2 | OWASP ASVS, GitHub tag v4.0.3 (both items as quoted) and v5.0.0 ("Latest Stable Version - 5.0.0 (dated May 2025)") | yes | 4.0.3 superseded by 5.0.0 | corrected (card PS-05) |
| PS-07 | OWASP ASVS 4.0.3 V7.1.2 (no sensitive personal data in logs) | as above; 5.0.0's 16.2.5 is the item in force | yes | 4.0.3 superseded | corrected (card PS-07) |
| PS-07 | Kuwait's data privacy regulation (CITRA 26/2024) | citra.gov.kw: the PDF search finds answers 404; secondary sources disagree on its scope (telecom licensees only, or any website operator) | not reached | uncertain | uncertain (as the card says) |
| PS-07 | Render keeps its logs in Frankfurt | not checked (hosted settings not read, as PS says); `SEC-A011` records the Frankfurt hosting | n/a | n/a | uncertain |
| PS-01, PS-03, PS-06 | No law: CLAUDE.md's design rules and the earlier findings SCR-007, SCR-005, SCR-009 | `CLAUDE.md`, `docs/audit/findings/SCR.md:95-164` | the owner's own | n/a | confirmed |

## 4. Re-checked rows

All 259 rows of `recheck-{RL,FD,PS}.csv` (RL 83, FD 101, PS 75), as the auditors' tables give them. Run by VF on
`fbaa3707`: the 132 core proof files in one vitest call (`--fileParallelism --maxWorkers=4`, `SILA_WALKS=quick`): all
passed but the five card proofs (PS-01, PS-02, PS-05, PS-07, RL-01), 1,020 tests, 956 passed, 56 skipped (the walks of
`journeys.test.ts` that belong to other CI shares), 8 failed (the card proofs); `scan.test.ts` did not flake. The 28
database proof files one at a time on `sila_test_vf`: 108 tests, all passed. The registry-coverage test of the walks
(`journeys-regulated-1.test.ts`, run alone): passed. `server/scripts/check-colours.mjs`: "colours ok".

Tally: **254 confirmed** (253 of the 254 rows the auditors call "holds", and CR3-008, which PS called "regressed in
part": its fix as committed holds, and what PS found is the open W1-013); **1 not confirmed** (SCR-004: its only proof
is a live step on PS's stand, which VF could not run, and an overflow at 390 px can't be read from code); **4
regressed in part**, each a card (LW-01: RL-01; SCR-007: PS-01; SEC-A008: PS-07; SEC-A022: PS-05).

"Names the id" below means the proof file passed and its test or comment names the row's id; for those the test was
taken to assert the finding's point, and the critical and high rows among them were opened (CR9-001, LKW-006, LW-02,
LW-03, AG-01, DT-01, DT-02, ACT-001, CR7-003, DOC-001, FL-01, FL-02, DR-01, DR-02, SCR-013, SEC-A002, SEC-A003, SC-01,
SC-02, SC-03, UI-01): each asserts the behaviour its finding asked for.

| id | agent | proof test | ran | asserts what's needed? | verdict |
|---|---|---|---|---|---|
| AGT-001 | RL | conformity.test.ts; customs-agency-docs.test.ts | yes: conformity.test.ts core 10 passed; customs-agency-docs.test.ts core 4 passed | yes: passes and names the id | confirmed |
| AGT-002 | RL | zz-audit/RL/recheck-no-proof.test.ts | yes: recheck-no-proof.test.ts core 2 passed | yes: SF-26-0415 has no KTIR row or document (RL's own proof, read) | confirmed |
| AGT-003 | RL | law-corpus.test.ts | yes: law-corpus.test.ts and journeys-regulated-1.test.ts (the registry-coverage test, run alone) | yes: every agency the tariff names brings a rule of its own | confirmed |
| AGT-004 | RL | law-corpus.test.ts | yes: law-corpus.test.ts core 23 passed | yes: law-corpus "every agency the tariff names brings something of its own" (does not name the id) | confirmed |
| AGT-005 | RL | law-bars.test.ts | yes: law-bars.test.ts core 15 passed | yes: passes and names the id | confirmed |
| AGT-006 | RL | law-corpus.test.ts | yes: law-corpus.test.ts core 23 passed | yes: law-corpus "food lines show what PAFN's counter takes (items 7, 9 and 10)" | confirmed |
| AGT-007 | RL | desk-words.test.ts | yes: desk-words.test.ts core 13 passed | yes: passes and names the id | confirmed |
| AGT-008 | RL | law-corpus.test.ts | yes: law-corpus.test.ts core 23 passed | yes: law-corpus "a law Sila names in a requirement's words is one it registers" | confirmed |
| AGT-009 | RL | law-corpus.test.ts | yes: law-corpus.test.ts core 23 passed | yes: law-corpus "basis is the text only where Sila holds the text" | confirmed |
| AGT-020 | RL | law-corpus.test.ts; journeys.test.ts | yes: law-corpus.test.ts; journeys-regulated-1.test.ts (coverage test) | yes: law-corpus "scales go to PAI's calibration laboratory" | confirmed (the CSV's proof, journeys.test.ts, runs the coverage test only in CI share regulated:1/3; run here alone) |
| AGT-023 | RL | law-corpus.test.ts | yes: law-corpus.test.ts core 23 passed | yes: law-corpus "meat products show ... halal certificate from the country that made them" (shown, not asked, as RL says) | confirmed |
| AGT-024 | RL | law-corpus.test.ts; journeys.test.ts | yes: law-corpus.test.ts; journeys-regulated-1.test.ts (coverage test) | yes: law-corpus "a cinema's projectors its Art. 50" | confirmed (as AGT-020) |
| CR9-001 | RL | research-lifts.test.ts | yes: research-lifts.test.ts core 9 passed | yes: passes and names the id | confirmed |
| CR9-002 | RL | research-lifts.test.ts | yes: research-lifts.test.ts core 9 passed | yes: passes and names the id | confirmed |
| CR9-003 | RL | origin-per-line.test.ts | yes: origin-per-line.test.ts core 1 passed | yes: passes and names the id | confirmed |
| CR9-004 | RL | regulation.test.ts | yes: regulation.test.ts core 20 passed | yes: passes and names the id | confirmed |
| CR9-005 | RL | permit-issuer.test.ts | yes: permit-issuer.test.ts core 7 passed | yes: passes and names the id | confirmed |
| CR9-006 | RL | regulation.test.ts | yes: regulation.test.ts core 20 passed | yes: passes and names the id | confirmed |
| CR9-007 | RL | research-lifts.test.ts | yes: research-lifts.test.ts core 9 passed | yes: passes and names the id | confirmed |
| CR9-008 | RL | research-load.test.ts | yes: research-load.test.ts core 12 passed | yes: passes and names the id | confirmed |
| CR9-009 | RL | research-load.test.ts | yes: research-load.test.ts core 12 passed | yes: passes and names the id | confirmed |
| CR9-010 | RL | circulars.test.ts | yes: circulars.test.ts core 15 passed | yes: passes and names the id | confirmed |
| CR9-011 | RL | walk-guards.test.ts | yes: walk-guards.test.ts core 5 passed | yes: passes and names the id | confirmed |
| DEF-001 | RL | parts-currencies.test.ts | yes: parts-currencies.test.ts core 3 passed | yes: passes and names the id | confirmed |
| DEF-002 | RL | duty-rounding.test.ts; fils-rounding.test.ts | yes: duty-rounding.test.ts core 2 passed; fils-rounding.test.ts core 4 passed | yes: passes and names the id | confirmed |
| DEF-003 | RL | zz-audit/RL/recheck-no-proof.test.ts | yes: recheck-no-proof.test.ts core 2 passed | yes: arrival and loading switch at 00:00 Kuwait, not 03:00 (RL's own proof, read); the draft's maturing is not asserted | confirmed (in part: maturity not asserted) |
| DEF-004 | RL | declaration-changes.test.ts | yes: declaration-changes.test.ts core 5 passed | yes: passes and names the id | confirmed |
| DEF-005 | RL | arabic-digits.test.ts; sign.test.ts | arabic-digits.test.ts yes; sign.test.ts NOT run (its beforeAll deletes every Keycloak user) | yes for the look-up and one-time-code digits (typedDigits); the server's signing path read: server/src/auth/signing.ts:180 compares typedDigits(code) | confirmed (sign.test.ts not run: Keycloak rule) |
| DEF-006 | RL | calendar.test.ts; credit-expiry-weekend.test.ts | yes: calendar.test.ts core 4 passed; credit-expiry-weekend.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DEF-007 | RL | command-outcome.test.ts | yes: command-outcome.test.ts core 3 passed | yes: passes and names the id | confirmed |
| DEF-008 | RL | calendar.test.ts | yes: calendar.test.ts core 4 passed | yes: passes and names the id | confirmed |
| INT-001 | RL | choices.test.ts | yes: choices.test.ts core 27 passed | yes: passes and names the id | confirmed |
| INT-002 | RL | calendar.test.ts; credit-expiry-weekend.test.ts | yes: calendar.test.ts core 4 passed; credit-expiry-weekend.test.ts core 2 passed | yes: passes and names the id | confirmed |
| INT-003 | RL | credit-usance.test.ts | yes: credit-usance.test.ts core 6 passed | yes: passes and names the id | confirmed |
| INT-004 | RL | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| INT-008 | RL | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| INT-009 | RL | desk-words.test.ts | yes: desk-words.test.ts core 13 passed | yes: passes and names the id | confirmed |
| INT-010 | RL | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| INT-011 | RL | desk-words.test.ts | yes: desk-words.test.ts core 13 passed | yes: passes and names the id | confirmed |
| LKW-001 | RL | law-corpus.test.ts | yes: law-corpus.test.ts core 23 passed | yes: passes and names the id | confirmed |
| LKW-003 | RL | law-corpus.test.ts | yes: law-corpus.test.ts core 23 passed | yes: passes and names the id | confirmed |
| LKW-006 | RL | research-load.test.ts | yes: research-load.test.ts core 12 passed | yes: passes and names the id | confirmed |
| LKW-007 | RL | law-bars.test.ts | yes: law-bars.test.ts core 15 passed | yes: passes and names the id | confirmed |
| LKW-016 | RL | law-bars.test.ts | yes: law-bars.test.ts core 15 passed | yes: passes and names the id | confirmed |
| LKW-017 | RL | package-producer.test.ts; parts-currencies.test.ts | yes: package-producer.test.ts core 1 passed; parts-currencies.test.ts core 3 passed | yes: passes and names the id | confirmed |
| PST-001 | RL | calendar.test.ts | yes: calendar.test.ts core 4 passed | yes: passes and names the id | confirmed |
| PST-002 | RL | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| PST-003 | RL | theme-contrast.test.ts | yes: theme-contrast.test.ts core 10 passed | yes: passes and names the id | confirmed |
| PST-012 | RL | api-keys.test.ts | yes: api-keys.test.ts db 13 passed | yes: passes and names the id | confirmed |
| PST-005 | RL | retention.test.ts | yes: retention.test.ts db 11 passed | yes: passes and names the id | confirmed |
| PST-006 | RL | retention.test.ts | yes: retention.test.ts db 11 passed | yes: passes and names the id | confirmed |
| PST-007 | RL | retention.test.ts | yes: retention.test.ts db 11 passed | yes: passes and names the id | confirmed |
| W1-001 | RL | lead-release-wait.test.ts | yes: lead-release-wait.test.ts core 1 passed | yes: passes and names the id | confirmed |
| W1-002 | RL | research-lifts.test.ts | yes: research-lifts.test.ts core 9 passed | yes: passes and names the id | confirmed |
| W1-003 | RL | research-load.test.ts | yes: research-load.test.ts core 12 passed | yes: passes and names the id | confirmed |
| W1-004 | RL | research-load.test.ts | yes: research-load.test.ts core 12 passed | yes: passes and names the id | confirmed |
| W1-005 | RL | research-load.test.ts | yes: research-load.test.ts core 12 passed | yes: passes and names the id | confirmed |
| W1-007 | RL | research-load.test.ts | yes: research-load.test.ts core 12 passed | yes: passes and names the id | confirmed |
| W1-010 | RL | seed-true.test.ts | yes: seed-true.test.ts core 3 passed | yes: passes and names the id | confirmed |
| LW-01 | RL | full-bans.test.ts; zz-audit/RL/RL-01.test.ts | yes: full-bans.test.ts core 17 passed; RL-01.test.ts core 1 passed, 2 failed | full-bans.test.ts passes; RL-01.test.ts fails as the card says | regressed in part: card RL-01 (confirmed, corrected) |
| LW-02 | RL | full-bans.test.ts | yes: full-bans.test.ts core 17 passed | yes: passes and names the id | confirmed |
| LW-03 | RL | meat-bans-reach.test.ts | yes: meat-bans-reach.test.ts core 4 passed | yes: passes and names the id | confirmed |
| AG-01 | RL | pafn-partial-ban.test.ts | yes: pafn-partial-ban.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DT-02 | RL | freight-holds-approval.test.ts | yes: freight-holds-approval.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DT-01 | RL | two-currencies.test.ts | yes: two-currencies.test.ts core 1 passed | yes: passes and names the id | confirmed |
| LW-04 | RL | curated-exceptions.test.ts | yes: curated-exceptions.test.ts core 2 passed | yes: passes and names the id | confirmed |
| LW-05 | RL | somali-charcoal.test.ts | yes: somali-charcoal.test.ts core 3 passed | yes: passes and names the id | confirmed |
| LW-07 | RL | heritage-bans.test.ts | yes: heritage-bans.test.ts core 2 passed | yes: passes and names the id | confirmed |
| LW-06 | RL | food-label.test.ts | yes: food-label.test.ts core 1 passed | yes: passes and names the id | confirmed |
| LW-08 | RL | halal-goods.test.ts | yes: halal-goods.test.ts core 4 passed | yes: passes and names the id | confirmed |
| DT-03 | RL | declaration-kept.test.ts; kept-rates.test.ts | yes: declaration-kept.test.ts core 1 passed; kept-rates.test.ts core 5 passed | yes: passes and names the id | confirmed |
| DT-06 | RL | duty-rounding.test.ts | yes: duty-rounding.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DT-07 | RL | box28-once.test.ts | yes: box28-once.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DT-08 | RL | wco-terms.test.ts | yes: wco-terms.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DT-09 | RL | package-producer.test.ts | yes: package-producer.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DT-10 | RL | package-fils.test.ts | yes: package-fils.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DT-11 | RL | declaration-boxes.test.ts | yes: declaration-boxes.test.ts core 11 passed | yes: passes and names the id | confirmed |
| AG-02 | RL | agency-interim-outcome.test.ts | yes: agency-interim-outcome.test.ts core 1 passed | yes: passes and names the id | confirmed |
| AG-03 | RL | agency-checked-lapses.test.ts | yes: agency-checked-lapses.test.ts core 1 passed | yes: passes and names the id | confirmed |
| AG-04 | RL | agency-desks-on-start.test.ts; preview-desks.test.ts | yes: agency-desks-on-start.test.ts db 1 passed; preview-desks.test.ts db 2 passed | yes: passes and names the id | confirmed |
| AG-05 | RL | agency-desks.test.ts; agency-tests-until-plan.test.ts | yes: agency-desks.test.ts core 8 passed; agency-tests-until-plan.test.ts core 1 passed | yes: passes and names the id | confirmed |
| AG-06 | RL | head-removes-own-post.test.ts | yes: head-removes-own-post.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DT-04 | RL | watch-repeat-change.test.ts | yes: watch-repeat-change.test.ts db 1 passed | yes: passes and names the id | confirmed |
| ACT-001 | FD | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| ACT-002 | FD | financing.test.ts | yes: financing.test.ts core 19 passed | yes: financing.test.ts:205-216, the importer's decline refused bank_declines, no_ref, no_letter (does not name the id) | confirmed |
| ACT-004 | FD | bank-terms.test.ts; lead-takeable.test.ts; waiting-asks.test.ts | yes: bank-terms.test.ts core 19 passed; lead-takeable.test.ts core 6 passed; waiting-asks.test.ts core 7 passed | yes: passes and names the id | confirmed |
| ACT-003 | FD | journeys.test.ts; lead-takeable.test.ts | yes: journeys.test.ts (picked share: 43 passed, 56 in other shares skipped), lead-takeable.test.ts | yes (lead-takeable names it) | confirmed |
| CR1-001 | FD | calendar.test.ts; days.test.ts | yes: calendar.test.ts core 4 passed; days.test.ts core 7 passed | yes: passes and names the id | confirmed |
| CR1-004 | FD | fils-rounding.test.ts | yes: fils-rounding.test.ts core 4 passed | yes: passes and names the id | confirmed |
| CR1-005 | FD | duty-exempt.test.ts | yes: duty-exempt.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR10-001 | FD | zz-audit/FD/recheck-no-proof.test.ts | yes: recheck-no-proof.test.ts core 6 passed | in part: static (NumberField used, parseAmount keeps 14300.5); no keystroke is typed | confirmed (static proof; a live step would be the full one) |
| CR10-002 | FD | declaration-changes.test.ts | yes: declaration-changes.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR10-004 | FD | command-outcome.test.ts | yes: command-outcome.test.ts core 3 passed | yes: passes and names the id | confirmed |
| CR10-005 | FD | arabic-digits.test.ts | yes: arabic-digits.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR10-006 | FD | tariff-load-failed.test.ts | yes: tariff-load-failed.test.ts core 1 passed | yes: passes and names the id | confirmed |
| CR10-007 | FD | who-may-act.test.ts | yes: who-may-act.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR10-008 | FD | zz-audit/FD/recheck-no-proof.test.ts | yes: recheck-no-proof.test.ts core 6 passed | yes for what 96e09565 fixed (menu entries and controls gated by staffCan, canDeleteAccount, canAddOrg). The finding's "refusals raw" half was left to CR3-009 (its own fix line) and still shows (PS-04's proof; SCR-008 and CR3-009 are open) | confirmed (for the gating; raw codes are open as CR3-009, SCR-008) |
| CR12-001 | FD | cancel-shared-paper.test.ts; duplicate-race.test.ts | yes: cancel-shared-paper.test.ts core 2 passed; duplicate-race.test.ts db 7 passed | yes: passes and names the id | confirmed |
| CR12-002 | FD | checks-r4.test.ts; duplicate-race.test.ts | yes: checks-r4.test.ts core 10 passed; duplicate-race.test.ts db 7 passed | yes: passes and names the id | confirmed |
| CR12-003 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| CR12-004 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| CR12-005 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| CR12-006 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| CR12-007 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| CR12-008 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| CR12-009 | FD | declaration-changes.test.ts | yes: declaration-changes.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR12-010 | FD | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| CR12-011 | FD | who-may-act.test.ts | yes: who-may-act.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR4-001 | FD | screening-arab-names.test.ts | yes: screening-arab-names.test.ts core 4 passed | yes: passes and names the id | confirmed |
| CR4-002 | FD | scan.test.ts | yes (scan.test.ts passed in the parallel batch, no timing flake this time) | yes | confirmed |
| CR4-003 | FD | kyb-rules.test.ts | yes: kyb-rules.test.ts core 26 passed | yes: passes and names the id | confirmed |
| CR4-004 | FD | reader-country-page.test.ts | yes: reader-country-page.test.ts core 4 passed | yes: passes and names the id | confirmed |
| CR4-005 | FD | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| CR4-006 | FD | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| CR4-007 | FD | reader-rules.test.ts; reader-unit-blank.test.ts | yes: reader-rules.test.ts core 133 passed; reader-unit-blank.test.ts core 2 passed | yes: passes and names the id | confirmed |
| CR4-009 | FD | zz-audit/FD/CR4-009.test.ts | yes (database probe sila_production_fdprobe made on the local Postgres and dropped) | yes: db-reset refuses a sila_production* name with NODE_ENV unset; the canary table survives | confirmed |
| CR4-011 | FD | after-commit.test.ts | yes: after-commit.test.ts db 1 passed | yes: passes and names the id | confirmed |
| CR5-001 | FD | declaration-changes.test.ts | yes: declaration-changes.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR5-002 | FD | fils-rounding.test.ts | yes: fils-rounding.test.ts core 4 passed | yes: passes and names the id | confirmed |
| CR5-003 | FD | ending.test.ts | yes: ending.test.ts core 9 passed | yes: passes and names the id | confirmed |
| CR5-004 | FD | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| CR5-005 | FD | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| CR5-006 | FD | checks.test.ts | yes: checks.test.ts core 26 passed | yes: passes and names the id | confirmed |
| CR5-007 | FD | arabic-digits.test.ts | yes: arabic-digits.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR5-008 | FD | collecting-bank-replaced.test.ts | yes: collecting-bank-replaced.test.ts core 1 passed | yes: passes and names the id | confirmed |
| CR6-001 | FD | calendar.test.ts | yes: calendar.test.ts core 4 passed | yes: passes and names the id | confirmed |
| CR6-002 | FD | zz-audit/FD/recheck-no-proof.test.ts | yes: recheck-no-proof.test.ts core 6 passed | yes: Valid at 00:30 and 23:30 Kuwait on its last day, Expired at 00:30 next day (FD's own proof, read) | confirmed |
| CR6-003 | FD | journeys.test.ts; parts-currencies.test.ts | yes: journeys.test.ts (picked share), parts-currencies.test.ts | yes (parts-currencies) | confirmed |
| CR7-001 | FD | dates-update.test.ts | yes: dates-update.test.ts core 2 passed | yes: passes and names the id | confirmed |
| CR7-002 | FD | zz-audit/FD/recheck-no-proof.test.ts | yes: recheck-no-proof.test.ts core 6 passed | in part: static order check (the guard returns before correctDetails); no component test | confirmed (static) |
| CR7-003 | FD | package-producer.test.ts | yes: package-producer.test.ts core 1 passed | yes: passes and names the id | confirmed |
| CR7-004 | FD | arabic-digits.test.ts | yes: arabic-digits.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR7-005 | FD | duty-rounding.test.ts; fils-rounding.test.ts | yes: duty-rounding.test.ts core 2 passed; fils-rounding.test.ts core 4 passed | yes: passes and names the id | confirmed |
| CR7-006 | FD | command-outcome.test.ts | yes: command-outcome.test.ts core 3 passed | yes: passes and names the id | confirmed |
| CR7-008 | FD | agency-preview.test.ts | yes: agency-preview.test.ts core 6 passed | yes: passes and names the id | confirmed |
| CR8-001 | FD | declaration-changes.test.ts | yes: declaration-changes.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR8-002 | FD | declaration-changes.test.ts | yes: declaration-changes.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR8-003 | FD | declaration-changes.test.ts; desk-posts.test.ts; outsiders.test.ts | yes: declaration-changes.test.ts core 5 passed; desk-posts.test.ts db 6 passed; outsiders.test.ts core 16 passed | yes: passes and names the id | confirmed |
| CR8-004 | FD | who-may-act.test.ts | yes: who-may-act.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR8-005 | FD | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| CR8-006 | FD | who-may-act.test.ts | yes: who-may-act.test.ts core 5 passed | yes: passes and names the id | confirmed |
| DOC-001 | FD | declaration-changes.test.ts; declaration-kept.test.ts | yes: declaration-changes.test.ts core 5 passed; declaration-kept.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DOC-002 | FD | declaration-changes.test.ts | yes: declaration-changes.test.ts core 5 passed | yes: passes and names the id | confirmed |
| DOC-003 | FD | core-spec.test.ts | yes: core-spec.test.ts core 45 passed | yes: passes and names the id | confirmed |
| DOC-004 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| DOC-005 | FD | checks-r4.test.ts; reader-rules.test.ts; web/tests/e2e-live/lib.cjs | yes: checks-r4.test.ts core 10 passed; reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| DOC-006 | FD | checks-r4.test.ts | yes: checks-r4.test.ts core 10 passed | yes: passes and names the id | confirmed |
| DOC-007 | FD | food-reads.test.ts; health-cover.test.ts | yes: food-reads.test.ts core 5 passed; health-cover.test.ts core 5 passed | yes: passes and names the id | confirmed |
| DOC-008 | FD | food-reads.test.ts; pl-containers.test.ts | yes: food-reads.test.ts core 5 passed; pl-containers.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DOC-009 | FD | food-reads.test.ts; packs-23-32.test.ts; practice-rules.test.ts | yes: food-reads.test.ts core 5 passed; packs-23-32.test.ts core 10 passed; practice-rules.test.ts core 9 passed | yes: passes and names the id | confirmed |
| DOC-011 | FD | zz-audit/FD/recheck-no-proof.test.ts | yes: recheck-no-proof.test.ts core 6 passed | in part: asserts only that no resolveReview command exists; the owner's decision of 8 December removed the review after signing, so that is the fix | confirmed |
| HLD-001 | FD | ban-after-approval.test.ts | yes: ban-after-approval.test.ts core 3 passed | yes: passes and names the id | confirmed |
| HLD-003 | FD | decline-request.test.ts | yes: decline-request.test.ts core 13 passed | yes: passes and names the id | confirmed |
| HLD-004 | FD | appointment-standing.test.ts; zz-audit/FD/recheck-no-proof.test.ts | yes: appointment-standing.test.ts core 16 passed; recheck-no-proof.test.ts core 6 passed | yes: the dead branches carry the O15 note; client_opens refuses (FD's own proof, read) | confirmed |
| RUN-001 | FD | customs-code.test.ts | yes: customs-code.test.ts core 2 passed | yes: passes and names the id | confirmed |
| RUN-002 | FD | removal.test.ts | yes, in part: removal.test.ts run with Keycloak unreachable and -t on the rules suites (5 passed; the server suite, which deletes every Keycloak user, not run) | yes: "a company closing its own account ... (OD-18, RUN-002)" | confirmed |
| RUN-005 | FD | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| RUN-006 | FD | mail-kinds.test.ts | yes: mail-kinds.test.ts core 8 passed | yes: passes and names the id | confirmed |
| RUN-008 | FD | parts-currencies.test.ts | yes: parts-currencies.test.ts core 3 passed | yes: passes and names the id | confirmed |
| RUN-009 | FD | admin-routes.test.ts; arabic-digits.test.ts | yes: admin-routes.test.ts db 9 passed; arabic-digits.test.ts core 5 passed | yes: passes and names the id | confirmed |
| RUN-010 | FD | agency-goods-change.test.ts | yes: agency-goods-change.test.ts core 1 passed | yes: passes and names the id | confirmed |
| SCN-001 | FD | close-shipped.test.ts | yes: close-shipped.test.ts core 3 passed | yes: passes and names the id | confirmed |
| SCN-002 | FD | credits-r4.test.ts | yes: credits-r4.test.ts core 13 passed | yes: passes and names the id | confirmed |
| SCN-006 | FD | supplier-swap.test.ts | yes: supplier-swap.test.ts core 5 passed | yes: passes and names the id | confirmed |
| FL-02 | FD | appointment-ended-filing.test.ts; close-company-filing.test.ts | yes: appointment-ended-filing.test.ts core 1 passed; close-company-filing.test.ts core 1 passed | yes: passes and names the id | confirmed |
| FL-01 | FD | seller-close-title.test.ts | yes: seller-close-title.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-01 | FD | reader-indian-swiss.test.ts | yes: reader-indian-swiss.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-02 | FD | reader-dot-thousands.test.ts | yes: reader-dot-thousands.test.ts core 3 passed | yes: passes and names the id | confirmed |
| DR-08 | FD | image-pages.test.ts | yes: image-pages.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-10 | FD | master-awb.test.ts | yes: master-awb.test.ts core 1 passed | yes: passes and names the id | confirmed |
| FL-03 | FD | bank-release-outside.test.ts; bank-release-waits.test.ts; bills.test.ts | yes: bank-release-outside.test.ts core 7 passed; bank-release-waits.test.ts core 1 passed; bills.test.ts core 6 passed | yes: passes and names the id | confirmed |
| FL-04 | FD | release-recorded-final.test.ts | yes: release-recorded-final.test.ts core 1 passed | yes: passes and names the id | confirmed |
| FL-05 | FD | credit-pays-at-maturity.test.ts | yes: credit-pays-at-maturity.test.ts core 1 passed | yes: passes and names the id | confirmed |
| FL-06 | FD | calendar.test.ts; credit-expiry-weekend.test.ts | yes: calendar.test.ts core 4 passed; credit-expiry-weekend.test.ts core 2 passed | yes: passes and names the id | confirmed |
| FL-07 | FD | credit-maturity-from.test.ts | yes: credit-maturity-from.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-03 | FD | reader-credit-calls.test.ts | yes: reader-credit-calls.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-04 | FD | reader-pages.test.ts | yes: reader-pages.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-06 | FD | reader-pounds.test.ts | yes: reader-pounds.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-07 | FD | reader-field-table.test.ts | yes: reader-field-table.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DR-09 | FD | reader-hijri.test.ts | yes: reader-hijri.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-11 | FD | reader-unit-blank.test.ts | yes: reader-unit-blank.test.ts core 2 passed | yes: passes and names the id | confirmed |
| DR-12 | FD | config.test.ts | yes: config.test.ts core 8 passed | yes: passes and names the id | confirmed |
| FL-08 | FD | credit-examined-sentences.test.ts | yes: credit-examined-sentences.test.ts core 1 passed | yes: passes and names the id | confirmed |
| DR-05 | FD | reader-origin-beside-units.test.ts | yes: reader-origin-beside-units.test.ts core 1 passed | yes: passes and names the id | confirmed |
| CR11-001 | PS | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| CR11-002 | PS | zz-audit/PS/CR11-002.test.ts | yes: CR11-002.test.ts core 3 passed | yes: a total read at 0.4 stays under 0.9; one 150 kg off its lines is not confirmed; one equal is sure (PS's own proof, read) | confirmed |
| CR11-003 | PS | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| CR11-004 | PS | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: reader-rules.test.ts:1748 "COSCO TAURUS / 10E" reads vessel COSCO TAURUS (does not name the id) | confirmed |
| CR11-005 | PS | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: reader-rules.test.ts:1755, KGS weights are no currency (does not name the id) | confirmed |
| CR11-006 | PS | reader-rules.test.ts; reader-table.test.ts | yes: reader-rules.test.ts core 133 passed; reader-table.test.ts core 9 passed | yes: passes and names the id | confirmed |
| CR11-007 | PS | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| CR11-008 | PS | mail-not-sent-counted.test.ts | yes: mail-not-sent-counted.test.ts db 2 passed | yes: passes and names the id | confirmed |
| CR11-012 | PS | dcsa.test.ts | yes: dcsa.test.ts db 19 passed | yes: passes and names the id | confirmed |
| CR11-016 | PS | reader-rules.test.ts | yes: reader-rules.test.ts core 133 passed | yes: passes and names the id | confirmed |
| CR2-001 | PS | zz-audit/PS/CR2-001.test.ts; api.test.ts | yes: CR2-001.test.ts db 1 passed; api.test.ts not run | yes: the invitation's link cut from the sent e-mail leaves the ledger check with nothing to report (PS's own proof, read; replaces api.test.ts, which wipes Keycloak) | confirmed |
| CR2-002 | PS | watch-repeat-change.test.ts | yes: watch-repeat-change.test.ts db 1 passed | yes: passes and names the id | confirmed |
| CR2-003 | PS | duplicate-race.test.ts | yes: duplicate-race.test.ts db 7 passed | yes: passes and names the id | confirmed |
| CR2-004 | PS | reader-country-page.test.ts | yes: reader-country-page.test.ts core 4 passed | yes: passes and names the id | confirmed |
| CR3-003 | PS | command-outcome.test.ts | yes: command-outcome.test.ts core 3 passed | yes: passes and names the id | confirmed |
| CR3-004 | PS | live:PS-recheck.cjs | no: live proof (PS-recheck.cjs) on PS's stand; VF has no stand | yes by code: lookup.tsx:41-45 sets failed on a refused look-up, :74 says LOOKUP_UI.notRun | confirmed by code (live proof not re-run) |
| CR3-005 | PS | live:PS-recheck.cjs | no: live proof only | yes by code: lib/live/session.ts:43-50 retries /api/auth/me with back-off up to 30 s | confirmed by code (live proof not re-run) |
| CR3-006 | PS | live:PS-recheck.cjs | no: live proof only | yes by code: app/admin/reset/page.tsx:24 shows Clear only with canClearFiles, else the reason | confirmed by code (live proof not re-run) |
| CR3-007 | PS | live:PS-recheck.cjs | no: live proof only | yes by code: organisations/page.tsx:121-124 Suspend and Remove gated by canSuspendOrg, canRemoveOrg | confirmed by code (live proof not re-run) |
| CR3-008 | PS | zz-audit/PS/PS-02.test.ts | PS-02.test.ts (fails); live CR3-008 step not re-run | the fix 96e09565 claimed only "the preview's refusal in words" (store.ts and caller.ts preview_read_only, in en and ar); the acts drawn live are W1-013, open in REMAINING.md step 5 | holds for what was fixed; PS-02 refuted (it is W1-013) |
| CR3-010 | PS | arabic-digits.test.ts | yes: arabic-digits.test.ts core 5 passed | yes: passes and names the id | confirmed |
| CR3-011 | PS | live:PS-recheck.cjs | no: live proof only | yes by code: components/sila/table.tsx rows link with next/link Link and href | confirmed by code (live proof not re-run) |
| CR3-020 | PS | live:PS-recheck.cjs | no: live proof only | yes by code: ledger.tsx:55 phase "unavailable", :88 a failed check sets it, :149-150 says L_LEDGER_UI.notChecked | confirmed by code (live proof not re-run) |
| SCR-001 | PS | server/scripts/check-colours.mjs | yes: server/scripts/check-colours.mjs run ("colours ok") | yes: a guard on undefined theme shades | confirmed |
| SCR-002 | PS | pdf-text.test.ts | yes: pdf-text.test.ts core 6 passed | yes: passes and names the id | confirmed |
| SCR-003 | PS | pdf-text.test.ts | yes: pdf-text.test.ts core 6 passed | yes: passes and names the id | confirmed |
| SCR-004 | PS | live:PS-recheck.cjs | no: live proof only (390 px Arabic overflow) | cannot be read from code | not confirmed: no proof VF could run (a browser on a stand); left to the lead's or CI's live suites |
| SCR-005 | PS | zz-audit/PS/SCR-005-007-012.test.ts | yes: SCR-005-007-012.test.ts core 3 passed | in part: asserts the two labels' words (desk, brief), not the counts; the client page is card PS-03 | confirmed for the places the finding named |
| SCR-006 | PS | manual12-words.test.ts | yes: manual12-words.test.ts core 58 passed | yes: passes and names the id | confirmed |
| SCR-007 | PS | zz-audit/PS/SCR-005-007-012.test.ts; zz-audit/PS/PS-01.test.ts | yes: SCR-005-007-012.test.ts core 3 passed; PS-01.test.ts core 0 passed, 2 failed | Documents tab holds (notYet never true for a document in); the Review card fails PS-01 | regressed in part: card PS-01 (confirmed) |
| SCR-009 | PS | live:PS-recheck.cjs | no: live proof only | yes by code: broker/file/page.tsx:32 the sheet link is btn.secondary; file-view.tsx:248 Send documents btn.secondary (ec32558d) | confirmed by code (live proof not re-run) |
| SCR-010 | PS | theme-contrast.test.ts | yes: theme-contrast.test.ts core 10 passed | yes: passes and names the id | confirmed |
| SCR-012 | PS | zz-audit/PS/SCR-005-007-012.test.ts | yes: SCR-005-007-012.test.ts core 3 passed | yes: under 5% of zones keep a Latin word in Arabic (PS's own proof) | confirmed |
| SCR-013 | PS | end-appointment.test.ts | yes: end-appointment.test.ts core 1 passed | yes: passes and names the id | confirmed |
| SCR-015 | PS | lead-release-wait.test.ts | yes: lead-release-wait.test.ts core 1 passed | yes: passes and names the id | confirmed |
| SCR-016 | PS | admin-routes.test.ts; arabic-digits.test.ts | yes: admin-routes.test.ts db 9 passed; arabic-digits.test.ts core 5 passed | yes: passes and names the id | confirmed |
| SCR-017 | PS | scan.test.ts | yes: scan.test.ts core 15 passed | yes: passes and names the id | confirmed |
| SEC-A002 | PS | api-keys.test.ts | yes: api-keys.test.ts db 13 passed | yes: passes and names the id | confirmed |
| SEC-A003 | PS | admin-mail.test.ts | yes: admin-mail.test.ts db 1 passed | yes: passes and names the id | confirmed |
| SEC-A004 | PS | http-pages.test.ts | yes: http-pages.test.ts db 8 passed | yes: passes and names the id | confirmed |
| SEC-A008 | PS | launch-settings.test.ts; zz-audit/PS/PS-07.test.ts | yes: launch-settings.test.ts db 1 passed; PS-07.test.ts core 0 passed, 1 failed | launch-settings.test.ts passes; PS-07.test.ts fails as the card says | regressed in part: card PS-07 (corrected) |
| SEC-A010 | PS | keycloak-timeout.test.ts; accounts-hardening.test.ts | yes: keycloak-timeout.test.ts core 1 passed; accounts-hardening.test.ts not run | yes: keycloak-timeout.test.ts (strict sessions end past the grace); accounts-hardening.test.ts not run (Keycloak wipe) | confirmed |
| SEC-A012 | PS | links-close.test.ts | yes: links-close.test.ts core 2 passed | yes: passes and names the id | confirmed |
| SEC-A013 | PS | retention.test.ts | yes: retention.test.ts db 11 passed | yes: passes and names the id | confirmed |
| SEC-A014 | PS | lib-get.test.ts; redirect-mapped.test.ts | yes: lib-get.test.ts core 6 passed; redirect-mapped.test.ts core 2 passed | yes: passes and names the id | confirmed |
| SEC-A015 | PS | zz-audit/PS/SEC-A015-A026.test.ts | yes: SEC-A015-A026.test.ts core 3 passed | yes: zap-gate.py exits 1 on an unaccepted high alert and on a missing report, 0 once accepted; ci.yml runs it after the scan (PS's own proof, read) | confirmed |
| SEC-A016 | PS | zz-audit/PS/SEC-A016-A024.test.ts | yes: SEC-A016-A024.test.ts db 3 passed | yes: sign-out refused 403 without or with a wrong x-sila-csrf, 200 with it; the constant-time compare read in code (caller.ts:110, routes/auth.ts:82, :179 safeEqual) | confirmed |
| SEC-A017 | PS | zz-audit/PS/SEC-A017.test.ts | yes: SEC-A017.test.ts db 2 passed | yes: /api/verify 404; ledger event and history, /api/lookup 401 signed out (PS's own proof, read) | confirmed |
| SEC-A018 | PS | http-pages.test.ts | yes: http-pages.test.ts db 8 passed | yes: passes and names the id | confirmed |
| SEC-A019 | PS | api-keys.test.ts | yes: api-keys.test.ts db 13 passed | yes: passes and names the id | confirmed |
| SEC-A022 | PS | scan.test.ts; zz-audit/PS/PS-05.test.ts | yes: scan.test.ts core 15 passed; PS-05.test.ts core 1 passed, 2 failed | scan.test.ts passes; PS-05.test.ts fails as the card says | regressed in part: card PS-05 (corrected) |
| SEC-A023 | PS | refusals.test.ts | yes: refusals.test.ts db 4 passed | yes: passes and names the id | confirmed |
| SEC-A024 | PS | zz-audit/PS/SEC-A016-A024.test.ts | yes: SEC-A016-A024.test.ts db 3 passed | yes: end-others ends the other session and keeps this one, 403 without CSRF; cookie __Host- when secure (PS's own proof, read) | confirmed |
| SEC-A025 | PS | api-keys.test.ts | yes: api-keys.test.ts db 13 passed | yes: passes and names the id | confirmed |
| SEC-A026 | PS | zz-audit/PS/SEC-A015-A026.test.ts | yes: SEC-A015-A026.test.ts core 3 passed | yes: ci.yml makes CycloneDX SBOMs for server and web and uploads them (PS's own proof, read) | confirmed |
| WRD-007 | PS | seed-true.test.ts | yes: seed-true.test.ts core 3 passed | yes: passes and names the id | confirmed |
| WRD-008 | PS | seed-true.test.ts | yes: seed-true.test.ts core 3 passed | yes: seed-true.test.ts, a message naming a temporary declaration names one its file has filed | confirmed |
| WRD-009 | PS | seed-true.test.ts | yes: seed-true.test.ts core 3 passed | yes: passes and names the id | confirmed |
| SC-01 | PS | year-keys.test.ts | yes: year-keys.test.ts db 3 passed | yes: passes and names the id | confirmed |
| UI-01 | PS | signed-acts.test.ts | yes: signed-acts.test.ts core 3 passed | yes: signed-acts.test.ts (its comment names UI-01, moved there) | confirmed |
| SC-03 | PS | desk-state-speed.test.ts; view-paced.test.ts | yes: desk-state-speed.test.ts db 1 passed; view-paced.test.ts core 1 passed | yes: passes and names the id | confirmed |
| SC-02 | PS | retention.test.ts | yes: retention.test.ts db 11 passed | yes: passes and names the id | confirmed |
| UI-02 | PS | dates-year-short.test.ts | yes: dates-year-short.test.ts core 2 passed | yes: dates-year-short.test.ts, a year-cut date years back is refused (renamed proof) | confirmed |
| UI-03 | PS | mail-burst.test.ts; mail-correction-joins.test.ts | yes: mail-burst.test.ts db 4 passed; mail-correction-joins.test.ts db 1 passed | yes: passes and names the id | confirmed |
| UI-04 | PS | help-every-company.test.ts | yes: help-every-company.test.ts core 4 passed | yes: help-every-company.test.ts, a bank, a shipping agent and a line send to Sila's team | confirmed |
| UI-06 | PS | invite-again.test.ts; mail-not-sent-counted.test.ts | yes: invite-again.test.ts core 2 passed; mail-not-sent-counted.test.ts db 2 passed | yes: passes and names the id | confirmed |
| UI-07 | PS | invite-lang.test.ts | yes: invite-lang.test.ts db 1 passed | yes: invite-lang.test.ts, an officer who joins from an Arabic invitation gets Arabic-first e-mails (Keycloak mocked) | confirmed |
| UI-08 | PS | client-registered-link.test.ts | yes: client-registered-link.test.ts core 1 passed | yes: client-registered-link.test.ts, the notice links to /broker/clients/?id=newco | confirmed |
| SC-04 | PS | mail-sweep-ledger.test.ts | yes: mail-sweep-ledger.test.ts db 1 passed | yes: passes and names the id | confirmed |
| SC-05 | PS | file-end-records.test.ts | yes: file-end-records.test.ts db 1 passed | yes: passes and names the id | confirmed |
| SC-06 | PS | keys-revoked.test.ts | yes: keys-revoked.test.ts db 1 passed | yes: passes and names the id | confirmed |
| SC-07 | PS | keycloak-timeout.test.ts | yes: keycloak-timeout.test.ts core 1 passed | yes: passes and names the id | confirmed |
| SC-08 | PS | package-parts.test.ts; pdf-parts.test.ts; pdf-worker.test.ts | yes: package-parts.test.ts db 1 passed; pdf-parts.test.ts core 2 passed; pdf-worker.test.ts db 2 passed | yes: passes and names the id | confirmed |
| SC-09 | PS | year-keys.test.ts | yes: year-keys.test.ts db 3 passed | yes: passes and names the id | confirmed |
| SC-10 | PS | redirect-mapped.test.ts | yes: redirect-mapped.test.ts core 2 passed | yes: passes and names the id | confirmed |

## 5. New tests run

Every file in `server/test/zz-audit/{RL,FD,PS,DT}/` other than the 13 card proofs, run by VF on `fbaa3707`
(`SILA_AUDIT=1`; database files on `sila_test_vf`, one at a time). Core: `newtests-core.log` and `recheck-core.log`;
database: `recheck-db.log` and the G6/DT-05 run.

| file | tests | passed | failed | note |
|---|---|---|---|---|
| server/test/zz-audit/RL/functions-RL.test.ts | 22 | 22 | 0 | Each function as its party, with a refusal of another party where one applies: asserts behaviour, not only that the code runs. |
| server/test/zz-audit/RL/G6-value-card.test.ts (database) | 3 | 3 | 0 | Through `parseArgs` and `execute` for a customs seat and a trader's seat, read back on the officer's projection: a real command-path test. |
| server/test/zz-audit/RL/recheck-no-proof.test.ts | 2 | 2 | 0 | AGT-002, DEF-003 (section 4). DEF-003's draft maturing is not asserted. |
| server/test/zz-audit/FD/functions-bank.test.ts | 8 | 8 | 0 | |
| server/test/zz-audit/FD/functions-credit.test.ts | 6 | 6 | 0 | |
| server/test/zz-audit/FD/functions-trade.test.ts | 18 | 18 | 0 | Rows FD marks "partly" assert what is built (as FD's table says). |
| server/test/zz-audit/FD/G7-checks-planted.test.ts | 12 | 12 | 0 | Each check id planted through the sender's act and seen to fire; the export check's clearing is not asserted (it can't clear: FD-01). `transfer-balance` asserted absent. |
| server/test/zz-audit/FD/G9-commands.test.ts | 5 | 5 | 0 | A static scan. Its second test asserts that the screenless commands are exactly `endorseEbl`, `recordIndustry`, `renamePersonAt`: it pins ACT-006's open state and will fail when the work branch's fix lands (change it then). |
| server/test/zz-audit/FD/recheck-no-proof.test.ts | 6 | 6 | 0 | CR10-001 and CR7-002 are static source checks; DOC-011 asserts only that a command is absent (section 4). |
| server/test/zz-audit/FD/CR4-009.test.ts | 1 | 1 | 0 | Makes and drops a local probe database `sila_production_fdprobe`; a real refusal test. |
| server/test/zz-audit/PS/functions.test.ts | 12 | 12 | 0 | |
| server/test/zz-audit/PS/G8-refusals.test.ts | 71 | 71 | 0 | Each code provoked as the party refused, the code and its reason in both languages asserted. |
| server/test/zz-audit/PS/CR11-002.test.ts | 3 | 3 | 0 | |
| server/test/zz-audit/PS/SCR-005-007-012.test.ts | 3 | 3 | 0 | SCR-005's block asserts the two labels' words only. |
| server/test/zz-audit/PS/SEC-A015-A026.test.ts | 3 | 3 | 0 | Runs `.github/zap-gate.py` on made reports; reads `ci.yml`. |
| server/test/zz-audit/PS/CR2-001.test.ts (database) | 1 | 1 | 0 | |
| server/test/zz-audit/PS/SEC-A016-A024.test.ts (database) | 3 | 3 | 0 | |
| server/test/zz-audit/PS/SEC-A017.test.ts (database) | 2 | 2 | 0 | |
| server/test/zz-audit/DT/DT-05.test.ts (database) | 1 | 0 | 1 | DT-05, open (the prompt): fails as RL says, `USD: the Bank's 309.5 fils: expected 0.309502 to be 0.3095`. |

Totals: 19 files, 182 tests, 181 passed, 1 failed (DT-05, an open finding's proof, as expected). None of these tests
passes whatever the code does: the weakest are the static ones named above (CR10-001, CR7-002, DOC-011's absence
check, SCR-005's labels, G9's scan), each of which would fail if the fixed code were undone.

Not run: the live suites and steps in `web/tests/e2e-live/audit/` (`fd-pages.cjs`, `PS-crawl.cjs`, `PS-functions.cjs`,
`PS-recheck.cjs`, `PS-strain.cjs`, `PS-06-shot.cjs` and the lead's `lead-*.cjs`): VF has no stand, and the prompt says
they need not be run.
