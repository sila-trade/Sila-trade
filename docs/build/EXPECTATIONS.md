# What Sila should do: the expectations it is checked against

Stage 1 of `FINISH-PLAN.md`. What each rule should do, from the law, the trade's rules and the owner's decisions,
written apart from the app's code. The rules that a test can compare are in the core's spec (`server/test/spec/`), as
data; this page indexes them, holds what isn't data, and lists what is open. Stage 2 compares the app with every line.

## Facts: what exists (read in the code and on hosted, 28 October)

| Subject | Fact | Where |
|---|---|---|
| Workspaces | The trading company (importer, supplier, forwarder), the customs broker, customs, Sila's admin. Agencies' desks are switched off in the MVP: an agency comes in only through its permits and certificates on the file | `app/workspaces`, `env.ts` `agenciesOn` (off), `MVP-PLAN.md` §1 |
| Kinds of company | Trading (importer, exporter, forwarder), broker, customs, carrier, bank, operator; agency (off) | `types.ts` `OrgKind` |
| Link or account | The supplier, forwarder, line, shipping agent and bank work from a request link or an account | `app/request` |
| Customs posts | Seven: Shuwaikh (the pilot), Shuaiba, Doha, the airport, Nuwaiseeb, Salmi, Abdali | `catalog.ts` `POSTS` |
| Modes | Sea, air, land; one multimodal bill only by land; bulk only by sea | `types.ts` |
| Incoterms | The eleven of Incoterms 2020 | `incoterms.ts` |
| Payment | In advance, open account, documentary collection (D/P, D/A), letter of credit, no commercial value | `types.ts` `PAYMENT_KINDS` |
| Financing | Import loan against a trust receipt; Murabaha | `types.ts` `FINANCING` |
| Transport document | Paper bill, sea waybill, eBL; telex release; a bank's shipping guarantee | `types.ts` |
| Duty exemptions | Industry, investment, military, diplomatic, charity, returned, repaired | `types.ts` `DUTY_BASES` |
| Tariff | 13,430 lines of 12 digits (version 3, imported 6 days ago on hosted); 35 bodies; duty 5% (11,671 lines), free (1,713), 100% (46); 11 units; prohibited on 123 lines (121 by "another agency", 99; snuff and tobacco for snuff by the Ministry of Health and the Public Authority for Industry) | `web/public/data/kw-tariff.json`, hosted ops |
| Requirements registry | 110 requirements: 75 on an article held, 23 on an official list, 8 on a secondary source, 4 on an agency's service page | `regulation/requirements.ts` |
| Document rules | 35 on hosted | hosted ops |
| Document checks | 26 with their rule and source | `check-law.ts` |
| Law texts held | 43 instruments | `web/public/law/` |
| On hosted | E-mail through Gmail; sanctions lists (UN, EU, OFAC, UK, US) daily; due diligence; Comtrade benchmarks; the Central Bank of Kuwait's rates daily; FATF lists; the regulation watcher (one change waiting for a reviewer); eBL on. The document reader is not connected; the blockchain is for later | hosted ops, `render.yaml` |

## A. The goods and the documents

**A1. The tariff.** Every line is 12 digits, with its names in English and Arabic, its duty (5%, free or 100%), its unit
and the bodies whose release it needs; a line marked prohibited (99) opens no file. Sila's copy is built from published
copies, as KGAC's own sites answer only from Kuwait (`research/15_TARIFF_CHECKS.md`): checked against KGAC's own file
(attached to Instruction 57/2024) once Sila runs in Kuwait. Prohibited and not prohibited lines: `spec/goods.ts`.

**A2. The requirements registry.** A requirement fires on the lines whose tariff entry names its body, within the goods
its law covers, and on no other line; it asks its document of the party it names, by the moment it names; several
answered by one document share one item; mixed goods bring each line's requirements once. Where the decision is a
body's (an approval, a release), Sila records it with the body's reference and never grants it. The bodies' cards:
`spec/bodies.ts`, `spec/goods.ts`. To check in stage 2: each of the 74 requirements on an article against the article;
the 23 on lists against the lists held; the 12 on a secondary source or a service page named as such, to confirm once
Sila runs in Kuwait.

