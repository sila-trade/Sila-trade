# Releases: what runs where

Two platforms since 2 November. **Production** (`sila-trading.com`) runs `main`; **Test** (https://sila-iyj8.onrender.com)
runs `sila-redesign`; work collects on the work branch first. This page says what each one runs and what waits, and is
updated with every release.

## Now (2 November, 21:20 UTC)

| | Branch | Commit live | What it carries |
|---|---|---|---|
| **Production** | `main` (at 17797596) | 17797596 (app); sign-in 90c77dda | Test's version: batches A–E (the Russian site and language menu, the link card, D56–D65, the Arabic sweep, search engines) |
| **Test** | `sila-redesign` | f75f1618 (app); sign-in 90c77dda | Production's code + batch F (Test hidden from search engines) |
| **Work branch** | `wip/library-2026-10-30` | (not deployed) | Test's |

## Waiting for Production, in order

| Batch | Commit | Fixes | CI release run | On Test | Owner checked |
|---|---|---|---|---|---|
| F | f75f1618 | The line's draft bill takes the shipper's packages, weights and HS code (the server's draft); the importer records a bank's release only once the transport document is in, never on an eBL file; "Hand over" for an eBL passed to the party it is made out to, "Endorse" from there (owner, 2 Nov), the eBL notices' Arabic agreement; run driver: each run's own credit number and verified IBAN. The stricter eBL issue rule was tried and withdrawn (walks: a bank new to Sila joins after the issue) | run 209 passed (207 failed on the withdrawn rule) | 2 Nov | no |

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
| 2 Nov 2026 | 17797596 | Batches D and E: the language menu and the public site in Russian, the link card and phone icon, D64, D65, the bank-release wording (owner: "Yes", 14:35) | health, sign-in, the Russian pages (no English left), the card and icon served, robots.txt, sitemap (18 pages), noindex on workspaces; app only |
