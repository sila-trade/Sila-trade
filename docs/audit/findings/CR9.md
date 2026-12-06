# Findings CR9: core code review, the regulation registry, the law registry, parties and the walk helpers (F2 method 1)

Scope: `web/src/lib/sila/regulation/*` (trigger, antidumping and circular left to others), `catalog.ts`, `library.ts`,
`parties.ts`, `kyb.ts`, `law.ts`, `connections.ts`, `workflow/messages.ts`, `combos.ts`, `sheet-props.ts`,
`text-props.ts`, then `legal-forms.ts`, `banks.ts`, `diligence.ts`, `review.ts`. File by file in
`docs/audit/matrices/F2-code-core-5.csv`.

Evidence: probe `zz-audit-CR9-probe.test.ts` (run on `release0` worktree, 9 tests passed, its log
`scratchpad/audit/CR9/probe-log.txt`) and scripts in the same folder (`hs-exist.ts`, `cites.mts`, `cites-static.mts`,
`links.mts`, `asks.mts`, `dump-req.ts`, outputs beside them). The probe was removed from the repository after the run;
its copy is in `scratchpad/audit/CR9/`.

Checked and clean (no finding):
1. Every HS code in `lists.ts`, in every requirement trigger and in every test group is a prefix of a line of
   `kw-tariff.json`; every 12-digit code is a line (`hs-exist.ts`: "all prefixes match").
