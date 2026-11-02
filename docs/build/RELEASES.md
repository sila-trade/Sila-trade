# Releases: what runs where

Two platforms since 2 November. **Production** (`sila-trading.com`) runs `main`; **Test** (https://sila-iyj8.onrender.com)
runs `sila-redesign`; work collects on the work branch first. This page says what each one runs and what waits, and is
updated with every release.

## Now (2 November, 12:20 UTC)

| | Branch | Commit live | What it carries |
|---|---|---|---|
| **Production** | `main` | 90c77dda (app and sign-in) | The release of 2 November morning; clean database, the owner's admin, the mailbox, the domain |
| **Test** | `sila-redesign` | 75fa2d6c (app); sign-in 90c77dda | Production's code + batches A, B and C: D56–D63, the Arabic sweep, search engines (Test hidden) |
| **Work branch** | `wip/library-2026-10-30` | (not deployed) | Test's + D64 (the sooner due date leads a party's list), D65 (four fish-fillet names in English), the bank-release wording (D66's eBL part withdrawn by the owner: an eBL file takes its bill only from Sila until Sila connects to other eBL platforms), the run driver's fixes, the broker deck |

## Waiting for Production, in order

| Batch | Commit | Fixes | CI release run | On Test | Owner checked |
|---|---|---|---|---|---|
| A | 70906439 | D56 (major), D57, D58 order row | passed | yes | screenshots sent |
| B | 7aaa56b3 | D59 (major), D60, D61, D62, D63 | passed (run 194) | yes | screenshots sent |
| C | 75fa2d6c | D58: about 280 Arabic sentences; search engines read Production's public pages (Test hidden) | passed (run 199) | yes | Arabic screens to send |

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
