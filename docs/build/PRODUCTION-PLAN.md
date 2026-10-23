# Production plan

Written 20 October 2026, overnight, before the work starts. Results are appended at the end and in
`NIGHT_2026-10-20.md`.

It builds on what is already written:
- **Practice (ground truth):** `TRADE-FLOWS.md`.
- **The six surfaces per party:** `INDUSTRIAL-PLAN.md`.
- **Operations:** `READINESS.md`.
- **What is outside the code:** `LAUNCH.md`.

## What production-ready means

| Layer | Ready when | Where it stands |
|---|---|---|
| Mechanics | Every user's part of a file runs to its end through the screens, on every configuration, in the order practice sets. Each ask comes at the moment practice asks it, in the trade's own words. No step opens before its prerequisite, and every e-mail and notice is true | Eleven files have run locally through every seat: three modes, four payment methods, five transport documents, planted defects. Each round still surfaces defects; this plan closes them user by user |
| Operations | Hosted in Kuwait, always on, e-mail from Sila's domain, backups and a rehearsed recovery, a passed penetration test, sealed PDFs | `LAUNCH.md` §3: each step waits on an account, a key or a counterpart |
| Carve-outs | Chain anchoring, DCSA platform code, MicroClear, Mobile ID, the agencies' and banks' systems | Built where Sila can build alone; each waits on its owner's agreement (`LAUNCH.md` §1–2). The blockchain is solved later |

Tonight's work is the mechanics layer.

## The users and what "done" means for each

Each user is done when, on every configuration it takes part in, all six of these hold:
1. **Reach:** it reaches the file the way practice expects (a link or its account).
2. **Asked:** it is asked only for what it owes, when practice asks it.
3. **Fields:** each form carries the fields the law and the next party need.
4. **Told:** it is told what changed, in true words.
5. **Sees:** it sees only what it is entitled to.
6. **Next step:** its screen leads with the one thing to do now, and ends saying its part is done.

| User | Its jobs on a file | What still needs proving |
|---|---|---|
| Importer (manager, colleague) | Opens the file and chooses the deal; names the supplier, forwarder, broker and bank; consents to sending documents on; applies for and checks the credit, or pays the collection; pays the delivery order's charges | Which card leads when several things are due (a dated payment against "send on"); the credit check closing at the right time |
| Supplier (link or account) | Accepts the order; sends the proforma, then the shipping documents; presents under a credit; answers amendments | Verification asked only when an eBL needs it; no "nothing needs you" while something does |
| Forwarder (importer's or seller's) | Books and uploads the transport document; confirms the arrival; names the agent | Its documents' weights and packages against the supplier's papers |
| Line, its agent, airline agent, road carrier | B/L draft and the eBL or paper bill; surrender; delivery order after arrival and payment | The line signing as its person while in its account |
| Importer's bank (issuing or collecting) | Issues and amends the credit; examines within five banking days; honours or refuses; presents the collection; releases documents | Its request for payment (pay-by date, charges, amount in the signed summary) |
| Seller's bank (advising, nominated, remitting) | Advises; takes the presentation; sends the documents on | Covered in the credit runs; walk its home once more |
| Broker (clerk, licensed broker) | Accepts the shipment; prepares the declaration sheet; the licensed broker approves; files in MicroClear and records the release | Sheet against every configuration's documents |
| Customs (officer, pre-arrival desk, head of post) | Reviews before arrival; the check report; the monthly integrity brief | Desk select's accessible name; signals from real (not time-compressed) dates |
| Agencies (PAFN, PAI, PAAF, MOH, EPA and any agency a tariff line names) | Read their own questions; plan their check; record their decision against the filed declaration | Plan dates after the arrival moves; never offered a decision before filing |
| Sila admin | Verifies companies; publishes rule changes; brings in heads of posts and agencies | The registry extract's age shown on review and to the company |

## Configurations

Run end to end so far, across the 11 files:

| Dimension | Covered |
|---|---|
| Mode | Sea, air and land |
| Payment | Advance payment, open account, documentary collection (D/P and D/A), letter of credit |
| Transport document | eBL (to order and straight), paper B/L (originals, or released by telex at origin), sea waybill, air waybill, CMR |
| Incoterms | CFR, CPT, CIF and FCA. The wizard offers all 11 |
| Goods | Food under PAFN, conformity goods under PAI, agricultural and live animals under PAAF, medicine and cosmetics under MOH, chemicals under EPA |

Not yet run end to end on 20 October:
- Incoterms EXW, FAS, FOB, CIP, DAP, DPU and DDP (seller's or buyer's carriage changes who uploads what);
- land freight under a credit or a collection;
- restricted goods needing a licence.

