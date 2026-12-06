# Findings FUN: the catalogue of functions, outside in (F1)

Agent FUN, 6 December 2026, on `audit/completion-2026-12-06` (from `release0`). Matrices:
`docs/audit/matrices/F1-functions.csv` (269 functions) and `F1-sila-side.csv` (199 commands and 84 pages, each to its
functions). Run list: `docs/audit/RUNS-WAVE3.md`.

How the rows were made:
1. Each party's job in a shipment into Kuwait, as practice does it (importer's year, broker's desk, forwarder, line and
   agent, the bank's trade-operations desk, customs' pre-arrival desk, the agencies' inspectors, Sila's team), plus the
   rulebooks that set who acts (UCP 600, URC 522, URDG 758, ISP98, Incoterms 2020, GCC Common Customs Law).
2. Sila's own specifications: `research/22` §4 (every action in its tables is a row, the automatic ones too), `05`,
   `06`, `07`, `10`, `13`, `16`, `17`, `18`, `20`, `23`, `29`, and the owner's MVP definition
   (`docs/build/MVP-PLAN.md` §1, 26 and 27 October).
3. Comparable platforms: CargoX (`research/08`); Saudi Fasah, Dubai Trade, Oman Bayan, Qatar Al Nadeeb, Bahrain Ofoq
   (their public service lists, read 6 December: fasah.sa, dubaitrade.ae, customs.gov.om, hukoomi.gov.qa,
   customs.gov.bh); essDOCS, Bolero, WAVE BL, and the trade-finance platforms (Contour, Komgo), from practice knowledge.
4. The public site's promises (`web/src/app` public pages, `lib/site.ts`, `lib/faq.ts`) and the business plan (`research/09`).

Limits, stated:
1. "Has" is read from the code and the commands; "exercised by" names the walk, live suite or core test that drives
   it. A walk is counted where the walk files name the command (a static match, not a coverage run). No test was run
   here (the brief forbids it), and CI's release run on `release0` is not proven yet (PROMPT §2), so "exercised by"
   says what would prove it, not that it passed.
2. A live suite counts as end to end as the party. `crawl.cjs` only opens a page, so a function it alone touches is
   "page opened only" and goes to wave 3. The scenario suites run in `scenario.yml`, not the release run.
3. Severity follows the brief: an MVP function missing is a release blocker (high or critical). The MVP here is the
   owner's (`MVP-PLAN.md` §1: importer, supplier, broker, customs; agencies and everything after filing set aside).
   Where an earlier specification puts a function in the MVP and `MVP-PLAN.md` leaves it out, the finding says so and
   goes to `OWNER-DECISIONS.md`; it is not called a blocker over the owner's later decision.

Counts: 269 functions: 177 has, 45 partly, 43 missing, 4 not applicable. By stage: MVP 185, data 39, flow 37, core 6,
not applicable 2. MVP functions missing: 6. Three were raised by other agents (BRK-022 as LKW-013; SIL-019 and WEB-003
as SEC-A011 and WRD-012) and three here (SUP-008 as FUN-002 and IMP-012 as FUN-003, both owner decisions against
`MVP-PLAN.md`; BRK-004 as FUN-004).

---

## FUN-001 Exports, re-exports and transit out of Kuwait have no file

1. Party: exporter in Kuwait, broker. Stage: data (corridors need it; `05` §3 stage 3).
2. Where: rows F1-EXP-001, EXP-002, EXP-004, IMP-097. Sila is import-only: `createShipment` opens an import; the export
   declaration in the library (`types.ts:249`) is the origin country's, read for the import check.
3. Rule and grade: `research/17` §2 lists exports in the MVP table as "Missing"; §5 #3 "half of the trade, and needed
   for corridors". `MVP-PLAN.md` §1 (26 October) defines the core around an import and names no exports. Practice: a
   Kuwaiti broker files export and re-export declarations in MicroClear as it files imports (Fasah's and Bayan's
   service lists carry export, re-export and transit declarations side by side). `REGULATORY-GAPS.md`: exports' 18-item
   ban list not carried.
