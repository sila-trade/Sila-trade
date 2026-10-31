# The night of 31 October: the plan, recorded and followed

The owner, 31 October, before sleeping: finish the verification stages, build every fix with its tests, deploy, then
run the product on hosted as real users would, every window of every party read critically; fix what the runs find,
test, deploy again; in the morning, the list of fixes done and live. Each fix is recorded with its before and after in
`FIXES-2026-10-31.md`, so the owner can cancel any one and the product goes back to what it was (above all the fixes
of design and wording). Staying true to the law and to the workflow as consolidated (`TRADE-FLOWS.md`, the owner's
decisions) comes before any fix: a fix that would change who decides, or what the law asks, is recorded as a question,
not built.

## Order

| # | What | Done when |
|---|---|---|
| 1 | Stage 5 in part: the 27 pages no live suite opens (the agencies' 6 out), as the party that sees each, in four views (English and Arabic, laptop and phone): console errors, the page wider than the screen, controls without a name, the layout checker, every internal link answered; the forms on them pressed. Every e-mail kind's button landing on a page that exists | Findings recorded |
| 2 | Stage 6 in part: what can be checked by machine tonight in §12 and §13 (sign-in and sessions, who reads what over the API, the services Sila depends on failing) | Findings recorded |
| 3 | Fix batch 1: W (63, 64), X (66), Y (67), Z (68), AA (69), BB (70, 71) and what 1 and 2 find; each with its test, each in the ledger with its before and after | Tests pass; ledger written |
| 4 | Release 1: `scripts/check.sh --full`, the live suites the fixes touch, `sila-redesign`, CI's release run, the deploy, the check on hosted | Live |
| 5 | Stage 7: runs on hosted as real users, through each party's own screens and links, with printed PDFs: at least an open-account file by sea with a planted defect and its correction, a letter of credit, and an advance payment whose order changes after acceptance (A). Every window of every party read against `CHECK-PLAN.md` §4 and the workflow; findings in `RUN-HOSTED-2026-10-31.md` | Runs done; findings recorded |
| 6 | Fix batch 2: what the runs find; tested; in the ledger | Tests pass |
| 7 | Release 2, as 4 | Live |
| 8 | For the owner in the morning: the fixes done and live, each with its before and after; what is waiting for the owner | Written |

## On hosted

Hosted is a sandbox (test data only). The runs use the test companies made for earlier runs and new registrations, each
through Sila's own screens and e-mails (the e-mailed links read from the sandbox's sent mail); banks through the Sila
Test Bank (`org-qjqq0ym3s8ejbqxm`) and its link, never the other test bank. Nothing is done as Sila's admin: no staff
account is made, and the owner's own sign-in is not touched.
