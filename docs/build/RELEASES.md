# Releases: what runs where

Two platforms since 2 November. **Production** (`sila-trading.com`) runs `main`; **Test** (https://sila-iyj8.onrender.com)
runs `sila-redesign`; work collects on the work branch first. This page says what each one runs and what waits, and is
updated with every release.

## Now (2 November, 14:25 UTC)

| | Branch | Commit live | What it carries |
|---|---|---|---|
| **Production** | `main` (at 75fa2d6c) | 75fa2d6c (app); sign-in 90c77dda | Batches A, B and C on the release of 2 November morning: D56–D63, the Arabic sweep, its public pages open to search engines |
| **Test** | `sila-redesign` | 17797596 (app); sign-in 90c77dda | Production's code + batches D and E (Test hidden from search engines) |
| **Work branch** | `wip/library-2026-10-30` | (not deployed) | Test's + the run driver's fixes since batch E (test tooling only) |

## Waiting for Production, in order

| Batch | Commit | Fixes | CI release run | On Test | Owner checked |
|---|---|---|---|---|---|
| D | (this commit) | The language menu and the public site in Russian (owner, 2 Nov); D64 (the sooner due date leads a party's list); D65 (four fish-fillet names in English); the bank-release wording (D66's eBL part withdrawn by the owner: an eBL file takes its bill only from Sila until Sila connects to other eBL platforms); the run driver's fixes; the broker deck | passed (run 202) | yes (13:40) | Russian screens sent; ships with what Test runs when the owner says |
| E | 17797596 | The link preview card and phone icon (a shared link shows Sila); the rule that every change to Production waits for the owner's command | passed (run 204) | yes (14:20) | waits for the owner's command |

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
| 2 Nov 2026 | 75fa2d6c | Batches A, B, C: D56–D63, the Arabic sweep (D58), search engines read the public pages (owner: yes, 12:40) | health, sign-in, robots.txt, sitemap (18 pages), noindex on workspaces, sign-in and Render's address; app only (no sign-in or database change) |
