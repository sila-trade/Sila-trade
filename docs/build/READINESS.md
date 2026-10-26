# Running on its own

Where Sila stands on working without anyone at Sila keeping it going: what moves by itself, what decides from
reference data, how much it holds, how companies are kept apart, what it produces, and what waits on a decision.
5 October 2026. How to run and operate it: `README.md`. The build's resume point: `STATUS.md`.

## What moves by itself

Everything that happens in Sila starts from a person's act or from the clock. Nobody at Sila pushes a file along.

**A person's act.** Each act (opening a file, sending a document, releasing it, approving a declaration) is one
command. In one database transaction it checks who may act (`web/src/lib/sila/policy.ts`), changes the file, runs the
checks again, adds the next steps to whoever owes them, writes the notices and the e-mails, and appends the evidence
to the ledger. Every screen that shows the file refreshes within a second, on every server instance (`BUS=pg`).

**The clock.** Each job works from what is due, not from when it last ran, so a server that slept catches up when it
wakes.

| Job | When | What it does |
|---|---|---|
| Daily round | Once a day from 07:00 Kuwait time | Reminds whoever owes a document due within two days or overdue; sends each person the day's e-mail (they can turn it off); customs staff who ask for it get the day's arrivals |
| Integrity briefs | The first daily round of each month | Each post's brief for the month just ended, from the files shared with it during the month: kept as a PDF with its fingerprint (in the ledger), the head told in Sila and in the day's e-mail |
| Outbox | As written, and every 5 seconds | Sends e-mail, eBL transfers to other platforms, readings of uploads |
| Sanctions screening | Lists daily | Screens new and renamed companies and signatories, and everyone when a list changes |
| Regulation watch | Weekly per source | Reads the 5 government sources the document rules rest on; a change goes to Sila's admin to review |
| Exchange rates | Hourly check, daily fetch | The Central Bank of Kuwait's table, for duty estimates and value checks |
| Valuation benchmarks | Every 10 minutes, a few at a time | UN Comtrade unit values for the goods and origins on files |
| Ledger | Every `LEDGER_BATCH_SECONDS`; anchoring every `ANCHOR_INTERVAL_SECONDS` | Batches evidence into Merkle roots; puts the roots on a public chain once one is configured |

**What still takes a person at Sila, by design.** Verifying a company's papers (Sila's reviewers), publishing a
changed document rule after the watcher finds it, and bringing in the head of a customs post or an agency. Each of
these is a decision Sila owns, so it stays with a person.

## Decided from reference data

Requirements, checks and names come from lists Sila holds, never from what someone typed.

| List | Size | Decides |
|---|---|---|
| Kuwait's customs tariff | 13,412 twelve-digit lines, versioned, imported on start when it changes | The goods on a new file are picked line by line; their name, kind, the agencies that release them, prohibitions and duty follow. The file's checklist is built from those |
| UN/LOCODE | 106,056 places in 248 countries | Where the goods leave from; the port of loading on a bill of lading, air waybill or CMR; the location codes in eBLs sent to other platforms |
| Document rules | 27 rules over 87 document types, published per release and signed by each post's head | Which documents a file needs, who owes each and by when |
| Customs posts | 4 (Shuwaikh, Shuaiba, the airport, Nuwaiseeb) | Where a file is cleared; the port of discharge on transport documents |
| Incoterms 2020 | 11 rules | The file's terms; the rule an invoice states (Kuwait values the goods CIF from the invoice, so no insurance certificate is asked) |
| Exchange rates, sanctions lists, LEI records | Fetched as above | Duty estimates, screening, registry checks |

