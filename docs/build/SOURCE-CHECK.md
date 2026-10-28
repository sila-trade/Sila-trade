# Each configuration's workflow checked at its source

READY-PLAN step 2, 28 October 2026. Sila's ordering rules (`WORKFLOW-TABLE.md`, generated from the code and checked on
every walk) and the steps each party is given, read against the official text that governs them, not against Sila's
own notes. Each row: what Sila does, what the text says (article, and where it matters the words), and the verdict.

**Verdicts.** *Matches*: the text says what Sila does. *Fixed*: it didn't, and does now (this batch). *Owner*: the text
leaves a choice Sila hasn't made. *Gap*: the text covers a case Sila handles only by hand. *Kuwait*: the text is on a
Kuwaiti site that answers only from Kuwait (`kuwait-sources/brief.html`).

## The texts

| Text | Where it was read | Standing |
|---|---|---|
| UCP 600, eUCP 2.1 | ICC Digital Library, `library.iccwbo.org/content/tfb/RULES/tfb-ucp600-rules.htm` | The publisher's own text |
| URC 522 | ICC Digital Library, `library.iccwbo.org/content/tfb/RULES/tfb-urc522-rules.htm` | The publisher's own text |
| Incoterms 2020 | ICC, `iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/` | The publisher's summary; the rules' full text is sold |
| Kuwait Commercial Code, Decree-Law 68/1980 | Corpus (`web/public/law/kw-dl-68-1980.json`), from a law office's Gazette copy | Kuwaiti law; official copy asked for (brief, Appendix A) |
| Kuwait Maritime Commercial Law, Decree-Law 28/1980 | Corpus (`kw-dl-28-1980.json`) | Kuwaiti law; as above |
| GCC Common Customs Law (Kuwait Law 10/2003) | GCC Secretariat's reference text (`gcc-ccl.json`) | In force in Kuwait; the Arabic is authentic |
| Fiqh Academy Resolutions 40–41 (5th session, Kuwait, 1988) | `iifa-aifi.org/en/32332.html` | The Academy's own text; AAOIFI Standard No. 8 is members-only |
| KPA shipping agent process, Maersk Kuwait import page, Kuwaiti banks' credit forms | As cited in `TRADE-FLOWS.md` | The bodies' own published documents |

## Payment: documentary credit

| Step in Sila | The text | Verdict |
|---|---|---|
| The importer applies with the proforma; the bank issues the credit under its reference | Commercial Code Art. 367 (the credit is independent of the sale), Art. 368 (the application states precisely the documents paid against); UCP 600 Art. 7(b) (bound from issue) | Matches |
| The credit is irrevocable; amended or cancelled only with the beneficiary's agreement | UCP 600 Art. 10(a); Commercial Code Art. 372(2): "ولا يجوز الغاء الاعتماد المستندي البات أو تعديله الا باتفاق جميع ذوي الشأن" | Matches |
| One amendment at a time, accepted or rejected whole; the credit stands as it was until then | UCP 600 Art. 10(c), (e) | Matches |
| The seller presents while an amendment is unanswered | UCP 600 Art. 10(c): a presentation that complies with the amendment is notification of its acceptance | Fixed: the seller's step says so |
| The draft, where there is one, is never drawn on the importer; the importer settles with its bank | UCP 600 Art. 6(c): "A credit must not be issued available by a draft drawn on the applicant" | Matches |
| The seller presents within 21 days of shipment and by the expiry | UCP 600 Art. 14(c), 6(d)(i), 6(e) | Matches |
| A last day on which the bank is closed | UCP 600 Art. 29(a); Commercial Code Art. 373(2): extended to the next banking day | Fixed: the day moves to the issuing bank's next banking day; a credit available with a bank abroad keeps it (that bank's week isn't known) |
| The bank examines within five banking days of receiving the originals | UCP 600 Art. 14(b) | Matches |
| The bank decides on the documents alone; Sila doesn't pre-examine for it | UCP 600 Art. 14(a); Commercial Code Art. 374(1), 375(1) | Matches (owner's decision, 28 Oct) |
| A refusal: the bank's single notice, each discrepancy, and one of four dispositions | UCP 600 Art. 16(c): holding pending instructions, holding for the applicant's waiver, returning, acting on earlier instructions | Matches: Sila's four options are those four |
| The applicant hears of a refusal at once, with the reasons | Commercial Code Art. 374(2): "فعليه أن يخطر الآمر فورا بالرفض مبينا له أسبابه" | Matches |
| A waiver doesn't extend the examination period | UCP 600 Art. 16(b) | Matches |
| The insurance under a credit: the credit's currency, at least 110% of the CIF or CIP value, cover from shipment, the voyage | UCP 600 Art. 28(e), (f) | Matches (Sila's check on the fields read from the certificate) |

## Payment: documentary collection

