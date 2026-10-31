# Next release (collecting since the release of 31 October, second)

Every change since `439bf01` (live since 31 October, 05:59 UTC), in the order it goes onto `sila-redesign`. It goes
live on the owner's word of 31 October (the night's fixes, found acting as each party on hosted, deployed once
tested), in one deploy; this note then takes that day's date and a "Released" section.

## In it

The fixes found acting as each party on hosted (`RUN-HOSTED-2026-10-31.md`), each with its before and after in
`FIXES-2026-10-31.md`:

- F16, a change shown as "from ← to" in Arabic reads the right way round: each value set apart (Unicode isolate), so two
  Latin values ("CIF Shuwaikh Port ← CFR Shuwaikh Port") no longer read backwards; the terms' Kuwaiti place in Arabic
  (finding 82).
- F17, the embassy's attestation of a certificate of origin said only where the veterinary quarantine asks it, not to
  the supplier of antibiotic tablets (finding 83).

## Checks

- `order-change` (the Arabic line), `coo-sheet` (new); `scripts/check.sh` (core 1,604); the release gate
  (`scripts/check.sh --full` on `fcdb0d4`).

## Not in it

- Finding 73 (the 401 in a signed-out page's console): deferred, the owner's call.
- The Suggestions button covering the bottom right until the page is scrolled: the owner's to decide (30 October).
