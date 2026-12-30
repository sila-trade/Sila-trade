# Checking Kuwait's tariff against customs

Sila's tariff (`web/public/data/kw-tariff.json`) is checked line by line against Kuwait customs' own HS search every
90 days (`TARIFF_DAYS`, `server/src/ops/status.ts`), and whenever KGAC or PAI announce a change. The status page's
`reference:tariff` line says when the last check was and when the next is due, and turns red once it is late (audit 228
KDL-02).

The file records where it comes from in `source`: the third-party copy the duty, unit and agencies were first read
from (`tariff`), the GCC tariff the code set follows (`gcc`), customs' search (`kgac`), the day it was read (`asOf`),
and the day every line was last checked against customs' search (`checked`).

## The check

1. Read customs' search again, one subheading at a time, into `scripts/tariff/kgac-hs-read-<yyyy-mm>.tsv` (and the
   line pages it cuts short into `kgac-hs-detail-<yyyy-mm>.tsv`), and its list of goods prohibited from import into
   `kgac-prohibited-<yyyy-mm>.tsv`. Point `READ`, `DETAIL` and `PROHIBITED` in `scripts/tariff/kgac-read.py` at them,
   and set `CHECKED_ON` to the day.
2. `python3 scripts/tariff/kgac-read.py --check`: what would change. Each difference (a line added or no longer listed,
   a duty, an Arabic name, a ban added or lifted) goes in the change's note, with the line and what customs says.
3. A ban needs its instrument (a law, a decree, customs' list) in the law corpus. A mark with no instrument bars
   nothing: it is shown as a warning to check, never as a ban.
4. `python3 scripts/tariff/kgac-read.py`, then the tariff's tests (`server/test/kgac-read.test.ts` and those that read
   the file), then the change run as for any change.
5. Once it is on Production, the status page shows the new `checked` day.

A code a file names that Sila's copy doesn't have is never refused: the broker is told it isn't in Sila's tariff of
that day and to check it in MicroClear (audit 228 KDL-03).
