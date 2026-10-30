# Release of 30 October, evening

Every change since `ba6992e` (live since 30 October, 13:53 UTC), in the order it went onto `sila-redesign`, released on
the owner's word in one deploy.

## In it

1. **Sila's admin adds a person at any company with an account** (`bceec19`). "Add a person" works at an importer or a
   brokerage too, as another seat on its team:
   - only at a company with an account (not one working from request links);
   - the same e-mail twice on one team is refused;
   - the company is told that Sila's team added someone, and how to remove them;
   - its own admins keep running its team: Sila still doesn't remove or rename people there.
2. **The leftover unsigned appointment goes** (`e2e9979`). An appointment named on a file before appointments recorded
   their file (29 October) stayed after its file was deleted, asking the importer to sign for a broker it had no file
   with, and listing that broker in Messages. On start, the server finds each one's file from the record of its naming,
   and withdraws it where the file was deleted or cancelled (`ops/appointments.ts`). On hosted: Vas & co's appointment of
   Shsh, from SF-26-01042 (the only one).
3. **The broker a file waits for is in its conversations** (`e2e9979`). Before it takes the file, the importer and that
   broker write to each other about it; no one else writes to the broker about it.
4. **Messages to a person** (`dea044a`). A message to a company with an account is written to one person there, picked
   in the conversation; e-mailed to them alone; only they and whoever wrote it read it, which the server keeps so (read
   for each person, never from a colleague's kept read). "New message" lists the people at the companies one works with.
   A company working from a link: its contact, and its answer goes to whoever wrote to it last. Sila's team stays a desk.
   Messages kept before stay the companies'.
5. **Prices against Kuwait's imports, in words** (`3b5e908`). Each comparison leads with where the price stands: well
   below Kuwait's import price, below, on par (within a tenth either way) or above, with the percentage, then the two
   prices.
6. **A signal on duty-free goods priced far under Kuwait's imports** (`3b5e908`). Under half of the import price on goods
   the tariff rates at 0%: medium (the goods may not be what the code says; no duty at stake). Nothing under an
   exemption, on a repair's value, on duty paid at the first point of entry, or on a duty-free origin, as before.

## On the database

- Migration `0039_messages_people`: `messages.by_person` and `messages.to_person`; `by_person` filled in for the messages
  kept before. It runs on start.
- On start, the leftover appointment's withdrawal (item 2) logs "1 unsigned appointment withdrawn with its file".

## Done on hosted directly (no deploy)

- **Shamiya General Trading Co. W.L.L.** registered on the owner's friend's sign-in (ernest_personal@pm.me), as the
  registration form registers a company (seat: Bader Al-Shamali, General manager). Its papers and Sila's verification
  are still to come.

## Checks

- **Each commit:** `scripts/check.sh` (types, lint, core tests: 1,499); with the database lane where server code
  changed (`dea044a`: 401 database tests, among them one signing in as both people in a conversation and a colleague on
  each side).
- **Live suites run here:** `empty.cjs` (43 checks, the messages from a supplier's link and back among them) and
  `live.cjs` through the admin's steps (its only failures were the chain anchoring, with no local chain here).
- **CI:** run 149 found the admin page's "Add a person" now on brokerages too, which a live suite's row search
  ("Customs") caught on a brokerage: fixed in `e2e9979`. Run 152, on `3b5e908`, is green.

## Not in it

- The parked work (company security settings, activity log, the company's download): `parked/company-security-2026-10-30`.
- The paused upload checks (the invoice number on packing lists and certificates of origin, more from delivery orders):
  `wip/document-pairs-2026-10-30`, waiting for the owner's keep or drop.

## Released

- **CI** on `3b5e908` (run 152): every job green. `c4a0048` on top of it changed only this note.
- **Deployed** `c4a0048` to `sila` through Render's API on 30 October at about 18:25 UTC; live about two minutes later.
- **On hosted after it:** the site answers; migration 0039 applied, with `by_person` filled in for the one message kept
  before; at 18:27:50 UTC the audit records "Withdrew Vas & co's unsigned appointment of Shsh: named on SF-26-01042,
  since deleted".
- **Going back:** the build before is `ba6992e`. Migration 0039 only adds two columns, so it runs on the same database.
