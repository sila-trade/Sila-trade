# The research's integration, checked (PROMPT §2a)

Agent W1, 6 December 2026, on `audit/completion-2026-12-06` (d14ee94d). Source: Fawaz's handback
`sila-kuwait-research-2026-12-05/` (657 records, T1 to T13). Plan: `docs/audit/RESEARCH-INTEGRATION.md`. Probes and
outputs: the session scratchpad's `W1/` folder (`zz-audit-W1-probe.test.ts`, `probe.json`, `curate/`). Findings:
`findings/W1.md`.

## 1. Each record landed where the plan says, or has a stated reason

| Task | Records | Plan | Where it is on `release0` | Verdict |
|---|---|---|---|---|
| T1 PAAF bans | 97 | Loader, then the reviewer | `research/kuwait/T1-paaf-live-animals.json` (72 records: 42 bans, 30 lifts), loads as 39 changes. Of the 97 originals, 28 are left out: 15 not decisions (11 country checks, a procedure, a condition, 2 "not found"), 8 lifts and 2 bans marked "amended", and 3 rows (T1-072, T1-079, T1-080) replaced by records of their still-banned countries | Landed, with W1-002 to W1-005 |
| T2 food bans | 37 | Loader, then the reviewer; add 2161 to 2167/2025 | `T2-moci-poultry-2026-march.json` (216 and 217/2026, 25 areas; lifts 139, 140); 138 to 143 were already curated by hand (`T2-moci-poultry-2026.json`); 5 records not decisions | Landed; 2161 to 2167/2025 not added (W1-007); areas without Arabic (W1-006) |
| T3 trade remedies | 20 | `antidumping.ts` | Two GCC measures with no Kuwaiti instruction marked (`noInstruction`, `antidumping.ts:150,160`), cement kept at 67.5% | Landed |
| T4 prohibited and restricted | 283 | Not loaded; a worklist for the reviewer | No worklist anywhere under `docs/` | Not landed (W1-007) |
| T5 halal | 7 | Accreditation wording | `requirements.ts:163,166` (GCC Accreditation Center plus one Gulf state); attestation not asked (owner) | Landed |
| T6 certificates | 10 | Dutch beef's BSE condition; WOAH bovine exception | `requirements.ts:156-159` (143/2025); 2165/2025 registered, not connected (stated: no BSE ban recorded yet) | Landed, reason stated |
| T7 tests | 9 | Mark PAFN's risk classes official (Res. 6/2023 Art. 1), the rest inferred | `regulation/tests.ts` has no "official" or "inferred" marking (`grep -i` 0) | Not landed, no stated reason (unknowns: whether the plan dropped it) |
| T8 agencies | 6 | MOH release on 26/2026's 53 lines; tyres | `lists.ts:118-121` `MOH_OH_RELEASE`: 53 codes, all in the tariff (T8-001's 53); tyres settled as optional (REGULATORY-GAPS) | Landed. 8 tariff lines of 2404.91, .92, .99 are outside the list, as customs' list has it |
| T9 origin | 7 | PAFN's certificate of origin for food; Jordan's e-certificates | G-COO-FOOD (`requirements.ts:155`); nothing on Jordan's electronic certificates (`grep -i jordan` with "certif" in `regulation/` and `engine.ts`: 0) | Food: landed. Jordan: not landed, no stated reason |
| T10 declaration form | 72 | Box numbers | `declaration-form.ts` `FORM_BOXES`: 65 boxes, the same as T10's 65; the 5 unnumbered records are the unpublished code lists (`NOT_ON_SHEET`, "unknown") | Landed |
| T11 tariff lines | 28 | 37 lines added, 6 marked | 37 codes of `kgac-search-en.tsv` all in `kw-tariff.json`; 9 in `unlisted` | Landed (9 marked, the plan said 6) |
| T12 laws | 6 | The watcher's pages | All six point at the Gazette (`kuwaitalyawm.media.gov.kw`); `sources.ts` names it 0 times | Not landed; the plan's reason ("waits on Kuwait hosting or a subscriber copy") covers reading it, not registering it (W1-007) |
| T13 broker questions | 75 | Nothing loads; the open list | Not asked (SUMMARY.md); to BROKER-QUESTIONS.md (wave) | Reason stated |
| November chains | 27 (21 poultry, 6 red meat) | Load with T1 and T2 after checking Test | No file, no measure (Madagascar 57/2021 nowhere in code or curated files) | Not landed (W1-007) |

