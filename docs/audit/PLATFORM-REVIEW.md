# Sila on `release0`: what the platform is, and where an audit has to dig (6 December 2026)

A read of the code, the specifications, the status documents and the running platform, made to ground the
completion audit. Facts, with paths. "Claim" marks what was read in code but not yet proved by a run: the audit proves
or drops each one.

## 1. The product as built

1. **Five workspaces** (`web/src/lib/sila/types.ts:17`): trade, broker, customs, agency, admin. Exporters,
   forwarders, shipping lines and agents, and banks work inside `trade` (told apart by `org.kind` and `org.profile`) or,
   with no account, through request links (`/request?t=`, `/request/bl`, `/request/bank-set`).
2. **86 pages** (`web/src/app`), 20 public (site, verify, legal, sign-up and account pages), the rest per workspace.
   The party screen for everyone on a link is one component, `components/sila/party-screen.tsx` (1,035 lines).
3. **199 commands** (`actions.ts:8506`): 35 need a signature, 61 may come from a link, 23 are system-only, 18 run
   before a company is verified. **77 fixed acts** in the act table (`workflow/acts.ts:173`) plus one `send.<row>` act
   per checklist row.
4. **Rules:** 34 engine checks plus 5 origin-proof sub-checks (`engine.ts:1559`), 8 risk signals, 13 agency checks;
   42 checklist rules (22 catalogue, 20 goods-layer); 117 legal requirements (`regulation/requirements.ts`); 8
   anti-dumping measures; 315 refusal codes in `actions.ts` and 62 hold and flag codes in `procedure.ts`.
5. **Documents:** 107 types (`types.ts:249`), all in the library. The reader reads full field sets for commercial,
   packing, transport, delivery order, origin, 21 certificates, 12 company papers and a few finance documents; the rest
   carry number and date only. CIM has no transport fields. PN and GUARANTEE are not carried on a file.
6. **Payments:** advance, open account, collection (D/P, D/A), credit, no commercial value; financing by trust receipt
   or Murabaha. **Transport:** sea, air, land and multimodal; bills BL, eBL, sea waybill, AWB, CMR, FBL; telex release.
   **Incoterms 2020:** all 11. **Posts:** 7.
7. **States:** file (collecting, problems, held, ready, declared, cancelled); declaration (not_ready, draft, approved,
   filed; "audited" and "released" are read but never written); checklist item; check; eBL; bill form; mandate;
   verification; agency paths and 9 agency outcomes.
8. **Server:** 105 API routes (96 on in production); 58 tables, 41 migrations; Keycloak sign-in; sessions, API keys,
   request links, one-time tokens; append-only audit, ledger and signatures by trigger; files encrypted per file;
   jobs for mail, reader, screening, diligence, benchmarks, FX, briefs, reminders, the law watcher, ledger batches.
9. **Tests:** 396 server test files (321 core, 75 db), the generated walks, 37 live suites, CI on every push and a
   release run by hand.

## 2. Switched off, hidden or never reached

1. `agenciesOn()`, `agenciesAct()`, `afterFilingOn()`, `helpOn()` are never set by the web client (`env.ts`). The
   agencies' card, approvals wording, government questions, agency steps, `/agency/questions`, `/agency/settings`,
   After filing, the Help button and `/admin/help` are dead in every build. Agencies are view-only preview on Test.
2. eBL exchange with other platforms: `EBL_INTEROP = false` hard-coded (`server/src/dcsa/pint.ts:53`); the 6 PINT
   routes never register. eBL itself is on by default in the core (`env.ts:96`) while a comment says production keeps
   it off.
3. On-chain publishing and anchoring: off, no chain chosen.
4. Reader (AI): off on Test; senders type.
5. Law watcher, screening, diligence, benchmarks, FX: off by default; Kuwaiti sources answer only from Kuwait.
6. Declaration states "audited" and "released" are never written; `recordAfterFiling` and `recordStep` are off.

## 3. What the specifications promise and the status records as missing

1. Function list (`research/22` §4, 69 actions): 58 done, 11 partial or off, none recorded as not started. Partial:
   duplicate commercial registration not refused; agency approvals; seller's bank as text only; post settings; all 5
   agency actions; monitoring; source changes.
2. Missing from the MVP list (`research/17` §2): exports; creating documents in Sila (invoice, packing list,
   certificate of origin); pricing and billing; screening Kuwaiti parties and denied-party lists; PACI Mobile ID;
   hosting in Kuwait and ISO 27001; AI reading in production.