4. Evidence: no command or page for an export file (`F1-sila-side.csv`); no export ban rule in `regulation/`.
5. Severity: medium. Not a blocker under `MVP-PLAN.md`; a blocker if the owner keeps `17` §2.
6. What it takes: an owner decision (in or out of the MVP); then a file direction (export), the Kuwaiti exporter as
   the importer's mirror, the export checklist (MOCI certificate of origin, the export ban list, KCCI), re-export of
   goods refused or held (agency outcome, `recordOutcome`), and transit (LKW-010 covers the other customs regimes).

## FUN-002 Documents can't be created in Sila: invoice, packing list, certificate of origin

1. Party: supplier abroad (and the exporter in Kuwait later). Stage: MVP by `17` §2, not in `MVP-PLAN.md`.
2. Where: F1-SUP-008. Only the bill of lading is drafted in Sila (`startBl`, `saveBl`, `issueBl`); every other document
   is uploaded and typed into its form (`submitDocument`).
3. Rule and grade: `research/17` §2 "Document creation ... Missing: to research (agreed)"; `research/23` §1 "Fields come
   from structured entry, documents created in Sila, or Autofill". Practice: CargoX and the trade-finance platforms let
   the seller produce the invoice and packing list from the order, which removes the re-keying the checks then catch.
4. Evidence: no command creates an invoice, packing list or certificate of origin; the form fields exist
   (`doc-fields.ts`), so the typed form is half of it.
5. Severity: medium (owner decision; a blocker only if `17` §2 stands).
6. What it takes: the research note `17` promised; a printable invoice and packing list rendered on the server from the
   order and the typed form, signed and fingerprinted like an upload; the certificate of origin stays the chamber's
   (only a draft for it to issue).

## FUN-003 No records or reports across files for the importer or the broker

1. Party: importer (its bank, its auditors), broker. Stage: MVP (`05` §2 lists "a searchable archive for
   record-keeping duties" among the Broker Desk's stage-1 extras).
2. Where: F1-IMP-012, IMP-095, BRK-025, CMP-005, CMP-017. The account page downloads a person's own data
   (`account.cjs`); `/customs/brief` gives customs aggregates; nothing gives a trader a period's files.
3. Rule and grade: Practice: an importer's bank reviews its trade (imports financed, duties paid) and its auditors ask
   for the year's imports with values and duties; traders keep customs records for the period the GCC Common Customs
   Law's implementing rules set (the period itself is for M1; LKW-013 covers the broker's register). Comparable: Dubai
   Trade's "Letters, Reports and Certificates", Fasah's archiving of declaration documents, Al Nadeeb's reports.
4. Evidence: no command, route or page exports or summarises files by period, supplier or duty (`F1-sila-side.csv`;
   `grep -ril csv web/src` finds only the sanctions-list parser). Retention has no end (PST-004), so records stay, but
   nothing retrieves them by period.
5. Severity: medium.
6. What it takes: a report per company (files by period with value, duty estimated, declaration number, supplier,
   documents) as a PDF and a CSV, and search across a company's files by document number (stage 2 full text, `08`).

## FUN-004 The broker's desk can't assign work or bill clients

1. Party: broker. Stage: MVP for assignment (`07` §6.3), data for fees.
2. Where: F1-BRK-004, BRK-021. `/broker/team` sets admin and licence only (`setAccess`); the seed has a "Port
   representative" (مندوب الميناء, `seed.ts:74`) with nothing to do on Sila.