2. 281 citations in 13 source files (and 237 reachable from the modules' exports) name a registered instrument and, for
   a full or partial instrument, a provision present in `web/public/law/<id>.json`; every such instrument has its
   file and every file an instrument (`cites-static.mts`, `cites.mts`: "no problem").
3. `BODY_BY_KGAC` covers every agency number the tariff uses (1 to 99).
4. Requirements sharing one checklist rule agree on owner, due, stand-in goods, modes, issuer, label and source
   (`asks.mts`: none differ).
5. Validators: LEI mod 97-10 (ISO 17442) accepts `5493001KJTIIGC8Y1R12`, `HWUPKR0MPOU8FGXBT394`, refuses a wrong check
   digit; BIC (ISO 9362) form; IBAN mod 97 and the 56 IBAN lengths; China's USCC check (GB 32100-2015). Probe P9.

Root cause of W1-002 (not a new finding): `research.ts:107` finds the bans a lift ends only in `st.measures`, the
measures already published. Bans read in the same load are in the local `decisions` list (and, after a first load,
in `st.regChanges` waiting for review), which the lift never looks at; the groups are also processed in file order,
not date order. Probe P1: one load of T1-024 and T1-008 gives `["RC-R-paaf-9-2019-DE"]` and skips T1-008
`nothing_to_lift`. Fix: resolve lifts against the decisions of the same load (and open research changes) in date
order, before `st.measures`.

---

## CR9-001 A lift of one code ends every code and every country of the ban it names

1. Where: `web/src/lib/sila/regulation/research.ts:106-111` (the lift's reading carries only `lifts: [m.ref]`, the
   references of the measures it overlaps, and `hs: []`); `web/src/lib/sila/actions.ts:7574-7581` (`liftBan` lifts
   every measure of the body whose `ref` is in `lifts`, whatever its code or country).
2. What happens: PAAF 240/2022 lifts the ban on German live cattle (0102) only. The ban it ends, customs circular
   9/2019 on German ruminants and camels, is published as three measures (0102, 0104, 010613). Approving the lift as
   read lifts all three: German sheep, goats and camels are no longer banned, and a German sheep file shows no ban.
   The same holds for any lift the reviewer records by hand: a circular naming several countries can only be lifted
   whole.
3. What should happen: a lift ends the ban on the codes and countries it names (PAAF 240/2022: "يرفع الحظر عن استيراد
   الابقار الحيه من المانيا"); the rest of 9/2019 stays in force (T1-024 status "in force").
4. Probe P1 output:
   `measures after the ban: ["0102/DE/in force","0104/DE/in force","010613/DE/in force"]`;
   `lift proposal: {"action":"lift","ref":"240/2022","lifts":["9/2019"],"hs":[],"countries":["DE"]}`;
   `measures after the cattle lift: ["0102/DE/lifted","0104/DE/lifted","010613/DE/lifted"]`;
   `German sheep file measures check: "none"`. Scope over the curated file (`lift-scope.out`): T1-008 is the one
   partial lift in T1 today.
5. Severity: high. A ban in force, the one kind of measure that blocks, is dropped by approving a correct lift as
   Sila reads it, and the reviewer sees "lifts 9/2019" with no codes, so can't see the overreach.
6. Fix: a lift carries the codes and countries it ends (from the record's `scope.hs` and `countries`); `liftBan` lifts
   only the measures under them (or splits a measure whose code is wider than the lift's), and says which stay.
7. Guarding test: `research-load.test.ts`: load T1-024 and T1-008, approve both; 0104 and 010613 from Germany stay in
   force, 0102 is lifted; `liftBan` with codes lifts only those.

## CR9-002 A ban whose country Sila doesn't know is read as a ban on every origin, and nothing is marked missing

1. Where: `web/src/lib/sila/regulation/research.ts:101` (countries not in `COUNTRY` dropped silently), `:133-135`
   (`missing` has no "countries"); `actions.ts:7529, 7538` (`publishBan`: no country makes one measure with no
   country, which applies to every origin).
2. What happens: a record naming "EU", "XK" or a misspelt code becomes a reading with `countries: []` and
   `missing: []`. Approved as read, the goods are banned from everywhere.
3. What should happen: a country Sila can't read is a gap the reviewer fills (`missing: ["countries"]`), and a ban
   read from research never stands without a country unless its record says it is on every origin.
4. Probe P2: `[{"id":"RC-R-paaf-9-2019-all","countries":[],"missing":[]},{"id":"RC-R-paaf-77-2019-all","countries":[],"missing":[]}]`.
   No curated record has such a country today (every T1 and T2 country is in `COUNTRY`).
5. Severity: medium (a wrong full ban on approval; the reviewer is the guard, and Sila tells them nothing is missing).
6. Fix: keep the unknown codes, add "countries" to `missing` when any is dropped or none is left, and refuse
   `publishBan` with no country for a change whose source is research.
7. Guarding test: `research-load.test.ts`: a record with countries ["EU"] reads `missing` containing "countries".

## CR9-003 The goods' origin rules read the file's first origin, not each supplier's: an Indian supplier is asked a GCC certificate of origin, and PAFN's certificate of origin with food isn't asked

1. Where: `web/src/lib/sila/engine.ts:117-119` (`factsOf`: one origin for the file, `s.origin.country`), read by every
   requirement trigger (`origin`, `country`, `shippedFrom`) and by `lawBars`; `web/src/lib/sila/actions.ts:384-392`
   (`addInvoice`: the next supplier's rows copy the first supplier's certificate of origin row, its rule and name).
2. What happens: a file opened with Najd Food Industries (Saudi dates) and Mumbai Spice Exports (Indian ground pepper,
   origin IN stated) asks Mumbai for a "GCC certificate of origin" (`O-COO-GCC:mumbai`) and never for PAFN's
   certificate of origin with food (`G-COO-FOOD`, PAFN Decision 5/2026, Customs Instruction 17/2026), which the same
   pepper from Mumbai alone gets. The same reading misses a per-line origin for the country rules (the boycott,
   Dutch beef's BSE statement, Somali charcoal) when a second supplier's goods carry it.
3. What should happen: origin rules apply per line (or per supplier), as the measures already do (`engine.ts:1456`
   `codesUnder` takes `l.origin || s.origin.country`); a supplier's certificate of origin is the one its own goods'
   origin calls for.
4. Probe P6:
   `Indian pepper alone: [..., "G-HEALTH:mumbai","G-COO-FOOD:mumbai","G-COA:mumbai"]`;
   `Saudi dates + Indian pepper: [..., "O-COO-GCC:najd", ..., "G-COA:mumbai","B-INV:mumbai","B-PL:mumbai","O-COO-GCC:mumbai","G-HEALTH:mumbai"]`;
   lines `["080410100000/SA","090422000000/IN"]`, file origin `{"country":"SA"}`.
5. Severity: medium (a wrong document asked of a supplier; a document the food authority asks is not asked).
6. Fix: `FileFacts` per line (the line's origin, else the file's), `linesMeeting` reading it; `addInvoice` picks the
   next supplier's certificate rule from its own origin (O-COO-GCC, O-COO-ARAB or none).
7. Guarding test: a two-supplier food file (SA and IN): the Indian supplier gets `G-COO-FOOD`, no `O-COO-GCC`.

## CR9-004 The ban on tobacco seeds fires on every seed for sowing

1. Where: `web/src/lib/sila/regulation/requirements.ts:271` (`tobacco-seeds`, `{ hs: ["120799", "1209"] }`, kind
   prohibition), shown by `engine.ts:1480-1533` (`lawBars`, the "conditions" check).
2. What happens: a file of tomato seeds (1209.91.10) shows "Tobacco seeds and seedlings may be imported only for
   scientific purposes (Anti-Smoking Law 15/1995, Art. 1)". All 22 lines of 1209 (sugar beet, alfalfa, clover, grass,
   flower, tomato, carrot, cucumber, lettuce seeds) carry it, and 1207.99's poppy, hemp and frankincense lines too.
3. What should happen: Law 15/1995 Art. 1 ("تحظر زراعة التبغ واستيراد بذوره وشجيراته إلا للأغراض العلمية") bars tobacco
   seed only; the condition belongs on the residual lines that can hold it (1209.99, and 1207.99.90 if tobacco seed
   is classed there), not on lines that name another seed.
4. Probe P4: `tomato seeds conditions: "Tobacco seeds and seedlings may be imported only for scientific purposes
   (Anti-Smoking Law 15/1995, Art. 1)."`; tariff lines under 1209 and 120799 listed in the run.
5. Severity: low (a warning, not a block, on every seed import: noise that teaches users to ignore the conditions).
6. Fix: narrow the trigger to the "other" lines (120999000000, and 120799900000 where tobacco seed falls), in
   `lists.ts` with the text that sets it.
7. Guarding test: `requirements` test: `tobacco-seeds` meets 120999000000 and not 120991100000.

## CR9-005 The permit-issuer check fails a genuine permit written with "&", "of", or a common Arabic spelling

1. Where: `web/src/lib/sila/law.ts:127-132` (`namesBody`: exact phrase after lower-casing and dropping punctuation;
   only ؤ to ئ folded), used by `engine.ts:2009-2025` (check `permit-issuer`: fail, back to its sender).
2. What happens: `namesBody` is false for "Public Authority for Agriculture Affairs & Fish Resources", "Public Authority
   of Agriculture Affairs and Fish Resources", "Public Authority for Food & Nutrition", "Environmental Public
   Authority", "Communication & Information Technology Regulatory Authority", "الهيئه العامه لشئون الزراعه والثروه
   السمكيه" (ة written ه), "الهيئة العامة للغذاء و التغذية". A PAAF permit, PAFN release, EPA approval or CITRA type
   approval whose issuer is read so fails "Permits issued by the body that issues them" and is sent back.
3. What should happen: the body is recognised under its usual spellings, as `review.ts:137` already does for company
   names (`&` read as "and"); Arabic folded for ة/ه, ى/ي, أ/إ/آ/ا and the separated و.
4. Probe P5: `paaf <- "Public Authority for Agriculture Affairs & Fish Resources": false`, `... of Agriculture ...:
   false`, `pafn <- "Public Authority for Food & Nutrition": false`, `epa <- "Environmental Public Authority": false`,
   `citra <- "Communication & Information Technology Regulatory Authority": false`, both Arabic variants false; the
   registry's own spellings true.
5. Severity: medium (a genuine permit refused by a fixed rule; principle 9: only a full prohibition blocks).
6. Fix: normalise `&` to "and", fold "of"/"for", Arabic letter variants and "و " before comparing; keep the body's
   known alternative names in `Body` (as `abbr` and `short`).
7. Guarding test: `permit-issuer` test with each spelling above passing, and "SGS Kuwait" still failing.

## CR9-006 The veterinary inspection of chilled meat is shown for frozen lamb, mutton and goat meat

1. Where: `web/src/lib/sila/regulation/lists.ts:17` (`CHILLED_MEAT` takes the whole heading 0204), read by
   `requirements.ts:185` (`pafn-veterinary`).
2. What happens: `meets(pafn-veterinary)` is true for 0204.30 (frozen lamb carcasses), 0204.41 to 0204.43 (frozen
   sheep) and 0204.50's frozen goat lines; frozen beef (0202) is rightly left out.
3. What should happen: PAFN Resolution 6/2023 Art. 31(12) names "ذبائح وقطع اللحوم المبردة ولحوم الدواجن والطيور":
   chilled carcasses and cuts (0204.10, 0204.21 to 0204.23, the fresh or chilled goat lines) and all poultry.
4. Probe P4: `on frozen lamb 020430000001: true`, `on frozen sheep cuts 020442000000: true`, `on frozen beef 020230:
   false`.
5. Severity: low.
6. Fix: `CHILLED_MEAT` = 0201, 020410, 020421, 020422, 020423, the fresh or chilled lines of 020450, and the poultry
   lines it has.
7. Guarding test: a lists test: 020430000001 not on `CHILLED_MEAT`, 020410000003 on it.

## CR9-007 Research records of one decision are merged across countries, and regions' Arabic is paired by position

1. Where: `web/src/lib/sila/regulation/research.ts:94` (the group key of a whole-country ban has no country),
   `:101-128` (codes and countries pooled; `regionsAr[i]` paired with `regionsEn[i]` across records).
2. What happens: two records of decision 500/2026, one banning German cattle (0102), one French poultry (0105), become
   one reading `{hs: ["0102","0105"], countries: ["DE","FR"]}`, whose approval bans French cattle and German poultry
   too, under the first record's product name. Two regional records, the first without Arabic, give "Brittany" the
   Arabic of the second record's "Landes".
3. What should happen: one reading per distinct scope (codes, country), or the codes kept per country; each region
   with its own record's Arabic.
4. Probe P3: `readings: [{"hs":["0102","0105"],"countries":["DE","FR"],"product":{"en":"cattle","ar":"أبقار"}}]`;
   `regions: [[{"en":"Brittany","ar":"لاند"},{"en":"Vendée","ar":"Vendée"},{"en":"Landes","ar":"Landes"}]]`. The
   curated files have no such group today (each shared reference has one scope; the T2 regional records carry no
   Arabic at all, W1-006).
5. Severity: low (latent: wrong bans or wrong Arabic on the next research file shaped so).
6. Fix: key groups by issuer, reference and scope; zip regions within each record.
7. Guarding test: `research-load.test.ts` with the two synthetic pairs above.

## CR9-008 Customs Instruction 92/2020 is recorded as amending Instruction 22/2025, five years later

1. Where: `web/src/lib/sila/law.ts:281` (`kgac-instr-92-2020`, issued 2020-07-07, `amends: ["kgac-instr-22-2025"]`),
   against `law.ts:265-266` (`kgac-instr-22-2025`, issued 2025-05-20, `amends: ["kgac-instr-92-2020"]`).
2. What happens: each names the other; the 2020 suspension "amends" the 2025 instruction that reinstated the duties.
3. What should happen: 22/2025 amends (ends the suspension of) 92/2020; 92/2020 amends the instruction whose duties it
   suspended, if any (its own note: Cabinet decision 851/2020 on tiles and cement), never 22/2025.
4. Script `links.mts` (output `links.out`): `kgac-instr-92-2020 (2020-07-07) amends kgac-instr-22-2025 (2025-05-20)
   <-- amender issued BEFORE the instrument it amends <-- and the target names it back (cycle)`.
5. Severity: low (no reader today, CR9-009).
6. Fix: drop `amends` from 92/2020 (or point it at the instrument it suspended).
7. Guarding test: `research-load.test.ts` (its link check): an instrument amends only instruments issued before it,
   and no two amend each other.

## CR9-009 The research's links in the law registry are read by nothing but a test

1. Where: `web/src/lib/sila/law.ts:190-193` (`relays`, `amends`) and `:210-213` (`decisionLaw`).
2. What happens: no module or screen calls `decisionLaw` or reads `relays` or `amends` (grep over `web/src` and
   `server/src`: only `law.ts` and `server/test/research-load.test.ts`). A measure recorded from MOCI 216/2026 doesn't
   link to its registered instrument, the instruction that relays it (Customs Instruction 18/2026) isn't shown beside
   it, and an amended instrument isn't marked by what amended it. Commit a19b447e says they were "connected".
3. What should happen: the measure's card names its instrument and the customs instruction relaying it; an instrument
   shows what amends or relays it; or the fields are dropped until a screen reads them.
4. Evidence: `grep -rn "decisionLaw\|relays\b\|amends\b" web/src server/src` returns only `law.ts` and unrelated words.
5. Severity: low (no wrong behaviour; a claimed integration with no effect).
6. Fix: read `decisionLaw(m.issuer ?? m.org, m.ref)` where a measure is shown (`measureBody`, the circulars page) and
   the relaying instruction from `relays`.
7. Guarding test: a measure from MOCI 216/2026 shows Customs Instruction 18/2026 on its card.

## CR9-010 The circular reader takes a clause number after "البند" or "item" as a tariff chapter

1. Where: `web/src/lib/sila/regulation/impact.ts:35` (`CUE` takes `بند`, `item` and 2-digit numbers) and `:49`.
2. What happens: "وفقاً للبند 12 من المادة 5 من القرار" gives chapter 12 (oil seeds); "item 10 of the decision" gives
   chapter 10 (cereals). The impact lists their lines, requirements and open files for the reviewer.
3. What should happen: a 2-digit number after a clause word is a chapter only where the text says chapter (الفصل) or
   the number is written as a code (02, 0207); "البند N من المادة" is a clause.
4. Probe P7: `codesIn: [["12"],["10"],["0207"]]`.
5. Severity: low (the reviewer decides; noise in the impact).
6. Fix: drop `بند`/`item` as cues for numbers under four digits, or skip a number followed by "من المادة".
7. Guarding test: `impact` test: the two sentences above give no code.

## CR9-011 The walks' message check counts every agency as part of every file

1. Where: `web/src/lib/sila/workflow/messages.ts:19` (`partOf`: `o.kind === "agency"` is true for any file).
2. What happens: a notice or e-mail to an agency whose goods aren't on the file passes the walks' "only to a company
   with a part in the file" check. On a furniture file (no agency line), `partOf` is true for PAFN and PAI.
3. What should happen: an agency is part of a file when the file's goods reach it (its desk numbers on a line,
   `law.ts` DESKS, or a request it was sent), as the comment above the function says.
4. Probe P8: `agencies on a furniture file (no agency line): ["pafn:true","pai:true"]`.
5. Severity: low (a test oracle too wide; agencies are switched off today, so it matters once `agenciesAct` is on).
6. Fix: test the file's lines against the agency's numbers (`numbersOf`) or its requests.
7. Guarding test: `messageProblems` on a furniture file flags a notice to PAFN.
