# Release of 29 October 2026, late

Today's fourth release. It ships at once because the owner's run on hosted was blocked (point 8: a document's save
failed). It carries the library as well, built earlier tonight.

## In it

- **The owner's eight points** (`OWNER-RUN-2026-10-29.md`):
  - an unsigned broker appointment goes with its file, and can be withdrawn (1);
  - the importer adds the supplier's pro-forma it holds (2);
  - the supplier reads the order, with the buyer's registered details, and accepts it before anything it sends (3, 4);
  - packages and weights only where an invoice states them (5);
  - the place-of-loading picker looks in the goods' country too (7);
  - the field limits are shared by the server and the form, and a flight is read as its flight numbers (8).
- **Test set 5, reissued:** the routers fly from Riyadh, as the file says
  (`Sila-test-set-5-v2.zip`, given to the owner).
- **The library:** goods codes, regulations and customs circulars, for brokers, customs and Kuwaiti importers
  (`LEGAL-LIBRARY-PLAN.md`, "Built").
- **Request a document** (the owner's decision, 29 October, night): at the top of the file, any company on it asks any
  other for a document, the title typed; it goes on their list with a notice, and whoever asked sees what is sent.
- **Suggestions:** a labelled button in the corner of every workspace and request link; what people send lands under
  the admin's new Suggestions tab, with the page it came from, each marked handled.

## Checks before the merge

- **Quick gate:** types, lint, 1,478 core tests. The database lane (390) passed on the same server code.
- **New tests:** `owner-run-29oct.test.ts` (9) and `library.test.ts` (8).
- **Walks:** they accept the order where the supplier's step asks it. The message catalogue gains "{name} accepted the
  order". The live matrix suite accepts it from a signed-in supplier's page.
- **Full gate:** passed (db 390; core with every step's screens 6,913; text audit, coverage floor and web build).
- **Full gate on the whole batch (1357022):** passed (db 392; core with every step's screens 6,914; text audit, coverage
  floor and web build).
- **Third CI round (57841e5) failed** in `plant.cjs` only: the step read the company page's PAI row while its form
  still waited for the server's answer, after the server already held the certificate. The step now waits for the row
  to show it; `plant.cjs` passed on the local stack (39 of 39). The walks gain the check that a cancelled or deleted
  file leaves nothing open on any party's home: every walk with its screens passed (6,914).
- **Second CI round (bc80a6f) failed** in `choices.cjs` only: the importer's signing window didn't open within ten
  seconds at the brokerage's appointment, a step that passed in the same job's next suite and in every other group.
  The batch goes again as one round.
- **First CI round (59e6877) failed:** the live suites opened the supplier's link and expected its documents, which now
  wait until it accepts the order. Nothing deployed. The suites now accept the order where the supplier first opens its
  link (`acceptOrder` in `lib.cjs`, and in the scenario's `go`). The test that declines the order keeps it unanswered.

## Not in it

- Point 6 (proforma and commercial invoice) is the owner's decision: `OWNER-RUN-2026-10-29.md`.
- The appointment left on hosted from before the fix needs Withdraw once, from the importer's home card.

## Released

- **d439af5**, merged into `sila-redesign` and deployed on 30 October at 01:00 (Kuwait 04:00). CI green on all eight
  jobs; the check after the deploy passed (26 of 26: health, scripts, legal pages, the admin's pages, customs' desk
  preview of every file).