3. Rule and grade: `research/07` §6.3 "Team: licensed broker(s) and clerks; which clients each clerk handles" (a screen
   of the MVP, `07` §10 "the four workspaces and their roles"). Practice: a brokerage's desk splits clients between
   clerks and sends its representatives to the port for inspection and release; it bills each client its clearance
   fee (Customs Instruction 13/2025 on brokers' fees, registered in `law.ts:270`, not connected: PROMPT §2).
4. Evidence: no command assigns a client, a file or a port task to a person (199 commands, `F1-sila-side.csv`); no fee
   or invoice to a client anywhere (`grep -rni "fees"` finds only guide text and the WCO duty field).
5. Severity: medium (07's MVP screen; a busy brokerage's desk shows everything to everyone).
6. What it takes: an assignee on a client and on a file (the desk filtered to "mine"), port tasks for a representative
   (inspection day, release pick-up) once after filing is on; fees later, with the owner's pricing decision (WRD-026).

## FUN-005 A forwarder can't consolidate

1. Party: forwarder. Stage: flow (`08`: house eBLs with forwarders, stage 3).
2. Where: F1-FWD-004. A file is one importer's shipment; `addInvoice` puts several invoices of one consignee under one
   transport document.
3. Rule and grade: Practice: an LCL consolidation puts several shippers' goods, often for several consignees, in one
   container under the line's master bill, with a house bill each; the forwarder's agent at Shuwaikh breaks it down
   and issues each consignee's delivery order.
4. Evidence: no master-to-house link on a file; the library has `MASTER` and `HBL` as types only.
5. Severity: low.
6. What it takes: a consolidation the forwarder owns (master bill, container), linking each consignee's file by its
   house bill, so the agent's delivery orders and the arrival follow from one record.

## FUN-006 The customs data channel demo and the pilot records were never built

1. Party: customs, broker. Stage: data.
2. Where: F1-CUS-016, CUS-017.
3. Rule and grade: `research/17` §4 "What to build now": one adapter producing the pre-arrival dataset in the WCO Data
   Model, a simulator playing KGAC (acknowledgement, reference, declaration number, duty, check, release), the file
   filling itself from it, customs' requests arriving as questions, off by default per post; §5 #1 "the biggest gap
   against CargoX". `research/10` A1 (pilot charter record), A4 (a Sila reference keyed to KGAC identifiers), B2.
4. Evidence: no adapter, simulator or per-post switch (`grep -ril simulator` 0 in `web/src`, `server/src`); the WCO
   download exists (`wco.ts`, `wco-data.test.ts`), which is the dataset's first half.
5. Severity: medium (the stage-2 pitch rests on it; not an MVP function).
6. What it takes: the adapter and simulator behind one interface, the per-post switch named as a pilot, the file's
   references marked "from KGAC", and nothing on the public site until KGAC agrees (`10` §7).

## FUN-007 No cargo list from the shipping agent before arrival

1. Party: shipping agent, customs. Stage: data.
2. Where: F1-LIN-007, CMP-015.
3. Rule and grade: `research/18` §6, build order #3: "every Kuwait B/L on the vessel, matched to Sila files where one
   exists. Coverage per ship, not per importer". Comparable: Bayan and Fasah take the agent's manifest.
4. Evidence: no command takes a list of bills for a vessel; `MANIFEST` is a library type only.
5. Severity: low.
6. What it takes: the agent uploads its cargo list per call; Sila matches bills to files and shows customs the bills
   with no file, without claiming to be the manifest (MicroClear keeps it).

## FUN-008 Customs' desk has no assignment, no risk analyst and no lane

1. Party: customs. Stage: data.
2. Where: F1-CUS-014, CUS-015.
3. Rule and grade: `research/23` §12 lists "assign" among customs' actions; `07` §9 stage 2 "a risk analyst role";
   `10` A5 "a lane KGAC configures, with a daily arrivals list". The notice model already has "a notice for one
   officer (an assignment)" (`types.ts:1342`) with no command to make one.
4. Evidence: no command assigns a file to an officer or sets a lane; officers are head or officer only.
5. Severity: low.
6. What it takes: an assignment on a shared file (by the head or the desk), "mine" on the desk, and a lane defined by
   the post's head (mode, origin, goods), each with its record.

## FUN-009 The flow and core stages' trade services are not started

1. Party: importer, broker, agent. Stage: flow and core (planned, `05` §3, `17` §3).
2. Where: F1-IMP-090, IMP-092, IMP-094, LIN-006, CMP-009, CMP-010, CMP-011, CMP-013, AGY-009, IMP-085.
3. Rule and grade: Practice and comparables: duty and fee payment (KNET; Fasah Pay, Al Nadeeb's e-payment, Dubai
   Trade's TradePay), the agent's charges before the delivery order, gate appointments and truck booking (Fasah's
   truck reservation, Dubai Trade's gate pass), port events for tracking, refunds and guarantee release (Fasah),
   agency e-permits (`10` C3).
4. Evidence: none of these has a command; dates are typed by the parties (`updateDates`).
5. Severity: low (planned for later stages; listed so the roadmap places each).
6. What it takes: each with its partner (KPA, terminals, a licensed payment provider, KGAC), as `05` §3 stage 3 says.

## FUN-010 Claims after delivery have no path

1. Party: importer. Stage: flow.
2. Where: F1-IMP-093.
3. Rule and grade: Practice: a shortage or damage found at delivery is surveyed and claimed against the carrier (notice
   of loss under the Hague Rules Art. 3(6), which Kuwait applies, INT-009) or the insurer, on the survey report and the
   damage report.
4. Evidence: `DMG`, `SURVEY` and `CLAIM` are library types (`library.ts:100-102`); the file ends at the filing.
5. Severity: low.
6. What it takes: once after filing is on, a claim on the file: notice to the carrier within the time the rules give,
   the survey, the claim document, and the outcome with the carrier's or insurer's reference.

## FUN-011 Three commands no screen sends

1. Party: supplier, Sila, importer. Stage: MVP.
2. Where: `endorseEbl` (F1-SUP-013), `renamePersonAt` (F1-SIL-005), `recordIndustry` (F1-IMP-098).
3. Rule and grade: PROMPT F1 and G9: "a command no screen sends is a row".
4. Evidence: `grep -rnw` over `web/src` and `web/tests` finds each only in `store.ts` (its sender wrapper),
   `actions.ts`, `msg-catalogue.ts` and `server/src/core/registry.ts`; no component or page imports it. The screens
   endorse through `transferEbl`; `plant.cjs` records PAI's exemption through `recordDutyExempt`. W1-018 says every
   non-system command has a sender in `store.ts`, which is true and not the same as a screen. The walks and core tests
   still drive all three.
5. Severity: low.
6. What it takes: for each, a screen that sends it (renaming someone at customs or a bank in `/admin/organisations`),
   or its removal where another command does its work (`endorseEbl`, `recordIndustry`), with the walks moved.

## FUN-012 Two commands serve no function and one has no test

1. Party: Sila (operations). Stage: MVP.
2. Where: `papersToAccounts` (`server/src/ops/papers.ts:15`) and `fillOwner` (`server/src/ops/owner.ts:14`), both
   system-only (`registry.ts:383,400`).
3. Rule and grade: PROMPT F1: "A command no function needs is dead code or a missing function".
4. Evidence: both are one-off migrations (company papers taken off files opened before papers moved to accounts; an
   owner named at a start with none). No test names `papersToAccounts` (`testidx`: 0 core files, no walk, no suite).
5. Severity: low.
6. What it takes: retire `papersToAccounts` once no database holds a file it would change (a read-only query on Test
   and Production settles it), or give it a test; keep `fillOwner` as a start-up step with its test.

## FUN-013 No integration surface for banks and other systems

1. Party: bank, importer, forwarder. Stage: data and flow.
2. Where: F1-CMP-002, BNK-017, BNK-018, CMP-019.
3. Rule and grade: `research/08`: "Stage 2: public API and webhooks (create shipment, submit document, read checklist,
   events)"; `05` §4 stage 2: "verification services for banks and insurers (duplicate-financing and document-fraud
   checks)"; `17` §3: a CargoWise connector, eUCP presentation. Practice: banks run credits on SWIFT (MT700, 707, 734,
   750) and expect platforms to meet their systems there.
4. Evidence: personal API keys exist (ADR 0027, `apikeys.cjs`); no webhook, no structured intake (JSON, DCSA, EDIFACT)
   beyond PINT (off), no bank-facing check that an invoice or bill is financed once.
5. Severity: low.
6. What it takes: webhooks on the file's events, an organisation-level key, a duplicate-financing query by invoice
   and bill number for a verified bank, and SWIFT message mapping when a bank asks.

## FUN-014 No public look-up of what a good needs before an account

1. Party: any importer or exporter. Stage: data.
2. Where: F1-PUB-008.
3. Rule and grade: Principle 1 (value before asking anyone to change). Comparable: Oman's "Search Import and Export
   Requirements" and "Calculating Customs Duty", Fasah's guide to importing.
4. Evidence: the tariff, the agencies by line and the checklist rules work only inside a file (`/trade/new`); the
   public site has no look-up.
5. Severity: low.
6. What it takes: a public page by tariff line: duty, prohibitions, the agencies and documents, with each rule's
   source, from the same rules the checklist reads.

## FUN-015 The warehouse release in `research/22` §4 has no command

1. Party: importer, agency. Stage: data (agencies set aside, 27 October).
2. Where: F1-AGY-011.
3. Rule and grade: `research/22` §4 Agencies: "Ask the warehouse release (importer)" and "Record the warehouse
   decision (the agency)". Practice: PAFN lets food held for laboratory results go to the importer's warehouse under
   undertaking.
4. Evidence: no command by either name; `planAgency` and `recordOutcome` carry samples and a temporary release under
   undertaking (`actions.ts:7391,7475`), so the agency's side is partly there and the importer's ask is not.
5. Severity: low.
6. What it takes: the importer's ask and the agency's recorded decision with its reference, when agencies come back on.

## FUN-016 91 functions Sila has are proved by no live suite as their party

1. Party: all. Stage: MVP mostly.
2. Where: every row of `F1-functions.csv` whose "exercised by" ends in "wave 3".
3. Rule and grade: PROMPT §4 rule 4 ("reading the code is not evidence that something works") and F1 ("exercised end
   to end, as the party who uses it").
4. Evidence: of 222 functions Sila has fully or partly, 131 have a live suite that drives them as their party; 47 only
   a walk names; 31 only a core test, the crawl's page opening, or a suite not in the release run (`ebl.cjs`,
   `uploads.cjs`); 13 nothing at all (among them IMP-004, CUS-019, CUS-021, SIL-014 and the comparables' partial rows).
   Among the MVP's: customs' look-up by each identifier, the integrity brief, the post's notice period, the access
   log the trader sees, the export-declaration comparison; the credit's amendment and cancellation; the bank's release
   when it isn't on Sila; Sila's suspension and removal of a company.
5. Severity: medium (what no run proves).
6. What it takes: `RUNS-WAVE3.md`, one runner per party; then the runs that hold become live-suite steps.

---

## Raised elsewhere, cited from F1 (not raised again)

1. Hosting in Kuwait (SEC-A011, WRD-012): F1-SIL-019, WEB-003. The only MVP blocker among F1's rows, by the
   definition of done in PROMPT §7.6.
2. The reader off in production (W1-017, DOC-011, DOC-012): F1-IMP-069, partly.
3. The broker's register of transactions (LKW-013): F1-BRK-022.
4. After filing switched off (LKW-011, LKW-008, PST-011, W1-017): F1-IMP-091, BRK-023, CUS-018.
5. Agencies switched off, and the desks still to build (W1-017, AGT-019): F1-AGY-001 to 011.
6. eBL exchange with other platforms off (WRD-005, W1-017): F1-FWD-010, WEB-006.
7. Anchoring, MFA, uploads screened, recognised in law (WRD-002, SEC-A001, WRD-003, SEC-A007, LKW-015): F1-WEB-001 to 005.
8. Pricing and billing (WRD-026), PACI (WRD-015), Kuwaiti parties' screening (WRD-032), verification at source
   (WRD-037): F1-SIL-017, 020, 021, 022.
9. Usance credits, standbys, insurance clauses, URC 522 statement (INT-003, INT-007, INT-005, INT-008).
10. Advance rulings and AEO (LKW-002, LKW-014); other customs regimes (LKW-010).

## Not a finding

1. Scanning a document with a phone's camera (`07` §6.4): the owner decided Sila prints no QR (18 October); the verify
   page takes the number or the file (F1-CUS-008, not applicable).
2. A broker opening a file for its client (`22` §4): the owner decided on 3 November that a broker opens no shipment for
   its client (`scenario/5-breakers.cjs`); `22` is stale there (F1-BRK-010, partly, for the run to confirm what the
   screen does).
3. Company papers about to expire: the importer's desk warns (`desk-page.ts:113`); a broker's own licence is not on its
   desk (F1-IMP-004), left to the run.
