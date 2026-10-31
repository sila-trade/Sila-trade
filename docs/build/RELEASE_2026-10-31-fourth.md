# Release of 31 October, fourth (collected since the release of 31 October, third)

Every change since `4d355dc` (live since 31 October, 06:56 UTC), in the order it went onto `sila-redesign`. It went
live on the owner's word of 31 October (the night's fixes, deployed once tested), in one deploy.

## In it

- F16, corrected: each side of an Arabic "from ← to" line is a right-to-left unit (Unicode's right-to-left isolate), so
  a value opening in Latin keeps its order inside ("CIF ميناء الشويخ ← CFR ميناء الشويخ", not "ميناء الشويخ CIF ←…"),
  and two Latin values still read the right way round. Rendered side by side in a browser before choosing it.

## Checks

- `order-change` (the Arabic line); the release gate (`scripts/check.sh --full`).

## Released

- **The release gate** on `fb551fc` (`scripts/check.sh --full`): database 401, every walk with every party's screens
  7,039, the text audit, the coverage floor, the build.
- **CI's release run** on `e75f183` (run 41179925804): every job green.
- **Deployed** `e75f183` to `sila` on 31 October; live at 07:54 UTC.
- **On hosted after it:** the supplier's Arabic card with a change waiting reads "شروط التسليم: CIF ميناء الشويخ ← CFR
  ميناء الشويخ", from the first to the second; the change withdrawn again, the order standing.

