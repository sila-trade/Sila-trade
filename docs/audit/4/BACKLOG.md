# The backlog: everything still open, in order

Made by the fourth audit (12 December 2026, audited commit `4ec21b59`). It replaces `docs/audit/3/BACKLOG.md`. It merges what that backlog still holds open, `docs/build/PRODUCT-ROADMAP.md`'s open items and the fourth audit's cards (`docs/audit/4/REGISTER.csv`).

Order: by severity, then the trade flow before the agency desks, then what unblocks the most. Size: S (a day or less), M (a few days), L (a week or more).

1. **Hold the delivery order while the bank holds a multimodal bill into the airport** (High, S)  
   IDs: FD-01.  
   The rule: procedure.ts billAtBank: gate on paperBills(s), not on mode.  
   Waits on: nothing.

2. **Give MOH's narcotics permit its own document type so the goods' other approvals stay asked, and name its MOH unit** (High, S)  
   IDs: RL-01, RL-06.  
   The rule: engine.ts buildChecklist one item per type; requirements.ts moh-controlled; itemFor ignores r.label.  
   Waits on: nothing.

3. **One arms list for the UN bans on Iran and North Korea, covering the lines Kuwait's tariff names military** (High, S)  
   IDs: RL-05.  
   The rule: regulation/lists.ts IRAN_ARMS and DPRK_BANNED's arms entries.  
   Waits on: nothing.

4. **Key each origin group's certificate apart, then take the duty exemption line by line for the claim that failed** (High, M)  
   IDs: RL-02, RL-03.  
   The rule: engine.ts reorigin and itemFor keys; filing.ts gccClaimUnmet and tariff.ts dutyLine.  
   Waits on: nothing.

5. **Hosted security settings, Test first then Production: the app's own database login, files key, backups apart with a restore drill, the mail records** (High, S)  
   IDs: SEC-A005, SEC-A006, SEC-A009, SEC-A020.  
   The rule: render.yaml and hosted settings.  
   Waits on: the owner's word for each change on Production; the mail records at Wix.

6. **Launch gates outside the code: the company, the terms and data agreement with counsel, hosting in Kuwait** (High, L)  
   IDs: third audit backlog 18.  
   The rule: outside the code.  
   Waits on: the company's incorporation, counsel and a Kuwaiti host.

7. **Show a request link's failed e-mail by reading the opened token, and record bounces after the provider accepted** (Medium, M)  
   IDs: PS-02, PS-17.  
   The rule: core/projection.ts mail lookup; outbox delivery status.  
   Waits on: nothing.

8. **Serve the file's record only to its parties (or audited staff with the preview permission)** (Medium, S)  
   IDs: PS-03.  
   The rule: routes/api.ts /api/files/:id/record.  
   Waits on: nothing.

9. **Warn of free time by band (3 days or less, then the last day), not on exact days** (Medium, S)  
   IDs: FD-06.  
   The rule: actions.ts remindDue free-time block.  
   Waits on: nothing.

10. **Before filing only the importer closes; the broker closes once the declaration is filed** (Medium, S)  
   IDs: FD-02.  
   The rule: policy.ts closesUncleared.  
   Waits on: nothing.

11. **Require the bank's own reference on a collection's answer and a financing decline** (Medium, S)  
   IDs: FD-03.  
   The rule: actions.ts answerCollection, answerFinancing.  
   Waits on: nothing.

12. **Ask the invoice to state what the credit's 46A asks, not what its missing calls imply** (Medium, M)  
   IDs: FD-04.  
   The rule: bank.ts invoiceStatesUnderCredit.  
   Waits on: nothing.

13. **Read the model-year split from the national digits or the Arabic name for all 24 car lines** (Medium, S)  
   IDs: RL-04.  
   The rule: engine.ts MODEL_YEAR, modelYears.  
   Waits on: nothing.

14. **Put the file's checks in its record PDF** (Medium, S)  
   IDs: FD-05.  
   The rule: server/src/pdf/record.ts recordPdf.  
   Waits on: nothing.

15. **Count a cancelled release-run part as replaced only by a later run of the same check in another workflow run** (Medium, S)  
   IDs: PS-01.  
   The rule: scripts/deploy.mjs replaced.  
   Waits on: nothing.

16. **Keep the push run from being cancelled by the release run, balance the database split, and state the release run's real time and cost** (Medium, S)  
   IDs: PS-05.  
   The rule: .github/workflows/ci.yml concurrency; server/scripts/test.mjs; CLAUDE.md.  
   Waits on: nothing.

17. **Sample the preflight's walks by what they vary, across every share** (Medium, M)  
   IDs: PS-04.  
   The rule: server/test/journeys.test.ts sampled; scripts/preflight.sh.  
   Waits on: nothing.

18. **Test a PDF action's own /S type, following references and /Next** (Low, S)  
   IDs: PS-06.  
   The rule: server/src/files/scan.ts onlyShowsAPage.  
   Waits on: nothing.

19. **Mask e-mail addresses in every logged string** (Low, S)  
   IDs: PS-18.  
   The rule: server/src/app.ts logger formatters.  
   Waits on: nothing.

