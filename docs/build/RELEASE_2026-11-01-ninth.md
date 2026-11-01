# Release of 1 November (ninth)

Every change since `fabcf61a` (live since 1 November, 15:20 UTC), in the order it went onto `sila-redesign`.

## In it

- **A company asked for one document knows only who asked it.** (The owner, 1 November, as a supplier asking an
  outside company for a document: that company's page showed the importer.) A company on a file only by what it was
  asked sees the party that asked it and nobody else: no importer, forwarder, broker or banks, no other suppliers, no
  payment state (`view.ts askedOnlyParties`). What it sends goes to whoever asked; that party hears it is in as news,
  not as a task.
- **What came in for an ask says so on the screen until it is opened.** (The owner: "the platform side was raw", only
  the e-mail said it.) The asker's file opens on "V ltd sent the test report you asked for · Received … · Open it";
  opening it is recorded in the company's history (`openAsked`). Under "Requested by you" the row reads "Received from
  … · date" with View and Share. A notice that arrives while the person is on any screen shows for nine seconds with
  its link, not only in the bell.
- **Officers ask to join customs from a head's link; the head decides.** (The owner, 1 November.) A head at customs
  makes a link under Officers and access: open 1 to 30 days, optionally for addresses at one domain only, one open link
  a post. Whoever opens it gives a name and work address; Sila e-mails that address a link to confirm it, and only then
  does the ask reach the head (notice and e-mail). The head approves (the person is added as an officer at the post
  and invited by e-mail to set their sign-in) or refuses (they are told by e-mail). Nobody joins from the link alone.
  The link carries a code the server makes from its id with its secret (`auth/join.ts`): nothing stored, the head can
  copy it again, and switching it off ends it. The asks are customs' own: no other company and no officer who isn't a
  head reads them.

## Checks

- `scripts/check.sh --db`: types and lint clean, server core 160 files passed, database lane 54 files passed.
- `join.test.ts` (the rules: who makes, switches off and decides; domain, duplicates, a link past its day) and
  `api.test.ts` "asking to join customs" (link to signed-in officer, the address confirmed first, refusal e-mailed,
  privacy of the asks, the link switched off).
- `choices.test.ts`: the asked company's view of the file and `openAsked`.
- The join flow walked in a browser on a local server with the live build: the head makes the link, an officer asks
  from a phone, confirms the address from the e-mail, the head approves, the officer shows as invited; no page errors.

## Released

`28cc2c8b` on `sila-redesign`, live on hosted 1 November 2026, about 18:05 UTC (Render service `sila`), on the owner's
word ("deploy point 3 with the old shit").

- CI's release run 182 (41331204554) on `28cc2c8b`: all eleven jobs green.
- Hosted after the deploy: `sila-trading.com` and `sila-iyj8.onrender.com` both answer with the new web build; `/join/`
  opens and `/api/join` refuses a link that isn't one.
