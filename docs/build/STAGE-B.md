# Stage B: the functions worked window by window

The list `PREPARATION.md` §2 asks for: each issue found working through the windows as each party, with its window, its
party and what was done. Found on the A–Z scenario (`web/tests/e2e-live/scenario/`) run from an empty database on the
local stack, and on the screens it leaves behind.

## Found and fixed

| # | Party, window | Issue | Fixed |
|---|---|---|---|
| B1 | Importer and broker, the file, paid by credit or collection | A bank not on Sila works in its own system and never records the documents' release in Sila. The broker's approval waited for that release for ever: a dead end on every credit and collection through a bank that hasn't joined | The importer records the release under the bank's reference and the day, signed (`recordBankRelease`). Offered only where the bank isn't on Sila, no eBL is on the file and the documents are still with that bank. The importer's step reads "Settle with the bank", then "Record the release"; the broker is told the file is ready; the bank's link says the release was recorded |
| B2 | Importer, the file, paid by credit | The seller presenting through its own bank outside Sila (the usual route under a credit) left the importer "Waiting for the presentation" for ever | Once the seller's documents are in, the same step as B1 |
| B3 | Importer, partners | A broker appointed by its e-mail alone had no link for the importer to send itself: the server handed one out only while the appointment was unsigned, and appointing by e-mail signs it at once | The link is given while the appointment waits for the brokerage, signed or not (`api.test.ts`) |
| B4 | Supplier, its link | With an eBL on the file, "Register for the electronic bill of lading" stood above the supplier's own task, competing with "Your turn" | Moved below what is asked of it, beside "Verify your company" |
| B5 | Broker, agency, customs: questions | The three questions lists, in pages, had no search | Searched by file, goods, invoice, document or the question's words |
| B6 | Sila's admin, platform health | Each job's detail came from the server in English only | Each check carries its Arabic beside the English |
| B7 | Sila's admin, every window | The home page led with charts; health, e-mail and the chain sat inside Monitoring; the menu's names didn't say what each window is | Overview leads with "Needs you" (companies waiting for verification, screening results to decide, regulation changes, Sila's jobs behind), each with where to act. Platform health is its own window; Monitoring is Screening; the menu names each window by what it is |
| B8 | Importer, the file, a bank not on Sila | Once the importer recorded the bank's release, the file's steps still showed the payment as under way: the step finished only on a presentation in Sila | The payment step finishes on the recorded release, in one line: the bank, the day, its reference, as the importer recorded it |
| B9 | Importer, the file, goods an agency approves | With an agency on the file, "Declaration approved" never said "Nothing more is needed from you on Sila", even after the agency recorded that it released the goods | Said once every agency on the file has recorded its release; a re-test or a body not on Sila keeps the goods with the agency |
| B10 | Importer and broker, the file's parties | The parties list offered "Send a reminder" minutes after a request went out, while the documents list held reminders back that day; and a party first asked on an older file (a forwarder named after the payment) could be reminded the day it was asked | A party asked or reminded that day isn't offered a reminder, in either list, by its own request's date |
| B11 | Supplier and forwarder, uploading a scanned bill | A bill whose scan read "T0 ORDER" kept those words as the consignee's name instead of TO ORDER (the negotiable bill read as a straight one); the readings kept from before the change were used again | Read as TO ORDER for the sender to confirm; the reader's rules are a new version, so a file uploaded again is read again |
| B12 | Broker, agency, customs: questions | The search (B5) didn't find words from the replies after the answer | Found by every word said on the question, in one place for the three lists |
| B13 | Every importer naming the same supplier | Ten importers inviting one supplier's e-mail at the same moment made three supplier companies (found by the 100-party run below, with three more defects listed there) | A company found or made by its e-mail is looked up one command at a time per address: one company, every file on it (`commands.test.ts`, which finds three without the fix) |

Each has a test: B1, B2 and B8 `bank-release-outside.test.ts` and the scenario's stage 3; B3 `api.test.ts`; B4 the live
suites' eBL registration check (`lib.cjs`); B5 and B12 `questions-search.test.ts`; B6 `screening.test.ts` (every check in
Arabic, and the type requires it); B7 the live suites' admin checks (`empty.cjs`, `crawl.cjs`, `screening.cjs`,
`reader.cjs`); B9 `agency-paths.test.ts` and stage 4; B10 `remind-day.test.ts` and stage 4; B11 `reader-consignee.test.ts`;
B13 `commands.test.ts` and the 100-party run.

