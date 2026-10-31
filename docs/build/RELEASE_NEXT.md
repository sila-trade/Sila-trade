# Next release (collecting since the release of 31 October, third)

Every change since `4d355dc` (live since 31 October, 06:56 UTC), in the order it goes onto `sila-redesign`. It goes
live on the owner's word of 31 October (the night's fixes, deployed once tested), in one deploy; this note then takes
that day's date and a "Released" section.

## In it

- F16, corrected: each side of an Arabic "from ← to" line is a right-to-left unit (Unicode's right-to-left isolate), so
  a value opening in Latin keeps its order inside ("CIF ميناء الشويخ ← CFR ميناء الشويخ", not "ميناء الشويخ CIF ←…"),
  and two Latin values still read the right way round. Rendered side by side in a browser before choosing it.

## Checks

- `order-change` (the Arabic line); the release gate (`scripts/check.sh --full`).
