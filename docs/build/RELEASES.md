# Releases: what runs where

Two platforms since 2 November. **Production** (`sila-trading.com`) runs `main`; **Test** (https://sila-iyj8.onrender.com)
runs `sila-redesign`; work collects on the work branch first. This page says what each one runs and what waits, and is
updated with every release.

## Now (2 November, 10:30 UTC)

| | Branch | Commit live | What it carries |
|---|---|---|---|
| **Production** | `main` | 90c77dda (app and sign-in) | The release of 2 November morning; clean database, the owner's admin, the mailbox, the domain |
| **Test** | `sila-redesign` | 70906439 (app); sign-in 90c77dda | Production's code + D56, D57, D58 (order row) |
| **Work branch** | `wip/library-2026-10-30` | 2e61024c (not deployed) | Test's + D59–D63 + the D58 Arabic sweep |

## Waiting for Production, in order

| Batch | Commit | Fixes | CI release run | On Test | Owner checked |
|---|---|---|---|---|---|
| A | 70906439 | D56 (major), D57, D58 order row | passed | yes | screenshots sent |
| B | 7aaa56b3 | D59 (major), D60, D61, D62, D63 | running | not yet | — |
| C | 2e61024c | D58: about 280 Arabic sentences | not started | not yet | — |

Each batch includes the ones above it. Production takes one commit, never a mix.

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