## The scenario, brought up to the product

The scenario had failed in CI since 6 October, each stage stopping at its first changed screen. Brought up to how the
product works now, without changing the order of anything:

- The supplier sends its proforma first, with its bank and SWIFT code as the proforma prints them (TRADE-FLOWS S3–S4).
- A broker opening a file for its client leaves the supplier to the client, who names it on the file.
- Sila's admin finds a company in the organisations list by searching (the list is in pages).
- An invitation's link is copied or shared from the device; there is no WhatsApp button.
- The fabric order: the supplier sends its proforma when asked, then names its shipping line.
- The importer's own forwarder (F terms) is asked for its transport document once the proforma is in: its link is read
  after it.
- An eBL switched to paper is a request to the line that issued it, which issues the originals (DCSA's surrender for a
  switch to paper): the forwarder accepts it on its link.
- The banks in the cast are licensed in Kuwait (Gulf Bank, Commercial Bank of Kuwait): the importer picks its bank from
  the Central Bank's list, and a name not on it was silently taken as the first bank listed.

## Every window, as each party sees it

Each party's windows photographed on the scenario's data, in English on a laptop and in Arabic on a phone, and read as
someone new to Sila would read them. What didn't say what it is:

| # | Party, window | Issue | Fixed |
|---|---|---|---|
| B14 | Customs, pre-arrival | The first tab, "All", counted only the files still to review, beside "Reviewed" and a post count that holds both; "Minor" didn't say minor what; "No signals" held the files with minor signals | "To review", "Minor signals", "Minor or no signals" |
| B15 | Customs, integrity brief | "Problems and signals" counted the problems only: 0, with a signal on the list | Counts both, as the tab lists both |
| B16 | Importer, home and file | "Send the commercial invoice on": on to whom, read alone in the list of what needs the importer | "Send the commercial invoice to Ras Salmiya Customs Clearance and customs" |
| B17 | Sila's admin, company verification | A shipping agent that claimed its account, nothing uploaded, stood under "To review" with Verify on, which the server refuses | Only complete applications are the reviewer's, whatever the company; the rest wait as still completing (`verification-controls.test.ts`) |
| B18 | Sila's admin, platform health | Each of some fifty government sources the regulation watcher reads on time had its own row | They fold to one line, opened on demand; a source behind stays listed first |
| B19 | Sila's admin, the menu | "View as customs or an a…", cut off | "Customs and agencies", as the page is titled |
| B20 | Sila's admin, Autofill and organisations | "1 documents", "1 files"; customs and the agencies at "0" files, which they see without being parties to them | Singular where it is one; no count for customs and the agencies |
| B21 | Importer and its collecting bank, the file, a collection | Once the bank had taken the collection on in Sila, the importer was still told the bank "isn't on Sila" and offered to record the bank's release itself. With everything in but the seller's collection instruction, the bank read that the documents come "as they come in", and so did the importer | A bank that took the collection on, or recorded anything on its link, records its own release; the importer isn't offered to (`canRecordBankRelease`). Before the bank answers, the importer reads that it hasn't taken the collection on in Sila yet. Both read that the documents wait for the seller's collection instruction (URC 522 Art. 4) |
| B22 | Sila's admin, platform health | The FATF country lists the due diligence weighs countries by were kept in the code, as of June 2026, updated by hand after each plenary; nothing said when the next one (ending 30 October) left them behind | The server reads them every day from HM Treasury's advisory notice on GOV.UK, which republishes both FATF lists in full after each plenary (FATF's own site turns automated readers away), and applies them as read, on the server and in each viewer's state; a notice it can't read whole changes nothing. Platform health shows when they were last read, and flags them if they fall behind a plenary or the read stops working (`reference:country-risk`) |
| B23 | Importer, seller and bank, a file paid through the banks | The week's plan says Sila e-mails no bank that hasn't joined; Sila e-mailed every bank named by its e-mail, its link to the file, whether it had ever heard of Sila or not | A bank with no account that hasn't opened its link or acted on the file hears of it from its customer, never from Sila: naming it, the importer's next step is "Send the bank the link to this file" (Copy link, or the device's share), ahead of waiting on anyone else; the bank card says so; the seller sees the same for its own bank. No reminder goes to such a bank. Once it opens the link or acts there, Sila e-mails it what follows (`bankJoined`) |

B21 came from the scenario's stage 5, B22 from the sweep for stale reference data, B23 from the week's plan. B21 has
`order-and-collection.test.ts` (it fails without the fix) and stage 5; B22 `reference.test.ts` (on HM Treasury's June 2026 notice) and `diligence.test.ts`; B23
`order-and-collection.test.ts` and `bank-space.test.ts` (both fail without it), the walks, stages 3 and 5 and the live
suites with a bank, which take the bank's link from the importer's file and check Sila sent the bank nothing.

The scenario, further: on a file its broker opened the client signs the broker's appointment for that shipment (GCC
Common Customs Law Arts. 110–111); the collecting bank takes on the collection on its link before the documents go to it,
the seller gives its collection instruction on its link, the bank records the originals received and presents the
documents with its request for payment, the importer marks it paid and the bank records the release, and only then does
the broker approve the declaration (URC 522 Arts. 4–6); the broker answers the airport officer's question once the
export declaration is in; the file's history is read in its own window.

## A hundred companies at once

`server/scripts/stress.ts` runs Sila as a hundred companies would on a launch day, over HTTP, from an empty database on
the local stack: 80 importers and 20 brokerages register in the same moment from their own addresses, confirm their
e-mail from the message Sila sent, sign in at Keycloak, give their papers (signed), and Sila's reviewer checks each by
hand and verifies it. Then every importer at once appoints a brokerage by its e-mail (which accepts), invites its
supplier (ten of them the same supplier, at the same moment), opens a file the brokerage takes; each supplier, on its
link, accepts the order and sends its proforma, invoice, packing list and certificate of origin at the same time (signed
with the code Sila e-mails it) while the importer moves the dates, then its bill naming the one shipping agent every file
uses; the importer sends them to its broker and customs, and the broker prepares the declaration. One company also sends
its registration twice in the same moment, the second time with its address in capitals. Then every importer invites a
colleague, who accepts from the e-mail, sets a password and signs in; and a fifth of the companies forget their password
at the same moment and reset it from the e-mail.

What must hold, read from the database at the end: no request failed on Sila's side; each company sees its own files and
no other's, and each brokerage only its clients'; every document sent is on its file; one sign-in and one company for the
double registration, and one of its two e-mails confirms it; one supplier company for the ten importers; each e-mail went
once, only to an address someone in the run has; no e-mail failed; the outbox emptied.

It found four defects, each fixed and tested:

| Found | Fixed |
|---|---|
| Ten importers inviting one supplier at the same moment made three supplier companies (B13) | A company found or made by its e-mail is looked up one command at a time per address (`commands.test.ts`) |
| Files naming the same busy party at once (the shipping agent on every bill, a supplier, the importer itself) failed with "the file changed while saving": each company on a file keeps the others on its record, and every file rewrote the busy one's | That record is only added to, in place, whoever wrote it since; the ledger records it as written (`commands.test.ts`: 30 files at once fail without it) |
| A busy agent's request e-mails past 30 in an hour were held, never sent: for a party without an account its link is its only way to the file | An e-mail carrying a party's link to a file isn't held by the hourly number for its address (the sender's and the same e-mail's limits still hold) (`mail-burst.test.ts`) |
| A burst of file e-mails held up sign-up confirmations and signing codes behind them, one sender at a time | Account e-mails go first, and three senders drain the outbox together (`mail.test.ts`) |

The last run: 6,848 requests, none failed on Sila's side, everything held. Every colleague signed in and saw its
company's files and no other's; after a reset the old password was refused, the session from before it ended, and the new
password signed in. Under the burst (4 cores, the database on the same machine) a request took a few hundred milliseconds
typically and under 3 s at worst, except a brokerage taking on a shipment, which took 4 s typically and 6 s at worst with
80 at once: the files share their supplier's and their brokerage's records, which take one write at a time. Account
e-mails went out within 5 s, file e-mails within 30 s.

## Checked before release

On the work branch as it stands, each from an empty database on the local stack, nothing else running beside it:

| Check | Result |
|---|---|
| The A–Z scenario, eight stages | 313 checks, none failed |
| The fifteen live suites, in CI's order | All pass (the reader and regulation suites rerun after two of their checks were fixed: a button the screen review renamed, and a fixed pause that missed the rules page on a busy machine) |
| Every walk, each party's screen checked at every step | 104 files, 4,970 tests pass |
| The database tests | 48 files pass |
| The text audit gate, the core's coverage floor, the web build | Pass |
| A hundred companies at once | 6,848 requests, none failed on Sila's side |

