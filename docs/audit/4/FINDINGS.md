# The fourth audit: findings for the developers

Audited commit `4ec21b59` (`sila-redesign`, 12 December 2026). In the order to fix them. Each is fixed at its rule; the guard, where one is named, holds the rule over every case (the owner, 11 December: no test of one example). Reproductions are in `docs/audit/4/repro/`, outside every suite.

## 1. FD-01 (High) On a file into the airport under one multimodal bill of lading, paid by documentary collection or credit, the forwarder's agent can issue the delivery order while the bank still holds the original bill

- **Verifier:** corrected: What it threatens "may"; Basis: Maritime Law Art. 185(1) and Montreal Art. 13(1) read
- **Reopens:** OO-07, OO-08
- **Steps to reproduce:** Importer opens a file: Air, CPT, Documentary collection (D/P), Multimodal bill of lading. Then the agent's delivery order item on the file.. `cd server && npx vitest run test/zz-audit4/FD/FD-do-multimodal.test.ts` (fails as shown). The opening's text walked on the stand (`repro/FD/walk-carriage.cjs`).
- **What's wrong:** `web/src/lib/sila/procedure.ts:76` `billAtBank` returns no blocker unless `s.mode === "sea"` and the bill is paper. A multimodal bill into the airport has `mode: "air"`, so the delivery order's submit blockers (`procedure.ts:201`) never include `bill_at_bank`. Repro on seeded files opened under cad: by sea (SF-26-0417) blockers `do_before_arrival, no_transport_doc, bill_at_bank`; by air (SF-26-0759) `billOfTitle` true and `docsWithBank` set, yet blockers only `do_before_arrival, no_transport_doc`.
- **The rule beneath it:** `web/src/lib/sila/procedure.ts` `billAtBank` (gate on mode, not on the bill)
- **Where in the code:** `web/src/lib/sila/procedure.ts:76-80`, `:201`; `catalog.ts billOfTitle`; `bank.ts docsWithBank`; `components/sila/new-shipment.tsx:398-400` (the air choice).
- **The fix:** In `billAtBank`, replace `s.mode !== "sea" or (s.billKind ?? "paper") !== "paper"` with `!paperBills(s)` (`engine.ts:3453`: by sea or under a multimodal bill, on paper, not telexed; the test the originals already use), keeping the telex, bank-hold and guarantee exits.
- **The guard:** For every mode, payment (cad dp, cad da, lc) and transport document the opening allows, with the bill a bill of title through the banks and not yet released: the delivery order's `submitBlockers` include `bill_at_bank`; without a bill of title they never do. One loop over `MODES` and the opening's carriage choices in the core lane, beside `delivery-order.test.ts`.

## 2. RL-01 (High) When the importer answers yes to the narcotics and precursors question at opening, the file asks only MOH's permit; the other body's approval the same goods need (MOI Forensic Laboratories for acetone, sulphuric acid and ephedrine; MOI weapons, DGCA or MOI security for the rest of the file) is no longer asked

- **Verifier:** corrected: What's wrong: a pistol case drops MOI weapons only; What it threatens: "may"
- **Reopens:** OO-04 (MOH narcotics and precursors permit asked for the goods it covers)
- **Steps to reproduce:** Importer → New file → the opening's optional documents → "If the goods are a narcotic ... precursor" → yes; then the file → Documents. Core: `buildChecklist` and `relayer` (the goods' rules once the codes are known). `cd server && npx vitest run test/zz-audit4/RL/RL-narc-permit.test.ts` (kept in `repro/RL/`): for each case, the checklist built without and with G-NARC asked; 6 of 6 fail at "keeps the other approval beside it"
- **What's wrong:** Without the question asked, acetone (2914.11), sulphuric acid (2807.00.10) and ephedrine (2939.41) get "Approval from the Ministry of Interior (MOI), Forensic Laboratories Department". With it asked, the checklist keeps one item only: the MOH permit. The same holds for a medicine with a pistol (MOI weapons dropped), with a drone (DGCA and MOI security dropped) and with fireworks (MOI dropped). Six cases of six fail
- **The rule beneath it:** `web/src/lib/sila/engine.ts` `buildChecklist` (line 345: one item per DocType, `!out.some((i) => i.type === r.type)`) and the goods relayer (line 586: `same = s.checklist.filter((i) => i.type === r.type)`, then `same[0]` answers the rule). The permit rule `moh-controlled` asks G-NARC with `doc: "AGENCY"` (`regulation/requirements.ts` line 322), the same DocType as G-AGENCY, and GOODS_RULE_ORDER puts G-NARC first, so G-AGENCY finds the permit's item and is taken as answered
- **Where in the code:** `web/src/lib/sila/engine.ts:345`, `:586`; `web/src/lib/sila/regulation/requirements.ts:322`; `web/src/lib/sila/regulation/checklist.ts` GOODS_RULE_ORDER; `web/src/lib/sila/types.ts` DocType; `web/src/lib/sila/library.ts`
- **The fix:** Give the permit its own DocType: add `NARC` to `types.ts` DocType with its `library.ts` entry (name as in RL-06), and set `doc: "NARC"` in `requirements.ts` line 322; or, if one DocType is kept, make the one-per-type rule in `buildChecklist` and the relayer one per (type, issuer), so G-NARC (issuer moh-drugs) and G-AGENCY never answer each other
- **The guard:** Over every rule in RULES and every goods requirement's `ask`: no two goods rules that share a DocType name different issuing bodies. Today only AGENCY breaks it (G-NARC and G-AGENCY); the guard covers any later rule too, without opening a file

## 3. RL-05 (High) The arms bans stop at chapter 93 and heading 8710: 18 lines Kuwait's tariff itself names as military (combat aircraft and helicopters for military purposes, military parachutes and trainers, warships, war boats, submarines, military helmets, sights for arms) open from Iran, and 15 of them from North Korea

- **Verifier:** corrected: Severity Medium to High; What it threatens "may"; The guard over-catches and misses; Basis: official copies
- **Reopens:** RL-02 and RL-03 of the third audit (the UN arms bans on Iran and North Korea)
- **Steps to reproduce:** Importer → New file → origin, shipped from or a party in IR or KP → goods on those lines → the file opens. Core: the requirements `unsc-iran-arms` and `unsc-dprk`. `cd server && npx vitest run test/zz-audit4/RL/RL-arms-lines.test.ts`: every such line opened from IR and from KP; 18 and 15 open
- **What's wrong:** From IR, 18 of 18 open: 880100000001, 880100000005, 880100000007, 880211000001, 880212000001, 880220000001, 880230000001, 880240000001, 880400000001, 880529000001, 880529000002, 880710000001, 880720000001, 890610000000, 890690100000, 890690900004, 650610300000, 901310000001. From KP, 15 open (the three of 8906 are refused through chapter 89)
- **The rule beneath it:** `web/src/lib/sila/regulation/lists.ts` `IRAN_ARMS = ["93", "8710"]` (line 31) and the arms entries of `DPRK_BANNED`, read by `regulation/requirements.ts` `unsc-dprk` (line 166) and `unsc-iran-arms` (line 172). The lists were fixed at two headings, not at the class the resolutions name
- **Where in the code:** `web/src/lib/sila/regulation/lists.ts:31` and `DPRK_BANNED`; `web/src/lib/sila/regulation/requirements.ts:166`, `:172`; `server/test/full-bans.test.ts`
- **The fix:** One `ARMS` list in `lists.ts`: 93, 8710, the 88 lines "for military purposes", 890610, 890690100000, 890690900004, 650610300000, 901310000001; `IRAN_ARMS` becomes `ARMS` and `DPRK_BANNED` takes `ARMS` in place of its own arms entries
- **The guard:** Over the whole tariff: every line whose own name, English or Arabic, says military, combat, warship, war boat, submarine (the vessel), for arms or for military purposes is on ARMS, or is named in the guard's list of exclusions with its reason (helmets, tents, uniforms and braids where the list so chooses; 890690900002, ships for laying submarine cables, which the word "submarine" catches); the air combat simulators 880521000001 and 880521000002 (military training equipment), which none of the card's words catch, are on ARMS or named as an exclusion. A data guard over every line, not one file