| Step in Sila | The text | Verdict |
|---|---|---|
| The seller's collection instruction goes with its documents: account, charges, protest, what the bank does if unpaid, the tenor | URC 522 Art. 4(a), (b) | Matches |
| A draft at a future date only against acceptance (D/A); D/P only at sight | URC 522 Art. 7(a) | Matches |
| The bank presents the documents as received, without examining them | URC 522 Art. 5(c), 12(c) | Matches |
| Protest only where the instruction says | URC 522 Art. 24 | Matches |
| Unpaid: the bank advises, and may return the documents 60 days after with no instruction | URC 522 Art. 26(c)(iii) | Matches (`UNPAID_WAIT_DAYS = 60`) |
| The proceeds go to the remitting bank | URC 522 Art. 16 | Matches |
| Goods consigned to the collecting bank released by it once honoured | URC 522 Art. 10(e) | Matches |

## Financing

| Step in Sila | The text | Verdict |
|---|---|---|
| Murabaha: the transport document to the bank's order; the bank's sale recorded before the documents are released | Fiqh Academy Resolutions 40–41, First: Murabaha only on goods "already in the physical possession of the seller", the seller carrying "the risk of loss before delivery" | Matches: the bank holds title by the bill to its order, and sells before it releases |
| Import loan against a trust receipt: the documents released against the importer's signed receipt | No ICC rule; the banks' own forms (ABK, Burgan import trust receipt loans) | Matches the forms; Kuwaiti bank forms asked for (brief, H1) |

## Sale and carriage (Incoterms, Commercial Code)

| Step in Sila | The text | Verdict |
|---|---|---|
| CIF: the seller sends a clean, negotiable bill showing the goods on board | Commercial Code Art. 146(1) | Matches (the bill's "shipped on board" and its clauses are the bank's and the buyer's to read) |
| CIF: a buyer that doesn't object to the documents within seven days of receiving them accepts them | Commercial Code Art. 147(1) | Left to the contract (owner, 28 Oct): the default rule of a sale under Kuwaiti law; Sila can't know which law governs, and the importer may return a document at any time |
| The documents short or late when the ship arrives: the seller completes them at its cost | Commercial Code Art. 148 | Matches (`originals-short`, the shipping guarantee) |
| FOB: the buyer contracts the carriage and tells the seller the vessel and the date; the seller ships and advises it without delay, with the documents | Commercial Code Art. 152, 153(3) | Matches (the importer's forwarder books; the shipping advice) |
| The seller obtains the export permit | Commercial Code Art. 154 | Matches (by hand: the seller's own) |
| A certificate of origin when the buyer asks | Commercial Code Art. 155 | Matches |
| CIF insurance at least Institute Cargo Clauses (C); CIP (A) | ICC, Incoterms 2020 | Matches (the risks covered are the bank's and the buyer's to read) |
| EXW: the buyer contracts the carriage; its carrier issues it the transport document | Incoterms 2020 EXW A4/B4, B6 | Fixed: the importer is asked to book the carriage first; its own transport document waits for the deal, the credit or the payment like a forwarder's; it isn't told to courier the originals to itself |

## Transport documents and release (Maritime Law)

| Step in Sila | The text | Verdict |
|---|---|---|
| A bill to a named person, to order or to bearer; passed by endorsement or delivery; a bill may forbid transfer on its face | Maritime Law Art. 178 | Matches (straight bills transfer only where they allow it) |
| A received-for-shipment bill counts once marked shipped | Maritime Law Art. 182 | Matches |
| The delivery order: issued by the carrier, signed, negotiable as the bill is | Maritime Law Art. 184 | Matches |
| The carrier delivers to the lawful holder of the bill or the delivery order | Maritime Law Art. 185(1) | Matches: the delivery order against an original, the eBL's surrender, the telex release or the bank's shipping guarantee |
| Loss or damage noticed at discharge | Maritime Law Art. 198: written notice to the carrier at the port of discharge before or at delivery, within three days where not apparent, or a joint survey | Out (owner, 28 Oct): between the importer, the carrier and the insurer; the survey report and the claim can be added to the file |

## Customs

| Step in Sila | The text | Verdict |
|---|---|---|
| The declaration with the original detailed invoice | GCC CCL Art. 27(1) | Matches |
| The licensed broker declares; the importer appoints it | GCC CCL Art. 108, 110 (the owner or its representative may also declare: Sila's choice, not the law's) | Matches |
| The delivery order endorsed to the broker authorises the clearance | GCC CCL Art. 111 | Matches |
| A shortage against the manifest is the carrier's to explain; one found on examination is settled by Art. 54; damaged goods are valued at the declaration | GCC CCL Art. 33, 34, 45, 54, 18 | Out (owner, 28 Oct): between the carrier, customs and the broker in the customs system |
| Customs' own circulars, the declaration's layout, how a broker's authorisation is recorded | KGAC | Kuwait (brief, A1, A5, A8) |

## What this changed

- Fixed: the last day to present under a credit moves past the issuing bank's weekend (UCP 600 Art. 29(a); Commercial
  Code Art. 373(2)); `bank-flow.test.ts`.
- Fixed: the seller presenting under an unanswered amendment is told it accepts it (UCP 600 Art. 10(c)).
- Fixed, found by the walks once they ran again: under EXW the importer books before it is asked for its transport
  document, which waits for the deal like a forwarder's, and it isn't asked to courier originals to itself.
- Out by the owner's decision: Commercial Code Art. 147's seven days (left to the contract); goods short or damaged at
  arrival (between the importer, the carrier, the insurer and customs).
