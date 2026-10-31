# Release of 31 October, third (collected since the release of 31 October, second)

Every change since `439bf01` (live since 31 October, 05:59 UTC), in the order it went onto `sila-redesign`. It went
live on the owner's word of 31 October (the night's fixes, found acting as each party on hosted, deployed once
tested), in one deploy.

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

## Released

- **The release gate** on `fcdb0d4` (`scripts/check.sh --full`): every walk with every party's screens, the database,
  the text audit, the coverage floor, the build.
- **CI's release run** on `4d355dc` (run 41174818082): every job green but the live suites' "defects" group, which
  stopped in `balance.cjs`'s set-up (the test reset answered not-OK after 39 s, before any of its checks; the same suite
  passed on `439bf01`, and nothing in this release reaches it). Re-run once: green.
- **Deployed** `4d355dc` to `sila` on 31 October; live at 06:56 UTC.
- **On hosted after it:** the supplier's Arabic link with a change waiting reads the arrow the right way, but a value
  opening in Latin read "ميناء الشويخ CIF" inside its unit (Unicode's first-strong isolate): corrected in the next
  release.