## 4. RL-02 (High) A file of goods of GCC origin and goods of Arab origin asks two certificates of origin, but both items carry the key "COO": the Arab certificate the supplier sends to its item lands on the GCC item, and the Arab item stays unsent for good

- **Verifier:** confirmed: none
- **Reopens:** OO-03 (a certificate of origin per origin group)
- **Steps to reproduce:** Supplier → request link → Certificate of origin (Arab) → Send; then Importer → file → Documents. Core: `reorigin`, `submitDocument`. `cd server && npx vitest run test/zz-audit4/RL/RL-mixed-claim-duty.test.ts`, test (1): fails "expected 1 to be 2" (distinct keys for two items)
- **What's wrong:** The second group's item is made with `itemFor(rule, s)`, whose key is the DocType. In the reproduction (a UAE supplier, UAE tiles and Egyptian fans) the two items read `COO:O-COO-GCC` and `COO:O-COO-ARAB` as key:rule; the set of keys has 1 member for 2 items. `submitDocument` finds the item by key (`s.checklist.find((i) => i.key === key)`), so the Arab certificate attaches to the GCC item and the Arab item is never answered
- **The rule beneath it:** `web/src/lib/sila/engine.ts` `reorigin` (lines 802-813, the mixed-group loop: `itemFor(rule, s)` at 807) and `itemFor` (line 491: `key: r.type`). Every reader of an item by key (`actions.ts` lines 484, 1515, 1770, 3355, 5019, 6789 and the rest) trusts keys to be unique
- **Where in the code:** `web/src/lib/sila/engine.ts:491`, `:802-813`; `web/src/lib/sila/actions.ts:1515` (`submitDocument`)
- **The fix:** In `reorigin`, key the added item by its group (`COO-GCC`, `COO-ARAB`), or make `itemFor` key every item by type plus rule when another item of its type is on the file (`engine.ts:491`)
- **The guard:** A spec invariant in the walks (`server/test/spec` invariants): every file's checklist keys are unique at every step of every walk. It holds the rule for every DocType and every path that adds an item, not one file

## 5. RL-03 (High) With a GCC claim met and an Arab claim failed, the declaration sheet charges 5% on the GCC line as well (KWD 153.500 in box 31 on the UAE tiles); its total is KWD 307.000 while the file's own summary says about KWD 154 is owed

- **Verifier:** corrected: What it threatens: reached once RL-02 is fixed; "may"
- **Reopens:** OO-03 (a certificate of origin per origin group)
- **Steps to reproduce:** Broker → the file → Declaration sheet (box 31 per item, the duty total); Importer → the file → the duty summary. Core: `sheetDutyNow`, `dutyLine`. `cd server && npx vitest run test/zz-audit4/RL/RL-mixed-claim-duty.test.ts`, test (2), with the items' keys made apart by hand to get past RL-02: fails on `est.each[0]` (free false, rate 5, kwd 153.5)
- **What's wrong:** The reproduction (UAE tiles 6907.21 and Egyptian fans 8414.51, USD 10,000 each, USD at KWD 0.307; GCC claim pass, Arab claim fail because the Arab certificate was issued in the UAE for Egyptian goods) gives the GCC line `{gcc: true, free: false, rate: 5, kwd: 153.5}` and a sheet total of KWD 307.000; `dutySaidNow` says "About KWD 154.000: the duty-free claim isn't met". The right figures: GCC line 0, Egyptian line 153.500, total 153.500
- **The rule beneath it:** `web/src/lib/sila/filing.ts` `sheetDutyNow` (line 126) passes `gccClaimUnmet(st, s)` (line 113: true if any claim failed) to `dutyEstimate`; `web/src/lib/sila/tariff.ts` `dutyLine` (line 1054) applies it to every line: `free = (gcc or arab) && !unmet`. `dutySaidNow` (filing.ts line 174) sums per claim, so the two disagree
- **Where in the code:** `web/src/lib/sila/filing.ts:113`, `:126`, `:174`; `web/src/lib/sila/tariff.ts:1054` (`dutyLine`), `dutyEstimate`; `web/src/lib/sila/engine.ts` `originClaims` (line 2897)
- **The fix:** Replace the boolean with the set of groups whose claim failed: `gccClaimUnmet` returns `Set<"gcc" or "arab">` from `originClaims`, `dutyEstimate` passes it on, and `dutyLine` reads `free = (gcc && !unmet.has("gcc")) or (arab && !unmet.has("arab"))`; `dutySaidNow` reads the same estimate instead of summing on its own
- **The guard:** Over every combination of the two groups' claim states (pass, fail, pending for each, with lines of each group and of neither): each line's `free` follows its own group's claim, and the sheet total equals the summary's owed figure. A property over the states, not one file

## 6. PS-02 (Medium) The parties card never says that the e-mail carrying a request link failed, because the server looks the mail up by `data->>'token'` and every stored mail holds `tokenSealed` instead

