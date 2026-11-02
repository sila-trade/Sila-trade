# Releases: what runs where

Two platforms since 2 November. **Production** (`sila-trading.com`) runs `main`; **Test** (https://sila-iyj8.onrender.com)
runs `sila-redesign`; work collects on the work branch first. This page says what each one runs and what waits, and is
updated with every release.

## Now (2 November, 11:00 UTC)

| | Branch | Commit live | What it carries |
|---|---|---|---|
| **Production** | `main` | 90c77dda (app and sign-in) | The release of 2 November morning; clean database, the owner's admin, the mailbox, the domain |
| **Test** | `sila-redesign` (at d8d68065) | 7aaa56b3 (app); sign-in 90c77dda | Production's code + D56, D57, D58 order row, D59–D63; a road import ran A to Z on it (SF-26-01088) |
| **Work branch** | `wip/library-2026-10-30` | d8d68065 (not deployed) | Test's + the D58 Arabic sweep |

`sila-redesign` is ahead of what Test runs: 75fa2d6c (batch C, with the search engines fix) waits for its CI release run. Since 10:44 GitHub
starts no job on the repository (both runs on d8d68065 failed in two seconds with no machine given): the eleven release
runs since 1 November, about 185 machine-minutes each, used the month's included Actions minutes. The owner raises the
Actions budget (or the plan) in the organisation's billing; then the release run is started again.

## Waiting for Production, in order

| Batch | Commit | Fixes | CI release run | On Test | Owner checked |
|---|---|---|---|---|---|
| A | 70906439 | D56 (major), D57, D58 order row | passed | yes | screenshots sent |
| B | 7aaa56b3 | D59 (major), D60, D61, D62, D63 | passed (run 194) | yes | screenshots sent |
| C | 75fa2d6c | D58: about 280 Arabic sentences; search engines read Production's public pages (Test hidden) | running (run 199) | not yet | — |

Each batch includes the ones above it. Production takes one commit, never a mix.

DNS (2 November, the owner's word, through Wix's API): Google's site verification TXT on `sila-trading.com`; `www` now a
CNAME to `sila-production.onrender.com` (it named Test's address, which worked only because Render routes by name).

## The gate to `main` (all four, every time)

1. CI's release run passed on that exact commit.
2. That commit is live on Test.
3. The owner has seen the fixes on Test.
4. The owner says to ship that commit to Production.

Then, and only then: `main` fast-forwards to that commit; Production's app is deployed with it (its sign-in only when
`infra/keycloak` changed since Production's commit); health and sign-in are checked on `sila-trading.com`; a line is
added below.

## Production's releases

| Date | Commit | What | Checked |
|---|---|---|---|
| 2 Nov 2026 | 90c77dda | First release on the new Production (clean database, base data) | health, sign-in page, realm; the owner's admin and mailbox carried over from Test |
