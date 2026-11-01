# Next release (collecting since the release of 1 November, ninth)

Every change since `28cc2c8b` (live since 1 November, about 18:05 UTC), in the order it goes onto `sila-redesign`. It
goes live on the owner's word, in one deploy; this note then takes that day's date and a "Released" section.

## In it

- **The head can have Sila e-mail the link.** (The owner: "can they make email send directly?") Under the link, up to
  20 addresses: each gets its own link with its address on it (7 days), so the person only gives a name and the ask
  reaches the head at once, still for its approval. An address not at the link's domain, already at customs or
  already asking isn't sent, and the head is told why; customs' invitations for the day count them.
- **Packs 12 to 19** (`scripts/packs`): five for the owner, three in Arabic for Fawaz, each replayed through the rules
  (`packs-12-16.test.ts`, `packs-17-19.test.ts`).

## Checks

- `api.test.ts` "asking to join customs" also sends the link by e-mail (a wrong domain and someone already there not
  sent; the invited ask once, with its address). The database lane: 54 files passed.