- **Verifier:** confirmed: none
- **Reopens:** OO-12
- **Steps to reproduce:** Importer → file SF-26-0412 → the step waiting for the supplier and the parties card; server `server/src/core/projection.ts:367-372`. On the stand: `insert into outbox(kind,ref,payload,status,attempts) values ('mail','ML-01',…,'failed',8)`, then `node docs/audit/4/repro/PS/mailfail.cjs` (the importer's state and screen), then the row deleted. The query run by hand returns `token = null, status = failed`.
- **What's wrong:** The query joins `mails` to `outbox` and keeps rows `where m.data->>'token' = any($2)`. Since `core/sealed.ts sealRow`, a mail's token is stored only as `tokenSealed` (5 of 5 mails on the stand; none has `token`), so the query returns a null token and nothing matches: `mailNotSent` is never set, on any deployment (APP_SECRET is always set). On the stand, ML-01 (REQ-0412's e-mail to Ningbo Everbright) set to failed: the importer's state has `mailNotSent` unset, in English and in Arabic on a phone, and the screen still says it was sent on 11 December. The per-person flag on the team card (`mailFailed`, by `data->>'person'`) works. No test came with the feature.
- **The rule beneath it:** A rule reading a link's mail must read the row as the rules see it, its token opened (`openRow`), never the stored JSON.
- **Where in the code:** `server/src/core/projection.ts:367-372`; `server/src/core/sealed.ts:17-30`; `web/src/lib/sila/parties-card.ts:90`
- **The fix:** `projection.ts`: select the mails of the files in view with their `data`, open each with `openRow("mails", …)` and match on the opened token; or record the request's id on a link mail when it is queued (`data.request`) and join on that.
- **The guard:** A check over every SQL text in `server/src` that refuses `->>'token'` on `mails` or `requests` (sealed fields are read only through `openRow`), in `check.sh`; the same list as `sealed.ts IN`.

## 7. PS-03 (Medium) `/api/files/:id/record` serves the file's record PDF to every Sila staff seat for every company's file, whatever its staff permission, and nothing is put on the audit

- **Verifier:** corrected: The fix: no "files" permission exists; Basis: ASVS 5.0.0 numbering
- **Reopens:** None (new: 8dc96be3)
- **Steps to reproduce:** `server/src/routes/api.ts:649-663`; the viewer's scope `server/src/core/projection.ts:182-184` `scopeOf` (`ws === "admin"` reads every file). `node docs/audit/4/repro/PS/access.cjs` on the stand (each person's own session through the API).
- **What's wrong:** The route serves any seat whose projection holds the file, and a Sila staff seat's projection holds every file. Sila's reviewer (mariam) got 200 and the PDF for SF-26-0412 (Gulf Horizon) and SF-26-0415 (KAP); the rules editor sees all 11 files in state too. Companies get 404 for another's file (fatima on 0415, talal on 0412), customs only for files shared with it. No staff permission is asked and no audit line is written, unlike the desk preview, which audits each viewing.
- **The rule beneath it:** A company's record leaves Sila only to the file's parties; Sila's staff support from the desk preview and the history, with each viewing audited (the comment at `projection.ts:360-362`).
- **Where in the code:** `server/src/routes/api.ts:649-663`; `server/src/core/projection.ts:182-184`; `server/src/pdf/record.ts`
- **The fix:** In the record route: if (v.ws === "admin") throw new HttpError(404, "not_found"); or, if Sila's staff are to keep it, require staffCan(…, "preview") (the desk preview's permission; PERMS holds no "files") and appendAudit the download, as previewOf audits each viewing.
- **The guard:** The route's access as a table over every workspace (trade party, other company, customs shared and not, agency, Sila staff with and without the permission), in the db lane.

## 8. FD-06 (Medium) The importer and broker are warned only when exactly 3 or 1 days of the carrier's free time are left: a delivery order arriving with 2 days left skips the first warning, and one ending today gets none

