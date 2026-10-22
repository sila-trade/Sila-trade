# What Sila promises customs and the agencies, held to it (23 Oct)

Step 4 of the plan. Each promise the site's government page and the north star make to customs and the agencies,
what delivers it, the test that proves it from the officer's seat, and what was wrong.

| # | The promise | What delivers it | Proved by | Found |
|---|---|---|---|---|
| 1 | With the importer's consent, signed and checked documents reach the post and the approving agencies before arrival, as they are submitted. | The importer's consent (sharing, or sending to customs); each document released as it comes in (`releaseDocuments`, `autoSends`); the file reaches the post with its first documents (`reachCustoms`), and each agency once the invoice shows its goods (`reachAgency`). | Every walk: the desk holds the file exactly while Sila lets that body see it, and its view of each document and check is Sila's (`journeys.test.ts`, the desks' comparison). | A document back with its sender isn't released to the desks until corrected: right, and now allowed for in the walks' comparison. |
| 2 | Every document is signed by its sender, fingerprinted, and verifiable by its number or the copy received: who sent it, when, and whether it has changed. | `server/src/routes/verify.ts`: by the copy's SHA-256, the sender, the signer, the time, a newer version; by a number alone, only that it came through Sila and from whom. | `api.test.ts`, `seal.test.ts` (database lane). | |
| 3 | The checks have already run; each file is ranked by what they found and the duty at stake. | `signals.ts` (fixed rules, each with its reason); the desk's four levels, high where duty is at stake (`app/customs/page.tsx`). | `signal-applied.test.ts`; every walk compares the desk's signals with Sila's. | |
| 4 | Declared values are set against Kuwait's imports of the same goods and the exporter's export declaration. | `valuation.ts` (UN Comtrade benchmarks), `exportCheck` in `engine.ts`. | `checks.test.ts`, `rules.test.ts`. | |
| 5 | PAFN and PAI see regulated goods before arrival, and plan sampling and inspection. | The agencies' desks (`agency.ts`): their document checks, the plan and its day as a heads-up, the outcome recorded from their own system. | Every walk with regulated goods, each agency's desk compared with Sila's; `agency-plan.test.ts`. | |
| 6 | Questions and answers stay on the file's record. | Questions from customs and the agencies, answered in words or with documents, on the file's ledger. | The walks' question turns. | |
| 7 | Look up a shipment by declaration, bill of lading, container or truck plate. | `components/sila/lookup.tsx` over the file's references. | `lookup-refs.test.ts`. | |
| 8 | A filing package with the declaration: the check report and every document in one PDF the officer can verify. | `server/src/pdf/filing.ts`. | `pdf.test.ts` (database lane). | |
| 9 | A monthly integrity brief for the head of each post: problems caught before filing, in aggregate. | `brief.ts`, kept each month by `server/src/ops/briefs.ts`. | `brief.test.ts` (database lane); `checks.test.ts`. | **Fixed.** It counted only checks failing now, so a problem caught and put right before filing, which is the value it reports, counted as nothing. The file now keeps each check that failed before its declaration (`caught`), and the brief counts those. |
| 10 | Each file downloads on the WCO Data Model, ready for a clearance system. | `wco.ts`; the download on customs' pack and the broker's sheet. | Since 23 Oct, every walk that reaches a filed declaration (all 4,229): one goods item per line with a code of Kuwait's tariff, an origin and a value, adding up to the invoice; the importer's licence and customs code; the transport document; the office (`journeys.test.ts`, `wcoProblems`). | No test before. It passes; the one walk without a customs code registered its client without one, which the sign-up form doesn't allow. |
| 11 | Posts can opt in to a heads-up of the arrivals due, for files the trader agreed to share. | The officer's choice (`setDigest`), and the post's arrivals within the notice its head set, in the day's e-mail (`sendDigests`). | `reach.test.ts`. | |

## What the decks promised that the product doesn't do

The business plan (English and Arabic) and the strategy deck of September promised a QR code on every document printed
from Sila, to scan and verify. Sila has none (the owner's rule: no QR anywhere); it verifies a document by its number,
or by the copy received. Each now says so, and the PDFs are made again. The government deck had no QR left; three
Arabic lines for text it no longer carries are removed from its translations.