**A3. The 26 document checks:** `spec/checks.ts`. Each check's rule, whether it holds the broker's approval or flags
(the owner's decision of 18 October), who puts it right, its cases at its limits, and its source.

**A4. The customs value and the duty:** `spec/value.ts` (`ADDS`, `VALUE_CASES`). **A5. Customs' signals:** the same
file (`SIGNALS`). The declaration's fields: `spec/declaration.ts`.

## B. The normal path per configuration

- **The documents** each shape of shipment needs, from whom and by when: `spec/core.ts` (one setting at a time).
- **The order** the trade runs in, per setting, each with its step in `TRADE-FLOWS.md` and its rule: `spec/order.ts`
  (`ORDER`, 28 orders): the deal, at origin, the documents' path through the banks, arrival, customs.
- **Who must never get a document**: `spec/order.ts` (`NEVER`), from the routing matrix's "Never" cells (§7) and what
  never goes to customs (§8). The broker and customs' views of each document: `spec/core.ts` (`SEES`).
- **When each document is due**: `spec/dates.ts` (`DUES`), from the owner's decisions of 16 and 18 October.
- **Coverage (stage 2):** every pair of settings, and the three-way combinations where the rules interact (payment ×
  bill × financing; mode × multimodal × Incoterm; opened late × payment), walked or named.

  **The coverage map (28 October, from `server/test/journeys.test.ts`).** Walked: every pair of the 23 settings a file
  is opened with (`journeys-pairs-*`, proven by `unmet(DIMS, …)` on the whole list at the release gate); every payment
  with every Incoterms rule, carriage and way of booking (`journeys-deals-*`); every payment × carriage × turn
  (`journeys-triples-*`, 152 paces and turns), which holds payment × bill × financing (the trust receipt and Murabaha under a
  credit and D/P, by every carriage) and opened after arrival × payment; every requirement of the registry, pairwise with
  carriage, origin, payment and the agencies (`journeys-regulated-*`). On every walk: the trade's 60 orders
  (`workflow/flows.ts`), who never sees what (`workflow/sees.ts`), nobody told to act without a way to, nobody left with
  something to do at the end. Named in stage 2 and walked since its fix batch: one multimodal bill under each of the 7
  rules the road goes with, the buyer's EXW and FCA among them (the deals); a file opened after the goods shipped and
  before they arrive, under every payment but a credit's (the pace `opened-shipped`); and, on every walk, every act's
  entry in History or the audit, in both languages with who acted.

  **The orders compared (28 of `spec/order.ts`):** 22 are among the app's orders checked on every walk; 4 are held by
  the commands and their tests (the applicant's check of its credit once it is in, `plan.ts`; a waiver only after a
  refusal, `answerWaiver`; the delivery order not before the eBL is surrendered, the bill released by the bank or the
  balance received, `procedure.ts` `submitBlockers`; the guarantee returned once an original is surrendered,
  `guarantee.test.ts`); 2 are outside Sila (the export clearance before loading: Sila holds the export declaration, not
  the moment of clearance; customs' release after the audit and the approvals: after the filing, outside the MVP).
  **Who never sees what (19 of `NEVER`):** each is one of the app's rules on every walk; the credit application is an
  event only the applicant and its bank see; the bank's papers (refusal notice, waiver, collection instruction,
  acceptance, trust receipt) are acts on the bank's set, which customs and the broker never get (`view.ts`).

## C. The wrong turns

`spec/turns.ts` (`TURNS`, 18 kinds, from `DEFECTS.md`; each walked by at least one of the walks' turns, 28 October): who is told, who puts it right, who decides, what the record
keeps and where the file goes on from. The banks' limits are the rules': one refusal notice with every discrepancy by
the fifth banking day, a waiver binding nobody until the issuing bank accepts it (UCP 600 Arts. 14, 16); an unpaid
collection advised without delay, protested only if instructed, the documents returnable after 60 days without
instructions (URC 522 Arts. 24, 26); a collecting bank never examines the documents (Art. 12).

## E. Across the product

- **Decisions stay with their owners.** No screen shows Sila, or anyone in it, granting what customs, an agency, a
  bank or a carrier decides; Sila records the decision with that body's reference (CLAUDE.md).
- **Sila's outputs carry the file's data:** the broker's declaration sheet, every field of `spec/declaration.ts`; the
  filing package; the bank's printed set, the documents presented and nothing else.
- **Notices:** each notice in the message catalogue (`MESSAGES.md`, checked by `server/test/spec/messages.json`) goes
  to the readers it names. Nothing about a file is e-mailed to customs; only what is for one person is e-mailed
  (decision A8, 18 October). E-mail carries notifications and request links only, never documents (CLAUDE.md).
- **Dates:** a day ends at midnight in Kuwait; overdue, arrived, a credit's expiry and latest shipment date, a draft's
  maturity, the 60-day lapse of an unpaid collection and the free time each change state on that day, and not before.
- **People in a company:** what binds the company (the broker's appointment, a trust receipt, a waiver, an
  approval of the declaration) is signed by a person who may sign for it; two people acting at once never both
  succeed where only one act is allowed; a person who leaves can act no more, and the company's files stay.
- **History:** every act leaves exactly one entry: who, when, the reference given, in both languages.

## Open points for the owner

1. **Shelf life:** waits for the Kuwaiti sources (the owner, 28 October). A 2005 USDA report says Kuwait refuses food
   past half its shelf life on arrival; PAFN Art. 17 refers to the technical regulations; Sila checks only that each
   expiry falls after arrival.
2. **The level of a failed check's signal to customs** (high where duty is at stake, else medium): Sila's own rule.

## Settled

- **A lapsed certificate holds**, like a missing required document: PAFN Art. 19 requires the health certificate in
  date and Art. 18 lists it among the documents the shipment must carry. Clearing without a required document, against
  a guarantee or an undertaking, is customs' to allow in its own system (GCC CCL Art. 48).
- **The invoice's sums** agree to the currency's smallest unit on each line (the owner, 28 October).
- **The tariff's prohibition column** names the body that bars the line: 99 is "another government agency" (121
  lines); 4 and 5 are the Ministry of Health and the Public Authority for Industry, on snuff and tobacco for making it
  (Anti-Smoking Law 15/1995 Art. 2). All 123 are prohibited.
- **Insurance the buyer didn't take** adds nothing to the customs value: costs are added to the extent the buyer bore
  them, on objective and quantifiable data, with no fixed percentage (GCC Executive Regulations Art. 1, IV/B/1(7)–(8),
  IV/B/2). A Kuwaiti circular saying otherwise is to look for once the Kuwaiti sources answer.
