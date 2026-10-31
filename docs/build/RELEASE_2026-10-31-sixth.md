# Release of 31 October, sixth (collected since the release of 31 October, fifth)

Every change since `7f86889` (live since 31 October, 12:23 UTC), in the order it went onto `sila-redesign`. It went
live on the owner's word of 31 October, in one deploy.

## In it

- F29: messages offered only where Sila takes them: a company asked by its e-mail and whoever asked it write to each
  other, nobody else; a bank's conversation closes with its part, kept and saying so.
- F30: documents the parties asked of anyone but the supplier are a step of their own, "Documents the parties asked
  for", not under "The supplier's documents".
- F27, moved: on a new file the packing list's hint is a line under its row, the supplier's name shown whole.
- The live suites' matrix: its invoice gives its packages and weights ("Add packages and weights" pressed), and it stops
  after four copies of a document sent back.

## Checks

- `choices` (messages with a company asked by its e-mail; its step); the walks (every party's "Message" pressed at every
  step of the picked walks); the release gate (`scripts/check.sh --full`).

## Released

- **The release gate** on `0e1b404`'s batch (`scripts/check.sh --full`): database 401, every walk with every party's
  screens 7,165, the text audit, the coverage floor, the build.
- **CI's release run** on `0e1b404` (run 41208891954): every job green.
- **Deployed** `0e1b404` to `sila` on 31 October; live at 15:31 UTC.
- **On hosted after it:** run 14 (`RUN-HOSTED-2026-10-31.md`): the importer's Arabic steps with "مستندات طلبها الأطراف"
  (F30) and the request dialog in Arabic; the inspection company's finished step names only the importer (F29). Its
  link's Messages panel still listed the broker: F31, in the next release.
