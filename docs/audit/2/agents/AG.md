# AG: agencies and customs (second audit)

Agent AG, area 5 of `docs/audit/PROMPT-AUDIT-2.md` §6: each agency desk in preview and acting (`AGENCY_DESKS`, env.ts
`deskOn` / `deskActs` / `deskPreview`), and the customs desk at each post.

- **Commit audited:** branch `sila-redesign`, `7f1b7a95` (checkout `/home/user/wt`, head `2006f416` adds only the prompt).
- **Stand:** core tests (no database) and one database test on `sila_test_ag`; no server of AG's own (§3: none), so no
  screenshot is taken here: each card names the screen and the data the page draws, for UI's stand.
- **Proofs:** `server/test/zz-audit/AG/AG-01.test.ts` … `AG-06.test.ts`, each failing on `7f1b7a95` for the reason its
  card gives (`cd server && npx vitest run test/zz-audit/AG/`; AG-04 needs
  `TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_ag`). Keycloak was not touched.
- **Started from:** M3 (agency procedures), M2 (customs procedures), F1 (customs and agency rows), the first audit's
  register, OWNER-DECISIONS (OD-22, OD-56, OD-89) and OWNER-ANSWERS.

**Findings: 6.** High 1 (AG-01), medium 4 (AG-02 to AG-05), low 1 (AG-06). Two findings of the first audit in this area
are still open on this commit (CR8-003, CR12-011: listed at the end, not carded again).

---

## AG-01 PAFN's desk reads a ban the goods may be excepted from as a ban outright: "Not admitted: re-exported", no plan to make

