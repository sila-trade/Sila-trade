# The banks' side against UCP 600, URC 522 and ISBP (22 Oct)

Each act of each bank on a file paid through the banks, read against the rules: under a credit the applicant, the
issuing bank and the beneficiary (UCP 600, ISBP 821); under a collection the principal, the remitting and collecting
banks and the drawee (URC 522). And what Sila checks before a presentation, against what a document examiner reads.
The order of the acts is `TRADE-FLOWS.md` P3 and P4.

## Defects

| # | Where | What Sila did | What the rules say | Fix | Status |
|---|---|---|---|---|---|
| 1 | Credit: the set against the credit's terms | The rows the parties see left out the insurance and the credit's number on the invoice. Sila's check on the file said them, and the rows skip that check as said once. | The examiner reads the insurance document against Art. 28, and data that conflicts with the credit, such as another credit's number, against Art. 14(d). | Rows "Insurance" and "Credit number on the invoice", from the same rule as the file's check. | Fixed |
| 2 | Credit: the insurance document | Only its currency and amount were checked. | Art. 28(e): dated no later than shipment, unless it shows cover effective by then. Art. 28(f)(iii): covers at least from the place of loading to the place of discharge or final destination. | The form, both readers and the document carry the voyage (from and to, as UN/LOCODE places) and the day cover takes effect. Sila checks the date against the transport document's, and the voyage's countries against the transport document's places. | Fixed |
| 3 | Credit: the commercial invoice | Whom the invoice is made out to wasn't read. | Art. 18(a)(ii): made out in the name of the applicant. | The invoice's buyer, read and confirmed like any field, checked against the importer's name with case, punctuation and legal form aside (ISBP: a name need not mirror the credit). | Fixed |
| 4 | Walks | The walker's insurance certificate stated no amount and no currency, so Sila's Art. 28 check was never walked. | | The certificate states 110 % of the invoice (120 % where the credit says), in the credit's currency, with cover from shipment. Two turns: an insurance certificate issued after loading, and an invoice made out to another buyer. In each, the presentation is held and the seller corrects the document. | Fixed |
| 5 | Credit: after a refusal | The bank could record the refused documents "released" without honouring them, the applicant never settling: the documents went free of payment. | Art. 16: refused documents are honoured only on the applicant's waiver, which the bank may accept or not (16(b)), or held, or returned (16(c)(iii)). The issuing bank releases to the applicant once it has honoured and the applicant has paid or undertaken to (`TRADE-FLOWS.md` P4.15). | After a refusal the bank honours on the applicant's waiver (given in Sila, or to the bank itself), the applicant then settles and the bank releases; or it returns the documents. Once the applicant says it doesn't waive, only the return is left. | Fixed, 23 Oct |
| 6 | Collection: unpaid again | Presented again on the seller's new terms and unpaid again, the seller's instruction to present again was read as its answer to the second advice (both bore the same moment), so the bank presented the documents a third time and the seller wasn't asked. | Each advice of non-payment asks the seller's instruction (URC 522 Art. 26(c)(iii)). | The instruction records which of the bank's acts it answers; it counts for the advice it followed, by their order. | Fixed, 23 Oct |
| 7 | Collection: an accepted draft held at maturity | Unpaid at maturity and held on the seller's instruction "while the importer may still pay it", the importer had no step: it couldn't mark the draft paid, as it can documents held unpaid under D/P. | Art. 26(c)(iii): the bank holds the draft pending the principal's instruction; payment ends it. | The importer is asked to pay it at the bank and marks it paid; the bank confirms the payment and remits the proceeds. | Fixed, 23 Oct |

## Every order the rules allow, walked (23 Oct)

Each walk records the acts each bank took on each set it was presented, in their order. Every order the rules allow
after a refusal is now a turn of its own, paired with every other choice, each party's screen checked at every step:

