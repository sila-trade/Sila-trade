# Journey audit, 16 Oct 2026

Every way a file runs, walked by whoever Sila tells to act, and checked against the rules that govern each step
(UCP 600 for credits, URC 522 for collections, Kuwait's import and agency rules). The walk is `server/test/journeys.test.ts`:
20 configurations (letter of credit, D/P and D/A collections, open account, advance payment, each by sea on a bill of
lading, by sea on a waybill under FOB, by air and by road) plus five paths that go wrong. `JOURNEY_OUT=<dir>` writes
each party's step at every point of each journey.

What every journey must hold: a party told to act has a way to act in Sila (or the step is marked as taken outside it);
whoever acts was told to; the file never stops with nobody able to move it; nobody is left with a step at the end.

## Found and fixed

**Letters of credit**
- A refusal leads each party by the bank's notice: the applicant is asked to waive only while the bank holds the
  documents for it; returning them, the bank is told to return them, and nobody is told to settle.
- A refusal that names no document no longer blocks a corrected presentation: the seller sends a corrected version of
  any refused document and the documents go to the bank again, by the credit's last day to present.
- After a waiver (or none), the bank's step says what it now decides; the seller hears the applicant's answer.
- A refused carrier's document is asked of its issuer, in the seller's name.
- The bank's own step for issuing the credit leaves the decision with it; it can decline a requested amendment; the
  seller accepts or rejects an amendment before its documents.
- Dates follow the credit: the credit a week before sailing, the proforma before it, the seller's documents by the last
  day to present (or before arrival where customs needs them sooner); a sailing after the latest shipment date is said.
- The applicant hears a complying or refused presentation at once, with the amount or the discrepancies.

**Collections**
- The seller's collection instruction (proceeds account, charges, protest, what to do if unpaid, the D/A tenor) goes
  with its documents (URC 522 Art. 4); the bank and the importer see it, and the tenor sets the maturity.
- Unpaid, or a draft dishonoured at maturity: the seller hears at once with the reasons and instructs the bank (hold,
  return, protest and return); the bank holds or acts on it; the collection ends with the documents or the draft back.
- A collection ended unpaid tells the importer and the seller where things stand; the goods consigned to the bank stay
  at its disposal, released by it when it decides.
- A bank re-named after declining is asked again.
- Banking steps carry on after the declaration for the seller (its link stays open), the importer and the bank; a bank
  whose part ended no longer follows the clearance.
- Accepted drafts: the importer is reminded a week and a day before maturity, the bank on the day.
- A bank's own reference is optional on every act it records (credits, collections, releases, endorsements); Sila shows
  it only when given.

**Trade and government**
- Paper originals: whoever holds them records sending them (courier and tracking, or with the truck); the importer and
  the broker see where they are when the delivery order is collected.
- Another party's correction no longer hides one's own steps, and its reason stays with the importer and its broker.
- The FOB forwarder is told to book the carriage; a declined order ends the seller's part and holds the forwarder.
- A declaration with a correction open is not approved.
- Customs and agency questions lead the importer's and broker's steps; customs asks for corrected documents or proof of
  the price paid from its checks; agency outcomes say what was decided and that non-final ones keep the goods held.
- E-mails keep the kind they are sent with (a seller with nothing to send is no longer told to send documents).

**Paying through the banks (owner's review, 16 Oct)**
- Sila never pays or instructs a payment. The importer pays on its bank's advice, as it does today: presenting the
  documents, the collecting bank (or, under a credit, the issuing bank) sends its advice with them: its number, the
  amount, its charges where they are the importer's, the total, the day to pay by, and how it is paid (by debit of the
  importer's account on its signed authorisation, by transfer to the bank's account quoting the advice, or either).
  Presenting without an advice is refused. The importer answers it as at the bank: it signs the bank's debit
  authorisation (carried to the bank; the bank debits the account in its own system), or records its transfer with the
  day and its reference; against acceptance it signs the draft at the bank and records it, and pays at maturity as the
  advice says. The bank confirms the funds and releases the documents as its own act. Documents presented before
  advices were kept wait for the bank to send one.
- A collection gone unpaid runs as in practice (URC 522 Art. 10, 21, 24, 26): the seller instructs the bank to hold the
  documents while the importer may still pay, present them again on new terms (a lower amount, the charges waived),
  release them (and goods consigned to the bank) to another party it names, against payment or free of it, return them,
  or protest the draft. Without an instruction within 60 days of the bank's advice, the bank may return them; the seller
  is reminded a month and a week before. Goods consigned to the bank after an unpaid collection go where the seller says.
- The issued credit is checked against the application (amount, delivery terms, latest shipment date, expiry, documents
  called for) by a fixed rule; the importer takes it or asks its bank to amend it, and checks each new version.
- Goods consigned to a bank: the bank agrees by taking on the collection, and its step says so; the seller and the
  importer hear it, and a bank that declines (or isn't collecting) leaves the seller a step to have the carrier change
  the consignee.
- Autofill is on for every document type from the first document; the sender checks every field.

## Checked

- Journeys: 20 configurations and 5 wrong paths, no gaps.
- Server suite: every file passes (Keycloak must be running for the account tests).
- Browser tests: bank, bank acts, bank flow, bank set, agency, customs, declaration.