## 2. The curated files against their sources

1. The three source files in `research/kuwait/source-2026-12-05/` are byte-identical to the handback's (`cmp`).
2. `scripts/research/kuwait-curate.mjs`, run on a copy in `W1/curate/`, reproduces both curated files byte for byte.
3. Sample: every one of the 42 curated bans (above the 20 asked) set beside its record's Arabic subject line (`text_ar`):
   countries, codes, goods, hazard, area, exception. What matches: the countries named and those a later decision lifted
   (Slovenia and Bulgaria out of T1-081; Romania out of T1-083, banned again by 189/2018; Jordan out of T1-079; camels out
   of Iraq's T1-080), California only (T1-071), Venky's in Pune (T1-041), camels excepted for Libya (T1-045, T1-046),
   camels included for Sudan (T1-059) and Germany (T1-024), all live animals for Tunisia's West Nile ban (T1-066). What
   doesn't:
   - the codes of "all kinds of live birds" are 0105 only, poultry (W1-004; proved: parrots from Germany pass);
   - 11 hazards say "highly pathogenic" where the line says only "انفلونزا الطيور", and "بيض التفقيس" stands for
     customs' "بيض التفريخ" in every bird record (W1-005);
   - 23 bans carry a customs circular's number and 12 a 2012 list row as PAAF's reference (W1-003);
   - T1-072's line reads "إعادة الحظر مرة ثانية على السودان وأوغندا - رفع الحظر عن السودان" (the ban re-imposed on
     Sudan and Uganda, then lifted for Sudan), while the curation takes Uganda out as lifted in 2007: to verify
     (unknowns);
   - T1-074, T1-075 and T1-081 ban the birds "ومخلفاتها" (and their waste); no code covers it.
4. MOCI's March decisions: 13 UK and 12 French area records, the codes, goods and exception as February's 138 to 143;
   every area in English only (W1-006). The lifts 139 (eight US counties) and 140 (New Zealand's snails) find no ban on
   Sila and are skipped, as the test expects.

## 3. The reviewer's load, run through the core

Probe `W1/zz-audit-W1-probe.test.ts` ("the research's curated files through the reviewer's load"), on the seed of 6
December 2026, output `W1/probe.json`:

1. `loadResearch` with T1: 39 changes, 33 records skipped as nothing to lift; T2 March: 2 changes
   (`RC-R-moci-216-2026-GB`, `RC-R-moci-217-2026-FR`), 2 skipped; T2 February: 4 changes. 45 changes wait.
2. A ban read from its text, approved: PAAF 2241/2021, live birds from Portugal (Text, Customs Instruction 20/2022),
   with the decision's day given by the reviewer (the record has none). On a file of fowls (010511000000) from Portugal,
   before the approval no measure; after it the `measures` check reads `fail`, `ban: true`: "PAAF 2241/2021: imports of
   live birds, hatching eggs and day-old chicks from Portugal are suspended (highly pathogenic avian influenza)." It
   blocks.
3. A ban from the 2012 list, approved: Djibouti, all live animals (list 3.2 item 127), the day and hazard given by the
   reviewer. On a file of horses (010121100001) from Djibouti: no `measures` failure; the `conditions` check reads
   `warn`: "PAAF 127: imports of all live animals from Djibouti are suspended (not stated). Known from customs' 2012 list
   of prohibited imports, and no later circular lifts it. ... check with PAAF before shipping." It flags. The
   reference "PAAF 127" is the list's row (W1-003).
4. A new file of Portuguese fowls after the full ban still opens (the ban fails its check and holds the broker); only
   the tariff's prohibitions refuse a file at opening. As designed; noted for M13.
5. Every ban approved as read, then T1 loaded again: one change, the lift of German cattle by 240/2022 ending 9/2019 on
   0102. On the first load that ban was offered with cattle in it (W1-002).

## 4. Nothing left without a place

Not placed and not explained: T7's official risk classes, T9's Jordanian electronic certificates, T4's worklist, T12's
Gazette source, MOCI 2161 to 2167/2025, and the November chains (W1-007; T7 and T9 to unknowns). Everything else has a
place or a stated reason.
