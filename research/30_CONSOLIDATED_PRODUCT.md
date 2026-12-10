# 30 · The consolidated product: what Kuwait's one trade and customs platform is, part by part

Written 11 December 2026, on the owner's word: "comprehensively define what a consolidated product for the Kuwaiti
system means. Putting aside data hosting and all external matters: purely internal operations, every part." This is the
end state that `05_NORTH_STAR.md` aims at (stage 4, "core"): what the product is once it has been built. 05 says why and
in what order. This document says **what**: every part, who works in it, who decides, what it does, what it holds,
which rules run, what it hands on, how it is measured, and where Sila stands today.

Outside its scope: hosting, data residency, procurement, contracts, partners' commercial terms, and the politics of
getting there (05 and 06 cover those). Every part is described as an operation inside one product.

Where this document and an MVP ruling differ (for example "licensing bodies have no desk", "nothing after arrival", OD-23
"after-filing steps are off"), the MVP ruling holds for what is built now. This document describes the product those
rulings will grow into, part by part, as each body asks for it (05: complement until asked to replace).

---

## 1. The definition

**A consolidated trade and customs platform is the one place where every consignment that enters, leaves or passes
through Kuwait, in every mode, is declared once, checked once, decided on by every body that must decide, paid for once
and released once.** Each body's decision is made on the same file, by that body's own people, under that body's own
rules and with its own reference.

In Arabic: **المنصة الموحدة للتجارة والجمارك**, the national single window (النافذة الوطنية الموحدة), with customs
processing (المعالجة الجمركية) inside it.

Five ideas carry it:

