# Workflow gaps, 27 October 2026

A broker pointed out that shipping lines sometimes appoint the broker. That is right, and Sila didn't allow it: only
the importer could choose one. This note checks the import's steps (`TRADE-FLOWS.md`, S1–S21) against the code, party
by party, for the same kind of gap: a step practice gives to someone Sila doesn't let take it.

## 1. Who arranges the customs clearance

**Practice.** The importer is always the principal: the broker clears on the goods owner's authorisation (GCC Common
Customs Law Arts. 110–111, the delivery order endorsed to the broker, and the consignee's letter to customs naming the
agent). But who chooses the broker varies:

- **The importer**, with its own broker. This is the usual case for regular importers.
- **The importer's forwarder in Kuwait**, which collects the delivery order, clears through its own licensed staff or
  a partner broker, and delivers. It does this under any delivery terms, including CFR and CIF, where the supplier
  books the sea freight.
- **The shipping line or its Kuwait agent**, selling door delivery. Maersk, for example, books dry cargo to Kuwait as
  store-door delivery.
- **The supplier**, under DAP or DDP, through its forwarder's agent in Kuwait.
- **A consolidator**, on cargo in a shared container.

**Sila today.**
- Only the importer appoints a broker (`appointBroker`), or accepts one that invited it.
- A broker can't be named by anyone else on the file.
- The importer can name a forwarder only under E and F terms, and only as the one who books the main transport. A
  Kuwaiti forwarder handling clearance and delivery under CFR or CIF has no place on the file.

**The change (built 27 October, on the work branch for the next release).**
- **Opening the file:** the broker step asks *who arranges the customs clearance*:
  - **we appoint our broker**: as now;
  - **our forwarder**, named here from the list or by e-mail, whatever the delivery terms;
  - **the shipping line or its agent**, named the same way;
  - **the supplier**, under D terms;
  - **later**: as now.
- **Naming the broker:** the arranging party names the brokerage from its link or its account. It picks one on Sila,
  or gives an e-mail, and Sila invites that brokerage.
- **Signing:** the importer gets one request: sign the appointment of the brokerage that party named. It is filled
  in, and stays the importer's signature as the law requires. The broker then accepts the shipment, as now.
- **Overriding:** until a broker is named, the importer can still appoint one itself from the file.
- **In the file:** the arranging party is on it, sees its header and the step it owes, and nothing else unless the
  importer sends it documents.

**Accounts.** No new kind of account:
- **The arranging party** works from its request link, as suppliers and forwarders already do, or from its account if
  it has one.
- **The broker** must have a brokerage account, as now: it prepares the declaration.
- **The importer** keeps its account and signs.
- **A forwarder or line with its own brokerage licence** registers the brokerage as its own company on Sila. One
  person can hold a seat in both.

**What it touches:**
- **The file:**
  - who arranges the clearance, and the brokerage it named (`types.ts`);
  - who sees the file and who the server indexes it for (`engine.ts` `fileParties`).
- **The rules:**
  - opening a file with an arranging party (`createShipment`);
  - the new act naming the broker (`nameBroker`, `nameBrokerByEmail`), with its policy check, the server's command
    spec and its slice;
  - the importer's next step: waiting for the broker to be named, then signing (`procedure.ts`, `next-step.tsx`).
- **The screens:**
  - the opening form's broker step (`new-shipment.tsx`);
  - the arranging party's card on its link and its file (`party-screen.tsx`);
  - the importer's file;
  - the broker's request, which names who chose it.
- **The messages:** the new notices and e-mails, with their catalogue entries (`MESSAGES.md`).
- **The checks:**
  - a rules test (`server/test/clearance.test.ts`);
  - the walks, with "who arranges the clearance" as three more ways of the broker dimension (`journeys.test.ts`);
  - a live journey with a forwarder new to Sila naming the broker (`web/tests/e2e-live/clearance.cjs`, in CI's live
    job);
  - the message catalogue, with the five new messages (`MESSAGES.md`).

### 1.1 The bank's shipping guarantee (built 27 October)

- **Recording it:** once the goods are in and the original bills of lading are still with the importer's bank, the
  importer's step offers *record a shipping guarantee*: the bank's reference and the day, signed. The guarantee is the
  bank's; Sila keeps it as the importer states it, like the release by a bank not on Sila. It serves too where the bill
  is made out to the bank's order, as a credit's often is: it stands in for the bank's release of the goods.
- **The delivery order:** it no longer waits for an original. The shipping agent is told to issue it against the
  guarantee, and whoever collects it (the broker, else the importer) is told to hand the guarantee in. The broker isn't
  told which bank.
