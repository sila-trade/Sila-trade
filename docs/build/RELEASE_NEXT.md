# Next release (collecting since the release of 1 November, ninth)

Every change since `28cc2c8b` (live since 1 November, about 18:05 UTC), in the order it goes onto `sila-redesign`. It
goes live on the owner's word, in one deploy; this note then takes that day's date and a "Released" section.

## In it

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

- `scripts/check.sh --db`: types and lint clean, core 162 files, database lane 54 files. `join.test.ts`: anyone at
  customs makes a link, any head decides, no post, the new officer removable by a head; `api.test.ts`: an officer's
  own link e-mailed, the invitation in the asker's language. Walked in a browser: an officer at Shuwaikh invites, the
  head at Shuaiba approves, the new officer has no post and their own title; no page errors.
- `api.test.ts` "asking to join customs" also sends the link by e-mail (a wrong domain and someone already there not
  sent; the invited ask once, with its address). The database lane: 54 files passed.