**Closed 22 October** (`f95ffdd`, release `6b22fa1`): the walks (`server/test/journeys.test.ts`) take every Incoterm,
every payment (advance, open account, D/P, D/A, credit), sea on a paper bill, a waybill or an eBL, air and road (road
under a credit and a collection included), and goods under each agency the tariff names (CCL Art. 24: restricted
goods are released on that body's approval). The release gate runs them all, with every party's view at every step.

## Gates

1. **Tonight:** `scripts/check.sh` before every commit (`--db` when server code changed; browser suites only for the
   changed screens). Each fix proved on the local stack through the screens. Then deploy and verify live.
2. **Pilot (M4):** each user's walk passes on every configuration above. Hosting in Kuwait, penetration test, mail on
   Sila's domain (`LAUNCH.md` §3).
3. **Launch:** the carve-outs as their owners agree.

## Out of bounds tonight

- The regulatory rules (document rules, requirements registry, agencies' plans), unless a core defect turns up.
- Questions waiting on the owner:
  - notional insurance;
  - MOH cosmetics documents;
  - courier/postal and Doha Port;
  - certificate of analysis batches;
  - MT103 against the proforma;
  - PAAF plant quarantine checks.
- Chain anchoring.

## Order of work

1. **The run backlog:** the observations from the last runs that are platform defects (below).
2. **Each user in the order a file lives:** importer, supplier, forwarder and line, banks, broker, agencies, customs,
   admin. For each user:
   - drive the real screens on the local stack;
   - read every card, notice and e-mail against `TRADE-FLOWS.md`;
   - fix what is wrong.
3. **Ship:** gate, commit, deploy, verify live, write the night log.

## Run backlog

| # | User | Defect | Status |
|---|---|---|---|
| 1 | Line | Signs the eBL page with a typed name and an e-mailed code while signed into its account | Fixed: the account opens its own eBL page and signs as the person signed in |
| 2 | Importer | Lead card says "send the eBL on" while a dated bank payment is due | Fixed: the send-on card ends with the bank's dated step |
| 3 | Importer's bank | Request for payment: the pay-by date in its text isn't read; no field for charges | Fixed: the reader takes the pay-by date from the text. Charges stay on the document |
| 4 | Importer's bank | The signed summary of the request for payment omits the amount | Fixed |
| 5 | Importer's bank | "pays through your bank, as your request says and marks it in Sila": missing comma | Fixed |
| 6 | All (Arabic) | Citations joined with ";" instead of "؛"; tariff text without spaces before "(" | Open: not found on the bank pages tonight. Tariff text kept as published |
| 7 | Agency | Planned check date stays after the arrival moves earlier | Fixed: a warning on the plan, a minimum on the date, a notice when the arrival moves |
| 8 | Supplier, admin | Registry extract older than six months not flagged where the company gives it | Fixed: warned where the extract's date is entered |
| 9 | Supplier | A delegated CMR shows under the forwarder with a View link while out for correction | Fixed: shown as returned for correction |
| 10 | Agency | Offered to record its decision before the declaration is filed | Kept: it warns; the decision is the agency's |
| 11 | Customs | Desk location select has no accessible name of its own | Fixed |
| 12 | Reader | Vet certificate issuer read from body text, not the header | Fixed: read from the letterhead |

## Found and fixed during the walk (20 October)

| # | User | Defect | Status |
|---|---|---|---|
| 13 | Bank | In its account, the bank was sent to the link page and signed with an e-mailed code | Fixed: its own seat, like suppliers and lines |
| 14 | Reader | A credit clause wrapped mid-phrase split one document into two ("health / certificate"); the CMR's number wasn't read | Fixed |
| 15 | Importer, supplier | No flag when the credit's latest shipment date had passed before shipping | Fixed: on the credit check and the supplier's card |
| 16 | Supplier | A late shipment was told "correct the document"; only an amendment settles it. The same finding showed twice | Fixed: credit terms named apart, mixed wording, one row |
| 17 | Supplier | No way to send a corrected invoice when Sila's pre-check held the presentation | Fixed: "Send a corrected version" |
| 18 | Importer | Overview said the duty-free claim fails while the customs tab showed 0% duty | Fixed: the goods card says the same |
| 19 | Bank | To-do lines named Sila's internal set reference | Fixed: the presentation's date instead |
| 20 | Supplier (link) | A signed act was credited in the history to the company's contact, not the signatory who signed | Fixed: the history names the signatory |
| 21 | Importer | The bank's refusal held for the applicant's waiver ranked below "send documents on" | Fixed: the waiver ask leads |
| 22 | Importer | The waiver statement didn't name the discrepancies being waived | Fixed |
| 23 | Bank | After the applicant's waiver the bank could only release or return: no honour, so no settlement (UCP 600 Art. 16 (b)) | Fixed: "Honoured on the applicant's waiver", then the request for payment, settlement and release |
| 24 | Bank | The set's timeline put the waiver after the honour and called the honour "complying"; "Examine by" stayed after the decision | Fixed |

Not platform defects (the run's own documents): the GCC certificate of origin had no producer box, so Sila rightly
said the duty-free claim isn't met; the health certificate's issuer was a placeholder name.

