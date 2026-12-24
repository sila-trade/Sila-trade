# Findings and roadmap: Sila against the consolidated product (11 December 2026)

Source: the completeness review of the owner's definition (SILA-CONSOLIDATED-PRODUCT), three reviewers (trade flow and
documents; customs, agencies and rules; banks, carriers and money), merged and checked by the lead. Judged on the code
live on Test (c3ed7316). The full table of 222 capabilities is in the review's TABLE.md; this file is what it found and
what follows from it.

## 1. The findings

### 1.1 Where Sila stands, per stage of the north star

| Stage | Capabilities | Built | Partly | Not built | Proved on screen as its party | Proved at phone width |
|---|---|---|---|---|---|---|
| 1. Documents | 150 | 99 (66%) | 42 | 9 | 51 (34%) | 30 (20%) |
| 2. Data | 19 | 17 (89%) | 2 | 0 | 6 (32%) | 4 (21%) |
| 3. Flow | 36 | 19 (53%) | 13 | 4 | 14 (39%) | 1 (3%) |
| 4. Core | not started | | | | | |

What this says:
1. **An import for home use works end to end**, every payment, all 11 Incoterms, every carriage, all 7 posts, every
   goods regime. No lawful import dead-ends in the code.
2. **Proof is weaker than the product.** The server walks act as every party, but through the commands. The screens are
   proved for about a third, and at phone width for a fifth or less.
3. **Sila is import-only.** Nothing leaves Kuwait or passes through it: no export, re-export, transit, temporary
   admission, free-zone or personal-effects file.

### 1.2 The ten gaps that stop the most real imports

