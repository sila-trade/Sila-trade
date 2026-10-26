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

## The scenario, brought up to the product

The scenario had failed in CI since 6 October, each stage stopping at its first changed screen. Brought up to how the
product works now, without changing the order of anything:

- The supplier sends its proforma first, with its bank and SWIFT code as the proforma prints them (TRADE-FLOWS S3–S4).
- A broker opening a file for its client leaves the supplier to the client, who names it on the file.
- Sila's admin finds a company in the organisations list by searching (the list is in pages).
- An invitation's link is copied or shared from the device; there is no WhatsApp button.
- The fabric order: the supplier sends its proforma when asked, then names its shipping line.

## For your decision

- **E-mails to a bank that hasn't joined.** The week's plan says Sila e-mails no bank that hasn't joined. Today Sila
  e-mails the bank its link to the file, and the importer can copy the same link. Stopping Sila's e-mail adds a step for
  the importer (send the link to its bank itself) and changes the live suites; not done until you say.