3. Missing for later stages: KGAC data channel and simulator, the restriction table, the pilot charter, the risk
   analyst role, verification at source (MOCI, KCCI), terminal status, gate appointments, KNET, corridors, a public API
   with webhooks, DCSA PINT live, RFC 3161 time-stamps, the TradeTrust mirror, WCAG.
4. `docs/build/STATUS.md` (9 Oct) and `READINESS.md` (5 Oct) are stale; the current record is `RELEASES.md`,
   `CONSOLIDATION-ROADMAP.md`, `MANUAL-RUNS-LOG.md`, `RUN-PLAN.md` (D1 to D899).

## 4. Known open problems the audit starts from (each to be confirmed today)

1. **Coverage gaps** (`FINDINGS.md`): G6 no live suite drives customs' acts on the value card; G7 15 checks and 5
   origin proofs are planted in no walk; G8 112 of 275 refusal codes provoked by no test; G9 no list of commands the
   screens never send.
2. **Never run by hand** (`MANUAL-RUNS-LOG.md`): exceptions E4 (agencies), E8 (cancelling at each stage), E9 (changing
   goods, payment, Incoterm, bill form, broker, dates, mode), E10 (several parties), E11 (companies and people), E12
   (timing); the pass over every screen outside a file; round 2's runs 2 to 29; on 1 December, no commercial value by
   air was left at the delivery order, and credits by eBL, air, road and bulk, D/P, D/A by eBL, air and road, Murabaha
   and repair returns were not run.
3. **Owner questions never answered** (`MANUAL-RUNS-LOG.md`): M4, M9, O1, M18, M20/M34, M46, M48, M72, M100, M110,
   M114, M149, the credit omitting health and halal certificates (runs 15 to 19), PAFN's sampling line hidden from the
   trade, DPU unloading in the customs value (run 21), returned goods after repair (run 28), the courier tracking of a
   health certificate (run 29); V2, V3, V6, V14, V17 to V20, V23, V25, V26 (1 December).
