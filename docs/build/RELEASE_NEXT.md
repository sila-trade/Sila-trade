# Next release (collecting since the release of 31 October)

Every change since `f45b8b6` (live since 31 October, 02:46 UTC), in the order it goes onto `sila-redesign`. It goes
live on the owner's word, in one deploy; this note then takes that day's date and a "Released" section.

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

## Checks

- Item 1: `order-change.test.ts` (12): put to the supplier with each term; accepted, declined with its reason,
  withdrawn; one at a time; the other corrections at once; a reclassification at once, beside a held payment change
  too; before the order is answered, at once; another supplier named takes the change; who may answer and withdraw.
  The walks' turns that correct the goods and the bill take the supplier's acceptance (every walk with every party's
  screens: 7,000); `scripts/check.sh --db` (core 1,566, database 401).

## Not in it
