# Release of 31 October, morning (collected since the release of 31 October)

Every change since `f45b8b6` (live since 31 October, 02:46 UTC), in the order it went onto `sila-redesign`. It went
live on the owner's word of 31 October ("after all the fixes are done you deploy it to live"), in one deploy.

## In it

1. **A changed order goes back to the supplier** (the owner's choice A, 31 October). Once the supplier accepted the
   order, a change by the importer's side (or the broker that opened the file) to the goods ordered, the delivery
   terms, the payment or the transport document and its originals is put to the supplier, each term from what to
   what; the order stands as accepted until the supplier accepts the change, which is then made and told to everyone as
   any correction, or declines it with its reason, which the importer reads. The importer's side may withdraw a change
   not yet answered; one change waits at a time. The correction form says so. A reclassification of the invoice's lines
   is no change to the order (classification is the importer's and its broker's, for customs), nor are the parties or
   the origin: those apply at once, as before. A bill of lading drafted from the goods as they were goes back to its
   issuer to revise, and the shipper checks it again.

2. **The night's fixes, each with its before and after in `FIXES-2026-10-31.md`** (the owner, 31 October: any one can be
   cancelled, and the product goes back to what it was):
   - F1, the certificate of origin follows the invoice when the importer withdraws its own ask, or corrects the origin
     after the invoice came (findings 63, 64; Customs Instruction 43/2024).
   - F2, a brokerage's last licensed broker can't leave or be removed while files wait for its approval; a licence
     taken off is still recorded (finding 67; GCC Common Customs Law Art. 110).
   - F3, invoices in two currencies, each converted at its own rate on the declaration sheet, in the duty and in
     customs' signals (finding 68).
   - F4, a correction after the declaration was prepared sends it back to be prepared again, its broker told (finding
     69).
   - F5, the document form says each limit the server holds, naming the field (finding 66).
   - F6, a party that doesn't act reads whom the file waits for next: the proforma first under advance payment and a
     credit; under the banks, the importer settles once the documents are presented (findings 70, 71).
   - F7, the message box has a name for screen readers (finding 72).

## Checks

- Item 1: `order-change.test.ts` (12): put to the supplier with each term; accepted, declined with its reason,
  withdrawn; one at a time; the other corrections at once; a reclassification at once, beside a held payment change
  too; before the order is answered, at once; another supplier named takes the change; who may answer and withdraw.
  The walks' turns that correct the goods and the bill take the supplier's acceptance (every walk with every party's
  screens: 7,000); `scripts/check.sh --db` (core 1,566, database 401).

- Item 2: each fix's tests (`adaptive-rules`, `last-licensed-broker`, `figures-by-hand`, `correction-after-prepared`,
  `form-limits`, `waiting-lines`, `advance`, `account-rules`); every walk with every party's screens; the release gate
  (`scripts/check.sh --full`); `choices.cjs` changed for A (the telex release put to the supplier, accepted on its link).

## Not in it

- Finding 73 (the 401 a signed-out page's session check shows in the browser's console): deferred, the owner's call.
- The coverage gaps G7 to G9 (tests only).

## Released

- **The release gate** on `e9683ab`: `scripts/check.sh --full`, every walk with every party's screens.
- **CI's release run** on `e9683ab` (run 41167132932, started by hand): every job green (web, server with every walk,
  the contracts, the four groups of live suites).
- **Deployed** `e9683ab` to `sila` through Render's API (`scripts/deploy.mjs`) on 31 October; live at 04:48 UTC. The
  health check answers with the new web build.
- **On hosted after it:** the order change acted as real users (the importer, the supplier on its e-mailed link, the
  broker), 11 checks passed: `docs/build/RUN-HOSTED-2026-10-31.md`, run 3.

