# What we may have overlooked, before brokers use Sila on Monday

Written 30 October 2026 for the owner. Each point was checked against the code or the hosted service's own settings
(read only). Worst first. **Decision** marks the owner's; **Done** what was built tonight on the work branch (not
deployed).

## Before real brokers start

1. **The hosted service is the sandbox.** `SANDBOX=on`: Sila's admin can open any company's seat and act through any
   request link (recorded as such), Sila's test bank is listed among Kuwait's banks, and the test companies from the
   runs sit in the directories brokers choose from. Real brokers and their clients' invoices would live beside test
   data, under a mode built for demonstrations. **Decision:** a second Render service for production (the same build,
   `SANDBOX` off, its own empty database and sign-in), keeping the sandbox for demos; or the sandbox switched off and
   its test data removed. The first is cleaner, for a second service, database and sign-in: a few tens of dollars a
   month.

2. **E-mail stops at about 500 a day.** Sila sends from a consumer Gmail account, which Google limits to about 500
   recipients a day. On 30 October Sila sent 135 e-mails for three or four files (requests to each party, reminders,
   sign-in links): 20 to 40 a file. Fifteen to twenty-five new files in a day would use it up; after that e-mail stops
   until the next day (the notices stay in Sila). **Decision:** Google Workspace on Sila's own domain (2,000 a day) or
   Brevo, which Sila already supports (free up to 300 a day, then paid by the month's volume), either with the
   domain's SPF, DKIM and DMARC set.

3. **The address is an onrender.com one.** Every e-mail and link points to `sila-iyj8.onrender.com`, and sign-in to
   another onrender.com address. Banks' and companies' mail filters, and their staff, treat that as a phishing sign.
   **Decision:** a domain (a `.com.kw` needs a Kuwaiti registrant; a `.com` works today). Pointing Render and the
   sign-in at it is an hour's work once it is bought.

4. **Nobody is told when Sila is down.** Sila's monitoring tells its admin inside Sila (29 October), which can't work
   when Sila itself is down. **Decision:** an outside monitor on `/api/health` and `/api/health/jobs` that texts or
   e-mails the owner (UptimeRobot or Better Stack, free at this size).

5. **The sign-in sleeps.** `sila-signin` is on Render's free plan: after 15 idle minutes the next sign-in waits about a
   minute. **Decision:** its starter plan (USD 7 a month).

6. **No antivirus on hosted.** `CLAMAV=off` (the plan can't hold it); uploads are still refused with scripts or
   embedded content. CargoX scans every upload. **Decision:** a ClamAV service on Render (about USD 25 a month).

7. **Real documents in Frankfurt.** Monday's uploads are real companies' invoices, licences and signatories, held by
   Render and Neon in Frankfurt. The privacy notice says the sandbox is in Frankfurt and production goes to Kuwait
   (`isms/privacy.md`). **Decision**, with legal advice: pilot in Frankfurt with the brokers' written consent, or wait
   for Kuwait hosting. Customs' own data stays out of it either way.

8. **The files key needs a safe copy.** **Done** tonight: every document is encrypted under keys wrapped by a files key.
   Today that key is derived from `APP_SECRET`; lose or change that and every document is lost. **Decision** before
   deploying it: set `FILES_KEY` on the service (a random 32 bytes Sila generates), and keep a sealed copy offline,
   held by two people. Setting it after the deploy works too: at its next start Sila moves every file's key under it.
   `APP_SECRET` itself is never changed without a migration: it seals the Gmail connection, the sign-in's refresh
   tokens and the request links, and the files until `FILES_KEY` is set. Keep a sealed copy of it as well.

9. **Same-day verification.** A broker or importer acts only once Sila's reviewer has checked its papers. Monday's
   sign-ups wait on whoever is at the reviewer's desk. **Decision:** who reviews on Monday, and how fast.

10. **Who is responsible for clients' data.** Brokers upload their clients' documents. The terms of use are published;
    a one-page pilot agreement (Sila processes the documents for the broker and its client, confidentiality, no fee,
    either side ends it) settles who answers for what under CITRA's privacy regulation. **Decision**, legal text.

11. **Uploads don't stop before the database is full.** `STORAGE_LIMIT_MB` is still unset on hosted (decision 3 of 27
    October): set it from Neon's plan so uploads stop at 95% and everything else keeps working.

12. **Backups apart from Neon.** Neon's point-in-time restore is the only backup; `isms/continuity.md` plans a copy
    under another account. **Decision:** the window on Neon's plan, and whether to start the outside copy now.

## In the product

13. **Banks receive nothing until they join.** By design (27 October), Sila e-mails no bank that hasn't joined; the
    importer records its bank's release with the bank's reference. Brokers should hear that on Monday, so nobody waits
    for a bank to act in Sila.

14. **The government deck still shows the authorities' desks** (food, industry) as working, while agencies are set
    aside in the MVP. Tonight the deck names only the six authorities Sila holds rules for (**Done**), and the website's
    government page no longer says the food and industry authorities see shipments before arrival (**Done**). Whether
    the deck should present agencies at all until they are switched on: **Decision**.

15. **Request links readable at rest** (`SECURITY_BACKLOG.md` O2, low): sealed where they are stored (**Done**).

16. **The retention schedule isn't written.** The GCC guide has the declarant keep records five years; the privacy rules
    want personal data no longer than needed. A schedule per kind of record, then a daily sweep.

17. **Charging isn't built** (`CHARGING.md`): fine for the pilot; the first decisions are when, and what is paid first.

## Already in hand

- Security on CargoX's level, two-step sign-in aside: `docs/compliance/SECURITY-PARITY.md` (**Done** tonight, on the
  work branch).
- How the data is laid out, per company, per file, per person: `docs/architecture/STORAGE.md`.
- The real-PDF runs' findings and the owner's items from them: `RUN-PACKS-2026-10-30.md`.