- **The declaration:** the broker approves it from the copies on the file. Customs takes them against the importer's
  undertaking to produce the originals (GCC Common Customs Law Art. 27(1), the invoice within 90 days; Art. 48, the
  other documents). That is customs' to accept: Sila shows it as a note, not a hold.
- **Afterwards:** once the bank releases the originals (paid, accepted or settled, or the release recorded), the
  importer's step is to hand one to the agent. The importer records it (or the agent, that it took it); the agent
  returns the guarantee to the bank, which is told if it is on Sila.
- **Checks:** a rules test (`server/test/guarantee.test.ts`); a walk turn under a credit and both collections
  (`shipping-guarantee`); the trade's order (`workflow/flows.ts`: the delivery order and the approval follow the bank's
  release, or the guarantee); two new messages in the catalogue.

### 1.2 The industrial exemption (built 27 October)

**Practice, as found.** Two levels:
- **The plant's certificate.** PAI studies a licensed plant's inputs once (raw materials, packaging, spare parts, by tariff
  code, against the licensed annual capacity and last year's accounts) and issues its industrial exemption certificate
  (e.gov.kw, PAI's exemption study; GCC Unified Industrial Regulation, Kuwait Law 22/2009 Art. 17(1)). The GCC controls
  give the approval annual quantities and keep it while the plant operates.
- **Each shipment.** Each import is an industrial exemption transaction drawn on it: the plant applies on PAI's portal,
  pays the fee (PAI's "customs exemption payment (B9)" service), and PAI sends it to the customs system, where customs
  applies it on the declaration (customs and PAI, August 2026, on paying these transactions online to speed them to
  the customs system). Goods used otherwise owe the duty (Law 56/1996 Art. 42).

**Sila.**
- **The account:** the importer gives PAI's certificate on its company page: number, date, and the tariff codes or
  headings it lists. Only its own people see it.
- **The file:** where the certificate covers some of the goods lines, the file's declaration step says so and offers to
  record PAI's exemption for the shipment, with PAI's reference. The broker is told, and claims it on the declaration.
- **The estimate and the sheet:** Sila's duty estimate charges nothing on the lines it covers; the declaration sheet
  lists it, under the certificate.
- **Checks:** a rules test (`server/test/industry.test.ts`), a walk turn (`industry-exemption`), one new message in the
  catalogue.
- **Not built:** the annual quantities and what each shipment draws from them. PAI keeps that count; Sila would only
  copy it.

## 2. Other gaps

| # | Gap | Practice | Sila today | Proposal | Needs |
|---|---|---|---|---|---|
| 2 | **A broker's clients who aren't on Sila** | Brokers are Sila's way in (free for them), and most of their clients won't register at first | A broker opens a file only for a client that has registered, been verified and signed its appointment | Kept as it is (owner, 27 October): the client engages the supplier, pays for the goods and authorises the broker, so it stays the one on the file. If brokers ask, the most to add is a broker inviting a client by e-mail, which still names its supplier and signs from a link | Decided |
| 3 | **Files a forwarder runs for its client** | Small importers leave everything to their forwarder | Only the importer or its broker opens a file | As 2: the importer stays on the file. Its forwarder already arranges the clearance from its link (§1) | Decided |
| 4 | **Duty exemptions** | PAI exempts licensed manufacturers' raw materials, packaging, spare parts and machinery from duty: a certificate for the plant, and an exemption for each shipment drawn on it, which PAI sends to the customs system | Built 27 October (§1.2 below) | | A broker to confirm the per-shipment step and its name (question 6) |
| 5 | **The importer declaring itself** | The law accepts the declaration from the goods owner or its authorised representative (Art. 110). Large importers have their own clearance staff | Sila keeps the licensed broker as the declarant: a product choice (`TRADE-FLOWS.md` §10.3) | Keep. Revisit when a large importer asks | Your decision, later |
| 6 | **Express couriers** | DHL, Aramex and others clear parcels under their own licence for the consignee | Not covered | Out of the MVP: small parcels, the courier is the declarant | None now |
| 7 | **Customs regimes other than home use** | Temporary admission (exhibitions, project equipment), transit to Iraq, free zones, re-export | Only import for home use | Out of the MVP. Transit to Iraq is the large one, for later | None now |
| 8 | **Delivery before the original bill arrives** | Under a credit or a collection the goods can arrive before the originals. The importer's bank gives the line a shipping guarantee, and the line issues the delivery order against it; once the bank releases the originals, one goes to the line, which returns the guarantee to the bank | Built 27 October (§1.1 below) | | A broker to confirm the lines' practice (`TRADE-FLOWS.md` §10.11) |

## 3. Checked and covered

These were checked against the code on the same pass:
- **Forms of the transport document:** a paper bill to order, a straight bill, a sea waybill, a telex release, an eBL,
  an air waybill and a road consignment note.
- **The banks:** collections (D/P, D/A) and credits.
- **Consolidation:** house bills and house air waybills, issued by the forwarder.
- **Who sends what:**
  - the supplier names its forwarder or its line from its link;
  - a line or agent not on Sila has the importer or the broker upload what it issued.
- **The broker's side:**
  - a broker that declines a shipment, and the importer choosing another;
  - a file moved to another broker;
  - the clerk preparing the declaration and the licensed broker approving it.
- **Invoices and lots:**
  - several invoices on one transport document;
  - one invoice shipped in parts across files.
- **Origin and the land borders:**
  - GCC and Arab origin;
  - the land borders, duty-paid at the first point of entry or in transit;
  - a trader re-exporting, with the origin apart from the supplier's country.
- **Insurance:** the importer insures in Kuwait under F and C terms.
- **Delivery and timing:** the delivery order once the line's charges are paid; free time and deadlines.

## 4. Questions for a broker

1. When a shipping line or a forwarder appoints you, who signs your authorisation at customs: the importer, or the
   line?
2. Does the line endorse the delivery order to you directly?
3. On which bookings does it happen: door delivery, shared containers, DDP, all of them?
4. Who pays you: the line or the importer?
5. Do lines and forwarders in Kuwait often hold their own brokerage licence?
6. Is PAI's industrial exemption certificate issued for each shipment?
7. Do the lines issue a delivery order against a bank's shipping guarantee, and on what form?

## 5. Every configuration practice uses, against Sila (27 October, evening)

The owner asked whether every shipment configuration of traditional practice is accounted for. Each dimension an
import varies on, with what practice uses and what Sila does, checked in the code. **Walked**: in the rules and in the
walks (`server/test/journeys.test.ts`). **Partly**: works, with something practice does missing. **Missing**: not on
Sila. **Out of the MVP**: decided.

### 5.1 Covered

| Dimension | What is walked |
|---|---|
| Payment | Advance (whole, or a deposit), open account, collection D/P and D/A, letter of credit (sight; usance as the bank's own terms); refusals, waivers, amendments, cancellation, unpaid and protested drafts; banks on Sila, on a link, or recorded by the importer |
| Delivery terms | All eleven Incoterms 2020 rules, with who books the carriage under each |
| Mode | Sea (FCL and LCL under house bills), air (master and house air waybills), road through the land borders (duty paid at the first GCC point of entry, or in transit) |
| Transport document | Paper bill to order, to a bank's order or straight; sea waybill; telex release; eBL in Sila and between platforms (DCSA); air waybill; road consignment note |
| Parties | Supplier or its forwarder or line books; a trader selling goods of another origin; a supplier in a free zone; agent on Sila, on a link or not on Sila; broker appointed, invited, changed, declining |
| Who clears | The importer's broker, or one named by its forwarder, the line's agent or the supplier (D terms) |
| Documents | Several invoices on one transport document; one invoice shipped in parts across files; corrections; documents added beyond the checklist |
| Goods | Every body's requirements by tariff line (food, meat, plants, medicines, cosmetics, conformity products, telecoms, chemicals, vehicles), bans and measures |
| Duty | GCC and Arab (GAFTA) origin, duty paid at the first GCC entry, PAI's industrial exemption |
| Contingencies | Goods before the originals (the bank's shipping guarantee), arrival moved, cancelled files, a party removed or suspended |

### 5.2 Missing or partly covered

| # | Configuration | Practice | Sila today | Weight |
|---|---|---|---|---|
| 9 | **One shipment, several suppliers** | A small importer buys from several factories; its forwarder consolidates them into one container under one bill | One supplier per file: a second invoice is always the same supplier's | High: common for SME importers buying from China |
| 10 | **Deposit, then the balance against copies** | "30% advance, 70% against a copy of the bill of lading": the supplier releases the originals or telexes the bill once the balance arrives | The deposit is paid and confirmed; the balance and the supplier holding the bill until it is paid aren't steps | High: the usual term with Chinese suppliers |
| 11 | **One credit over several shipments** | A credit allowing partial shipments, drawn file by file | Each file checks its invoice against the whole credit; nothing tracks what has been drawn | Medium |
| 12 | **Originals late outside the banks** | Open account or advance, originals delayed or lost in the courier: the importer's bank issues a shipping guarantee or countersigns the line's indemnity | The guarantee is offered only while the bank holds the originals; the importer can't record courier originals received | Medium |
| 13 | **Bulk and break-bulk** | Grain, steel, cement on chartered vessels, under charter-party bills (UCP 600 Art. 22) | The library has the charter-party bill and the charter party, but a file's transport document is a liner bill, a waybill or an eBL only | Medium: few importers, large shipments |
| 14 | **One multimodal document** | Sea to Jebel Ali or Dammam, then road, under one combined transport bill (UCP 600 Art. 19) | Handled as a road file with the GCC port's declaration; the combined document isn't the file's transport document | Low to medium |
| 15 | **Other exemptions** | KDIPA's licensed investments, government bodies, charities, diplomats, goods returned to Kuwait | PAI's industrial exemption only (the same mechanism would carry the others) | Medium (KDIPA), low (the rest) |
| 16 | **Goods of no commercial value** | Free replacement parts, samples: a proforma "for customs purposes only" | Every file prices its goods from the invoice | Low |
| 17 | **The supplier's forwarder sending its documents** | The supplier hands its whole document request to its forwarder at origin | The supplier names its forwarder for the transport document only | Medium (owner agreed in principle) |

### 5.2a How CargoX handles each, and what Sila builds

CargoX is a document-transfer and eBL platform with government filings (`research/01_CARGOX_FUNCTIONAL_SPEC.md`). It
carries documents between companies, issues and transfers eBLs, and files for customs (Egypt ACI, Abu Dhabi, the UAE's
MPCI). It doesn't model the commercial shipment: who pays what when, credits drawn, suppliers on a file. The owner
decided all nine are built (27 October), checked first against CargoX, and none ships before the owner has gone
through them.

| # | CargoX | Sila builds |
|---|---|---|
| 9 | Egypt ACI: each foreign exporter uploads its own document set (an "ACI envelope") under the shipment's ACID; several bills under one shipment take a master ACID with house ACIDs ([AHK FAQ](https://aegypten.ahk.de/en/services/aci-cargox-informations/frequently-asked-questions-concerning-the-advanced-cargo-information-system-decision-n.-38-2021)). MPCI: forwarders file house bills under the master | Another supplier on the file, named by the importer or its broker: its own invoice, packing list and certificate of origin, from its own link; on files paid in advance or on open account (through the banks, each seller presents under its own credit or collection) |
| 10 | No payments in CargoX; with an eBL the seller holds title and transfers it once paid | The balance as a step: after the transport document, the importer pays the balance against its copy; the seller confirms it, and only then sends the originals, has the bill released by telex, or transfers the eBL |
| 11 | Credits through Contour, eUCP; drawings are the banks' | A shipment drawn under a credit already on another file: the credit's amount drawn so far, file by file, and its remaining balance in the checks |
| 12 | The letter of indemnity is a document type it carries; the eBL removes the need | The bank's shipping guarantee (or its countersigned indemnity) also where the originals come by courier and haven't arrived; the importer records the originals received |
| 13 | Structured eBL on the BIMCO CONGENBILL template (charter-party bill) | Bulk on a chartered vessel as a choice when the file opens: the charter-party bill as the file's transport document (UCP 600 Art. 22), no containers |
| 14 | FIATA eFBL, issued by forwarders with their FIATA ID | Sea to a GCC port then road, under one multimodal bill (FIATA FBL, UCP 600 Art. 19), as the file's transport document |
| 15 | No exemption logic; exemption papers travel as documents | The industrial exemption generalised: KDIPA's licensed investments, government and military imports (GCC CCL Art. 102), charities (Art. 104), diplomats (Arts. 99–101), goods returned (Art. 105), each with its body's reference; the estimate leaves out what it covers |
| 16 | Nothing particular | Goods of no commercial value (samples, free replacements) as a choice when the file opens: a proforma "for customs purposes only", no payment, the duty estimated on its value |
| 17 | Delegations: an exporter invites a verified representative (a forwarder) to file for it, chooses who pays; no sub-delegation; an active window | The supplier hands its document request to its forwarder from its link; the forwarder sends them for the supplier; the supplier can take it back |

### 5.2b Built (on the work branch, not released)

Row 9 (several suppliers on one shipment) is set aside for now (the owner, 27 October).

- **Row 10, deposit then balance.** The proforma states the deposit; once the seller confirms it, the balance is a step
  after the transport document: the importer pays it against the bill's copy and uploads the transfer confirmation,
  checked against the seller's account. By sea the seller keeps the title (originals, telex release or eBL) until it
  confirms the balance, and the delivery order waits. Tests: `server/test/balance.test.ts`; live: `balance.cjs`.
- **Row 11, one credit over several shipments.** The credit states whether it allows partial shipments (field 43P;
  unstated, it does: UCP 600 Art. 31 a). Opening a file under a credit, the importer can choose one already issued on
  another of its files to the same supplier, if it allows partial shipments and hasn't expired: the file takes the
  importer's copy of it, has no proforma of its own, and the supplier is asked at once for its documents. The checks on
  each file show what the others drew on the credit and what it has left, within its tolerance (Art. 30 a), and flag a
  second drawing on a credit that doesn't allow partial shipments. Tests: `server/test/credit-draws.test.ts`; walks:
  `drawn-under-credit`; live: `credit-draws.cjs`.
- **Row 12, originals late outside the banks.** Paid in advance, on open account or nothing paid, by sea on a paper bill
  (an eBL switched to paper included), the delivery order waits for an original in the importer's hands: the importer
  records the bills received. The goods in first, its bank's shipping guarantee stands in (not while the seller keeps
  the bills for a balance); once the bills come, one goes to the agent, which returns the guarantee. Released by telex,
  none is needed. Tests: `server/test/bills-in.test.ts`; live: `balance.cjs`.
- **Row 13, bulk on a chartered vessel.** By sea on a paper bill, the importer chooses at opening between goods in
  containers and bulk on a chartered vessel. In bulk, the transport document is a charter party bill of lading, with no
  containers, and the seller's weight certificate stands in for the packing list. Under a credit, the check asks that the
  bill say it is subject to a charter party and give its date (UCP 600 Art. 22 a); the banks don't examine the charter
  party itself (Art. 22 b). Tests: `server/test/bulk.test.ts`; walks: `bulk`, under every payment.
- **Row 14, one multimodal document.** By road, the importer chooses at opening between the truck's road consignment
  note and one multimodal bill of lading from origin (by sea to a GCC port, then by truck; FIATA FBL, usually). The
  multimodal bill is the file's transport document in place of the consignment note, called for under a credit (UCP 600
  Art. 19), and a document of title: its originals go by courier or through the banks, not with the truck. Tests:
  `server/test/multimodal.test.ts`; walks: `multimodal`, under every payment.
- **Row 15, other exemptions.** One mechanism for every basis the law gives: PAI's industrial exemption, KDIPA, military
  (GCC CCL Art. 102), diplomatic (Arts. 99–101), charities (Art. 104), goods returned and goods returned after repair
  (Art. 105, the duty on the value the repair added). Each is recorded with its body's reference and day; the sheet
  cites it and the estimate leaves out what it covers. Tests: `server/test/duty-exempt.test.ts`; live: `exempt.cjs`,
  `plant.cjs`.
- **Row 16, no commercial value.** A choice at opening beside the ways of paying: no deal and no payment, the supplier's
  proforma invoice states the value for customs, and the duty is estimated on it. Tests: `server/test/ncv.test.ts`;
  live: `samples.cjs`.

### 5.3 Out of the MVP (decided)

Express couriers and post; temporary admission and ATA carnets; transit through Kuwait to Iraq; Kuwait's free trade zone,
bonded warehouses and re-export; individuals' personal imports; the importer declaring itself; what follows the
filing (inspection outcomes, the agencies' releases).

Sources: [Maersk, inland services in Kuwait](https://maersk.com/local-information/imea/kuwait/local-solutions/inland-services);
[Kuwait e-government, PAI customs exemption](https://e.gov.kw/sites/kgoenglish/Pages/Services/PAI/RequestApprovalExemptionFromCustomsExemptionCustomsDuties.aspx);
[Kuwait e-government, PAI machinery](https://e.gov.kw/sites/KGOenglish/Pages/Services/PAI/MachinesImportApplying.aspx);
[Kuwait Times, customs and PAI on e-payment of exemptions](https://kuwaittimes.com/article/48776/kuwait/other-news/customs-and-industry-authority-discuss-e-payment-system/amp/);
[FIDI Kuwait import guide](https://asiantigersgroup.com/wp-content/uploads/2025/07/import/KUWAIT%20Import%20%E2%80%93%20FIDI%20Customs%20Guide.pdf);
`TRADE-FLOWS.md` §2–5, §10.
