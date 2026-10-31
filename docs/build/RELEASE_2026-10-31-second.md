# Release of 31 October, second (collected since the release of 31 October, morning)

Every change since `e9683ab` (live since 31 October, 04:48 UTC), in the order it went onto `sila-redesign`. It went
live on the owner's word of 31 October (the night's fixes, found acting as each party on hosted, deployed once
tested), in one deploy.

## In it

The fixes found acting as each party on hosted (`RUN-HOSTED-2026-10-31.md`), each with its before and after in
`FIXES-2026-10-31.md` (the owner, 31 October: any one can be cancelled, and the product goes back to what it was):

- F8, a file's goods named in Arabic as in English: where a tariff line's own words say only the material, the use or a
  cut ("قطن" for women's briefs, "صدور مجمدة" for chicken breasts), the Arabic names the goods from the tariff's own
  Arabic (finding 74). 794 lines, each before and after in `FIX-F8-NAMES.tsv`.
- F9, the supplier is asked its commercial invoice before its packing list, due the same day: the invoice says whether
  the packing list and the certificate of origin are still asked, under Customs Instruction 43/2024 (finding 75).
- F10, the declaration sheet's items table fits a 1,360 px laptop, its duty column with it (finding 76).
- F11, a rule a release turned off comes back with the release that carries it again; Sila admin's off stays off. On
  hosted this turns G-AGENCY back on: the approval of each body a tariff line names before the goods ship (drones,
  weapons, fireworks, security systems…), off since 13 October (finding 77).
- F12, the history reads the supplier's acceptance of a change to the order before the correction it made (finding 78).
- F13, "The order stands as you accepted it until you answer" once on the supplier's screen and in its e-mail (finding
  79).
- F14, a broker opening a shipment still in its requests reads that it waits for its answer (finding 80).
- F15, a tariff line that only says how its goods are fitted or worked is named from above it: camera drones read
  "Unmanned aircraft" / "مركبات جوية بدون طيار", not "Fitted with a camera"; no lone Arabic word for a longer name
  (finding 81). 87 lines, each before and after in `FIX-F15-NAMES.tsv`.

## Checks

- Each fix's tests: `goods-name-arabic` (new), `invoice-first` (new), `rules-back` (new), `rules-release` (database),
  `order-change`; the tariff's tests as they were (every line named).
- `scripts/check.sh --db` (core 1,602, database 401); the release gate (`scripts/check.sh --full`).

## Not in it

- Finding 73 (the 401 in a signed-out page's console): deferred, the owner's call.
- The Suggestions button covering the bottom right until the page is scrolled: the owner's to decide (30 October).

## Released

- **The release gate** on `f47a192` (`scripts/check.sh --full`): database 401, every walk with every party's screens
  7,037, the text audit, the coverage floor, the build. `439bf01` on top of it changed only the notes.
- **CI's release run** on `439bf01` (run 41172273324, started by hand): every job green.
- **Deployed** `439bf01` to `sila` through Render's API on 31 October; live at 05:59 UTC. On start it published the
  rules: "Sila's document rules published: turned back on G-AGENCY" (F11).