| # | Finding | Who it hits | Rule |
|---|---|---|---|
| F1 | The seller's bank has no acts under a credit: it can't advise, confirm, examine, honour, negotiate or be reimbursed. Only the issuing bank examines | most credits (available with the seller's bank, or confirmed there) | UCP 600 Arts. 2, 7, 8, 9, 12 |
| F2 | A credit's transhipment term (43T) is not read or checked | every credit with a bill showing transhipment | UCP 600 Arts. 19(c), 20(c) |
| F3 | A delivery order while the bank holds the goods was only flagged, so the agent could release before the bank | every credit or collection on a paper bill | Maritime Commercial Law Art. 185(1) |
| F4 | A food packing list's package size was not required | every food file | PAFN Res. 6/2023 Art. 15 |
| F5 | A car's model year was not checked against its tariff line | every car import | the tariff's own lines (8703.21 and 8703.22) |
| F6 | Several suppliers on one file are refused under a credit or collection | consolidated buys | UCP 600 Art. 38 (transferred credit) |
| F7 | A multimodal bill into a Kuwaiti seaport or the airport is refused (only "sea to a GCC port, then road") | sea-air via Dubai; inland China to Shuwaikh on one FIATA bill | UCP 600 Art. 19 |
| F8 | Mixed GCC and Arab origins on one invoice asked one certificate, from the file's origin | mixed consignments | GCC CCL Art. 25; GCC Economic Agreement Art. 3(2); GAFTA |
| F9 | A bank's own reference was optional on its acts | every bank act | practice; required in the SWIFT messages |
| F10 | MOH's permit for narcotics and precursors was shown, never asked | medicines on the schedules | MOH Res. 340/2025 Art. 7 |

Also: Abdali had no UN/LOCODE (it is KWABD); the holiday list ends 26 February 2027.

### 1.3 Paths with no way through

1. Export out of Kuwait (the file has no direction).
2. Re-export of cleared or bonded goods, with duty refunded.
3. Transit through Kuwait (a file has one post: in and out at two posts can't be said).
4. Temporary admission (exhibitions, project equipment, ATA carnet).
5. Personal effects (a person without company papers can't open a file).
6. Into or out of a Kuwaiti free zone.
7. A multimodal bill into a Kuwaiti seaport or the airport (F7).
8. A credit or collection with two or more suppliers (F6).
9. Goods sold at sea (the importer endorsing the bill to a new buyer).
10. A forwarder consolidating several buyers into one container (LCL).
11. A customs guarantee from a bank (release before duty, transit, temporary admission).
12. A credit confirmed by a second bank, or negotiated by the seller's bank (F1).
13. Bulk on a sea waybill or an eBL (only a paper charter-party bill).

Refused at opening, rightly: prohibited lines, the boycott, the UN bans, a post of the wrong mode, telex release under a
credit or collection, financing under D/A.

Open but never walked: FOB, CFR, CIF or FAS by air or road; LCL under C or D terms; multimodal from any seller but China;
a credit on a file opened after shipment; an eUCP credit by air or road.

### 1.4 The proof gaps

| # | Finding |
|---|---|
| P1 | Six live suites were not in the release run (functions, functions-demo, functions-credit, agency-desk, payments, ebl): 33 of the 85 functions "proved on screen" were never run on a release |
| P2 | A function counts as proved when any one of its acts was done: the credit amendment's answer passes on a cancellation alone |
| P3 | Phone width is never set in the release run; no agency, bank or carrier person acts at phone width; English at phone width and keyboard use never tried |
| P4 | MOH, EPA, PAAF, MOI, vehicles, media and Arab origin are proved by the server walks only, not on screen |

### 1.5 Smaller gaps

Data and checks: the import licence's activities not checked against the goods; no value-per-kilo check against other
files at the post; the integrity brief has no figures by product or tariff line; the tariff keeps no dated versions; no
safeguard measures registered; Kuwait's own sanctions list not screened (its source refuses requests from outside
Kuwait); most law texts in one language; MOFA attestation recorded, unchecked.

Platform: no reports across files for importers and brokers; no broker assignment of files or billing of clients;
downloads not logged; no evidence pack or archive export per file; the public verify page removed; a failed e-mail not
shown to its party; no company audit page; the arrival notice not asked; no container return or demurrage flag; no
receipt issued by Sila; no foreign bank calendar; no filter by post or supplier on the shipments list.

### 1.6 What the review could not judge

The screens on Test as each party (nobody signed in); the quality of the Arabic; texts not in the repo (UCP 600, URC 522,
ISBP 821, eUCP, TIR, ATA, Istanbul Convention, the free zones law, CITRA 26/2024, the boycott law), so recalled; whether
UN/LOCODE lists Nuwaiseeb and Salmi; whether a GCC safeguard measure is in force.

## 2. The feedback, consolidated

1. **The definition matches the owner's rulings once four are added** (now in its section 2.2): no steps after filing
   (OD-23); no post-head signature (ADR 0029); the five banking days said, not counted (OD-14); a broker opens no file
   (BRK-010).
2. **The owner's answers of 11 December** (in force): three agents; no AI, OCR and fixed rules only; open account stays
   outside Sila; an agency's own work stays on its desk; the delivery order is held while the bank holds the goods; the
   missing suites join the release run within about a minute; the small rule fixes come first.
3. **The product's shape:** the import is deep and right; the gaps are breadth (other regimes, the seller's bank, other
   carriages) and proof (screens, phone width).

## 3. The roadmap

The owner's rulings of 11 December, after the findings: the seller's bank stays outside Sila for now (F1 dropped);
several suppliers under one credit or collection is dropped (F6); downloads are not logged; brokers assign their clients
to their team from an admin seat, and bill them outside Sila; reports across files are Sila's own analytics first,
later the ministries' data; the holiday list will follow a calendar source later; just imports; the screens are proved
next. **One release to Test once every step below is built** ("after all the fixes only"). Size: S under a day, M a few
days, L a week or more.

| Step | Item | Finding | Size | State |
|---|---|---|---|---|
| 1. Rule fixes | Food package size required on each food line | F4 | S | built |
| | Credit transhipment term (43T): read, on the form, checked against the bill | F2 | S | built |
| | Car model year checked against its tariff line | F5 | S | built |
| | Each origin group's certificate asked and its claim judged on its own | F8 | M | built |
| | MOH narcotics and precursors permit: one question at opening, then the importer's approval item | F10 | S | built |
| | Bank reference required on every bank act | F9 | S | built |
| | Abdali's UN/LOCODE KWABD | | S | built |
| | Delivery order held while the bank holds the goods | F3 | S | built |
| | The six live suites in the release run, within about a minute | P1 | S | built |
| 2. Carriage | A multimodal bill into a Kuwaiti seaport or the airport: the forwarder's agent there takes the goods from the last carrier and issues the delivery order against it, as under a house bill | F7 | S | built |
| | Bulk on a sea waybill or an eBL | 1.3 | S | built |
| | A forwarder's shared container (LCL) under C and D terms too | 1.3 | M | built |
| | Goods sold at sea: the bill endorsed to a new buyer | 1.3 | M | dropped (the owner, 11 December: not for now) |
| 3. Team and messages | A broker's admin assigns each client to team members | | M | built |
| | A failed e-mail shown to its recipient's company and its sender | | S | built |
| | One download of a file's full record (documents, history, checks) | | M | built |
| 4. Demurrage | A warning before the free days on the delivery order run out | | S | built |
| 5. Analytics | Sila's admin analytics across files (duty per month, files per supplier, time to clear), kept so it can feed the ministries later | | M | built |
| 6. Data checks | Import licence activities against the goods | | M | waits: the official source mapping licence activities to tariff lines |
| | Value per kilo against other files at the post | | M | dropped (the owner, 11 December: the price benchmarks cover it) |
| | The integrity brief by product and tariff line | | M | built |
| | Dated tariff versions | | M | waits: the official tariff with its effective dates |
| 7. Proof | A function proved only when every one of its acts is done on screen | P2 | M | built (one act unproved: the seller instructing the bank on goods consigned to it after an unpaid collection) |
| | Phone width in the release run for every party that acts, in both languages | P3 | M | partly: the crawl opens every party's screens in both languages at laptop and phone width; acting at phone width is not tried yet |
| | Screen tests for MOH, EPA, PAAF, MOI, vehicles, media and Arab origin | P4 | M | built (vehicles and cinema film left to the walks: the agency decides at the port, no checklist document) |
| 8. Release | Local check, preflight, release run, Test; the owner looks | | | |

### Customs regimes beyond the import: not now

The owner, 11 December: "Just imports for now". Export, re-export with duty refunded, transit through Kuwait, temporary
admission and the ATA carnet, free zones, personal effects and the customs bank guarantee stay off the plan until the
owner says otherwise.

### Waits on outside parties (no work until they move)

Kuwait's sanctions list (its source refuses requests from abroad); SPF, DKIM and DMARC (the Wix key); the customs site
and the MOFA list (Kuwait); the core stage (the MicroClear decision).

### Set aside for later (the owner, 24 December; round 3 audit, scratch audit-r3)

Not to be raised again until their turn comes:

- **Cargo exceptions** (R3-1-006, R3-1-015): short landing and over landing (packages unloaded against the bill),
  damage in transit (Kuwait Maritime Law, Decree-Law 28/1980 Art. 198: written notice within 3 days if not apparent;
  Art. 322: the insurer within 5 days), a split bill (one bill replaced by several delivery orders), a switched bill (a
  new bill replacing the original, a resale in transit), and the original invoice still owed after a collecting bank
  releases documents received without it. None can be recorded on a file today.
- **A company suspended by Sila keeps its step** (R3-6-007): the file waits on a company that can't act, and nobody is
  led to replace it (55 of 59 walks). Many strings attached: who replaces it, what its documents become, what the other
  parties are told.
- **"Removed for good" on a real company** (R3-6-006): run on a verified importer, it deletes its files with its
  suppliers' and broker's documents, which the law keeps (GCC Common Customs Law Art. 127; Decree-Law 68/1980 Art. 32).
  A guard needs a way to tell a made-up company on Test from a real one; refusing on others' documents blocks the
  tool's own use (b63e6db4).
- **Sharing a document as it is sent carries no version read** (R3-4-005, shareAsk): needs the screens.
- **The broker's desk at 5,000 open files** takes about 12 seconds (each row works out its plan twice, desk-page.ts),
  and the Record of a file with 10,000 events about 150 seconds: linear, slow.