1. **One consignment, one file.** A consignment has one record from the purchase order to post-clearance audit, under
   one reference (the WCO's Unique Consignment Reference). Manifest, transport documents, declaration, permits,
   inspections, payments, release and audit all hang from it. No body keeps a copy of its own that drifts.
2. **Once only.** A fact is given once, by the party that knows it, and every body that needs it reads it from the
   file. No body asks the trader for a document or a value the file already holds.
3. **Decisions stay with their owners.** Customs decides customs matters, each agency decides its own, the bank decides
   payment, the carrier decides delivery. The platform holds each body's module and records each decision with its
   reference. Sila, as the operator, never decides anything for anyone (CLAUDE.md principle).
4. **Fixed rules, no AI.** Every check, risk rule, computation and route is a fixed rule with a cited source. Documents
   are read by OCR and confirmed by their sender (`21_AI_SCOPE.md`).
5. **Every act leaves verified data.** Every act is signed by a named person in a named role, timestamped and kept in
   an append-only history. The trade's own data is the record of Kuwait's trade.

### 1.1 When Kuwait's system counts as consolidated: the tests

The product is consolidated when all of these hold. Each test is measured, not claimed.

| # | Test | Measured by |
|---|---|---|
| C1 | Every import, export, transit and re-export consignment, sea, air, land, courier and post, is declared on the platform | Declarations on the platform ÷ declarations in Kuwait |
| C2 | Every body whose approval the tariff or a law requires (the 18 of Cabinet Resolution 73/2015, and any added) decides on the platform, or its decision reaches the platform from its own system | Releases recorded on the file ÷ releases required |
| C3 | No trader is asked twice for the same document or value | "Asked again" events where the file already held the item (target: zero) |
| C4 | One payment covers every duty, fee and charge of a consignment, and each payee receives its share | Consignments paid in one transaction ÷ all |
| C5 | Where customs and agencies both examine, they do it at one appointment | Joint examinations ÷ consignments examined by more than one body |
| C6 | Release is one decision composed of every required release, and the gate knows it at once | Time from the last required release to the gate pass |
| C7 | A trader, a broker, an officer and an agency inspector all see the same status for the same consignment | Status disagreements (target: zero) |
| C8 | Sea and air can be declared before arrival, as land already can (Customs Instruction 24/2026), and risk is assessed before arrival | Share declared before arrival; share risk-assessed before arrival |
| C9 | Every rule that can stop or slow goods is published, cited and versioned, with its effective dates | Rules without a cited, published source (target: zero) |
| C10 | Every document on the file can be verified by number by anyone it was shared with | Documents verifiable ÷ documents |
| C11 | Kuwait's release time is measured end to end, by stage and by body, from the platform's own timestamps (WTO TFA Art. 7.6; WCO Time Release Study) | A standing release-time report |
| C12 | Trade statistics are produced from the platform's records, not re-keyed | Statistics published from platform data |
| C13 | Every part works in Arabic and English, and every screen leads with where things stand and the one thing to do | The wording and screen audits |
| C14 | The platform can take a new body, procedure, port or post by configuration, without rebuilding a part | A new post or body added as configuration |

---

## 2. The map of parts

The product has nine layers. Each part in sections 3 to 11 follows the same template: what it is; who works in it;
who decides; what it does; what it holds; the rules that run; what it hands on and receives; how it is measured; and
where Sila stands today.

| Layer | Parts |
|---|---|
| **A. Foundations** (§3) | A1 Identity and access · A2 Registers · A3 Reference data · A4 Rules and legal library · A5 Documents and evidence · A6 The consignment file · A7 Workflow, steps and notices · A8 Messages, requests and questions · A9 History and audit |
| **B. Trade community** (§4) | B1 Importer · B2 Exporter · B3 Supplier abroad · B4 Customs broker · B5 Freight forwarder · B6 Carrier and shipping agent · B7 Courier and post · B8 Warehouse and free-zone operators |
| **C. Port and border flow** (§5) | C1 Arrival and manifest · C2 Sea terminals · C3 Air cargo terminal · C4 Land posts · C5 Delivery order, release to collect, gate · C6 Haulage and gate appointments · C7 Charges at the port |
| **D. Customs** (§6) | D1 Declaration lodgement · D2 Customs procedures · D3 Classification · D4 Valuation · D5 Origin · D6 Duty assessment, exemptions, trade remedies · D7 Risk management and selectivity · D8 Documentary check · D9 Examination · D10 Release · D11 Guarantees · D12 Special procedures accounting (warehouses, temporary admission, transit, free zones) · D13 Post-clearance audit · D14 Enforcement and cases · D15 Objections and appeals · D16 Authorised economic operators · D17 Advance rulings · D18 Exports and re-exports · D19 GCC first point of entry and intra-GCC movements · D20 Customs' own administration |
| **E. Agencies** (§7) | E1 The common agency module · E2 Permits and licences before import · E3 Product and establishment registers · E4 Agency review before arrival · E5 Inspection, sampling and laboratories · E6 Outcomes and two-stage release · E7 Measures and bans · E8 Each body's module |
| **F. Certificates and issuers** (§8) | F1 Certificates of origin and export certificates · F2 Attestation and legalisation · F3 Inspection bodies and laboratories abroad · F4 Electronic certificate exchange |
| **G. Money and title** (§9) | G1 One payment for a consignment · G2 Government revenue ledger · G3 Refunds and drawback · G4 Trade finance (credits, collections) · G5 Guarantees from banks · G6 Title: bills of lading and eBLs · G7 Insurance |
| **H. Oversight** (§10) | H1 Release-time and performance · H2 Trade statistics · H3 Integrity and risk intelligence · H4 The public information portal · H5 Rule governance · H6 Service desk and complaints |
| **I. The operator's own operations** (§11) | I1 Onboarding and verification · I2 Rule and reference maintenance · I3 Monitoring of the trade community · I4 Support and training · I5 Change and release · I6 Fallback procedures |

Section 12 walks a consignment through every part, by mode and by procedure. Section 13 lists what stays outside the
platform. Section 14 says where Sila stands on each part and the order of build. Section 15 lists the open questions.

---

## 3. Layer A: foundations

### A1. Identity and access (الهوية والصلاحيات)

- **What it is.** Who is who, for whom they act, and what each may do.
- **Who works in it.** Every person; each organisation's administrator; Sila's verification team.
- **Who decides.** Each organisation decides who acts for it. The body that licenses a role decides who holds it: KGAC
  licenses brokers, each agency names its inspectors, each bank its officers.
- **What it does.**
  1. Sign-in: national identity for people in Kuwait (PACI Mobile ID), e-mail with a second factor for people abroad.
  2. Organisations of every kind: trading company, brokerage, forwarder, carrier and its agent, courier, terminal,
     warehouse, bank, insurer, inspection body, customs (by post, unit and desk), each agency (by department and post),
     MOCI, KCCI, the operator.
  3. People in organisations, each with roles and switches: administrator; licensed (a broker's own licence); signatory
     (may sign for the company); officer grade (customs and agencies).
  4. Mandates (توكيل): a company authorises another to act for it in named matters for a period: an importer and its
     broker, a supplier and its forwarder, a principal and its shipping agent, a client and its bank. One table, every
     kind, with consent to share data as part of the mandate.
  5. Separation of duties: the person who prepares does not approve where the rule says two people (a declaration's
     amendment, a refund, a measure, a release under guarantee).
  6. Delegation and absence: a head of post hands a desk to a deputy for a period; the history shows who acted for whom.
  7. Seats and licences counted per organisation, where an organisation pays for seats.
  8. Ending access: a person leaving, a licence suspended, a company struck off. Access ends at once, and open work
     passes to a named person.
- **What it holds.** Organisations, people, roles, mandates with their scope and dates, sign-in records, delegations.
- **Rules.** Every act checks who may take it (`policy.ts`). A licensed role needs a licence in force on the register (A2).
  A mandate covers only what it names, for the dates it names.
- **Hands on.** To every part: who is acting, for whom, under which mandate.
- **Measured by.** Sign-ins without a valid mandate (zero); time to onboard an organisation; access ended within a day of
  a licence's suspension.
- **Sila today.** Built: organisations of every kind, people, the administrator and licensed switches, the broker
  appointment with consent, customs posts and heads of post, seats, removal. Not yet: PACI Mobile ID; one mandate table
  for every kind (today the broker appointment is its own object); delegation for absence; two-person approvals.

### A2. Registers (السجلات)

- **What it is.** The master records every part reads: who may trade, who may act, what may be traded, where.
- **Who works in it.** Each register's owner keeps it. The platform keeps a copy that is read, never edited, where the
  owner runs its own system.
- **Who decides.** Each register's owner: MOCI (commercial registration, import licence), KGAC (broker licences, customs
  codes, warehouse licences, AEO status), each agency (product registrations, establishment approvals, permits), KPA
  (port users), DGCA (air cargo agents), PACI (civil numbers).
- **What it does.**
  1. **Traders:** one record per company: commercial registration, import licence (Law 43/1964) and its activities,
     customs code, chamber membership, signature authentication, AEO status, each agency's establishment approval.
  2. **Brokers:** brokerage licences and each licensed broker's own licence, with validity.
  3. **Carriers and agents:** shipping lines, their agents in Kuwait, airlines, road hauliers, couriers.
  4. **Means of transport:** vessels (IMO number, flag), aircraft, trucks and trailers (plates, TIR approval).
  5. **Premises:** ports, terminals, container freight stations, bonded warehouses, free zones, quarantine stations,
     licensed medical warehouses, each with what it may hold.
  6. **Products:** each agency's registered products (medicines, food, cosmetics, type-approved equipment), with the
     registration number, holder and validity.
  7. **Issuers:** chambers of commerce, inspection bodies, laboratories, certifying bodies, with what each may issue.
  8. **Foreign suppliers:** verified suppliers, their bank accounts and signers, changes held for review.
- **What it holds.** The records above, each versioned, with its source and the date it was read.
- **Rules.** A record is in force only between its dates. A change of a supplier's bank account or signer is held for
  review before files use it.
- **Hands on.** A1 (who may act), A6 (the file's parties), D7 (risk), E2 (permits), B4 (broker licensing).
- **Measured by.** Records read from their owner's system ÷ records typed by hand; records out of date.
- **Sila today.** Built: company papers given once and checked by Sila; customs code; broker licence; verified suppliers
  and held bank-account changes. Not yet: a means-of-transport register, premises beyond posts, agency product
  registers, issuer registers beyond the duty-free origin's.

### A3. Reference data (البيانات المرجعية)

- **What it is.** The tables every rule reads.
- **Who decides.** Each table's owner: the GCC Common Customs Tariff and Kuwait's 12-digit national lines (KGAC), the
  restrictions table (KGAC, each line's bodies), exchange rates (the Central Bank of Kuwait, or the rate customs
  applies), trade agreements and their origin rules, trade remedies (the GCC's anti-dumping bulletins), country, port,
  currency, unit and document codes (UN/LOCODE, ISO, WCO).
- **What it does.**
  1. **Tariff:** every 12-digit line with its description in Arabic and English, its rate, its unit, its bodies'
     numbers, prohibitions (99), its effective dates, and its history.
  2. **Restrictions and prohibitions:** for each line, the bodies that must approve and the document each requires.
  3. **Preferences:** GCC origin, GAFTA (Arab origin), and each other agreement Kuwait applies, with its rules of origin
     and the certificate form each requires.
  4. **Trade remedies:** anti-dumping, countervailing and safeguard duties by product, origin and producer, with the
     applying instruction.
  5. **Exemptions:** each kind (government, diplomatic, military, industrial, personal effects, returned goods,
     charitable) with its basis, the document it needs and who grants it.
  6. **Exchange rates:** by day, with their source.
  7. **Codes:** countries, ports and posts, currencies, units, packages, documents, procedures, valuation methods,
     Incoterms, transport modes.
  8. **Reference values:** value benchmarks by line and origin, for risk only (never to set a value).
- **What it holds.** Every table, versioned by effective date, with its source and the date it was loaded.
- **Rules.** A file reads the version in force on its relevant date (the date of the declaration's registration for
  duty; the date of shipment for origin). A change never rewrites what a closed file read.
- **Hands on.** Every rule in every part.
- **Measured by.** Days between a change at its source and its load; files that read a table out of force (zero).
- **Sila today.** Built: the 12-digit tariff with bodies' numbers and prohibitions; the GCC and Arab duty-free origin
  rules; anti-dumping by bulletin; exchange rate with its source and day; the value benchmark (UN Comtrade); codes.
  Not yet: KGAC's own restrictions table (indicative until received, 10 §B1); exemptions as a table with their grantors;
  every agreement's origin rules.

### A4. Rules and legal library (القواعد والمكتبة القانونية)

- **What it is.** Every law, regulation, resolution, instruction and circular the platform applies, in its version in
  force, and every rule the platform runs, each citing its source.
- **Who decides.** The issuing body decides the law. The body that owns a decision approves the rule that applies its
  law (customs for customs rules, each agency for its own). The operator writes rules only as the owner approves.
- **What it does.**
  1. The library: each text with its number, date, issuer, effective dates, amendments and repeal, in Arabic (and
     English where published).
  2. The watcher: notices a new or changed text at its source; the operator's reviewer reads it by fixed rules into
     what it changes, and the owner approves before a file reads it (ADR 0016; GOVERNMENT-WORKFLOWS §8.2).
  3. Rules as data: each rule names its owner, its source article, its effective dates, what it reads, what it decides
     and what it tells.
  4. Testing a rule before it applies: the new rule run on past files to show what would have changed.
  5. Publication: every rule that can stop or slow goods is published in H4.
- **What it holds.** Texts, rules, their versions and approvals, the test runs.
- **Rules.** No rule without a source. No rule takes effect without its owner's approval. A rule's change applies to
  files from its effective date only.
- **Hands on.** Every part's rules; H4 (publication); H5 (governance).
- **Measured by.** Rules without a source (zero); time from a circular to its rule in force.
- **Sila today.** Built: the corpus (`web/public/law/`), rules that cite their articles, the watcher with the reviewer,
  post heads approving their post's rules. Not yet: each agency approving its own rules on the platform; rules
  tested against past files before they apply.

### A5. Documents and evidence (المستندات والإثبات)

- **What it is.** Every document of a consignment: received, read, checked, signed, versioned and verifiable.
- **Who decides.** The issuer decides what its document says. The sender confirms what the platform read.
- **What it does.**
  1. The library: one name per document, in English and Arabic, the name the trade and its rules use (CLAUDE.md).
  2. Receiving: by upload, by form, or as an electronic record from its issuer (an eBL, an electronic certificate of
     origin, an agency's e-permit).
  3. Reading: OCR and fixed rules read the fields; the sender confirms what was read with low confidence.
  4. Forms that ask only what the document must state, each required box naming its reason (`doc-fields.ts`, 11 December).
  5. Versions: a correction is a new version; the old stays readable.
  6. Fingerprints (SHA-256) and signatures by named people.
  7. Verification by number: anyone the document was shared with confirms it is genuine and unaltered.
  8. Retention: kept for the period the law sets for each kind of record.
- **What it holds.** Documents, versions, what was read, confirmations, fingerprints, signatures.
- **Rules.** A document is used by a check only once confirmed. A document already used on another file is flagged
  (duplicate invoices).
- **Hands on.** A6, every check, D8 (documentary check), E4 (agency review), G4 (bank examination).
- **Measured by.** Fields read and confirmed without correction; documents verified by number; duplicates caught.
- **Sila today.** Built: all of it for the trade's documents, the verify page, the check report. Not yet: receiving
  electronic certificates and e-permits from their issuers (F4, E2).

### A6. The consignment file (ملف الشحنة)

- **What it is.** The one record of one consignment, and the spine of the product.
- **Who decides.** No one decides the file; it carries every decision.
- **What it does.**
  1. Opens from a purchase, a proforma, a booking, a manifest line or a declaration, whichever comes first, and never
     twice for one consignment (matched by its references).
  2. Holds the parties, the route, the posts, the goods lines, the terms (Incoterms, payment), the references (UCR,
     bill numbers, manifest number, container numbers, declaration number), and the procedure.
  3. Holds the checklist: what this consignment needs, from the rules, who owes each item and by when.
  4. Splits and joins: one bill for many declarations (part shipments); one declaration for many bills (consolidation);
     a container with many consignments.
  5. Shows each party only what was shared with it (consent and mandate).
  6. Closes when the last body's last act is done, and stays readable for audit.
- **What it holds.** Everything above, and links to every record in every part.
- **Rules.** The stage is derived, never set. A file is shared only with consent or by law (the manifest's data to
  customs, for instance).
- **Hands on.** Every part.
- **Measured by.** Consignments with more than one file (zero); files whose status disagrees across parties (zero).
- **Sila today.** Built: the file with its checklist, parties, goods lines, references, stages, consent and sharing,
  part shipments and several suppliers. Not yet: opening from a manifest line or a declaration; one declaration across
  many bills.

### A7. Workflow, steps and notices (سير العمل والخطوات والإشعارات)

- **What it is.** Who acts next, in what order, by when, and who is told.
- **Who decides.** The rules of each act decide its order (UCP 600 for a credit, URC 522 for a collection, customs law
  for a declaration).
- **What it does.**
  1. The act table: every act of every party, with who may take it, when, what it needs and what it finishes
     (`workflow/acts.ts`).
  2. Steps: each party's step list, from the table; finished steps collapse to one line.
  3. Deadlines: from the rules (21 days to present under a credit, 36 hours for a manifest, 30 days for a land
     pre-declaration), with reminders.
  4. Notices and e-mails: from the table and the event table, in the reader's language.
  5. Leads: each party's one thing to do now.
- **What it holds.** The table, the events, the notices sent.
- **Rules.** A command changes the file and says nothing of its own; the table speaks (CONSOLIDATION-ROADMAP).
- **Hands on.** Every part.
- **Measured by.** Acts overdue; notices that told nothing new.
- **Sila today.** Built for every trade, bank, carrier, broker, customs and agency act on the MVP's path. Grows with each
  part below.

### A8. Messages, requests and questions (الرسائل والطلبات والاستفسارات)

- **What it is.** How parties ask each other for things on a file.
- **What it does.**
  1. Requests: a party owes documents; one open request per party, added to.
  2. Questions from customs or an agency: in words, or as a document asked again, naming who issues it; the importer's
     side passes it on or answers without the document.
  3. Messages between parties on the same file.
  4. Links for parties not on the platform, by e-mail, never WhatsApp.
- **Sila today.** Built.

### A9. History and audit (السجل والتدقيق)

- **What it is.** Every act, by whom, for whom, when, with what it changed.
- **What it does.** The file's history (hash-chained, append-only), the audit log of every action, the access log a
  trader sees (who opened its file), retention, and export for an auditor or a court.
- **Sila today.** Built: history, audit log, access log. Not yet: an export for a court in a recognised evidence form.

---

## 4. Layer B: the trade community

### B1. Importer (المستورد)

- **Who works in it.** The importing company's people; its broker under the mandate.
- **Who decides.** The importer decides what it buys, from whom, how it pays, who clears for it and what it shares.
- **What it does.**
  1. Opens a file from its purchase; names its supplier, its forwarder (E and F terms), its broker, its bank.
  2. Keeps its papers once (commercial registration, import licence, customs code, agency approvals).
  3. Gets its permits before the goods ship (E2), on the same file.
  4. Collects its suppliers' documents and sees them checked.
  5. Consents to sharing with customs and the agencies before arrival.
  6. Pays: the supplier (where through a bank, G4), duties and fees (G1).
  7. Follows release, collects the goods, returns the container.
  8. Answers post-clearance questions (D13) and keeps its records.
- **Measured by.** Days from shipment to a complete file; questions from customs per file.
- **Sila today.** Built through the declaration, with the bank. Duty payment and collection are off in the MVP (OD-23).

### B2. Exporter in Kuwait (المصدّر)

- **Who works in it.** A Kuwaiti company exporting or re-exporting.
- **What it does.** Opens an export file; gets its certificate of origin (F1) and any export licence; lodges the export
  declaration (D18) through its broker; books transport; hands its documents to the buyer's bank or the buyer.
- **Sila today.** Not built: Sila's export side today is the foreign exporter selling to Kuwait (B3).

### B3. Supplier abroad (المورّد في الخارج)

- **What it does.** Works from a request link or an account: sends its proforma, invoice, packing list, certificates,
  export declaration; names its forwarder or line; makes its document set for a bank; is told what was returned and why.
- **Sila today.** Built.

### B4. Customs broker (المخلّص الجمركي)

- **Who decides.** KGAC licenses the broker; the importer appoints it; the licensed broker signs the declaration.
- **What it does.** Clients by mandate; the declaration prepared from the checked file and lodged (D1); amendments;
  duty payment request to the importer; examination attendance; release; the broker's own records and bond.
- **Sila today.** Built: the desk, the declaration sheet in MicroClear's order with the form's box numbers (Instruction
  19/2024), approval by a licensed broker, the temporary number recorded. In the consolidated product the sheet becomes
  the declaration itself, lodged on the platform (D1).

### B5. Freight forwarder (وكيل الشحن)

- **What it does.** Books carriage, issues house bills, consolidates (one master bill, many house bills), files its
  part of the manifest (C1), presents documents for its clients.
- **Sila today.** Built: the forwarder on the file, its transport document, house air waybills under a master. Not yet:
  house-level manifest data (C1).

### B6. Carrier and shipping agent (الناقل والوكيل الملاحي)

- **Who decides.** The carrier decides whom it delivers to (against the original bill, the surrendered eBL, or the
  consignee of a waybill).
- **What it does.** Issues the bill (paper, eBL, sea waybill, air waybill, road note); files the manifest; sends the
  arrival notice; issues the delivery order; releases the container; collects freight and charges; records the
  master's report for live animals.
- **Sila today.** Built: bills drafted, checked and issued; eBL title records; the delivery order; the arrival notice;
  the master's report asked. Not yet: the manifest (C1), container release (C5).

### B7. Courier and post (البريد السريع والبريد)

- **What it is.** Express consignments and postal items, cleared by simplified procedure in bulk.
- **What it does.** A courier's manifest with item-level data; simplified declarations for low-value items; one bulk
  release; duties collected from recipients through the courier.
- **Who decides.** Customs (the threshold and procedure the law sets for expedited shipments, WTO TFA Art. 7.8).
- **Sila today.** Not built.

### B8. Warehouse and free-zone operators (المستودعات والمناطق الحرة)

- **What it does.** Receives goods under bond, keeps stock accounts per declaration, releases on customs' authority,
  reports stock for audit (D12).
- **Sila today.** Not built.

---

## 5. Layer C: port and border flow (the port community)

The terminal operating systems, the airport's cargo systems and the posts' own equipment stay their operators'
(§13). The platform holds the trade-facing acts between them: who may take which goods, when, and on whose release.

### C1. Arrival and manifest (الوصول وبيان الحمولة)

- **Who decides.** The carrier declares what it carries; customs receives the manifest (GCC Common Customs Law Art.
  30(e): within 36 hours of entry by sea, as `24_KUWAIT_DECLARATION.md` records).
- **What it does.**
  1. Expected arrival: the vessel's, flight's or truck's call, with its ETA, from the carrier or the port.
  2. The manifest: by sea, air and land, each line a bill (master and house), linked to its file by the bill's number.
  3. Pre-arrival manifest data for risk (D7), as early as the carrier can give it.
  4. Discrepancies: landed short or over against the manifest, recorded and explained.
  5. Unclaimed goods: lines with no declaration after the period the law sets, handed to customs for its procedure.
- **Hands on.** A6 (a file opens or matches from a manifest line), D1 (a declaration cites its manifest line), D7.
- **Measured by.** Manifests filed before arrival; manifest lines with no file.
- **Sila today.** Not built: the transport document and the arrival are on the file; the manifest itself is MicroClear's.

### C2. Sea terminals (محطات الحاويات)

- **What it does.** Discharge, the container's position and status, holds (customs, agency, carrier, terminal), the
  release to collect, gate-out, empty return. The platform shows every hold on a container and lifts each as its owner
  releases it.
- **Sila today.** Not built.

### C3. Air cargo terminal (محطة الشحن الجوي)

- **What it does.** Breakdown of the flight's cargo, holds, release, collection.
- **Sila today.** Not built.

### C4. Land posts (المنافذ البرية): Nuwaiseeb, Salmi, Abdali

- **What it does.** Truck pre-arrival (Instruction 24/2026), queue and appointment, weighing, the TIR carnet and GCC
  transit, the border officer's acts, release or onward transit.
- **Sila today.** Built: the road consignment note, the land pre-clearance item, the TIR carnet, the entry declaration
  of the first GCC point. Not yet: appointments and the border officer's acts.

### C5. Delivery order, release to collect, gate (إذن التسليم، الإفراج، تصريح الخروج)

- **Who decides.** The carrier (delivery order), customs and each agency (release), the terminal (the gate).
- **What it does.** The delivery order issued electronically to the right party; the composite release (D10) told to the
  terminal; the gate pass per vehicle.
- **Sila today.** Built: the delivery order. The gate pass and collection are off in the MVP (OD-23).

### C6. Haulage and gate appointments (النقل وحجز المواعيد)

- **What it does.** The importer names its haulier; the haulier books a slot at the terminal; the truck's plate and
  driver are matched to the release; the gate checks them.
- **Sila today.** Not built.

### C7. Charges at the port (رسوم الميناء)

- **What it does.** Storage, handling, demurrage and detention, each with its tariff and free time, shown on the file
  and paid in G1.
- **Sila today.** The free time on the delivery order is read. Charges not built.

---

## 6. Layer D: customs (المعالجة الجمركية)

Every decision in this layer is customs' (KGAC's), made by its officers in its module, with its reference. The
platform holds the module; the operator never takes a customs decision.

### D1. Declaration lodgement (تقديم البيان الجمركي)

- **Who works in it.** The broker (or the importer, where the law lets it declare for itself); customs' registration desk.
- **Who decides.** Customs registers or refuses; the declarant answers for its content (GCC Common Customs Law Arts. 47–49).
- **What it does.**
  1. Builds the declaration from the checked file: header, items, valuation, documents (the developed GCC form,
     Instruction 19/2024, boxes 1 to 59).
  2. Validates it by fixed rules before lodgement (codes, units, required documents, the procedure's conditions).
  3. Lodges it before arrival (sea, air and land) or on arrival; a temporary number on lodgement, the declaration
     number on registration.
  4. Amendment and correction, as the law allows once registered (Art. 49), each with its reason and approval.
  5. Cancellation (a pre-declaration whose goods never arrived: 30 days by land, Instruction 24/2026).
  6. Simplified and periodic declarations (B7, D16).
- **What it holds.** Declarations, their versions, their numbers, their states.
- **States.** Draft → lodged (temporary number) → registered (declaration number) → under control (D7–D9) → assessed
  (D6) → paid or guaranteed (G1, D11) → released (D10) → closed; amended and cancelled where the law allows.
- **Hands on.** D7 (risk), D6 (assessment), D10 (release), H2 (statistics).
- **Measured by.** Declarations lodged before arrival; rejections at lodgement and their reasons.
- **Sila today.** The declaration sheet, approved by a licensed broker and filed in MicroClear from the sheet (ADR
  0024); the WCO dataset downloads. Lodgement on the platform comes with customs (stage 4).

### D2. Customs procedures (الأنظمة الجمركية)

- **What it is.** The procedure each declaration is made under, each with its conditions and its end.
- **The procedures.** Release for home use (direct import); export; re-export; transit (national and GCC);
  customs warehousing; temporary admission (with re-export, and for processing where the law allows it); free zone
  entry and exit; return of goods exported (re-import); duty-free entry under an exemption (D6); goods for government,
  diplomatic and military use; personal effects and returning residents' goods; samples; goods in transit by land to
  and from Iraq.
- **What it does.** Each procedure's conditions checked before lodgement; its guarantee (D11); its deadline; its
  discharge (D12).
- **Sila today.** Direct import only, with the GCC first point's entry declaration and the TIR carnet as documents.

### D3. Classification (التصنيف التعريفي)

- **Who decides.** Customs.
- **What it does.** The declarant's code is checked against the tariff (a valid 12-digit line, not prohibited, its unit
  and its bodies); the file's codes are recorded at opening and confirmed by the broker; customs' change of a code is
  recorded with its reason and re-runs duty and bodies; advance rulings (D17) are applied.
- **Sila today.** Built for the trade's side: codes recorded at opening, confirmed by the broker, checked against the
  tariff. Customs' reclassification is customs' system's.

### D4. Valuation (التقييم الجمركي)

- **Who decides.** Customs, under the WTO Valuation Agreement as the GCC law applies it.
- **What it does.** The transaction value from the checked invoice, adjusted to CIF (freight and insurance to the
  border, from their documents or as the law sets); the method recorded; the related-party question; customs' doubt
  (the declarant asked to justify), its decision and the method it used; the value benchmark as a risk signal only.
- **Sila today.** Built: CIF from the checked documents, the benchmark signal. Customs' valuation decision is customs'.

### D5. Origin (المنشأ)

- **Who decides.** Customs, under each agreement's rules.
- **What it does.** The origin claimed per line; the preference claimed and its proof (GCC, GAFTA, other agreements);
  verification of a certificate with its issuer (F4); denial of the preference with its reason; origin marking.
- **Sila today.** Built: the origin claim, its proofs, the chamber and the producer checks, the boycott rule.

### D6. Duty assessment, exemptions and trade remedies (احتساب الرسوم والإعفاءات)

- **Who decides.** Customs assesses. The grantor of an exemption decides it (the body the exemption's law names).
- **What it does.**
  1. Duty per item from the tariff rate and the value or quantity, at the rate in force on the registration day.
  2. Trade remedies: anti-dumping, countervailing and safeguard duties by product, origin and producer.
  3. Exemptions: claimed with the grantor's approval on the file (industrial exemption, government, diplomatic,
     military, charitable, personal effects, returned goods), applied by rule.
  4. Other charges customs collects for itself or for others (fees, fines, deposits).
  5. The assessment notice to the declarant, with each line's computation.
  6. Release before final determination against a guarantee (WTO TFA Art. 7.3), the final assessment later.
- **Sila today.** Built: Sila's duty estimate per item and anti-dumping duty, always marked as an estimate; Kuwait
  levies neither VAT nor excise, so neither is computed. Assessment is customs'.

### D7. Risk management and selectivity (إدارة المخاطر والانتقائية)

- **Who decides.** Customs' risk unit sets the rules and the lanes; officers decide what to do with a selected
  declaration.
- **What it does.**
  1. Risk rules: fixed, written by the risk unit, each with its reason, its scope (post, procedure, product, origin,
     party) and its dates.
  2. Pre-arrival screening from the manifest and the file, then at lodgement.
  3. Lanes: release on documents, documentary check (D8), examination (D9), and scanning; each declaration's lane with
     the rules that put it there.
  4. Random selection at the rate the unit sets, for measuring compliance.
  5. Feedback: each examination's result goes back to the rule that selected it, so the unit sees which rules find
     things.
  6. Agencies' risk rules for their own goods (E4), run on the same file.
  7. Trusted traders (D16) on lighter lanes.
- **What it holds.** Rules, their versions, each declaration's score and lane, results.
- **Measured by.** Share examined; share of examinations that found something (hit rate) per rule; release time per lane.
- **Sila today.** Built: the signals customs sees (failed checks, the supplier's verification, value against the
  benchmark, origin, sanctions), the pre-arrival desk's ranking, the integrity brief. Lanes are MicroClear's.

### D8. Documentary check (التدقيق المستندي)

- **Who decides.** The auditing officer.
- **What it does.** The officer reads the declaration against its documents on the file, with Sila's checks already
  run; asks questions (A8); accepts, corrects or sends for examination.
- **Sila today.** Built for before arrival: the review, questions, documents asked again. The audit of the declaration
  is MicroClear's.

### D9. Examination (المعاينة)

- **Who decides.** Customs (and each agency that examines, E5).
- **What it does.**
  1. An examination order: what to examine, how (full, partial, scanning), where (terminal, customs yard, the
     importer's premises under undertaking).
  2. One appointment for customs and every agency that examines the same goods (C5 test).
  3. The officer's findings recorded on the file: what was found, photographs, quantities, seals.
  4. Samples to a laboratory (E5), with chain of custody.
  5. A finding leads to a correction (D1), a reassessment (D6) or a case (D14).
- **Sila today.** Not built: the agencies' arrival plans are shown; examination is customs' and each agency's.

### D10. Release (الإفراج)

- **Who decides.** Customs releases; customs releases restricted goods only on each competent body's approval (GCC
  Common Customs Law Art. 24).
- **What it does.**
  1. The composite release: customs' own conditions (paid or guaranteed, examined if selected) and every required
     body's release, each recorded with its reference.
  2. Conditional release: to the importer's warehouse pending an agency's results (temporary release), or against a
     guarantee pending final assessment.
  3. The release told at once to the carrier, the terminal and the gate (C5).
  4. Release before arrival, effective on arrival, where everything was done before (WTO TFA Art. 7.1).
- **Sila today.** Each body's release recorded on the file with its reference, the bank's release of goods consigned to
  it. Customs' release is MicroClear's.

### D11. Guarantees (الضمانات)

- **What it does.** Customs guarantees by kind (a bank guarantee, a cash deposit, a general guarantee for a trader or a
  broker), the amount each secures, what it covers, its draw-down and its release when the procedure ends.
- **Sila today.** Shipping guarantees (to the carrier, G5) are built. Customs guarantees are not.

### D12. Special procedures accounting (حسابات الأنظمة الخاصة)

- **What it does.** For each warehouse, temporary admission, transit and free zone: goods entered, moved, processed and
  discharged, by declaration; deadlines and their extension; shortages; the duty on what was not discharged.
- **Sila today.** Not built.

### D13. Post-clearance audit (التدقيق اللاحق)

- **Who decides.** Customs' audit unit.
- **What it does.** Selection of traders and declarations for audit (by rule); the request for records, answered from
  the file; findings; a recovery demand or a refund; the result back to risk (D7).
- **Sila today.** Not built: the file is kept and retrievable, which is what an audit reads.

### D14. Enforcement and cases (المخالفات والقضايا)

- **Who decides.** Customs, under the law's provisions on smuggling and violations; the courts where the law refers a
  case to them.
- **What it does.** A violation recorded from a finding; seizure and custody of goods; the case's documents;
  settlement where the law allows; referral; the outcome; the goods' disposal (auction, destruction, return).
- **Sila today.** Not built.

### D15. Objections and appeals (التظلمات والطعون)

- **Who decides.** The body the law names for each decision.
- **What it does.** A declarant objects to a decision (classification, value, origin, a penalty) with its grounds and
  documents; the objection's handling, its deadline and its outcome; the decision applied to the file (WTO TFA Art. 4).
- **Sila today.** Not built.

### D16. Authorised economic operators (المشغل الاقتصادي المعتمد)

- **Who decides.** Customs grants and withdraws the status.
- **What it does.** The application, its self-assessment, customs' validation, the grant with its benefits (fewer
  examinations, simplified and periodic declarations, guarantees reduced), monitoring, mutual recognition with other
  states' programmes (WCO SAFE Framework; WTO TFA Art. 7.7).
- **Sila today.** Not built.

### D17. Advance rulings (القرارات المسبقة)

- **Who decides.** Customs.
- **What it does.** A trader asks before importing how goods are classified, or their origin, or how a value is worked
  out; customs rules in writing, for a period; the platform applies the ruling to the trader's files and publishes it
  without the trader's confidential data (WTO TFA Art. 3).
- **Sila today.** Not built.

### D18. Exports and re-exports (التصدير وإعادة التصدير)

- **What it does.** The export declaration; export licences where goods need one; the certificate of origin (F1); the
  exit at the post, confirmed; re-export of goods imported (with any duty refund, G3).
- **Sila today.** Not built for Kuwait's own exports.

### D19. GCC first point of entry and intra-GCC movements (نقطة الدخول الأولى)

- **What it does.** Goods entering the GCC through another member state either paid the duty there or travel in
  transit to Kuwait under seal; the platform records which, reads the first point's declaration, and accounts for the
  duty between the states as the GCC's arrangements set; GCC-origin goods move duty-free on their proof.
- **Sila today.** Built: the entry declaration of the first point, "duty paid there or in transit", as a document.
  The exchange between states is not built.

### D20. Customs' own administration of the work (إدارة العمل الجمركي)

- **What it does.** Posts and their desks; which officer works which declaration (queues, assignment, workload);
  shifts and the shift-start notice; heads of post approving their post's rules; supervisors' review of officers'
  decisions. Human resources, pay and procurement stay outside (§13).
- **Sila today.** Built: posts, the pre-arrival desk, heads of post, their rules and notice, the shift-start e-mail.
  Not yet: queues and assignment.

---

## 7. Layer E: the agencies (الجهات الرقابية)

The 18 bodies of Cabinet Resolution 73/2015, and every body a law names on goods. Each decides only its own matters,
in its own module, by its own people, with its own reference. `GOVERNMENT-WORKFLOWS.md` sets out each body's law and
practice; this layer says what each module is.

### E1. The common agency module

Every agency's module is the same machinery, configured by its law:

- its goods (tariff numbers and laws that name it);
- its documents, each with the rules its law sets;
- its way of working: examines the goods, licenses before import, releases in two stages, or prohibits
  (GOVERNMENT-WORKFLOWS §3);
- its departments and posts (PAAF's veterinary and agricultural quarantines, for instance);
- its outcomes, in its own terms;
- its measures and bans, from its circulars only;
- its fees.

### E2. Permits and licences before import (التراخيص والموافقات المسبقة)

- **Who decides.** The licensing body.
- **What it does.** The importer applies on the file, with the goods' lines already on it; the body reviews and issues
  its permit or licence as an electronic record on the file (Law 20/2014 Arts. 26–27 on electronic records); the
  permit's conditions (quantities, origins, ports, validity) are checked against the consignment; draw-down where one
  permit covers several consignments.
- **Bodies.** The Interior Ministry, DGCA, CITRA's type approval, the Fire Force, the Central Bank, KPC, Defence, the
  Ministry of Health's licences, EPA's approvals, PAAF's import permits, PAFN's prior approvals.
- **Sila today.** The licence comes onto the file as a document, checked against the consignment before shipping
  (decided 26 October: licensing bodies have no desk). Issuing on the platform is the end state.

### E3. Product and establishment registers (سجلات المنتجات والمنشآت)

- **What it does.** Each agency's registrations (medicines, food, cosmetics, type-approved equipment, approved
  establishments), read by the checks: a product line on a file matched to its registration.
- **Sila today.** Not built.

### E4. Agency review before arrival (المراجعة المسبقة)

- **What it does.** The file reaches the agency when the goods ship (or at the latest N days before arrival, its head
  sets N); its document rules already ran for the trade; its officer reviews, asks, plans.
- **Sila today.** Built in preview for PAFN and PAI; the matrix for every body.

### E5. Inspection, sampling and laboratories (الفحص والعينات والمختبرات)

- **What it does.** The arrival plan from the body's law; the joint appointment with customs (D9); samples taken,
  sealed, sent, tested; results recorded on the file; the laboratory's report as a document.
- **Sila today.** The arrival plan for PAFN and PAI. Samples and results not built.

### E6. Outcomes and two-stage release (القرار والإفراج على مرحلتين)

- **What it does.** Outcomes in the body's terms (released; treated then released; held in quarantine; returned;
  destroyed; temporary release to the warehouse, then the permit to sell or use).
- **Sila today.** Outcomes with references. The second stage is off ("nothing after arrival", 26 October).

### E7. Measures and bans (الإجراءات الاحترازية والحظر)

- **What it does.** A measure or ban from the body's circular (goods, codes, countries, producers, reason, dates), read
  by fixed rules, approved, applied to files before shipping; its lift recorded the same way.
- **Sila today.** Built for PAFN; the same for PAAF is designed (GOVERNMENT-WORKFLOWS §5).

### E8. Each body's module

| Body | Its module holds |
|---|---|
| PAFN (food) | Prior approvals, product registration, risk classes, sampling plans, temporary release, laboratory results, measures |
| PAAF (animals, plants) | Import permits, veterinary and phytosanitary certificates, quarantine periods and stations, treatment, return or destruction, bans by country |
| Ministry of Health | Product registrations, licensed agents, release to the licensed warehouse, samples, the circulation permit; tobacco, pesticide and radiation licences |
| PAI (industry, KUCAS) | Pre-shipment inspection reports, approved bodies, technical evaluations, G-mark, port inspection, temporary clearance |
| EPA | Chemical approvals, safety data sheets, ozone approvals, samples, the waste ban |
| CITRA | Type approvals, models and serial numbers, release at the posts |
| Interior Ministry | Weapons licences, security systems, counterfeiting equipment, controlled chemicals, fireworks, drones (with DGCA) |
| DGCA | Aircraft parts, drones |
| Fire Force | Equipment approvals, licences for dangerous materials |
| MOCI | Import licences, precious metals assay and hallmark, certificates of origin for exports (F1) |
| Ministry of Information | Printed matter deposit, films and recordings, broadcast equipment |
| Central Bank, KPC, Defence, Ministry of Communications, NCCAL | Their approvals; NCCAL's antiquities report |
| KPA | Port users, the port's own holds and charges (C2, C7) |
| PACI | Identity (A1) |
| Central Statistical Bureau | Statistics (H2) |
| KDIPA, MOFA | Their approvals and attestations where a law names them (F2) |

---

## 8. Layer F: certificates and issuers

### F1. Certificates of origin and export certificates (شهادات المنشأ)

- **Who decides.** The issuing body in Kuwait for Kuwaiti exports (MOCI, KCCI); the exporting country's body for imports.
- **What it does.** The exporter applies on its export file; the issuer checks and issues electronically; the
  certificate is verifiable by number abroad; for imports, the foreign certificate is verified with its issuer (F4).
- **Sila today.** Foreign certificates checked (chamber, producer, form). Kuwaiti issuance not built.

### F2. Attestation and legalisation (التصديق)

- **What it does.** Where a law still asks a document attested (embassy, MOFA, chamber), the attestation recorded and
  verifiable, and dropped where the law drops it.
- **Sila today.** Not built (the Kuwait MOFA list waits for Kuwait).

### F3. Inspection bodies and laboratories abroad (جهات الفحص)

- **What it does.** The approved bodies (KUCAS's, for instance), their reports received as records, verifiable.
- **Sila today.** Reports read as documents, with the approved body that issued them.

### F4. Electronic certificate exchange (تبادل الشهادات الإلكترونية)

- **What it does.** Certificates received as electronic records from their issuer (e-phyto through the IPPC's hub,
  electronic certificates of origin, veterinary e-certificates), so they need no verification by hand.
- **Sila today.** Not built.

---

## 9. Layer G: money and title

### G1. One payment for a consignment (الدفع الموحد)

- **What it does.** Every amount due on a consignment (duty, customs fees, each agency's fees, port charges, the
  carrier's charges where it agrees) on one statement; paid once by the importer or its broker; each payee's share
  passed to it; receipts on the file.
- **Who decides.** Each payee decides its own amount; the platform only collects and passes on.
- **Sila today.** Payments through a licensed provider on its sandbox (R7). Duty is paid on Customs eServices.

### G2. Government revenue ledger (حساب الإيرادات الحكومية)

- **What it does.** Every amount collected, by payee and by head of revenue, reconciled daily with the payees' accounts;
  deferred payment accounts for trusted traders; arrears and their recovery.
- **Sila today.** Not built.

### G3. Refunds and drawback (الاسترداد)

- **What it does.** Refunds of duty overpaid, of duty on goods re-exported, of deposits and guarantees; each with its
  basis, approval and payment.
- **Sila today.** Not built.

### G4. Trade finance: credits and collections (التمويل التجاري)

- **Who decides.** The bank (a credit's documents are examined under UCP 600; a collection's are only presented under
  URC 522).
- **What it does.** Credits issued, advised, amended; documents presented, examined, refused or taken up; collections
  presented, paid or accepted; financing (trust receipt, murabaha); release of goods consigned to the bank.
- **Sila today.** Built.

### G5. Guarantees from banks (الضمانات المصرفية)

- **What it does.** Shipping guarantees to the carrier; customs guarantees (D11); performance and advance-payment
  guarantees where a trade asks for them.
- **Sila today.** Shipping guarantees built.

### G6. Title: bills of lading and eBLs (سندات الملكية)

- **What it does.** Paper originals tracked; eBLs held, transferred, surrendered, switched to paper; interoperable with
  other eBL platforms (DCSA); a register where Kuwait's law designates one (Decree-Law 148/2025 Art. 3).
- **Sila today.** Built: originals, eBL title records. Interoperability not built.

### G7. Insurance (التأمين)

- **What it does.** The insurance certificate or policy on the file; its value in the CIF; claims evidence from the file.
- **Sila today.** The certificate as a document.

---

## 10. Layer H: oversight

### H1. Release-time and performance (زمن الإفراج والأداء)

- **What it does.** Every stage's time from the platform's own timestamps (arrival, lodgement, registration, risk,
  each agency's release, payment, customs' release, gate-out), by post, mode, procedure, lane and body; a standing Time
  Release Study (WCO); published averages (WTO TFA Art. 7.6).
- **Sila today.** Not built: the timestamps exist on each file.

### H2. Trade statistics (إحصاءات التجارة)

- **What it does.** Imports and exports by product, origin, destination, mode and post, from registered declarations,
  delivered to the Central Statistical Bureau in its format.
- **Sila today.** Not built.

### H3. Integrity and risk intelligence (النزاهة والاستخبار)

- **What it does.** Patterns across files for customs' risk unit and each agency: discrepancy rates by lane and product,
  issuers whose documents fail, duplicate invoices, values under benchmark, parties screened. Aggregate, by fixed rules.
- **Sila today.** Built: the monthly integrity brief.

### H4. The public information portal (البوابة المعلوماتية)

- **What it does.** The tariff search with each line's rate, unit and bodies; every procedure, step by step; every
  form; every rule that can stop or slow goods, with its source; advance rulings published; fees; enquiry points
  (WTO TFA Art. 1).
- **Sila today.** The tariff search and the law library, inside the product. A public portal is not built.

### H5. Rule governance (حوكمة القواعد)

- **What it does.** Who may propose, approve, publish and retire a rule, for each body; the rule's history; notice to
  the trade before a rule takes effect, where the law requires it.
- **Sila today.** Post heads approve their post's rules; the reviewer approves readings of circulars.

### H6. Service desk and complaints (الدعم والشكاوى)

- **What it does.** A ticket for any party, about any file; routed to the part's owner (the operator for the platform,
  the body for its decision); its time to answer measured.
- **Sila today.** Not built as a desk.

---

## 11. Layer I: the operator's own operations (تشغيل المنصة)

Sila operates the platform. It decides nothing that belongs to a body; it runs the machinery every body works in.

| Part | What Sila's team does | Sila today |
|---|---|---|
| **I1. Onboarding and verification** | Verifies every company from its papers; confirms broker licences; brings each body's people on, by its own word | Built |
| **I2. Rule and reference maintenance** | Loads tariff, rates and lists from their owners; reads circulars into proposed rules for their owner to approve; tests rules on past files | Partly built (watcher, reviewer, tariff, rates) |
| **I3. Monitoring of the trade community** | Sanctions screening of parties, registry watch, held changes of suppliers' bank accounts, suspensions with their reasons | Built |
| **I4. Support and training** | Help for every party, in Arabic and English; training for each body's people on its module | Not built as a function |
| **I5. Change and release** | Every change tested on every party's screens before it reaches anyone (`scripts/preflight.sh`, CI's release run); one release at a time; notes of what changed | Built |
| **I6. Fallback procedures** | What each party does when the platform cannot be reached: a paper or offline procedure agreed with customs, and re-entry of what was done | Not built |

---

## 12. A consignment through the consolidated platform

Each step names the part that works it and who decides.

### 12.1 Import by sea, in a container, open account, regulated goods

1. The importer opens the file from its purchase (A6, B1); the goods' codes are recorded (D3) and the tariff names PAFN
   (A3).
2. The importer applies for PAFN's prior approval on the file (E2); PAFN issues it as a record.
3. The supplier sends its invoice and packing list (B3, A5); Sila's checks run, PAFN's document rules among them (E4).
4. With the importer's consent the file reaches customs (D7: risk only until shipment).
5. The line issues the bill (B6, G6); the file reaches PAFN at shipment (E4).
6. The line files the manifest before arrival (C1); the manifest line matches the file.
7. The broker lodges the declaration before arrival (D1, B4); temporary number; risk runs (D7); the lane is set.
8. PAFN plans its check: identity and visual inspection, samples by risk (E5). Customs selects for scanning (D9). One
   appointment.
9. The vessel arrives (C1); the container is discharged (C2).
10. One statement: duty, customs fees, PAFN's fees, terminal storage (G1). The importer pays once.
11. Examination and sampling at the one appointment (D9, E5); findings recorded.
12. PAFN grants temporary release to the importer's warehouse (E6); customs releases (D10) on PAFN's release.
13. The line's delivery order (C5) and customs' release reach the terminal; the haulier's slot (C6); gate pass; out.
14. The laboratory's results (E5); PAFN's final release (E6): the importer may sell.
15. Empty container returned (C2); the file closes; it stays for post-clearance audit (D13); every time is in H1 and
    every figure in H2.

### 12.2 Import by air, express

The courier's item-level manifest (B7, C1); simplified declarations for low-value items; risk (D7) on every item;
one bulk release; duty collected through the courier (G1).

### 12.3 Import by land from Saudi Arabia, GCC origin

The truck's pre-declaration (C4, D1; Instruction 24/2026); the GCC origin proof (D5); the first point's entry
declaration where the goods entered the GCC elsewhere (D19); release at Nuwaiseeb or Salmi (D10).

### 12.4 Import under a letter of credit

The credit issued on the file (G4); the seller's set examined by the bank; documents taken up or refused; goods
consigned to the bank released by it (G4); a shipping guarantee where the originals are late (G5); then as 12.1.

### 12.5 Transit to Iraq through Abdali

Entry under transit (D2), the guarantee or TIR carnet (D11, C4), the seal, exit at Abdali confirmed, the transit
discharged (D12).

### 12.6 Goods into a bonded warehouse, then out in parts

Entry for warehousing (D2), stock account (D12, B8), each part released for home use with its own declaration and
duty (D1, D6), the account discharged.

### 12.7 Export from Kuwait

Export file (B2), certificate of origin from MOCI or KCCI (F1), export licence where needed (E2), export declaration
(D18), exit confirmed at the post, documents to the buyer's bank (G4).

---

## 13. What stays outside the platform

The platform is the one front door and the one file. It does not replace every system behind it.

- **Terminal operating systems** (berth, yard, cranes, stevedoring): the terminals'. The platform exchanges holds,
  releases, appointments and gate events with them.
- **Banks' core and trade systems:** the banks'. The platform carries presentations, decisions and releases.
- **Laboratory systems:** the laboratories'. Results come onto the file.
- **Each body's internal administration** (staff, pay, procurement, budgets): the body's.
- **Scanning equipment:** the posts'. Images and findings come onto the file.
- **Courts:** a case leaves the platform with its file and its outcome comes back (D14).
- **Hosting, residency, procurement, contracts:** outside this document's scope by the owner's instruction.

---

## 14. Where Sila stands, and the order of build

The order follows 05: documents → data → flow → core. Within each stage a part is built when its owner asks for it.

| Stage | Parts | Status today |
|---|---|---|
| **1. Documents** | A1, A2 (traders, brokers, suppliers), A3, A4, A5, A6, A7, A8, A9; B1, B3, B4, B5, B6; G4, G5, G6; F3; H3; I1, I3, I5 | Built and running on Test; Production gets each release on the owner's word |
| **2. Data** | D7 (pre-arrival screening, signals), D8 (review before arrival), E4, E6 (outcomes), E7, the WCO dataset to customs | Built (customs and agency desks in preview); pilot with customs not yet |
| **3. Flow** | C1–C7, G1, G2, F1, F4, E2 (permits issued on the platform), E3, E5, H1, H4, H6, I4, I6; B2, B7, B8 | Not built: C4's documents and G1's sandbox only |
| **4. Core** | D1 (lodgement), D2, D6 (assessment), D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20 (queues); G3; H2; H5 for every body | Not built: lives in MicroClear today |

### 14.1 What the parts already built must hold so the rest can be added without rebuilding

These follow from §1 and are already rules of the code; they are the reason stage 4 can be added rather than rewritten.

1. One file per consignment, every record linked to it (A6).
2. Every act on one table, with who may take it (A7, `policy.ts`).
3. Every decision recorded with its owner's reference; Sila never shows itself deciding.
4. Every rule cites its source and its owner (A4); every required box names its reason (A5).
5. Every text from the catalogue, typed values, Arabic and English (WORDING-ARCHITECTURE).
6. Every timestamp kept, so H1 can be computed for files already closed.
7. Declaration data mapped to the WCO Data Model, so lodgement (D1) is configuration.

---

## 15. Open questions for the owner

1. **Passengers and cash.** Customs at the airport and the land posts also handles travellers' baggage declarations
   and cash declarations. Are these in the consolidated product, or cargo only?
2. **Who builds the customs engine.** 05 allows both: Sila builds declaration processing, assessment and risk (D1–D20),
   or a partner's engine sits behind Sila's window. Should this document plan every customs part as Sila's to build?
3. **The MVP rulings that this end state reverses.** Licensing bodies on the platform (E2), the second stage of release
   (E6), and everything after filing (C5, G1). Confirm these stay as they are now and change only when each body asks.
4. **The port.** Only the trade-facing acts (C1–C7), with terminals and KPA keeping their own systems? Or more of KPA's
   own work (vessel calls, berth requests)?
5. **Government revenue.** Should duty and fees be collected and passed on through the platform (G1, G2), or should
   payment stay with Customs eServices and KNET, with the platform only showing it?
6. **Enforcement and cases (D14) and objections (D15).** Inside the platform, or kept in customs' own systems with only
   their outcome on the file?
