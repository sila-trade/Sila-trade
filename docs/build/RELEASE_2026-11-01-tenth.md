# Release of 1 November (tenth)

Every change since `28cc2c8b` (live since 1 November, about 18:05 UTC), in the order it went onto `sila-redesign`, on
the owner's word ("Deploy all the fixes").

## In it

- **Done is done, on every desk.** (The owner, 1 November, on customs' desk: files long arrived, or finished, still
  listed; "Next 3 days" filtering nothing; "if it closes or it's done it's closed and done".) Three faults, one cause:
  "released" was recorded two ways (the button writes `declaration.release`, older files carried a state), and each
  desk had its own idea of finished. Now one rule, `isDone` (engine.ts): cancelled, or the goods released however it
  was recorded. Every party's desk lists a file until it is done, the importer's and the broker's included (their
  patchwork of exceptions is gone); the server counts the same (`NOT_DONE`); a released file's dates stand and Kuwait's
  tariff no longer rechecks it. Customs' pre-arrival desk also lets a file go once its goods are in, declared or not
  (it said so, and kept every undeclared file for ever); "In the next 3 or 7 days" means today to then, not every date
  before. On the officer's own file, "Not reviewed before arrival" is gone: a review recorded is one line, who and when.
- **Reviewed files keep their place on customs' desk, with a tick.** (The owner, 1 November: the review mark is there
  so officers don't review the same file twice, "put a tick or smth".) A file an officer marked reviewed before arrival
  no longer drops off the desk's main list: it stays under its signal level, after the files still to review, with a
  green "✓ Reviewed", who and when. The first tab is now "All"; a level's tab is red or amber only while a file there
  waits for review; "Reviewed" still lists those alone. The button on the file is unchanged.
- **One "Close this file" instead of Cancel and Delete.** (The owner, 1 November: cancel beside delete was confusing;
  yes to one action.) The importer, or the broker who opened it, closes a file. While nobody else has worked on it
  (nothing sent to another party, no document from another company in it, the order not answered) it is deleted with
  everything on it, no reason asked. Once someone has, it is cancelled with the reason given and stays in everyone's
  records, as before (a bank at work on it, or a credit standing, keeps it open as before). The dialog says which one
  happens before anything is done. Hints that said "cancel the file" now say "close the file". The server's two commands
  are unchanged; the rule for which one the dialog uses is `closeDeletes` (policy.ts).
- **Every officer invites; no post is assumed.** (The owner, 1 November: every officer should be able to invite, a head
  approving; and "don't assume post assignment": who joins may be back-office, and Sila doesn't know every branch.)
  Anyone at customs has Invite colleagues (under Officers and access, now in every officer's menu): their own link to
  share or e-mail. Every head hears of an ask, with whose link it came from, and any head approves or refuses. Who
  joins is an officer at no post, under the job title they gave (the box stays), or "Officer"; a head at a post sees
  and may remove the officers at no post. The invitation to set the sign-in, and a refusal, go in the language the
  person asked in.
- **The head can have Sila e-mail the link.** (The owner: "can they make email send directly?") Under the link, up to
  20 addresses: each gets its own link with its address on it (7 days), so the person only gives a name and the ask
  reaches the head at once, still for its approval. An address not at the link's domain, already at customs or
  already asking isn't sent, and the head is told why; customs' invitations for the day count them.
- **Packs 12 to 19** (`scripts/packs`): five for the owner, three in Arabic for Fawaz, each replayed through the rules
  (`packs-12-16.test.ts`, `packs-17-19.test.ts`).

## Checks

- After "Close this file": `scripts/check.sh` clean (core 163 files; `delete-file.test.ts` adds the close rule: deleted
  while untouched, cancelled once the supplier sent a document or answered the order; the walks offer "Close this file"
  as the screen does). Live suites run locally on the new build: `stale.cjs` 8/8 (now on SF-26-0418, which the
  supplier has sent into, so it is cancelled), `everyone-exceptions.cjs` 48/48 (its second file, untouched, is deleted;
  the broker is told; the supplier's link no longer opens). `scenario/6-exceptions.cjs` changed only its button names
  (its file has the supplier's proforma, so it is cancelled): it runs in CI's release run.
- `scripts/check.sh` after the tick: types and lint clean, core 163 files. Walked in a browser: an officer at Shuwaikh
  marks two files reviewed; both stay on the desk with the tick, the third (to review) still listed; no page errors.
- `scripts/check.sh --db` after the done rule: core 163 files, database lane 54. `done.test.ts` (released by the button,
  by reference or by the older state, cancelled; customs' desk open until done or arrived); `desk-posts.test.ts` (the
  server's count drops a file marked released or whose arrival has passed, as the desk's rule does).
- `scripts/check.sh --db`: types and lint clean, core 162 files, database lane 54 files. `join.test.ts`: anyone at
  customs makes a link, any head decides, no post, the new officer removable by a head; `api.test.ts`: an officer's
  own link e-mailed, the invitation in the asker's language. Walked in a browser: an officer at Shuwaikh invites, the
  head at Shuaiba approves, the new officer has no post and their own title; no page errors.
- `api.test.ts` "asking to join customs" also sends the link by e-mail (a wrong domain and someone already there not
  sent; the invited ask once, with its address). The database lane: 54 files passed.

## Released

`846b4a5e` on `sila-redesign`, live on hosted 1 November 2026, about 20:25 UTC (Render service `sila`), on the owner's
word ("Deploy all the fixes").

- CI's release run 184 (41343266515) on `846b4a5e`: all eleven jobs green.
- Hosted after the deploy: `sila-trading.com` and `sila-iyj8.onrender.com` both serve the new web build (the file
  screen's "Close this file" is in it); `/join/` opens.