Still typed, because they are what a document says: its number and date, the goods' description on an invoice line,
the issuing body's name, the incoterm's place. The checks compare these against the lists (an invoice line's code
against the tariff, a certificate's issuer against the approved bodies).

## How much it holds

Measured with `npm run load` (every person in a test database working at once: reading their state, checking who they
are, marking notices read):

| Setup | People at once | Requests a second | Response, p95 | Errors |
|---|---|---|---|---|
| One process | 10 | about 210 | 82 ms | 0 |
| One process | 50 | about 215 | 312 ms | 0 |
| Two instances, same 4-core machine as Postgres | 80 | about 290 | under 530 ms | 0 |

As an estimate: if a person working in Sila makes a request every five seconds, one process serves about 1,000 people
working at the same moment. More instances add capacity; they share nothing but Postgres.

Built for growth since the last report:

- More than one instance: changes reach screens on every instance through Postgres (`BUS=pg`).
- Concurrent writers: a command that loses a race runs again after a short random pause (up to six times), so people
  in one company working at once no longer see "the file changed while saving".
- The state a screen loads carries the files still moving and those finished within 90 days. Older files load when a
  page opens one by its address or a list asks for the history, so years of files never load at once.

## Companies kept apart

- Every query that builds a person's state is limited in SQL to what that person may see (`server/src/core/projection.ts`):
  their company's files, a post's shared files, an agency's files.
- Every act checks who may take it (`policy.ts`) before anything changes.
- A request link opens one file for one party, and only the items asked of it.
- `server/test/isolation.test.ts` reads the state of every person in the scenario and fails if any holds something
  another company keeps to itself.
- The workflow simulation runs as the admin in each party's seat, recorded as such in the audit.

## What Sila produces

| Document | Who uses it | How it is made |
|---|---|---|
| Declaration sheet | The broker, to key into MicroClear | From the file's documents; the licensed broker's approval is signed and in the ledger |
| Filing package | The broker, to attach in MicroClear | Made on the server: the check report, the declaration values, then each document as uploaded; the broker's alone, from what the broker holds; kept per check report and verifiable by its SHA-256 (ADR 0020) |
| Monthly integrity brief | The head of each post | Made by the server at the start of each month from the files shared with the post during the last; kept with its fingerprint, the head's and Sila's alone, verifiable by its SHA-256; the brief page's live figures and the monthly PDF are counted by the same code (`web/src/lib/sila/brief.ts`) |
| Bank document set | Seller, buyer or broker, for the bank | Made on the server: a schedule, then each document as its sender uploaded it; kept once with its fingerprint (in the ledger) and verifiable by the set's reference or the PDF's SHA-256 (ADR 0020) |
| WCO customs dataset | Customs | Generated from the file as JSON |
| eBL | Carrier, holder, other platforms | A DCSA transport document, signed, exchanged over PINT |
| Proof bundle | Anyone verifying a document | From the ledger, checkable against the chain |
| E-mail | Everyone | Templates, sent from the outbox; never carries a document, only a link |

The records behind each of these live on the server. The bank set's and the filing package's PDFs are now made and
kept by the server, and so is each post's monthly brief; the declaration sheet is still a page printed from the browser. The server
seals each PDF it makes once a key and certificate are set (`SEAL_KEY`, `SEAL_CERT`): a standard PDF signature any reader checks, tested
against OpenSSL. Until there is a certificate they go out unsealed (#87).

## Checked today

- Server: 222 tests, including the load-bearing parts above (the bus across instances, older files, ports, tariff),
  the PDFs Sila makes (the bank set, the filing package, the monthly brief: kept once, who may open each, verified by
  fingerprint) and the seal (checked against OpenSSL as well).
- The browser walk from an empty database: 41 checks, every step through the screens, the filing package downloaded
  and verified.
- The workflow simulation on the hosted sandbox: 28 checks, twice in a row; the admin opens the importer's seat,
  picks rice from the tariff and Mundra from UN/LOCODE, Sila adds the food authority's release and health certificate,
  and one button restores the start.
- The demo's tests for the changed screens.

## Waiting on a decision

| What | Why it matters | What it takes |
|---|---|---|
| Always-on hosting | On the free plan the app sleeps after 15 idle minutes and sign-in (Keycloak) takes about 3 minutes to wake; jobs pause while asleep | A paid plan for the app and sign-in (Render Starter or equivalent) |
| Sending e-mail | Mail is written to the log; nobody outside can confirm a registration or get a reminder. Render's free plan blocks outbound SMTP, so a Gmail password can't be used there; the server now sends through Brevo's HTTPS API instead | A free Brevo account on SilaTeam@proton.me and its API key |
| Kuwait hosting | Real customer data belongs in Kuwait (gate G1); KGAC's sites only answer from there, and so does Kuwait's Financial Intelligence Unit, which then becomes the source of FATF's lists (read until then from HM Treasury's copy, kept as a cross-check) | A Kuwaiti host for the database, app and sign-in |
| Penetration test | Gate G1 before real data | An outside tester |
| Sila's seal on its PDFs | A PDF Sila produces can be verified on its own; the server seals once `SEAL_KEY` and `SEAL_CERT` are set | A signing certificate (HSM or a qualified provider) |
| Anchoring on a public chain | Evidence stays verifiable without trusting Sila | A chain, a deployed contract and a funded key |
