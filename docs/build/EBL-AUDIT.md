# eBL audit, 18 October 2026

What the eBL workflow is in practice, how Sila runs it, how CargoX runs it, every configuration run through Sila, what
was wrong, what is fixed, and the decisions left for the owner.

## 1. Practice, Sila and CargoX, step by step

| Step | In practice | In Sila | In CargoX |
|---|---|---|---|
| Who issues | The carrier (or a forwarder for its house bill) issues once the goods are on board; the shipper checks the draft first | The line or forwarder drafts it in Sila from the file, the shipper approves or asks for a change, and it is issued once on board, only between companies Sila has verified | Issued from the carrier's system over DCSA, or drafted in its Document Creator; every party must be a CargoX company |
| Who names the issuer | Under C terms the seller books the carriage; under F terms the buyer's forwarder | The supplier names the line under CIF/CFR; the buyer's forwarder issues its house eBL under FOB | The carrier or forwarder starts it |
| Title | An order bill passes by endorsement; a straight bill only to the named consignee | The holder passes it to the next party the file expects (seller → its bank → the credit's bank → importer; or seller → importer) | Title and possession tracked apart; named, blank and bearer endorsement |
| Under a credit | The seller presents; the bank examines within five banking days (UCP 600 Art. 14, eUCP 2.1 for electronic records); refused documents are held or returned (Art. 16) | The documents count as received when the eBL reaches the bank; the bank records its decision; it endorses the eBL to the importer on settlement, which releases the set; a return sends the eBL back to the seller | Banks receive eBLs through its bank API |
| Under a collection | Released against payment or acceptance (URC 522 Art. 7); unpaid documents held for the seller's instruction, then returned (Art. 26) | Same: the bank endorses the eBL to the importer on payment or acceptance; a return sends it back to the seller | As under a credit |
| Amendment | The holder asks the carrier; the amended bill replaces the old one | The holder asks; the issuer reissues it as a new version; it stays with the holder and can't pass on until reissued | Surrender for amendment, accepted by the carrier; the old eBL is voided and the new one issued |
| Delivery | The holder surrenders the bill to the carrier's agent at destination, which issues the delivery order once charges are paid | The holder surrenders it in Sila to the agent the line named (registered on Sila), or to the line itself; the agent or line accepts it or refuses it with a reason; the delivery order follows the acceptance, never before | A surrender request the carrier accepts; the token is burned on-chain |
| Switch to paper | The carrier issues paper originals on the holder's request | The holder asks the line; the line issues the paper bill (the file then runs on it) or keeps the eBL with a reason | A request the carrier accepts |
| Other platforms | Interoperability through DCSA PINT | Sent and received over DCSA PINT; surrendered to the carrier there | DCSA PINT 3.0 with a control tracking registry |

## 2. What was run

- **30 full journeys:** every payment (credit, collection against payment, collection against acceptance, open
  account, advance) × every transport document (paper bill, sea waybill, eBL from the line under CIF, house eBL from
  the buyer's forwarder under FOB, air waybill, road consignment note). Each party acts only when its own next step
  in Sila tells it to. The recorder flags:
  - a step with no way to do it;
  - a party told to do what Sila refuses;
  - a file that stops;
  - anyone still told to act at the end.

  All 30 now end filed in MicroClear, with the eBL surrendered and no flags.
- **13 exception paths:**
  - the draft sent back;
  - an amendment;
  - a credit refused and returned;
  - a credit refused and waived;
  - a collection unpaid and returned;
  - a switch to paper;
  - a port agent not on Sila;
  - a forwarder abroad with no agent;
  - an eBL sent to another platform;
  - a straight eBL;
  - the bill form changed while drafting;
  - an unverified supplier;
  - the seller's own bank in the chain.
- **Kept as tests:** `server/test/journeys.test.ts` holds the 30-journey matrix plus 13 eBL exception tests (a refused surrender added on 18 October). On this
  code:
  - core lane: 542 passed;
  - database lane: 343 passed;
  - eBL browser suite (`web/tests/e2e/bl.cjs`): 26 passed. It was out of date from before the eBL was restored, and
    three of its steps were brought up to the current screens.

## 3. Defects found and fixed

| # | What was wrong | Fixed |
|---|---|---|
| 1 | The line or forwarder was told to "submit the bill of lading", which Sila refuses for an eBL | Told to draft the eBL in Sila, finish it, make the shipper's change, then issue it once on board |
| 2 | The shipper was never told to check the draft | "Check the draft eBL from (issuer)" |
| 3 | Under CIF the supplier was told to submit the bill instead of naming the line; the text named a forwarder on files with none | "Name the line that issues the eBL" |
| 4 | The port agent was told to issue the delivery order before the eBL was surrendered (its own view hid the eBL), or while not on Sila | It waits for the surrender, or is told to register; the delivery-order check works from its own view |
| 5 | "Endorse once you've been paid" on open account and advance | Wording per payment |
| 6 | The importer was told the eBL comes "once paid" whatever the payment | Wording per payment |
| 7 | The seller was told to send the bank its originals on an eBL file | "Pass the eBL to the bank" |
| 8 | A bank holding the eBL before release was told to pass it to the importer | "Holding the eBL" until it releases the documents |
| 9 | A credit's documents refused and returned: the eBL stayed with the bank, which was told to pass it to the importer | It goes back to the seller with the documents (UCP 600 Art. 16), and the goods consigned to the bank go with it |
| 10 | A collection returned unpaid: the same, toward the buyer who didn't pay | Back to the seller (URC 522 Art. 26) |
| 11 | A switch to paper left the file as an eBL: no originals, the wrong delivery-order text, the delivery order still blocked | The file runs on a paper bill: originals by courier or through the bank, the delivery order against an original |
| 12 | An eBL on another platform: the delivery-order text said "surrendered in Sila" | "Surrendered for delivery", or to the carrier on its platform |
| 13 | Changing the bill form left the eBL draft behind | The draft is dropped |
| 14 | An unverified shipper stopped the issue silently | The issuer is told it waits for that verification; the importer may change the bill |
| 15 | With the seller's own bank in the chain, the seller was told to courier originals (refused), and the credit's bank named the wrong holder | The seller waits for its bank to pass the eBL on; the credit's bank waits for it from that bank |
| 16 | The eBL could pass on while an amendment was open | Refused until the issuer reissues it |
| 17 | Certificates an agency takes only on paper (health, halal, phytosanitary) were never sent on eBL files paid through banks (introduced by the eBL restore, 7beacd1) | Couriered to the bank beside the eBL; the set counts as received once both are in |
| 18 | Under a credit, a certificate the credit doesn't call for had no route at all, paper bill or eBL; a collection didn't carry the seller's certificates | A collection carries them with the documents; under a credit, one it doesn't call for goes to the importer by courier (the bank disregards it, UCP 600 Art. 14(g)) |
| 19 | The importer was told "nothing to courier" when certificates do come by courier | Said only when nothing goes on paper |
| 20 | A bank that returned the eBL was still told "goods consigned to you: release them" | The release is recorded with the return |
| 21 | The issued credit's check ranked below the importer's own documents | Ahead of them: a difference reaches the bank before the seller ships |

## 4. Decisions for the owner

1. **Documents beside an eBL under a credit or collection.** Today they are presented electronically through Sila
   (eUCP 2.1, eURC 1.1), with only the agency certificates on paper. *Recommend keeping this, and flagging a credit
   not issued subject to eUCP: that bank may insist on paper originals.*
2. **Switch to paper.** *Agreed 18 October and done:* the holder asks the line that issued the eBL; the line issues
   the paper bill (the file then runs on it, its originals by courier or through the bank) or keeps the eBL electronic
   with its reason. As on CargoX and in DCSA's surrender (AREQ, then SURR or SREJ).
3. **Surrender for delivery.** *Agreed 18 October and done:* the holder surrenders it to the agent (or to the line
   when no agent is named); the agent accepts it once its charges are settled, and only then issues the delivery order,
   or refuses it with its reason (for example, charges unpaid) and the eBL is back with the holder. While it is asked,
   the eBL can't pass on. As on CargoX and in DCSA's surrender (SREQ, then SURR or SREJ). The chain mirror follows
   the same steps: the request moves the token to the agent, the acceptance burns it, a refusal returns it.
4. **Title apart from possession, blank and bearer endorsement.** Not supported. To-order and named consignees cover
   Kuwait-bound trade. *Recommend later, when a bank asks for it.*
5. **A collection released to a third party the seller names after non-payment.** Today the bank's release is
   recorded, but the eBL has no path to that party unless it is on Sila. *Recommend: the bank endorses it to that
   party on Sila, or the holder switches it to paper.*
6. **Open account.** The seller endorses the eBL with its documents at shipment, as it sends a paper bill direct.
   *Recommend keeping this as the default; the seller may hold it until paid.*
7. **A straight eBL** (named consignee, not to order) passing to the consignee is recorded as "endorsed". *Agreed
   18 October and done: it now reads "transferred" in its history, notices and buttons.*
8. **The port agent must be on Sila to take a surrender** (CargoX requires the same of every party). Correction: the
   surrender goes to the shipping line itself only when the line named no agent. When it named an agent that won't
   register, the surrender is refused and the holder's only way out is switching to paper. *Recommend letting the
   holder surrender to the line in that case: the line is on Sila (it issued the eBL there) and tells its agent to
   release outside Sila, and the importer or broker uploads the delivery order.*

## 5. Where it lives

- The journeys and the eBL exception tests: `server/test/journeys.test.ts`. `JOURNEY_OUT=<dir>` writes each journey,
  party by party.
- The rules: `web/src/lib/sila/`:
  - `actions.ts`: transfers, returns, switch to paper, a draft dropped on a change of form;
  - `plan.ts`: each party's next step;
  - `procedure.ts`: the delivery order follows the surrender;
  - `originals.ts`, `bank.ts`: which originals go where;
  - `view.ts`: the agent's view names the holder.