| Field | |
|---|---|
| **ID** | AG-01 |
| **Severity** | High |
| **Section** | Agencies and customs |
| **Title** | PAFN's desk tells its officer that goods a ban excepts (or a regional ban may not reach) are not admitted, and offers no plan |
| **Where** | Agency (PAFN) → file → Review → "Arrival plan" (`AgencyReview`, preview) and the plan step's form (`PlanForm`, acting); Documents → "Goods not under a precautionary measure" |
| **What it's about** | A ban recorded on Sila from a body's circular may carry an exception (KGAC Instruction 44/2025 on poultry from Spain, applied by PAFN, excepts products heat-treated at 70 °C, as Sila's research record `T3-ES` holds it: HS 0207, 1602.31–.39, `except_hs` 1602), or reach only some regions or goods meeting a condition. PAFN prevents the entry of food banned by the competent bodies' decisions (Resolution 6/2023 Art. 58), as those decisions read, exceptions included. |
| **What's wrong** | Sila's trade-side check reads such a measure correctly: `engine.ts wholeBan` is false when every code is under the exception, so the file gets "Conditions the law sets on these goods" (warn) and no "No ban" failure. PAFN's desk reads the same measure as a whole ban: `agency.ts pafnChecks` takes `ms.find(m => m.action === "ban")` and fails its check "Goods not under a precautionary measure"; `pafnFacts` (`ban:` the same find) makes `STEPS["pafn-ban"]` return a call with no path and `required` "Not admitted: the consignment is re-exported"; `PlanForm` then shows only `NoEntry` (agency.tsx:245) and no plan can be made. Proof: a file of prepared chicken 1602.32.10.00.00 from Spain under that measure: trade check `conditions` = warn, `measures` absent; PAFN check `measure` = **fail**; `suggestPath(...).path` = **undefined**. The same `find` ignores regions and conditions for every desk (`STEPS.ban`, agency.ts:700). |
| **What it threatens** | PAFN's officer reads, on Sila, that goods the circular lets in are to be re-exported; on a desk that acts it cannot record any plan for them. The decision is PAFN's, in its own system, but a desk aid stating the wrong rule may lead to goods held or refused; the importer, reading PAFN's side, sees no plan. |
| **How it should be** | The desk reads a measure as the trade's check does: a ban the goods can't be excepted from (`wholeBan` true) fails and has no plan; a ban with an exception, regions or a condition the file doesn't settle is a warning naming the exception, and the plan the rules give otherwise stands (sampling, the inspection), with the measure shown as a reason. |
| **The fix** | In `web/src/lib/sila/agency.ts`: in `pafnChecks` (line 462) take `const ban = ms.find((m) => m.action === "ban" && wholeBan(st, s, m))`, and state `warn` with the measure text when only a partial ban is in force; in `pafnFacts` (line 804) `ban: ms.find((m) => m.action === "ban" && wholeBan(st, s, m))`; in `STEPS.ban` (line 700) the same condition. Import `wholeBan` from `./engine`. A partial ban goes into the call's `triggers` as a reason, not as the plan. |
| **The test** | `server/test/zz-audit/AG/AG-01.test.ts`: under the ES poultry measure with `exceptOn: ["1602"]`, a 1602.32 file: PAFN's `measure` check is not `fail` and `suggestPath(...).path` is defined (while the trade's `conditions` check stays `warn`). Add a case with a whole ban (0207 chicken) that still fails and has no path. |
| **Basis** | PAFN Resolution 6/2023 Art. 58 (Arabic text in Sila's corpus, `web/public/law/pafn-res-6-2023.json`, gazetted, in force 1 Sep 2023); KGAC Instruction 44/2025 as recorded in `research/kuwait/T3-pafn-food-bans-2018-2026.json` (grade Text, checked 13 Nov 2026; the instruction itself was not re-read by AG); Sila's own rule `engine.ts wholeBan`. |
| **How checked** | Core test, seed `2026-10-01`, `AGENCY_DESKS pafn=preview`; `publishBan` by Sila's reviewer, `createShipment` for 1602.32.10.00.00 from ES. |
| **Confidence** | Checked (code and test). The legal exception's wording is as Sila's record holds it. |
| **For the developer** | `web/src/lib/sila/agency.ts:461-465` (pafnChecks measure), `:700` (STEPS.ban), `:718` (STEPS["pafn-ban"]), `:804` (pafnFacts); `web/src/components/sila/agency.tsx:245` (PlanForm NoEntry); compare `web/src/lib/sila/engine.ts:1476-1534`. |
| **Screenshot** | None from AG (no stand). On a stand: PAFN seat → `/agency/file/?id=<file>` → Review, the red "Not admitted" box. |

---

## AG-02 The Ministry of Health's desk closes its samples and results once it records the release to the licensed warehouse

| Field | |
|---|---|
| **ID** | AG-02 |
| **Severity** | Medium |
| **Section** | Agencies and customs |
| **Title** | After the release to the licensed warehouse, the Ministry of Health's desk can no longer record the samples its permission to circulate rests on |
| **Where** | Agency (Ministry of Health, acting) → file → Review → Steps (Inspection, Samples, Laboratory results, Plan); the desk's row |
| **What it's about** | The Ministry of Health releases medicines to the importer's licensed warehouse, then examines samples and gives the permission to circulate (Sila's desk record, `desk.ts DESK.moh`: `released` "Released to the licensed warehouse", `final: false`; `circulation` final; plan "Release to the licensed warehouse; samples examined for the permission to circulate"). |
| **What's wrong** | `agency-page.ts agencyStepList` computes `before = agencyDecides(s, org.id) && !released` without the state, so `procedure.ts agencyDecides` calls `finalFor(undefined, "released")`, which falls back to `finalOutcome("released") = true`. Once the desk records the warehouse release, `before` and `open` are false: Inspection, Samples and Laboratory results turn `skipped` ("Not recorded here") with no form, and the plan reads "Not planned before the declaration" though nothing was filed. The commands still accept a sample (`canRecordSamples`); only the page shuts. Same call at `agency-page.ts:145` (the row hides document problems) and `agency-words.ts:97`. Proof: penicillin 3004.10.00.00.01, MOH acting, plan `sample`, outcome `released` ref `MOH-WH-26-0101`: samples step `current` before, `skipped` after. |
| **What it threatens** | Once a desk for the Ministry of Health acts, the step its permission to circulate depends on can't be recorded on Sila; the file reads as finished work while the goods are held in the warehouse. |
| **How it should be** | An interim outcome (one its desk marks `final: false`) leaves the steps that follow it open: the samples and results forms stay, and the plan keeps its status. |
| **The fix** | Pass the state: `agencyDecides(s, org.id, st)` in `agency-page.ts:44`, `agency-page.ts:145` and `agency-words.ts:97`; make `st` a required parameter of `procedure.ts agencyDecides` so no caller can omit it. |
| **The test** | `server/test/zz-audit/AG/AG-02.test.ts`: after `recordOutcome(..., "released", ...)` by the MOH desk, `agencyStepList(...)` has `samples.state !== "skipped"`, `samples.form === true`, and the plan's status isn't "Not planned before the declaration". |
| **Basis** | Ministry of Health Resolution 340/2025 Art. 4 as Sila's desk cites it (`desk.ts`, `moh-340-2025`); the desk's own record `final: false`. AG did not re-read the resolution: the defect stands on Sila's own model. |
| **How checked** | Core test, seed, `AGENCY_DESKS moh=act`, MOH added by `addOrg` with one inspector. |
| **Confidence** | Checked. |
| **For the developer** | `web/src/lib/sila/agency-page.ts:44`, `:145`; `web/src/lib/sila/agency-words.ts:97`; `web/src/lib/sila/procedure.ts:470-473`. |
| **Screenshot** | None from AG. On a stand with `AGENCY_DESKS=moh=act`: MOH seat → the file → Steps after "Released to the licensed warehouse". |

---

## AG-03 An agency's "documents checked" mark survives a corrected certificate it read

| Field | |
|---|---|
| **ID** | AG-03 |
| **Severity** | Medium |
| **Section** | Agencies and customs |
| **Title** | PAFN's "checked" stays on the file after the supplier replaces the health certificate PAFN checked |
| **Where** | Agency (PAFN, acting) → desk tabs and file steps ("Documents checked"); Importer and broker → file → Customs → the agencies' card ("checked the documents") |
| **What it's about** | An agency on Sila marks the documents checked before arrival; the mark is to come off when a document it was made on is corrected (audit M7-C-07, given as fixed under OD-22; customs' review does the same, DOC-002, CR8-002). |
| **What's wrong** | `submitDocument` clears marks only through `reviewLapsed`, and only when the new document `changesIt` (a sheet document or one customs uses: actions.ts:1474, 1694-1695). With PAFN's desk on Sila the health certificate is PAFN's, not customs' (`gov.ts forTheAgencies`), so a version 2 health certificate leaves `s.agencies.pafn.checked` in place. The fix tested only the invoice (`agency-desks.test.ts`). Proof: SF-26-0389, PAFN acting, `markAgencyChecked`, then the supplier sends a new health certificate (version 2): `checked` still `{ by: "p-dana", … }`, and the importer's view still carries it. |
| **What it threatens** | The importer, its broker and PAFN read that PAFN checked the documents when the certificate it checked has been replaced; the new one may go unchecked before arrival, and a certificate fault found at the border is a ground to hold the consignment (Res. 6/2023 Art. 54). |
| **How it should be** | A new version of any document the agency reads (its desk's `reads`: the invoice, the packing list, its certificates and own documents) takes that agency's checked mark off, and the file returns to its "to check" tab. |
| **The fix** | In `web/src/lib/sila/actions.ts` `submitDocument`, after line 1695: `if (doc.version > 1) for (const [o, side] of Object.entries(s.agencies ?? {})) if (st.orgs[o] && agencyScope(st.orgs[o])?.reads.concat(["INV", "PL"]).includes(type)) delete side.checked;` (keep `reviewLapsed` for customs). |
| **The test** | `server/test/zz-audit/AG/AG-03.test.ts`: after a version 2 health certificate on SF-26-0389, `agencies.pafn.checked` is undefined, in the file and in the importer's view. |
| **Basis** | First audit M7-C-07 (DOC unknowns 4) and OD-22 ("CR7-008, CR8 own 4, M7-C-07 and RUN-010 fixed"); PAFN Resolution 6/2023 Art. 19, 54.2-54.5 (the certificate checks). Reopens M7-C-07. |
| **How checked** | Core test, seed `SF-26-0389`, `AGENCY_DESKS pafn=act`. |
| **Confidence** | Checked. |
| **For the developer** | `web/src/lib/sila/actions.ts:1474`, `:1694-1695`, `:656-663`; `web/src/lib/sila/gov.ts` `forTheAgencies`. |
| **Screenshot** | None from AG. On a stand: PAFN seat → file → Steps "Documents checked" after the supplier's new certificate. |

---

## AG-04 A desk moved from preview to acting reads, and counts, files nobody sent it

| Field | |
|---|---|
| **ID** | AG-04 |
| **Severity** | Medium |
| **Section** | Agencies and customs |
| **Title** | PAFN's acting desk keeps every file it saw in preview, though no importer sent it any |
| **Where** | Server: the agency desk's state and post counts (`/api/state`, the location picker); Agency (PAFN) → desk, look-up, file pages |
| **What it's about** | In preview a desk sees every file customs has whose goods are its own; acting, a file reaches it only once the importer (or its broker, by consent) sends it the documents it uses (`policy.ts atAgency`; "consent alone puts nothing on a government desk"). The server keeps the desks a file reaches in the column `agency_orgs`, which scopes what each desk reads. Audit R8 and OD-22 set the path: a desk in preview, then acting on an agency's written agreement. |
| **What's wrong** | `agency_orgs` is written when a file is saved. On start the server rewrites it only while some desk is in preview (`ops/columns.ts fillPreviewDesks`: `if (!agencyPreview()) return 0`). Outside the sandbox (`AGENCY_PREVIEW` off), moving PAFN from `pafn=preview` to `pafn=act` leaves the preview's entries: the acting desk reads them. Proof (database `sila_test_ag`, demo scenario): in preview PAFN reads SF-26-0389 and SF-26-0398; restarted with `pafn=act`, `fillPreviewDesks` writes nothing and PAFN still reads both, with `customs.agencies` empty on each (nothing was sent to PAFN), and its post counts include them (`agencies_live`). |
| **What it threatens** | The importer's file data (goods, lines, parties, history) stays open to a body the file never reached, against the rule that sending is what puts a file on a desk; the desk's counts are wrong. On Test (sandbox) the rewrite runs and hides the defect. |
| **How it should be** | Every start rewrites `agency_orgs` and `agencies_live` for the shared, live files whenever the computed value differs, whatever the preview setting: a desk then reads exactly the files the rules give it. |
| **The fix** | `server/src/ops/columns.ts fillPreviewDesks`: drop the `if (!agencyPreview()) return 0;` guard (the loop already writes only rows that differ), and rename it `fillAgencyDesks`; `server/src/main.ts:109-112` calls it on every start. |
| **The test** | `server/test/zz-audit/AG/AG-04.test.ts` (database): after `pafn=preview` → `pafn=act` and the start's fill, PAFN's projection holds no file whose `customs.agencies` lacks `pafn`, and `postCounts` sums to 0. |
| **Basis** | `policy.ts atAgency` and its comment; owner's order of 29 November and OD-22 (desks one at a time, preview then act). |
| **How checked** | Database test on `sila_test_ag` (`freshDb`, `loadScenario(demo)` with no password: no Keycloak account made), `projection`, `postCounts`. |
| **Confidence** | Checked. |
| **For the developer** | `server/src/ops/columns.ts:28-43`; `server/src/main.ts:109-112`; `server/src/core/rows.ts:28-33`; `server/src/core/projection.ts` `scopeOf` (agency: `$1 = any(agency_orgs)`). |
| **Screenshot** | None (server). |

---

## AG-05 Once PAFN's desk acts, the importer and broker lose PAFN's sampling line until PAFN plans, and on files not sent to customs for good

| Field | |
|---|---|
| **ID** | AG-05 |
| **Severity** | Medium |
| **Section** | Agencies and customs |
| **Title** | With PAFN acting, a first import of beef carries no word that PAFN samples it and holds the food |
| **Where** | Importer and broker → file → Customs → the agencies' card |
| **What it's about** | OD-56 (decided by the audit, OWNER-ANSWERS): the importer and its broker read PAFN's sampling line ("PAFN takes samples from this shipment and holds the food until the results"), since they act on it (cold storage, the time the goods wait). |
| **What's wrong** | The line comes from `conformity.ts testsOwed`, which skips every body whose desk is on Sila (`if (deskOn(id)) continue`, line 264); the agencies' card then shows that body's own side only on a file at customs (`agency.tsx:620`: `if (!atCustoms(s) …) return null`), and until it plans, only "Not planned yet". Proof: a beef file (0201.10.00.00.01, India, first import) not sent to customs: with no desk on Sila the importer reads the line; with `pafn=act` `testsOwed` is empty and the card returns nothing. |
| **What it threatens** | The importer and broker may not arrange the hold and storage the sampling needs before arrival, so the goods may wait longer at the port; the switch to an acting desk removes information the owner decided they get. |
| **How it should be** | Until the acting desk has planned on the file (or where the file hasn't reached it), the importer and broker read the line the rules give, as before; once the desk plans, its plan replaces it. |
| **The fix** | `web/src/lib/sila/conformity.ts testsOwed(st, s)`: skip a body with its desk on Sila only when the file's side for it has a plan: `if (deskOn(id) && Object.entries(s.agencies ?? {}).some(([o, x]) => authority(st.orgs[o] ?? { id: o }) === id && !!x.plan)) continue;`; in `web/src/components/sila/agency.tsx` `AgenciesCard`, show `tests` when `!atCustoms(s)` instead of returning null. |
| **The test** | `server/test/zz-audit/AG/AG-05.test.ts`: with `pafn=act`, the unshared beef file's `testsOwed` includes the PAFN sampling line. |
| **Basis** | OD-56 (OWNER-DECISIONS §8, OWNER-ANSWERS "Decided by the audit" 12); PAFN Resolution 6/2023 Art. 6, 34, 49 (high risk on first import: samples, held until the results). |
| **How checked** | Core test, seed, with and without `AGENCY_DESKS pafn=act`. |
| **Confidence** | Checked for the data; the card's gate read from `agency.tsx:620` (a React component, not run). |
| **For the developer** | `web/src/lib/sila/conformity.ts:264`; `web/src/components/sila/agency.tsx:613-620`; `web/src/lib/sila/own-page.ts:80`. |
| **Screenshot** | None from AG. On a stand with `pafn=act`: importer → a new beef file → Customs tab: no agencies card. |

---

## AG-06 A head of one post removes the pre-arrival desk's officers

| Field | |
|---|---|
| **ID** | AG-06 |
| **Severity** | Low |
| **Section** | Agencies and customs |
| **Title** | The head of Shuwaikh customs takes away the access of an officer of the pre-arrival desk for all posts |
| **Where** | Customs head → Account → Officers and access → Remove |
| **What it's about** | Heads of post manage their post's officers; the pre-arrival desk works across every post, its people at no post (seed: Noura Al-Mutairi, "Officer · Pre-arrival desk, all posts"; a no-post head adds officers at no post, `addMember`). |
| **What's wrong** | `removeMember` says "A head of post removes officers of that post only", but allows `p.post === by.post \|\| !p.post` (actions.ts:6475), taking every officer at no post for "who joined from a link". Proof: `removeMember` by p-fahad (head, Shuwaikh) on p-noura: `ok`, `left` set. |
| **What it threatens** | A head of one post may cut off the national pre-arrival desk's officers, whom another head manages; the desk stops working for them until re-added. |
| **How it should be** | A head removes officers of its own post; officers at no post are removed by a head at no post (the pre-arrival desk's), or by Sila. |
| **The fix** | `web/src/lib/sila/actions.ts removeMember` line 6475: `need(ws !== "customs" \|\| ((p.post ? p.post === by.post : !by.post) && !p.admin), …)`; mark people who joined from a link (`decideJoin` sets e.g. `joined: true`) if heads of post are to remove those too. |
| **The test** | `server/test/zz-audit/AG/AG-06.test.ts`: `removeMember(p-fahad, p-noura)` is refused and `p-noura.left` stays unset. |
| **Basis** | The code's own rule (docstring at actions.ts:6466) and the seed's roles; the owner's 1 November rule on joins (every officer invites, a head approves) doesn't cover removal across posts. |
| **How checked** | Core test, seed. |
| **Confidence** | Checked for the behaviour; medium on intent (the comment names only people who joined from a link). |
| **For the developer** | `web/src/lib/sila/actions.ts:6466-6477`. |
| **Screenshot** | None from AG. |

---

## The first audit's findings in this area, on 7f1b7a95

| ID | State | How checked |
|---|---|---|
| CR8-003 (low) | **Still open.** `markReviewed` (actions.ts:7294) has no arrival or declaration check; SF-26-0398, arrived 03:00, marked reviewed at 09:00; `brief.ts:84` counts it. | Probe, seed `2026-10-01T09:00` |
| CR12-011 (low) | **Still open** by code: `answerQuestion` (actions.ts:6971) has no cancelled check (`replyQuestion` neither; `askQuestion` has one). | Code |
| CR8-002, DOC-002 | Fixed: `reviewLapsed` clears customs' mark on a changed source (`declaration-changes.test.ts` passes). | Existing test |
| M7-C-07 | Fixed for the invoice only: **reopened by AG-03**. | AG-03 |
| RUN-010 | Fixed: `agenciesLeft` takes the file off the desk and tells it (`agency-goods-change.test.ts` passes). | Existing test |
| CR7-008 | Fixed: `planAgency` refuses a booking with no place (`agency-preview.test.ts`). | Existing test |
| CR9-001 | Fixed: `liftBan` lifts only the codes, countries and regions named, and keeps the rest. | Code |
| CR3-004, RUN-009 | Fixed by code: the look-up says a failed look-up, and reads numbers through `paperNumber`. | Code |
| SEC-A017 | Fixed: `/api/verify` gives the signer only to a party on the file, customs or an agency. | Code |
| AGT-001 | Fixed (OD-62): `paiChecks` drops the KTIR checks where the file asks none. | Code |

## Good things that hold

- Preview is view only and silent: every desk act (check, plan, sample, results, outcome, question, documents, backstop)
  is refused with `view_only`, and the trade's views, notices and e-mails are identical with the preview on or off
  (`agency-preview.test.ts`, 14 agency and customs core test files passing on this commit).
- One desk acting, another in preview, a third shut, by the body whatever its company id (`agency-desks.test.ts`); the
  importer reads only the acting desk's side (`view.ts onSilaSides`); a desk's steps in preview stay on its desk.
- An agency's outcome needs its system's reference (`no_reference`), can't be overwritten once final, and is recorded
  past "not arrived / not filed" only as a went-ahead the file keeps (`outcomeBlockers`, ADR 0018).
- Samples only under a sampling plan, by the agency's own people, never dated ahead; results only for the tests the
  goods are checked for, dated on or after the sample; a quarantine's end on or after its start.
- Each body reads only its own questions; customs' review mark comes off when what the declaration is made from changes;
  the integrity brief is kept once per post and month, read only by heads (of the post, or with no post) and Sila.
- Bans are recorded only by Sila's reviewer from a body's circular with its reference; a lift ends only what it names.

### By agency

| Agency (body) | What its desk does on 7f1b7a95 | Right or wrong | Findings |
|---|---|---|---|
| PAFN (pafn) | Reads the invoice, packing list, health, halal, phyto, origin; checks Res. 6/2023 Art. 15, 19, 54 (batches, cover, verification, dates, halal dates, shelf life, measures); risk path Art. 1, 6, 32, 34; booking, samples, results, outcomes with reference; acts end to end (`pafn-desk-run.test.ts`) | Right, but a partial ban reads as whole; a corrected certificate keeps "checked"; its line to the importer goes once it acts | AG-01, AG-03, AG-04, AG-05 |
| PAI / KUCAS (pai) | TIR from an approved body, cover, TER validity (2 or 3 years), G-mark, inspected before shipping; none where no report is asked (Group III) | Right in what was checked | — |
| PAAF (paaf) | Live animals to quarantine, germplasm sampled, quarantine end date, treatment, outcomes | Right in what was checked; ban step shares AG-01's cause | AG-01 |
| Ministry of Health (moh) | Invoice batches and dates, certificate of analysis per batch, the agent's undertaking; warehouse release then permission to circulate | Wrong after the warehouse release | AG-02 (and AG-01's cause in `STEPS.ban`) |
| EPA (epa), CITRA (citra) | Desk records with in-force checks and released/refused outcomes | Not exercised beyond the shared model | — |
| Customs (kgac) | Every officer sees every file that reached customs, by post; review mark (lapses on change, undone same day); questions and document requests to the importer's side; integrity brief; look-up; heads set the post's notice | Right, but review after arrival (CR8-003) and cross-post removal | AG-06; CR8-003, CR12-011 open |
