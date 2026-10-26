# Release of 26 October 2026, stage B

The day's second release, at the owner's request: stage B, the functions worked window by window
(`STAGE-B.md`), what a hundred companies at once found, limits a whole office shares, and FATF's lists kept current
by the server. On staging Sila stops e-mailing banks that haven't joined; sign-in stays on the free plan until the owner
moves it.

## Screens and rules

- **Stage B's 23 issues, each fixed and tested** (`STAGE-B.md`, B1–B23). Among them:
  - A bank not on Sila no longer leaves a credit or a collection waiting for ever. The importer records the bank's
    release under the bank's reference and the date, and the broker's approval goes ahead (B1, B2, B8).
  - A bank that has taken the collection on in Sila records its own release. The documents wait for the seller's
    collection instruction (URC 522 Art. 4) (B21).
  - Sila e-mails no bank that hasn't joined. Its customer sends it the link to the file: "Send the bank the link to this
    file" comes first in the plan, and the bank card says the same. Sila e-mails the bank once it opens the link or acts
    on the file (B23).
  - Sila's admin: Overview leads with what needs the admin, and Platform health is its own window. Only complete
    applications are the reviewer's. Each check reads in Arabic too (B6, B7, B17, B18).
  - Search on the questions lists. Reminders held back on the day a party was asked. Counts and titles that say what they
    count (B5, B10, B12, B14–B16, B19, B20).
- **Concurrency.** Defects found by a hundred companies working at once, each fixed with a test:
  - Ten importers inviting one supplier at the same moment now make one supplier company, not three.
  - Files naming the same busy party at once no longer fail.
  - A link to a file is never held back by the hourly e-mail number.
  - Account e-mails go out before file e-mails.

## Limits

A limit counted per address is shared by everyone behind that address: a company's office, a ministry, an event's
Wi-Fi.
- Registrations from one address: 100 an hour (was 10).
- Account e-mails asked for without signing in: 100 an hour.
- Sign-ins started: 3,000 in ten minutes.
- Links that don't exist: 100 in fifteen minutes.
- Verifier and tariff look-ups count per person signed in, and per address only for the public.
- What stops abuse is unchanged: five e-mails an hour to any mailbox, the e-mail confirmed first, and every company
  checked by hand.

## FATF's lists

- **Read every day.** The due diligence weighs every party's country by FATF's two lists. The server reads them daily
  from HM Treasury's advisory notice on GOV.UK, which republishes both lists in full after each plenary (FATF's own
  site turns automated readers away).
- **Applied as read.** The lists go into the rules on the server and in each viewer's state. A notice that can't be read
  whole changes nothing.
- **Watched.** Platform health shows when the lists were last read. It flags them if they fall behind a plenary or stop
  being read (`reference:country-risk`).
- **Source once in Kuwait.** Kuwait's Financial Intelligence Unit publishes FATF's statements too, but answers only from
  Kuwait. Once Sila is hosted there (gate G1), the FIU becomes the source, with HM Treasury's copy kept as a cross-check.
- **Migration 0035** (`ref_country_risk`) runs as the server starts. Staging reads the lists within a minute of starting.

## Operations

- The verification check on platform health counts complete applications only, as the reviewer's list holds them. An
  application still being completed no longer raises the alarm (it was raised on staging).
- `server/scripts/stress.ts` is the hundred-company run: 6,848 requests in the last run, none failed on Sila's side.

## Gate

Checked on the work branch before the merge, each from an empty database with nothing else running:

| Check | Result |
|---|---|
| A–Z scenario | 313 checks, none failed |
| Fifteen live suites | All pass |
| A hundred companies at once | 6,848 requests, none failed on Sila's side |

`scripts/check.sh --full` on e7eda83, the work branch with `sila-redesign` merged in:
- types and lint;
- every walk, with its checks on every party's screen at every step: 104 files, 4,970 tests passed;
- the database lane: 48 files, 368 tests passed;
- the web build.