- **Verifier:** corrected: Reopens OO-14; Severity Low to Medium
- **Reopens:** OO-14 (a delivery order coming on the free time's last day is never warned: VF)
- **Steps to reproduce:** The daily round; the importer's and broker's notices.. `cd server && npx vitest run test/zz-audit4/FD/FD-free-time.test.ts` (2 fail: 2 and 0 days).
- **What's wrong:** `actions.ts:7340-7341` `remindDue`: `if ((left !== 3 && left !== 1) or s.freeWarned === key) continue`. Repro: warned at 3 and 1 days left; not at 2 or 0. No server or live test covers the warning.
- **The rule beneath it:** `web/src/lib/sila/actions.ts` `remindDue` (free-time block)
- **Where in the code:** `actions.ts:7333-7343`; `workflow/events.ts:117`.
- **The fix:** Band the key: `const band = left <= 1 ? "last" : left <= 3 ? "soon" : ""`; warn when `band` and `s.freeWarned !== `${kwDay(s.freeUntil)}:${band}``.
- **The guard:** Core test over `left` from 5 down to 0: exactly one warning in the "soon" band and one in the "last" band, none above 3.

## 9. FD-02 (Medium) Before filing, only the importer closes a file (ruling 2), yet the broker can close one whose declaration it approved and has not filed in the customs system

- **Verifier:** corrected: The fix: routing to needAmend locks the importer out; The guard restated
- **Reopens:** SCN-003
- **Steps to reproduce:** Broker: file with the declaration approved, no temporary declaration number yet, then Close the file.. `cd server && npx vitest run test/zz-audit4/FD/FD-close-before-filing.test.ts` (fails: refused "no", cancelled true).
- **What's wrong:** `web/src/lib/sila/policy.ts:660` `closesUncleared` tests `isDeclared(s)` (approved, filed, audited or released), not `filedInCustoms(s)`. `actions.ts:3173` `cancelShipment` takes the `isDeclared` branch and lets the broker through. Repro on SF-26-0361 set to approved without `tempNo` or `filedAt`: the broker's cancel is not refused, the file is cancelled.
- **The rule beneath it:** `web/src/lib/sila/policy.ts` `closesUncleared` and the `isDeclared` branch of `actions.ts cancelShipment`
- **Where in the code:** `policy.ts:660-661`; `actions.ts:3161-3177`; `catalog.ts:209`, `:216`; `engine.ts filedInCustoms`.
- **The fix:** In policy.ts, closesUncleared = (s, a) => isDeclared(s) && !isReleased(s) && !isCancelled(s) && !!a.person && (a.org === s.importer or (filedInCustoms(s) && !!s.broker && a.org === s.broker)); cancelShipment keeps its isDeclared branch. The card's first fix (branching on filedInCustoms, so an approved, unfiled file falls to needAmend) would refuse the importer too: needAmend refuses an approved declaration (actions.ts:3026, code "declared"), and no one could close the file. How it reads already follows filedInCustoms (catalog.ts).
- **The guard:** Over every declaration state (draft, approved, filed, audited, released) and every party: the importer may close at every state before release, the broker only once filedInCustoms; the file reads Cancelled before filing and "Closed, not cleared by customs" from filing. Extend close-uncleared.test.ts to loop the states.

## 10. FD-03 (Medium) "A bank reference required on every bank act" holds for six acts but not for the collection's answer (taken on or declined) nor a financing decline

- **Verifier:** corrected: Basis: roadmap F9, the URC citation dropped
- **Reopens:** OO-05
- **Steps to reproduce:** Collecting bank on its link: the collection card, "Handle the collection" or "Decline the collection" with the reference box left empty. Bank: the financing decision, declined.. `cd server && npx vitest run test/zz-audit4/FD/FD-bank-no-ref.test.ts` (2 fail: not refused). `answerFinancing` by reading.
- **What's wrong:** `actions.ts:5283` `answerCollection` has `ref = ""` and never calls `bankRef`; `components/sila/bank-acts.tsx:955` sends `ref.trim()` with no check, and `:959` likewise on decline. `actions.ts:4390` `answerFinancing` requires the reference only when granted (`need(!granted or theirs)`), so a bank's decline is recorded without one. Repro: both answers to the collection go through with `ref: ""`.
- **The rule beneath it:** `web/src/lib/sila/actions.ts` `answerCollection` and `answerFinancing` (bankRef not applied)
- **Where in the code:** `actions.ts:785-789` (`bankRef`), `:4390-4396`, `:5283-5290`; `bank-acts.tsx:938-964`; `financing.tsx:85-90`.
- **The fix:** In `answerCollection` set `const r = bankRef(ref)` before recording; in `answerFinancing`, when `a.org === s.bank`, `bankRef(ref)` whatever the answer (the importer recording from the bank's letter keeps its own `no_ref` rule). In `bank-acts.tsx` AnswerCollection disable both buttons until the reference is given.
- **The guard:** A table in `workflow/acts.ts` or `policy.ts` of the commands a bank sends (`onBanksSide` acts), and one core test that calls each with an empty reference and expects `no_bank_ref`: every bank act, present and future, falls under it.

## 11. FD-04 (Medium) Under any credit that calls for no packing list (or no certificate of origin), the supplier's invoice form requires each line's packages, net and gross weights and marks (or origin), "because the credit calls for an invoice stating them", whatever the issued credit says

- **Verifier:** corrected: Reopens NN-04; Confidence "Likely" to Checked
- **Reopens:** NN-04 (its claim fails for a credit the bank issued: VF)
- **Steps to reproduce:** Supplier: commercial invoice form on a file under a letter of credit whose calls have no PL or WEIGHT (or no COO).. Code reading; `form-needs`, `bank-terms` and `audit3-fd-functions-credit` tests pass and do not reach an issued credit.
- **What's wrong:** `web/src/lib/sila/bank.ts:67` `invoiceStatesUnderCredit` derives `packing` from `!calls.some(PL or WEIGHT)` and `origin` from `!calls.includes("COO")`; `agency.ts:653-658` `formRequires` then requires the boxes. That is true of the credit Sila drafts (`credit.ts creditDetails` words its 46A so), but a credit the bank issued is kept only as `calls: DocType[]`, with no record of what its 46A asks the invoice to state. The required box's reason may be untrue.
- **The rule beneath it:** `web/src/lib/sila/bank.ts` `invoiceStatesUnderCredit`
- **Where in the code:** `bank.ts:59-70`; `agency.ts:650-680`; `credit.ts:100-110`; `server/src/reader/fields.ts callsIn`.
- **The fix:** Keep on the credit what its 46A asks the invoice to state (`invoiceStates: { origin, packing }`), set by `creditDetails` for Sila's draft and by a fixed rule on the read 46A text for an issued credit (the reader's `callsIn` already reads 46A); `invoiceStatesUnderCredit` returns that, and falls back to "asked" when it is unknown.
- **The guard:** `form-needs.test.ts`: for every credit source (drafted, issued and read) and every combination of calls, a required invoice box under the credit exists only where the credit's kept terms state it.

## 12. RL-04 (Medium) Kuwait's tariff splits 24 car lines by model year (this year or next, or earlier); Sila checks only the 8 under 8703.21 and 8703.22, so a 2015 car on a "model of the clearance year" line under 8703.23 or 8703.24 (1,500 to 3,000 cc and over 3,000 cc, most passenger cars) passes with no check

- **Verifier:** corrected: The fix: read the national digits or the Arabic, not the English names (two GCC English names are wrong)
- **Reopens:** OO-02 (a car's model year checked against its tariff line)
- **Steps to reproduce:** Supplier → request link → Commercial invoice → each car's model year; then the file → Checks ("Model years match their tariff lines" absent). Core: `modelYears`. `cd server && npx vitest run test/zz-audit4/RL/RL-model-year.test.ts`: a 2015 car on each "current" line and a 2026 car on each "earlier" line; 16 missed, the 8 of 8703.21 and 8703.22 fail as they should
- **What's wrong:** 16 of the 24 split lines run no check: 870323110001, 870323119999, 870323120001, 870323129999, 870323310001, 870323319999, 870323320001, 870323329999 and the same eight under 870324. Their own English names say "Armoured cars" or "Other cars"; only the Arabic own name or the GCC whole name says the model year. Also the English whole name of 870324119999 reads "preceeds" (the Arabic is right)
- **The rule beneath it:** `web/src/lib/sila/engine.ts` `MODEL_YEAR` (line 1642) keyed by two English descriptions, and `modelYears` (line 1646: `MODEL_YEAR[x.k.desc.en]`), which only the 8 lines of 8703.21 and 8703.22 carry word for word
- **Where in the code:** `web/src/lib/sila/engine.ts:1642-1656`; `web/public/data/kw-tariff.json` (870324119999's whole name)
- **The fix:** Read the split from the national subheading's digits (the 7th and 8th: 11 or 31 for the clearance year or the next, 12 or 32 for earlier) or from the line's Arabic own name, never from English names: the GCC English whole names of 870324110001 and 870324119999 say "preceeds the model of the clearing year", the opposite of the line, its Arabic and its digits; fix "preceeds" in the data (8 English whole names carry it)
- **The guard:** Over the whole tariff: every line whose Arabic own or whole name says موديل maps to a `MODEL_YEAR` test (none left without one)

## 13. FD-05 (Medium) The roadmap's "one download of a file's full record (documents, history, checks)" is marked built, but the record has the file, its parties, its documents and its steps, and none of the file's checks

- **Verifier:** confirmed: none
- **Reopens:** none (OO-13 holds for its claim)
- **Steps to reproduce:** Any party: file header, Record (PDF).. `repro/FD/walk-record.cjs` on the stand; PDFs in `repro/FD/out/`, page 3 of SF-26-0377 rendered.
- **What's wrong:** `server/src/pdf/record.ts:19` `recordPdf` writes facts, parties, documents and "Every step, in order", then the footer. Walked on four files for four parties: 9 to 13 checks on each file's screen, 0 named in any record. A document's own state (checked, sent back for correction) is not printed either.
- **The rule beneath it:** `server/src/pdf/record.ts` `recordPdf`
- **Where in the code:** `server/src/pdf/record.ts:19-78`; `server/src/routes/api.ts` `/api/files/:id/record`.
- **The fix:** In `recordPdf`, after Documents, write the checks from the same projection the file screen uses (`s.checks` as projected for the viewer), one row each with its name and result; add the document's review state to its row.
- **The guard:** `walk-record.cjs`'s comparison as a server test: for every party and file of the demo, every check and every current document the viewer's projection holds is in its record.

## 14. PS-01 (Medium) `deploy.mjs` counts a cancelled walks, live or server part as replaced by its own sibling in the same run, so a release whose part never finished deploys

- **Verifier:** corrected: Severity High to Medium; What's wrong "a second later"; How checked command
- **Reopens:** LL-03
- **Steps to reproduce:** `scripts/deploy.mjs:56` `replaced`, used at `:57` to choose the latest run of each job name. node docs/audit/4/repro/PS/deploy-replaced.mjs docs/audit/4/repro/PS/check-runs-4ec21b59.json: deploy.mjs's decision lines verbatim over the real check runs of 4ec21b59 (suites 132077868435 push and 132078033288 release), each case changed one field at a time. VF: docs/audit/4/repro/VF/VF-deploy-gate.mjs, the lines extracted from deploy.mjs at run time, agrees.
- **What's wrong:** replaced(r) is true for any cancelled check run when some other check run of the same job (by jobOf, which maps "walks (1 of 6)" and "walks (3 of 6)" to the one job "walks") started later and was not cancelled. The parts of one matrix start seconds apart, so a cancelled part is "replaced" by a sibling that never ran its share. Replayed on 4ec21b59's real check runs: walks (1 of 6) cancelled: DEPLOYED (walks 3 started 1 s later); live (features) cancelled: DEPLOYED (live (ebl) started a second later); server (2 of 2) cancelled: DEPLOYED; walks (3 of 6) cancelled (no later sibling): refused; live (ebl) failed: refused.
- **The rule beneath it:** A release is proved when every part of its release run passed; a run may be forgiven only for a later run of the same check in another workflow run.
- **Where in the code:** `scripts/deploy.mjs:52-57` (`last`, `jobOf`, `replaced`)
- **The fix:** In `replaced`, require `x.name === r.name && x.check_suite.id !== r.check_suite.id` (or judge the latest workflow_dispatch release run's own conclusion from `actions/runs?head_sha=`).
- **The guard:** The rule has no test. One table-driven check of `replaced` over every shape (a part cancelled with a later sibling in the same suite, a part cancelled and re-run in another suite, a push run cancelled by a release run, a failed part) beside `deploy.mjs`, run in `check.sh`.

## 15. PS-05 (Medium) One concurrency group for push and release runs: every push run 430 to 448 was cancelled by a later run (its release run, or the next push), and the release run takes 30 to 35 minutes and 339 to 377 job-minutes, not the 25 and 250 claimed

- **Verifier:** corrected: Title and What's wrong: coverage time and cancellations; The fix: no needs on walks
- **Reopens:** LL-02 (its timing claims)
- **Steps to reproduce:** `.github/workflows/ci.yml:28-30` (`group: ci-${{ github.ref }}`, `cancel-in-progress: true`); CLAUDE.md and `docs/build/RELEASES.md` (the claims). Each run's jobs with started and completed times; billed minutes estimated by rounding each job up.
- **What's wrong:** The owner's flow pushes the batch to sila-redesign and then starts the release run by hand on the same ref; with one group, a later run cancels the one in progress: push runs 430 to 448 were all cancelled, by their release run or (436) by the next push, and release run 438 was itself cancelled by push 439. In 433 the push run would have caught reader-credit-table (core) and in 442 commands.test.ts (db), both failures that cost a whole release run. Times across release runs 433 to 449: wall 29.6 to 35.0 min (claimed about 25); billed 339 to 377 job-minutes (claimed a failed run about 250); the walks comment says about 20 min a job, the parts took 15.9 to 35.0; server (1 of 2) 20.6 to 27.8 min against (2 of 2) 4.4 to 6.8 (the db parts are dealt alternately by name, and part 1 holds walk-commands.test.ts, which re-runs the core lane); coverage re-runs the core lane again (the job 12.9 to 23.4 min, its core step 12.4 to 22.7).
- **The rule beneath it:** A cheap check that gates an expensive one must finish before it, not be cancelled by it; a stated cost is measured from the record.
- **Where in the code:** `.github/workflows/ci.yml:28-30`, `:117-193`; `server/scripts/test.mjs:82-86`
- **The fix:** ci.yml: the concurrency group includes the event (ci-${{ github.ref }}-${{ github.event_name }}), so a release run no longer cancels the push run; in the release run, the server and web jobs end with a step under if: failure() that cancels their own run (gh run cancel ${{ github.run_id }}, the job given permissions actions: write), so a cheap failure stops the rest without making walks wait (needs: [server, web] on walks would add the server job's 20 to 28 minutes to the wall time); test.mjs deals SILA_DB_PART by weights.json as the core lane does; coverage reuses walk-commands' core run; RELEASES.md and CLAUDE.md state 30 to 35 min and about 350 job-minutes.
- **The guard:** None proposed beyond the fix: the weights are already measured; `test.mjs` dealing both lanes by one function covers every file.

## 16. PS-04 (Medium) The preflight runs the first share of each walk kind, but the shares are dealt round-robin; both failed release runs since it was added failed in other shares, in live suites, or in a browser-only test

- **Verifier:** confirmed: none
- **Reopens:** LL-02
- **Steps to reproduce:** `scripts/preflight.sh:23-27`; `server/test/journeys.test.ts:3740` and `:3748` (`i % SHARES === SHARE - 1`). Each failed job's log read; the slowest-files lists show which part ran which file (part 2: pairs-1, pairs-4, turns-1, turns-6; part 5: paths, journeys.test.ts; part 6: deals-1, regulated-1; part 1: outsiders-1).
- **What's wrong:** Run 433: `journeys-pairs-5` (a missing notice for a credit asking a GCC certificate of origin) and `journeys-turns-8` (SCN-007's act table): not in pairs-1 or turns-1, which passed in CI; live (turns): not in the preflight; `reader-credit-table` (needs a browser CI lacks): the machine has one. Run 442: `journeys-turns-2` to `-5` (sea eBL, returns, eBL refused): not caught; live (imports-road-meat): not caught; `commands.test.ts` (law_requires): caught by `check.sh --db`. So 1 of 7 failures was within the preflight's reach.
- **The rule beneath it:** A sample is chosen to cover every value of the dimensions the walks vary, not by position in a list.
- **Where in the code:** `scripts/preflight.sh`; `server/test/journeys.test.ts:669` (`sampled`), `:3740`, `:3748`
- **The fix:** `journeys.test.ts`: under `SILA_PREFLIGHT=1`, `sampled` keeps the first case of each distinct key (pace, carriage, payment; and each pair's two choices) across all shares, and `preflight.sh` runs every walk file with it.
- **The guard:** A check in `journeys.test.ts` (under SILA_PREFLIGHT) that the preflight's sample meets every value of every dimension, as the walks already check "every pair, turn, deal" for the whole set.

## 17. PS-06 (Low) `onlyShowsAPage` tests the whole action dictionary's text for "/S /GoTo", not the action's own type

- **Verifier:** corrected: Basis: ASVS 5.0.0 V5.2
- **Reopens:** PS-05
- **Steps to reproduce:** `server/src/lib/scan.ts` `onlyShowsAPage` (`GOTO_ONLY`, `NEXT`), called by `runsByItself` and `admissible`. `docs/audit/4/repro/PS/PS-01.test.ts` (copied to `server/test/zz-audit4/PS/`), `npx vitest run test/zz-audit4/PS/PS-01.test.ts`: 3 fail (`expected { ok: true, mime: 'application/pdf' } to match object { ok: false, code: 'active_content' }`), 1 passes.
- **What's wrong:** The test is a regex over the dictionary's text. `<< /S /URI /URI (https://attacker.example.com/t?/S/GoTo) >>` passes (the words are inside the address); so does a `/URI` action with a nested dictionary carrying `/S /GoTo`, inline or by reference. The plain `/URI` action is refused (control).
- **The rule beneath it:** An action's type is its own `/S` entry, read as a PDF name, with its `/Next` chain.
- **Where in the code:** `server/src/lib/scan.ts` (`GOTO_ONLY`, `onlyShowsAPage`)
- **The fix:** `scan.ts`: parse the catalogue's and pages' `/OpenAction` and `/AA` with pdf-lib, follow references and `/Next`, and test each dictionary's `get(PDFName.of("S"))`.
- **The guard:** The scan's test table over every action type (GoTo, URI, Launch, JavaScript, SubmitForm, GoToR) inline, by reference, nested and chained by `/Next`.

## 18. PS-18 (Low) `outbox.ts:236` logs `err: e.message`, and an SMTP or Brevo error commonly quotes the recipient's address; `LOG_REDACT` works by key path only

- **Verifier:** corrected: Basis: ASVS 5.0.0 V16.2.5; Confidence: the SMTP library's wording read
- **Reopens:** None (PS-07's neighbour)
- **Steps to reproduce:** `server/src/mail/outbox.ts:236`; `server/src/app.ts:67` (`LOG_REDACT`). Code.
- **What's wrong:** The failure line carries the provider's text as a value under `err`, which no key-path redaction reaches.
- **The rule beneath it:** The logger masks e-mail addresses in any string, not only under named keys.
- **Where in the code:** `server/src/mail/outbox.ts:236`; `server/src/app.ts:67`
- **The fix:** A pino `formatters.log` that replaces `[^\s@]+@[^\s@]+` in every string value.
- **The guard:** `log-redact.test.ts` extended to a value carrying an address under any key.

## 19. FD-09 (Low) The credit's 43T is read and checked against the transport document's port of transhipment, but the reader never reads that port from the bill

- **Verifier:** corrected: What it threatens limited to goods not in containers, not on a multimodal document; Confidence Checked
- **Reopens:** none (OO-01 holds)
- **Steps to reproduce:** Supplier or line: bill of lading form, Port of transhipment.. Code reading.
- **What's wrong:** `web/src/lib/sila/doc-fields.ts:209` adds `transhipAt` with `read: undefined`, and the reader's scalars for transport documents do not include it; `bank.ts:467` checks it only when the sender types it.
- **The rule beneath it:** `web/src/lib/sila/doc-fields.ts` transport rows (`transhipAt`), `server/src/reader/fields.ts`
- **Where in the code:** `doc-fields.ts:209`; `bank.ts:460-470`; `server/src/reader/fields.ts`.
- **The fix:** Add `transhipAt` to the reader's transport scalars with a label rule, and set `read` on the row.
- **The guard:** None new: `reader-fields` and `reader-measured` take the new field like the others.

## 20. PS-10 (Low) `/request/`, `/request/bank-set/` and `/request/bl/` without `?t=` stay on "Loading…"

- **Verifier:** confirmed: none
- **Reopens:** CR3-015 (its class)
- **Steps to reproduce:** Anyone → a request link cut short; `web/src/components/live.tsx:51-63` `useLinkState`. Proof walk and re-run alone (`proof4.cjs`, then a probe): "Loading…" after 15 s, the API calls answered 200.
- **What's wrong:** `useLinkState` returns at once when the token is empty (`if (!LIVE or !token) return`), so nothing loads and nothing fails: the three link pages show "Loading…" after 15 s, in English and in Arabic on a phone. A link whose `?t=` a mail client cut off is the common case.
- **The rule beneath it:** A link page with no token says the link isn't complete.
- **Where in the code:** `web/src/components/live.tsx:58`; `web/src/app/request/page.tsx`
- **The fix:** `useLinkState`: with no token, `setFailed("link_incomplete")`, and the word tables say it (one rule for all three pages).
- **The guard:** A crawl step over every public route under `web/src/app` opened without its query (the list read from the folder), failing on "Loading…" after 8 s.

## 21. PS-07 (Low) "Record (PDF)" swallows its failure with `.catch(() => undefined)`

- **Verifier:** confirmed: keeps FD-08
- **Reopens:** CR3-014
- **Steps to reproduce:** Any party → file → Record (PDF); `web/src/components/sila/file-view.tsx:961`. Code; the download itself works for the importer (proof-PS.csv).
- **What's wrong:** The new button catches every failure and drops it (a 404, a 429 from the download limit, a network error): the person clicks and nothing happens. Other callers of `download()` report through `fileFailed` or `setFailed`, each by hand.
- **The rule beneath it:** `web/src/lib/live/api.ts` `download()` throws and leaves the saying to each caller.
- **Where in the code:** `web/src/components/sila/file-view.tsx:961`; `web/src/lib/live/api.ts` (`download`)
- **The fix:** `download()` raises the problem banner itself (the same event as the live client's refusals) before it rethrows; callers stop catching for display.
- **The guard:** `check-wording`'s sibling: a lint rule refusing `.catch(() => undefined)` and `.catch(() => {})` on `download(` and `api(` calls in `web/src`.

## 22. FD-08 (Low) The Record (PDF) button swallows a failed download, where every other download on the file says it failed

Same cause as **PS-07**: fixed with it.

- **Verifier:** corrected: merged into PS-07
- **Reopens:** CR3-014, merged into PS-07 (one cause, file-view.tsx:961; PS-07 keeps it)
- **Steps to reproduce:** Any party: file header, Record (PDF), when the server refuses or is unreachable.. Code reading.
- **What's wrong:** `web/src/components/sila/file-view.tsx:961`: `download(...).catch(() => undefined)`; other downloads on the file use `fileFailed` or `setFailed`.
- **The rule beneath it:** `web/src/components/sila/file-view.tsx` (the header's record button)
- **Where in the code:** `file-view.tsx:961`.
- **The fix:** `.catch(() => fileFailed(...))` as the documents' downloads do.
- **The guard:** None beyond the existing rule that downloads go through the same failure handler; a lint rule refusing `.catch(() => undefined)` on `download(` would cover every case.

## 23. PS-17 (Low) The outbox marks a mail sent once the provider accepts it; a bounce from a mistyped mailbox comes back to nothing in Sila

- **Verifier:** confirmed: none
- **Reopens:** OO-12 (in part)
- **Steps to reproduce:** `server/src/mail/outbox.ts` (status "sent" on acceptance); no bounce intake anywhere in `server/src`. Code (grep for bounce, DSN, webhook: none).
- **What's wrong:** Only refusals at sending, expiry and holds are "failed"; the commonest failure (a mailbox that doesn't exist, refused by the receiving server after acceptance) never reaches the outbox.
- **The rule beneath it:** An e-mail's status is its last known outcome, delivery included.
- **Where in the code:** `server/src/mail/outbox.ts`; `server/src/core/projection.ts:338-346`
- **The fix:** A bounce route or mailbox reader that maps a bounce to its outbox row by message id and sets `failed`.
- **The guard:** None beyond the fix.

## 24. RL-06 (Low) The permit item reads "Import licence from the Ministry of Health (MOH), Drug and Medical Products Registration and Control Administration" instead of the rule's own label, "Import permit for narcotic and psychotropic substances and precursors" from the Control of Licences for Narcotic and Psychotropic Substances

- **Verifier:** confirmed: none
- **Reopens:** OO-04 (MOH narcotics and precursors permit)
- **Steps to reproduce:** Importer → the file → Documents → the permit item; the supplier's and broker's lists. `RL-narc-permit.test.ts` (as RL-01) prints the item: "AGENCY G-NARC gulf before_shipping Import licence from the Ministry of Health (MOH), Drug and Medical Products Registration and Control Administration"
- **What's wrong:** The rule sets the label (`requirements.ts` line 322: "Import permit for narcotic and psychotropic substances and precursors"), but the item shows the generic agency name built from the tariff's agencies, naming another MOH unit
- **The rule beneath it:** `web/src/lib/sila/engine.ts` `itemFor` (line 485): for any AGENCY item with agencies, the name is rebuilt by `engine.agencyDoc` and `r.label` is ignored
- **Where in the code:** `web/src/lib/sila/engine.ts:480-489`; `web/src/lib/sila/regulation/requirements.ts:322`
- **The fix:** In `itemFor` line 485, use `r.label` first when the rule carries one, the built agency name otherwise (the fix of RL-01 by its own DocType gives the same result)
- **The guard:** Over every goods rule with a label: the item `itemFor` makes reads that label

## 25. FD-10 (Low) A person removed from the brokerage stays on the clients assigned to them ("Handled by" still names them), and every later save of that client's team by the admin is refused

- **Verifier:** corrected: the admin's later save is refused, not dropped; the notice part removed; Reopens OO-11
- **Reopens:** OO-11 (the admin can no longer assign a client whose team holds a person who left: VF)
- **Steps to reproduce:** Broker admin: client page, Appointment and papers, Handled by; the assigned person's notices.. `repro/FD/walk-proof.cjs` on the stand; code reading.
- **What's wrong:** m.team is written only by actions.ts:6581 assignClient; removing a person does not take them off any m.team, and app/broker/clients/page.tsx:114 lists them. The picker starts from m.team but draws no box for a person who left, so the admin cannot untick them, and every later save is refused not_colleague, with another person ticked or as it stands (VF-FD.test.ts: MDT-GULF-MIRQAB after p-mona left). The assignment's only effect is the desk's order (app/broker/page.tsx:172).
- **The rule beneath it:** `web/src/lib/sila/actions.ts` `assignClient` and the person-removal command
- **Where in the code:** `actions.ts:6571-6585`; `app/broker/clients/page.tsx:112-128`; `app/broker/page.tsx:172`.
- **The fix:** In the person-removal command, filter m.team of the company's appointments and delete it when empty; the picker (app/broker/clients/page.tsx) starts from m.team filtered to the current team.
- **The guard:** A core check over every appointment after any person removal: every `m.team` member is on the team and has not left.

## 26. FD-07 (Low) Each required box names its reason on the form rows, but the goods-line boxes required by entry-rules (description, quantity, value, origin, packages, gross weight, weight) carry none

- **Verifier:** corrected: Reopens NN-02
- **Reopens:** NN-02 (each required box names its reason: not for the goods-line boxes)
- **Steps to reproduce:** Supplier or importer: the invoice or packing list form, the goods lines.. Code reading; `form-needs.test.ts` passes.
- **What's wrong:** `web/src/lib/sila/entry-rules.ts:169` `entryProblem` and `:226` `entryMissing` require the line boxes with a refusal text and no reason; `server/test/form-needs.test.ts` checks only `doc-fields.ts` rows (`docFields(type).filter(r.need && !r.why)`). `agency.ts lawRequires` and `formRequires` do carry a why.
- **The rule beneath it:** `web/src/lib/sila/entry-rules.ts` `entryProblem`, `entryMissing`
- **Where in the code:** `entry-rules.ts:169-260`; `server/test/form-needs.test.ts:8-12`.
- **The fix:** Give the line requirements a table `LINE_NEEDS: Record<DocType, { key, why }[]>` that `entryProblem` and `entryMissing` read, each with its reason, and show the reason under the box.
- **The guard:** Extend `form-needs.test.ts` to every entry in `LINE_NEEDS`: a required line box without a reason fails.

## 27. PS-11 (Low) `tap` gives word links 44 px under `pointer: coarse`, but `btn`'s base does not, and the claimed phone check in CI does not exist

- **Verifier:** confirmed: none
- **Reopens:** SCR-014
- **Steps to reproduce:** Bank, shipping agent, importer, customs head on a touch phone; `web/src/components/ui.tsx:116` (`base`), `:128` (`tap`). `proof4.cjs` (acts step, touch context): sizes measured, each act opened and closed without sending; customs' act tapped (on the stand only).
- **What's wrong:** With `hasTouch` and `isMobile` (`pointer: coarse` matches), Request a document and Add a document are 38 px tall, customs' Mark reviewed before arrival 36 px, the header's Help and Notifications 34 px, Back and Suggestions 36 px, Open menu 40 px; 10 to 27 controls under 44 px on each file page walked. No live suite measures a tap size; commit cf2af8c2 changed no suite.
- **The rule beneath it:** One touch size for every standalone control, in the shared button classes.
- **Where in the code:** `web/src/components/ui.tsx:116-131`; `web/tests/e2e-live/crawl.cjs`
- **The fix:** `ui.tsx`: add `pointer-coarse:min-h-11` to `base` and `pointer-coarse:size-11` to the icon buttons' class.
- **The guard:** One crawl step (in `crawl.cjs`, a touch context) failing on any visible control under 44 px except a link inside a sentence, over every page the crawl opens.

## 28. PS-16 (Low) The monitoring rows wrap `OrgLine` in a span without `min-w-0 max-w-full`, so a long name widens the page by 178 px (Arabic) or 249 px (English)

- **Verifier:** confirmed: none
- **Reopens:** None
- **Steps to reproduce:** Sila reviewer or rules editor → Screening (/admin/monitoring/) on a phone; `web/src/app/admin/monitoring/page.tsx:87` and `:105`. Crawl and a re-run alone (`longNameWidth`).
- **What's wrong:** `OrgLine` truncates within its parent, but the parent span is a flex item with no min width, so it takes the whole name; in English it pushes the "Sanctions lists" tab off. Seen in 4 crawls and re-run alone. CI's crawl opens this page but its scenario has no monitoring rows.
- **The rule beneath it:** A flex item holding a truncated name carries `min-w-0 max-w-full`.
- **Where in the code:** `web/src/app/admin/monitoring/page.tsx:87`, `:105`; `web/src/components/sila/bits.tsx:287`
- **The fix:** `monitoring/page.tsx`: the span around `OrgLine` gets `min-w-0 max-w-full`.
- **The guard:** CI's crawl already checks long names; it needs the demo scenario's monitoring rows (or PS-15's people on the demo scenario).

## 29. PS-08 (Low) admin/analytics catches its read with .catch(() => {}), and the overview asks /api/ops of every staff seat

- **Verifier:** corrected: Title and What's wrong: the overview asks /api/ops only
- **Reopens:** SCR-008
- **Steps to reproduce:** Sila rules editor → Analytics, and → Overview; `web/src/app/admin/analytics/page.tsx`, `web/src/app/admin/page.tsx:31`. Crawl and proof walk as omar (rules editor): `403 GET /api/ops`, `403 GET /api/admin/analytics`, console errors; the screenshot.
- **What's wrong:** The server says why (403 no_permission with its words) but the Analytics page drops it: the rules editor sees the header "Analytics, across every file on Sila" and nothing else. The overview (app/admin/page.tsx:31) asks /api/ops of every staff seat and drops its refusal too; for the rules editor it answers 403 with a console error. /api/admin/analytics is asked by the Analytics page only.
- **The rule beneath it:** A page asks only what the seat may read (`staffCan`), and says every refusal it gets.
- **Where in the code:** `web/src/app/admin/analytics/page.tsx` (`.catch(() => {})`); `web/src/app/admin/page.tsx:31`
- **The fix:** `admin/analytics/page.tsx` and `admin/page.tsx`: ask only when `staffCan(me, "ops")`; catch into `setFailed(e)` and show the refusal's words.
- **The guard:** The crawl's rule that a page has no failed API call (already there) run for every staff role, which PS-15's change to the crawl's people gives.

## 30. PS-09 (Low) `sum(duty.amount)` over a month where only some files have customs' payment request reads as that month's duty

- **Verifier:** confirmed: none
- **Reopens:** OO-15 (in part)
- **Steps to reproduce:** Sila reviewer → Analytics → Duty; `server/src/routes/ops.ts` `/api/admin/analytics`. Code.
- **What's wrong:** `sum` ignores the files without an amount, so a month of 10 declarations with 3 payment requests in shows those 3 as the month's duty; `amount` is null only when no file has one.
- **The rule beneath it:** A total is shown with how many of its parts are in it.
- **Where in the code:** `server/src/routes/ops.ts` (the duty query); `web/src/app/admin/analytics/page.tsx`
- **The fix:** `ops.ts`: add `count(*) filter (where amount is not null)` beside `count(*)`; the page shows the gap with a catalogue message.
- **The guard:** None beyond the fix (the count is the rule).

## 31. FD-11 (Low) The record's Arabic footer reads "في 12 Dec 2026": the date is English in the Arabic sentence, as are the dates beside the Arabic labels

- **Verifier:** corrected: Where, The fix and For the developer: the Arabic sentences only, right lines
- **Reopens:** none
- **Steps to reproduce:** Any party: Record (PDF), the footer's Arabic sentence. The customs monthly brief has the same (brief.ts:85-86). The Opened row, the bank set's and the filing sheet's dates are values beside two-language labels, not inside an Arabic sentence.. Page 3 of SF-26-0377's record rendered.
- **What's wrong:** `server/src/pdf/kit.ts:69` `day` formats with `en-GB` only; `record.ts` puts it inside the Arabic sentence.
- **The rule beneath it:** `server/src/pdf/kit.ts` `day`
- **Where in the code:** kit.ts:69; record.ts:69-70; brief.ts:85-86.
- **The fix:** day(iso, lang = "en") with an Arabic format, and the Arabic sentences that carry a day (record.ts footer, brief.ts footer) pass "ar".
- **The guard:** The PDF text audit (check-values) over every `w2`/`both` call: an Arabic half takes no English-formatted date.

## 32. PS-15 (Low) `crawl.cjs` lists its people by hand: no agency, bank, shipping line, shipping agent or forwarder seat, and no Sila rules editor

- **Verifier:** confirmed: none
- **Reopens:** None (P3, the class of screens unproved)
- **Steps to reproduce:** `web/tests/e2e-live/crawl.cjs:13` (`people`). Code; this audit's crawl of 19 people (`repro/PS/crawl4.cjs`) is the shape proposed.
- **What's wrong:** The parties left out are where this audit's crawl found the rules editor's failed calls (PS-08); their pages are opened by no CI suite at phone width.
- **The rule beneath it:** The crawl's people come from the state: one per org kind and role.
- **Where in the code:** `web/tests/e2e-live/crawl.cjs:13`
- **The fix:** `crawl.cjs`: derive `people` from the seeded state (each org kind, each Sila staff permission set), each with its home.
- **The guard:** The fix is the guard.

## 33. PS-12 (Low) `check-wording.mjs` reads quoted strings only, and its Arabic range leaves out the Arabic comma and semicolon

- **Verifier:** confirmed: none
- **Reopens:** B-10, CR3-002
- **Steps to reproduce:** `server/scripts/check-wording.mjs` (`ARABIC`, `LITERAL`, `own`). `bash docs/audit/4/repro/PS/check-wording-jsx.sh` (temp copy; the tree untouched).
- **What's wrong:** Planted in a copy of `web/src`: `<p>تم الإرسال</p>` (Arabic JSX text), English JSX text, `"؛ "` and `"، "` alone: all pass. An Arabic string literal is caught (control). Today's screens hold none (only false positives: the logo, a code sample).
- **The rule beneath it:** Every text node a screen renders is a catalogue value.
- **Where in the code:** `server/scripts/check-wording.mjs`
- **The fix:** `ARABIC = /[؀-ۿ]/`; read JSX text through the TypeScript parser (`JsxText` nodes with a letter), with an allow-list for the logo and code samples.
- **The guard:** The fix is the guard; a planted-file self-test of the check (one per pattern) in `check.sh`.

## 34. PS-13 (Low) `check-core-boundary.mjs` matches `from "x"` in double quotes only

- **Verifier:** confirmed: none
- **Reopens:** CR11-014
- **Steps to reproduce:** `server/scripts/check-core-boundary.mjs` (the import pattern, `FORBIDDEN`). `bash docs/audit/4/repro/PS/check-core-boundary.sh` (temp copy).
- **What's wrong:** In a copy of `lib/sila/engine.ts`: `import React from 'react'`, `import { useStore } from './store'` and `import "./store"` pass; the double-quoted forms are caught (controls). The web lint has no quotes rule.
- **The rule beneath it:** An import is a module specifier, whatever its quotes or form.
- **Where in the code:** `server/scripts/check-core-boundary.mjs`
- **The fix:** Read specifiers with the TypeScript parser (or a pattern on `['"]` covering `import "x"`, `import(…)` and `require(…)`).
- **The guard:** The check's planted-file self-test, one per form, in `check.sh`.

## 35. PS-14 (Low) `coverage-floor.mjs` holds a fixed list of 12 files, so new rules code (analytics, acts and trace, payments' words) has no floor

- **Verifier:** corrected: What's wrong and How checked: 205 files, 193 without a floor
- **Reopens:** None
- **Steps to reproduce:** `server/scripts/coverage-floor.mjs:16` (`FILES`). Code; file count of web/src/lib/sila (205 .ts files, none of them tests).
- **What's wrong:** Only actions, plan, policy, bank, procedure, agency, view, engine, parties, credit, originals and review are floored; the other 193 of the 205 files can lose every test unseen.
- **The rule beneath it:** A floor covers every file the coverage run measures.
- **Where in the code:** `server/scripts/coverage-floor.mjs:16`; `coverage-floor.json`
- **The fix:** `FILES` = every key of `coverage-final.json` under `lib/sila`; `--write` records new ones.
- **The guard:** The fix is the guard.

## 36. PS-19 (Low) `deploy.mjs` redeploys the sign-in for any change under `infra/keycloak` and says the realm "reaches people with the release", but Keycloak imports `realm-sila.json` only on its first start

- **Verifier:** confirmed: none
- **Reopens:** None
- **Steps to reproduce:** `scripts/deploy.mjs:81-91` (`FOLDER`, `unchanged`); `infra/keycloak/Dockerfile` (`SILA_KC_IMPORT_REALM`). Code.
- **What's wrong:** A realm change (a role, a client's redirect, `view-events` in 11d416bb) is deployed, reported done, and not applied; a README edit restarts the sign-in for nothing. CLAUDE.md knows the realm needs the console; the script says otherwise.
- **The rule beneath it:** A deploy reports what it applied.
- **Where in the code:** `scripts/deploy.mjs:81-91`; `infra/keycloak/Dockerfile`
- **The fix:** `deploy.mjs`: diff `realm-sila.json` separately; when it changed, print the diff and refuse until `--realm-applied`; ignore `README.md`.
- **The guard:** None beyond the fix.