20. **Read the bill's port of transhipment** (Low, S)  
   IDs: FD-09.  
   The rule: doc-fields.ts transport rows; server/src/reader/fields.ts.  
   Waits on: nothing.

21. **Link pages without their token say the link isn't complete** (Low, S)  
   IDs: PS-10.  
   The rule: useLinkState.  
   Waits on: nothing.

22. **A failed download says so wherever it is started** (Low, S)  
   IDs: PS-07, FD-08.  
   The rule: web/src/lib/live/api.ts download().  
   Waits on: nothing.

23. **Take a removed person off the clients assigned to them** (Low, S)  
   IDs: FD-10.  
   The rule: actions.ts person removal; assignClient.  
   Waits on: nothing.

24. **Give the goods-line boxes their reasons, inside the guard** (Low, S)  
   IDs: FD-07.  
   The rule: entry-rules.ts entryProblem, entryMissing.  
   Waits on: nothing.

25. **One touch size for every standalone control on a phone, and the phone check CI is said to run** (Low, S)  
   IDs: PS-11.  
   The rule: web/src/components/ui.tsx base.  
   Waits on: nothing.

26. **Long names never widen the monitoring page on a phone** (Low, S)  
   IDs: PS-16.  
   The rule: admin monitoring page OrgLine span.  
   Waits on: nothing.

27. **A staff page asks only what the seat may read and says each refusal** (Low, S)  
   IDs: PS-08.  
   The rule: admin/analytics/page.tsx, admin/page.tsx.  
   Waits on: nothing.

28. **Analytics says how many files a month's duty includes** (Low, S)  
   IDs: PS-09.  
   The rule: server/src/routes/ops.ts /api/admin/analytics.  
   Waits on: nothing.

29. **Arabic dates in the Arabic sentences of the record, the brief and the other PDFs** (Low, S)  
   IDs: FD-11.  
   The rule: server/src/pdf/kit.ts day.  
   Waits on: nothing.

30. **Derive the crawl's people from the seed: one per kind of company and staff permission** (Low, S)  
   IDs: PS-15.  
   The rule: web/tests/e2e-live/crawl.cjs people.  
   Waits on: nothing.

31. **The wording guard reads text between tags and every Arabic character** (Low, S)  
   IDs: PS-12.  
   The rule: server/scripts/check-wording.mjs.  
   Waits on: nothing.

32. **The core boundary guard reads every import form** (Low, S)  
   IDs: PS-13.  
   The rule: server/scripts/check-core-boundary.mjs.  
   Waits on: nothing.

33. **The coverage floor covers every rules file it measures** (Low, S)  
   IDs: PS-14.  
   The rule: coverage-floor.mjs FILES.  
   Waits on: nothing.

34. **The deploy refuses a realm change until it was applied in the sign-in's admin console** (Low, S)  
   IDs: PS-19.  
   The rule: scripts/deploy.mjs sign-in rule.  
   Waits on: nothing.

35. **Phone width for every party that acts, in both languages, in the release run (P3); the one act still unproved on screen (the seller instructing the bank on goods consigned to it)** (Medium, M)  
   IDs: roadmap P3, roadmap P2.  
   The rule: web/tests/e2e-live (crawl and functions).  
   Waits on: nothing.

36. **The owner's open scope questions: document types Sila lacks, switch and split bills, missing functions** (Medium, M)  
   IDs: DOC-015, FUN-006, FUN-007, FUN-015.  
   The rule: see the third audit's backlog 14.  
   Waits on: the owner's word.

37. **The mailbox's second approver** (Low, S)  
   IDs: PST-015 (rest).  
   The rule: see CONSOLIDATED.csv.  
   Waits on: the owner's word.

38. **Payments live through Tap** (Medium, L)  
   IDs: third audit backlog 24.  
   The rule: server/src/pay.  
   Waits on: Tap's merchant account.

39. **Import licence activities against the goods; dated tariff versions** (Medium, M)  
   IDs: roadmap 6.  
   The rule: data checks.  
   Waits on: the official sources.

40. **The agencies' instruments, PAI's energy list, the GCC AEO texts, the areas' Arabic names** (Medium, S)  
   IDs: AGT-010, AGT-021 (rest).  
   The rule: web/public/law.  
   Waits on: Fawaz's source PDFs.

41. **The GCC anti-dumping law's other measure forms** (Medium, S)  
   IDs: LKW-004.  
   The rule: tariff.ts measures.  
   Waits on: U-LKW-03.

42. **Customs' own tariff file and circulars as sources of record; Kuwait's sanctions list; Kuwait's list of terms** (Medium, M)  
   IDs: PST-008, PST-009, WRD-032.  
   The rule: reference data.  
   Waits on: a reader in Kuwait (the sites refuse the build machine).

43. **SPF, DKIM and DMARC for the mail domain** (Low, S)  
   IDs: roadmap: waits.  
   The rule: DNS at Wix.  
   Waits on: the Wix key.

44. **The next agency desks, in the owner's order of 29 November** (Low, L)  
   IDs: third audit backlog 25.  
   The rule: agency desks.  
   Waits on: a real agency's written agreement to a pilot.