- **Credit (UCP 600 Art. 16):** refused and held for the waiver, which the applicant gives and the bank accepts
  (honoured, settled, released) or declines (returned, then a corrected presentation); refused and held, the applicant
  not waiving, the seller presenting corrected documents in their place, or the bank returning them first; refused with
  notice of return, corrected while they come back; refused acting on the presenter's instructions, then honoured on a
  waiver the applicant gave the bank itself; refused, waived while held for the presenter's instructions; and a
  corrected presentation refused a second time, then honoured on the waiver.
- **Collection (URC 522 Art. 24, 26):** unpaid or not accepted, then on the seller's instruction held until the
  importer pays, presented again on new terms (paid, or unpaid again and returned), released to another party against
  payment or free of it, returned, or the draft protested and returned; held, then returned on a later instruction;
  no instruction in 60 days, then returned; an accepted draft dishonoured at maturity, protested and returned, or held
  until the importer pays it.

### A refusal naming the eBL (23 Oct, found by the release gate)

The "named-bill" turn, walked with an eBL, stuck: the bank refused naming the bill, Sila asked its issuer to upload a
corrected one, which it refuses for an eBL (an eBL is issued in Sila, never uploaded), and the eBL stayed with the
bank. An eBL is amended by its issuer only at its holder's request (DCSA, surrender for amendment), and the refusing
bank holds it. Now:
- the applicant not waiving, the bank returns the documents with the eBL to the seller (Art. 16(c)(iii));
- the seller, holding it again, asks the issuer to amend it; the issuer reissues it in place, which corrects it;
- the documents are presented again, the eBL passed to the bank with them; it honours, the applicant settles, and the
  bank endorses the eBL to the applicant.

On the way, a second defect: the bank the documents went to could endorse the eBL to the importer whenever the importer
was next on the payment's path, so it could release refused documents it held, never honoured. Endorsing the eBL to the
importer is the release of the documents: under a credit, Sila no longer offers it or accepts it while the bank holds
documents it refused and hasn't honoured since (it returns them, or honours them first); under a collection it acted on,
only as its acts allow (paid or accepted). A bank that records its acts through the eBL alone keeps doing so.

## Checked and right

- Credit: the application goes with the proforma and the import licence. The applicant checks the issued credit
  against its application. Amendments are asked, declined by the bank, or accepted or rejected by the beneficiary
  (Art. 10). A credit is cancelled only by agreement (Art. 10(a)). An eBL needs a credit subject to eUCP (field 40E).
- Presentation within 21 days of shipment or the credit's own period, and before expiry (Art. 14(c), 6(d)). Five
  banking days to examine, counted from receipt of the originals, with a flag on the file when they are past
  (Art. 14(b), 16(f)).
- Refusal: one notice listing each discrepancy and what the bank does with the documents (holding, holding until the
  applicant's waiver, returning, acting on instructions: Art. 16(c)(iii)). The applicant's waiver binds no one until
  the bank accepts it (Art. 16(b)).
- Collection: the collecting bank checks only that the documents appear as listed, and advises any that are missing
  or other than listed (URC 522 Art. 12(a)). It presents them as received (Art. 5) and releases them against payment
  or acceptance (Art. 7). If unpaid, the seller instructs (hold, return, protest, deliver to another party), with the
  60-day return (Art. 24, 26). The accepted draft's maturity is checked against the tenor, on paper and on the eBL
  (Art. 26(c)(iii)).
- The bank's request to the importer is its own document, uploaded as its system issues it. Payment happens at the
  bank, never in Sila.

## Left as decided, or to the bank

- The seller's own bank is named as text (owner, 16 Oct). Only the bank the set is presented to records its acts. A
  nominated or confirming bank's own examination, and the issuing bank's reimbursement, stay between the banks.
- The goods description against the credit's (Art. 18(c)) and the risks the insurance covers (Art. 28(g)–(i)) are an
  examiner's reading, not a fixed rule on codes or confirmed fields. The bank reads them.
- Sila never decides compliance. Its checks hold a presentation for the seller to correct the document or present it
  as it is. The bank examines the documents and records its decision under its own reference.