4. **`AUDIT-R11.md`**: 27 items with no status column (#1 documents asked before the credit exists, #3 "compliant"
   before the bank examines, #4 a credit counted while pending, #9 a sanctions false positive shown to customs, #12 to
   16 reader misses, #24 goods origin defaulting to the supplier's country, and more).
5. **`WORKFLOW-GAPS.md` §7** (27 October): rows 1, 2, 4, 7 to build; 8 to test; 10, 11 to verify; 3 and 13 for the
   owner; 5 phase 2. §4: seven broker questions.
6. **`EBL-AUDIT.md` §4.4 to 4.6**, **`BANKS-AUDIT.md`** items left to the bank, **`TEXT-AUDIT.md`** left open,
   **`DEFECTS.md`** gaps 1 and 2, **RUN-PLAN D899** (leads from one act-table chain).
7. **`REGULATORY-GAPS.md`**: exports' 18-item ban list; circulars only pasted by the admin; WOAH notices not
   connected; texts cited but not held (MOCI 59/2010, Instruction 12/2008, the fireworks decision, MOH 237/2026); the
   Kuwait-only list of 5 December.

## 5. Read in the code, to prove or drop

**Security and operations**
1. MFA is never required: every session is created `mfaDone: true` (`server/src/auth/oidc.ts:222`,
   `routes/test-sign-in.ts:51`), so the `mfaAt` checks always pass, for customs and Sila's staff too. Confirmed in code.
2. `staffWith` (`server/src/http/staff.ts:11`) checks the seat and its permission, not how the caller came in; claim:
   a Sila staff API key with "act" access reaches the admin routes (remove companies, delete people).
3. The CSRF header is compared with `!==` (`routes/auth.ts:80`), not in constant time. Confirmed.
4. `TRUST_PROXY` defaults to "true" (`config.ts:30`): any client sets its own IP where the variable is unset. Render
   sets it. Confirmed.
5. The fallback CSP allows `'unsafe-inline'` scripts (`app.ts:43`); claim: some pages are served without their hash
   pin.
6. `/api/verify` by a bank-set reference or file fingerprint describes the documents to anyone (`routes/verify.ts`):
   which fields of a trade document it shows to the public is to check.
7. A session stays alive when Keycloak can't be reached (`auth/kc-session.ts:28`).
8. Render: the app runs as the schema owner (no `APP_DB_ROLE`, migrations on start), so the append-only triggers can
   be switched off by the app's own login; no `FILES_KEY` (file keys derived from `APP_SECRET`); `CLAMAV=off`;
   `MAIL_TRANSPORT=log` with recipients and subjects in the log; no backup set up in the repository; Frankfurt.
9. Request links have no fixed expiry while the party is on the file; tokens are kept sealed, not hashed only
   (security backlog O2).
10. `commands.args` keeps every command's arguments with no purge; signatures keep IP and user agent forever.
11. Outbound fetches follow redirects to any host (`lib/get.ts:34`).
12. CI's OWASP ZAP step is `continue-on-error`: it never fails a release run.
13. The test reset route has no authentication; it is held off only by `TEST_ROUTES` and `NODE_ENV`.

**Rules and flow**
1. `check-law.ts` and `engine.ts` disagree: "account" is cited for a check that doesn't exist; "added" has no
   citation; "transfer" cites the amount, the engine compares currency and account only.
2. `no_delivery_order` is built as a refusal (`procedure.ts:405`) under a comment that calls these flags; it stops
   approval and filing.
3. An unknown tariff line or a specific duty is estimated at 5% (`tariff.ts:1022`); postponed nicotine lines too.
4. Commands with no actor check inside the function (`publishRules`, `regulationChanged`, the system commands): safe
   only if the registry marks each system-only. To check one by one.
5. Admin preview: the customs and agency screens still show action buttons; only the server refuses them.
6. `/admin/reset` in live renders "clear every file" when opened by URL; only the menu and the server gate it.
7. The auth-flow pages call the API with no live-mode guard.

## 6. The visual tour (local stack, `release0`, demo scenario, 6 December)

Signed in through Keycloak as nine seats: importer (Gulf Horizon), supplier (Ningbo Everbright), forwarder (Al-Wafra),
shipping line (Pearl Gulf), shipping agent (Gulf Maritime), broker (Al-Mirqab), customs pre-arrival desk, the head of
Shuwaikh Port, Sila's reviewer. About 120 screenshots, plus the importer in Arabic on a phone. They are not in the
repository: the audit repeats the tour (M11). Pages opened read-only; no act taken. What the screens showed:

1. **A wrong lead on a file at sea.** SF-26-0418 (desks from Jebel Ali, collecting documents, declaration not
   prepared): the importer's lead says "Mark the goods released once customs releases them", and its button is a
   different act, "Record the originals received". The same in Arabic. Against D302 (release only after arrival and
   filing) and the design rule (the one thing to do now).
2. **New tyres still asked for a pre-shipment KUCAS report.** SF-26-0415 (new pneumatic tyres, Thailand): the supplier
   is asked for the technical inspection report, and customs sees it as required. The research settled that new tyres
   are KUCAS Group III under the local procedure, with no pre-shipment report. Open on `release0`.
3. **No duty estimate on a USD invoice.** SF-26-0418's Customs tab: "No exchange rate for one of the currencies, so no
   estimate"; the customs value rows are blank. Locally the FX feed is off. The audit checks what Test and Production
   show, and whether a missing rate should leave the customs value blank too.
4. **Seed data that doesn't hold together.** SF-26-0361: "woven fabrics of cotton" sold by a lighting maker. SF-26-0377:
   the broker's message says "Filed yesterday in the customs system as TD-26-0884731" while the file still waits for
   filing. The demo data is what the films, the site's `/show` scenes and the manual runs use.
5. **The Suggestions pill covers content** on every file screen: the payment and invoice facts, the customs toggle's
   text, the step list on a phone. Noted in the U audit and still open.
6. **A 401 in the console on every signed-in page**, not only public ones (FINDINGS #73 was deferred for public pages).
7. **Actions are mixed:** boxed buttons (History, Messages, Request a document, Accept the order, Decline it) beside
   clickable words (Change dates, Correct the details, Close this file, Let it send them, In bulk, on a chartered
   vessel?). There is no rule yet for which is which.
8. **The goods title differs by language:** "Desks" in English, "طاولات (مكاتب)، من خشب من النوع المستخدم في المكاتب"
   in Arabic.
9. **What worked as expected:**
   - every seat landed on its own workspace;
   - Arabic at 390 px kept to the screen width;
   - customs' pre-arrival desk showed signals with their reasons (a duplicate invoice across files; an export value 27%
     above the invoice);
   - customs' questions, with documents attached to the answer;
   - the supplier's order card with its documents;
   - the admin queues, the desks preview, the audit log and platform health.
10. **The local build needed a reinstall:** `node_modules` held Next.js 16.4.2 while the lockfile pins 16.4.6 (Omar's
    SEC-07). Next refused to build with a known vulnerability until reinstalled. Not a defect in the repository; CI
    installs from the lockfile.
