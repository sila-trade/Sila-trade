# Releases: what runs where

Two platforms since 2 November. **Production** (`sila-trading.com`) runs `main`; **Test** (https://sila-iyj8.onrender.com)
runs `sila-redesign`; work collects on the work branch first. This page says what each one runs and what waits, and is
updated with every release.

## Now (5 November, Production at batch O, Test at batch P)

| | Branch | Commit live | What it carries |
|---|---|---|---|
| **Production** | `main` (at 407381a4) | 407381a4 (app); sign-in 90c77dda | Test's version: batches A–O, shipped on the owner's command (4 Nov, after release run 243) |
| **Test** | `sila-redesign` | 50823b3d (app); sign-in 90c77dda | Production's code + batch P (the reader) |
| **Work branch** | `wip/library-2026-10-30` | (not deployed) | Test's + D181, D182 (re-check of batches M–O) |

## Waiting for Production, in order

| Batch | Commit | Fixes | CI release run | On Test | Owner checked |
|---|---|---|---|---|---|
| F | f75f1618 | The line's draft bill takes the shipper's packages, weights and HS code (the server's draft); the importer records a bank's release only once the transport document is in, never on an eBL file; "Hand over" for an eBL passed to the party it is made out to, "Endorse" from there (owner, 2 Nov), the eBL notices' Arabic agreement; run driver: each run's own credit number and verified IBAN. The stricter eBL issue rule was tried and withdrawn (walks: a bank new to Sila joins after the issue) | run 209 passed (207 failed on the withdrawn rule) | 2 Nov | shipped 4 Nov |
| G | 542db134 | The eBL's history says "handed over" from the holder it was made out to; a possible name match on a sanctions list is for Sila's reviewer alone, and only a suspension holds a company; Sila's team opens a line's or agent's account by adding its first person, as for a bank; Sila's eBL Rulebook 1.0 (its page, and accepted by the signature at a company's first eBL act); the importer's eBL surrender leads after arrival; presenting documents with the eBL is one signed act; an eBL amendment can be declined by its issuer or withdrawn by the holder; a supplier's bank accounts, several, each verified from its bank's letter, one named per file, a collection's proceeds to a verified one (owner, 2–3 Nov). Test fixes after run 211: the screening test, the walks' insurance cover date, the live suite's button name | run 212 (211 failed on three tests, fixed) | 3 Nov | shipped 4 Nov |
| H | 1b8c2529 | The overnight runs and audit (RUN-PLAN D67–D86): Murabaha in practice's order (the sale offered once the bank holds the bill, a request for payment after honouring, the release only after the sale, the financing told to every party, "still with your bank" only once presented); a provider's sending limit holds the e-mail queue until the time it names, spending no tries; documents named by their file (a Murabaha contract, a trust receipt, a request for acceptance) on the verify page; PDF names in Turkish, Polish or Czech letters, "Presented to", long numbers; Arabic agreement in e-mails and screens; a credit read from its SWIFT MT700/MT707 print; the amendment steps' wording; "1 document"; the bank's step to open its account to receive an eBL | run 215 | 3 Nov | shipped 4 Nov |
| I | 448f8bc2 | The owner's decisions of 3 November (O1–O15, docs/build/RUN-PLAN.md): brokers invite only, a broker opens no shipment for a client; every screen shows the exact current status with the open requests on it (O13); every party's step, the check sentences, the notices and e-mails rewritten to plain sentences in English and Arabic, without semicolons or legal references; financing fixed at opening, the Murabaha order subject to the bank, the bank's letter kept between importer and bank, another bank after a decline, goods collected as the bank's agent under a guarantee, times on the viewer's clock; a paper bill endorsed only once the bank holds it, the insurance line, 10 rows a page, the surrender card, the bank space; D87–D90 | run 221 (217 and 219 failed on live checks still reading the old sentences, fixed) | 3 Nov | shipped 4 Nov |
| J | d31a4620 | The by-hand runs R4 and R5 (RUN-PLAN D108–D128): Murabaha chosen in the new-shipment wizard and its key facts, a further shipment under the same credit, presenting again after a refusal, the proforma's autofill, the declaration step on GCC goods and the broker's sheet; the collecting bank's own reference when it takes a collection on; the collection instruction's and terms' sentences; the line records the day the goods went on board when it issues an eBL; a bank named for a collection decides its financing first; Murabaha and the trust receipt under a collection against payment, never under one against acceptance; the importer is not asked for the eBL title the financing bank holds | run 227 (223 failed on two catalogue messages, 225 on the eBL issue's day on board in the server's command list; both fixed) | 4 Nov | shipped 4 Nov |
| K | 86788903 | The by-hand runs R5 and R6 (RUN-PLAN D129–D147): the seller's step while its documents wait on the bank; the importer's dishonoured accepted draft and its return; the eBL's day on board in the preview and the signature; the collecting bank's page no longer breaks once documents go unpaid on an eBL file, and returning the eBL returns the documents with it; the importer's refusal leads its panel; Murabaha and the trust receipt under a collection against payment said as they are to the importer and the bank (agree the sale, never pay); the seller may have the documents released to the importer itself free of payment; twelve sentences with a semicolon and the remaining bracketed labels split into plain ones | run 229 | 4 Nov | shipped 4 Nov |
| L | 656ea77b | The overnight runs R7 and R8 (RUN-PLAN D148–D163): a bank that declined a collection sees its page; the collection steps say what each party waits on, protest only against acceptance, and what the seller's instruction says on unpaid documents; the brackets put back where the owner wants them (owner, 4 Nov); the importer's "I have paid" reaches its payment card; the reader takes an MT103's amount, currency and account; a straight eBL is named so, passed on by transfer, and surrendered only by its consignee; the eBL's holder opens the eBL it holds; no surrender or pass-on while an amendment waits; a reissued eBL is what the checks read; an unstated volume prints blank | run 231 | 4 Nov | shipped 4 Nov |
| M | 2b225625 | After batch L (RUN-PLAN D164–D170): an eBL amendment keeps the consignee and "to order" as issued (owner: locked); the e-mails on unpaid documents; the line's page after a surrender; the text pass over every window, step and e-mail from the runs (owner, 5 Nov) and its review on screen (the draft not accepted, the eBL file's bill steps, a collection's documents returned to the seller, the holder named on the amendment page); "Other instructions to the bank" on the collection instruction (owner: yes); paid in advance, the seller only confirms the money arrived, with no balance step (owner, 5 Nov) | run 233 | 4 Nov | shipped 4 Nov |
| N | 9d87d638 | The owner's four yeses of 5 November (RUN-PLAN D171–D177): a file isn't closed while its eBL is live, and an eBL ends only by surrender to the line or paper originals from the line (every "another platform" wording gone); eBLs with other platforms and carriers' own systems set aside in one switch, the code kept; the seller may add a bill of exchange under D/P; under an eUCP credit nothing goes to the bank by courier; the credit's consignee (46A) and a warning before presenting when the transport document is made out otherwise; the company page no longer asks for the DCSA key while interop is off | run 239 | 4 Nov | shipped 4 Nov |
| O | 407381a4 | Hybrid under eUCP (RUN-PLAN D178, D179, owner 5 Nov): the seller may also send paper originals to the bank beside the presentation in Sila, the bank records them received apart; the bank may examine at once, and its five banking days run from the paper's receipt (eUCP Art. e7); sent that way, the paper goes through the bank to the importer. The consignee box stays | runs 241, 243 | 4 Nov | shipped 4 Nov |

| P | 50823b3d | The reader (RUN-PLAN D180, owner 5 Nov): Sila's own OCR in the app, Tesseract's Arabic and English models on every page with Arabic or no text of its own, each word from the model of its script, checked against the PDF's own text; Arabic labels, currencies in words, an Incoterm's Arabic place, rows of codes on right-to-left pages, a total row's amount. Checked on Test: an Arabic certificate read whole from its PDF and from a scan (5 Nov) | run 246 | 5 Nov | |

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
