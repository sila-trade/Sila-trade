# The MVP: what it is, and the plan to a spotless core

Written 26 October 2026, with the owner. Replaces the order of `STAGE-B-PLAN.md` from B5 on, and the open task list.
What B0–B4 built stays (the timing, the onboarding, the schemes, the ending).

## 1. What the MVP is

**The core users.** The product is built and tested around three:

- **The trade:**
  - the importer;
  - its supplier abroad, with an account or by a request link.
- **The broker:** the licensed brokerage that declares the goods.
- **Customs:** the seven posts (officers, the pre-arrival desk, the head of each post).

**The other senders.** Every shipment needs documents from the forwarder and from the shipping line or its agent: the
transport document and the delivery order. They send them through Sila, with an account or a link. If they never join,
the importer or the broker uploads what they issued.

**Banks: optional, unless an eBL passes through them** (as `BANK-ONBOARDING.md` already says):

- **With paper documents,** the bank may work from the file's link, or never open it. Nothing waits for it, and the
  importer records its bank's release.
- **With an eBL under a credit or a collection,** the title passes through the banks. Each must therefore be
  registered and verified on Sila to hold and endorse it.

**Set aside for later (decided 27 October).** Two things are outside the MVP. They stay built and tested, switched off
(`env.ts`: `agencies`, `afterFiling`), and come back only when the owner decides:

- **Agencies, entirely.** No file reaches an agency and no agency has a desk in use. The importer's, the broker's and
  customs' screens name no agency: no agencies card, status, approvals row or "released by".
- **Everything after the filing.** Sila can't know it, so the file's part ends with the declaration filed in the customs
  system, with its number. That leaves out each body's decision, customs' release, the gate pass, the goods received,
  the holds and dated obligations, and recording what the customs system shows.

**One deployment.** The same product for everyone.

**What stays in the core though it concerns a body.** What the law asks of the trader stays in the core:

- the certificates and approvals on the checklist, as documents;
- the bans its checks look for (precautionary measures from a body's circulars, recorded by Sila's team, as rules are).

**The one rule.** Nothing in the trade's or the broker's path waits for a party outside the core to act on Sila. This
covers banks on paper, carriers and forwarders not on Sila. Each one's act has a record the importer or the
broker can make from its notice. The same audit covers customs: it decides in the customs system, and on Sila it
reviews, asks and verifies.

## 2. What the core does, for one shipment

1. **Open:** the goods by tariff code, then the mode, post, origin, Incoterm, payment terms and parties. Sila builds the
   checklist from the law for that combination.
2. **Collect:** each document is asked of whoever issues it, and they submit it in Sila. E-mail carries only notices
   and links.
3. **Read and check:**
   - Sila reads each upload into fields, and the sender confirms what was read with low confidence.
   - Fixed rules check each document, and the documents against each other.
   - A failing document goes back to its sender with the reason.
4. **Declare:**
   - the broker prepares the declaration sheet in the customs system's field order;
   - the licensed broker approves it;
   - the broker files it in the customs system and records the declaration number, with Sila's check report attached;
   - the file's part ends there.
5. **Customs:**
   - with the importer's consent, the post gets the file at the invoice and packing list;
   - it reviews the file before arrival, sees the documents, Sila's checks and risk signals, and may ask the broker;
   - it decides in the customs system.
6. **Evidence:** every document is fingerprinted and versioned, every act is on record, and anyone can check them on the
   verify page.

**The shipment types the core must get right:**

| Dimension | Values |
|---|---|
| Mode and post | Sea, air and land, at all seven posts |
| Origin | Any country. GCC, Arab and other origins follow different origin rules; barred origins stop the file |
| Incoterms | All eleven |
| Payment | Open account, advance, letter of credit, collection |
| Transport document | Original bill (to order or straight), sea waybill, telex release, eBL, air waybill, road consignment note |
| Goods | Free; regulated (approvals and certificates from law, every requirement group); prohibited (refused at opening) |
| Parties | Each with an account or by link; the broker appointed or invited; the supplier new or known |

## 3. The plan

Each step says what it proves and when it is done. Findings go in one list with their screenshot, window and party.
Each is fixed with a test that fails without the fix.

### Step 1. Fence the core

1. **Agencies view only** (superseded 27 October: set aside entirely, §1).
   - The server refuses every agency command; their screens keep what they see, without buttons.
   - Their questions and requests to traders go.
   - Measures are recorded by Sila's team.
   - Tests:
     - every agency command is refused;
     - each desk still shows its files at their time, with the same content.
2. **Body decisions and holds** (superseded 27 October: nothing after the filing, §1).
   - These come from the body's law and are recorded by the broker or the importer from its notice. This is the paused
     change of 26 October, without the desk's own record.
   - Tests: a file for each body's goods reaches free to sell on the trader's records alone.
3. **Banks.**
   - Every bank act on a paper payment has the importer's record for when the bank isn't on Sila.
   - With an eBL, the bank holds and endorses on Sila.
   - Tests: the walks with every bank silent, on every paper payment, reach the same end.
4. **Customs.**
   - Find every place the trade or the broker waits on a customs act on Sila, and remove each one. The post head's
     sign-off over the rules is already gone (22 October, ADR 0029).
   - Tests: the walks with customs silent reach the same end.
5. **The eBL:** on, as part of the core.

**Done when:** a walk with every outside party silent reaches the same end as one where they act, and the core
parties' screens read the same.

### Step 2. The core's spec, from the law, apart from the code

Kept as test data (`server/test/spec/`), never read by the app:

1. **The shipment types:** what each dimension in section 2 changes (the checklist, who issues what, the originals'
   path, the dates).
2. **A card per document type:**
   - who issues it, and when it is due;
   - the fields Sila reads;
   - each check, with its law;
   - who sees it, and who may send it back.
3. **A card per requirement group of regulated goods:**
   - the documents and approvals the trader needs, and from whom;
   - the steps after the declaration.
4. **A card per core party:** at each stage, what it sees, its one next step, and its messages.
5. **Customs' card:**
   - when the post gets the file;
   - what it sees;
   - its signals;
   - what it may do.
6. **The practice decisions of 20 October** (`PRACTICE-REVIEW.md`) written into the cards. Two data questions are
   decided with them:
   - the two 2008.30 lines carrying 99 without a prohibition;
   - the traffic department's requirement text.

**Done when:** the cards are complete and you have reviewed a sample of each kind. The tests compare the app with the
cards, and every difference is decided: the app fixed, or the card.

### Step 3. Every rule proven

1. Every checklist rule and every check cites its law. A rule without a source is removed or sourced.
2. Every check fires on its planted defect, for every document type and every pair checked against each other. It stays
   silent on a clean file.
3. **The tariff, every line:**
   - its bodies;
   - its prohibitions;
   - its name in English and Arabic.
4. **Dates:**
   - Kuwait's days and working days;
   - presentation and other periods;
   - transport document dates;
   - insurance dates.
5. **The declaration:** the sheet checked against the customs system's entry, field by field, and the WCO dataset.

**Done when:** the core tests generated from the cards are all green.

### Step 4. Every shipment type walked

1. The walks cover the space in section 2 pairwise, and every exception, including:
   - corrections and returns;
   - cancellations at each stage;
   - a broker or supplier declining;
   - dates moved;
   - every eBL path;
   - every outside party silent.
2. Every walk ends at the filing, or at its right stop.
3. At every step, every core party's view is checked:
   - true;
   - its one next step;
   - nothing it may not see.
4. Every branch of the rules core is walked or shown unreachable. Dead code is removed.

**Done when:** every walk is green and the coverage floor is raised to what is measured.

### Step 5. Every message

1. The catalogue records every notice and e-mail the walks send to a core party:
   - its words, in English and Arabic;
   - who it goes to, by the part they play on the file;
   - how it goes.
2. You review the catalogue (`MESSAGES.md`).
3. Every walk is held to it.

**Done when:**
- no walk sends a message the catalogue doesn't list, or sends one twice;
- no e-mail goes to a party not on Sila except its link.

### Step 6. Reading real documents

1. **A labelled set of real documents** for every type on the checklist:
   - from the issuers the trade actually uses;
   - in English and Arabic;
   - scanned and digital.
2. **Measured:**
   - accuracy per field;
   - low-confidence reads marked;
   - false alarms per check.
3. Where the reader misreads, its rules are fixed and the case is kept as a regression test.
4. The reader and the antivirus run on staging.
5. Real suppliers run through Sila's screening and due diligence, and whatever gets them wrong is fixed.

**Done when:**
- no misread reaches a check unconfirmed;
- every field meets its target, set per field from the first measurement.

Decided 26 October: the reader was measured on the 81 real documents already (T3); it is not measured again unless
something needs it, and the runs of Steps 7 and 9 enter documents by hand.

### Step 7. Every window of every core party

1. **The parties:**
   - the importer (manager and colleague);
   - the supplier, the forwarder, the line and its agent;
   - the broker (clerk and licensed broker);
   - customs (officer, pre-arrival desk, head);
   - Sila's admin;
   - a bank holding an eBL.
2. **Every window,** in English and in Arabic, each on a laptop and on a phone, checked against the window checklist
   (`PREPARATION.md` §2) and the design rules:
   - the true state;
   - the one thing to do now;
   - the trade's own names;
   - finished work in one line;
   - nothing repeated;
   - native Arabic.
3. The live suites are updated to one journey per party across the shipment types.

**Done when:** every window passes, and you have the screenshots.

### Step 8. Security and data

1. **Isolation, per role:**
   - on the server, every command and every read;
   - ZAP signed in as each role.
2. **Sign-in:**
   - the Keycloak policy;
   - the second factor;
   - only verified importers and brokers act.
3. **Uploads:**
   - the antivirus;
   - active content refused.
4. **The inline-script policy.**
5. **The audit log:** complete, with retention.
6. **Readiness for an outside penetration test,** to the controls `READINESS.md` lists.

**Done when:** no finding above low is open.

### Step 9. The stack from an empty database

1. **The scenario rebuilt for the core:**
   - every core party registers and is verified;
   - files run across sea, air and land, all seven posts, every payment, the eBL if on, and every requirement group of
     goods;
   - every party works in its own login, with real e-mail and real PDFs;
   - every e-mail is matched to the catalogue.
2. **100 parties at once:**
   - scale (a brokerage with 500 files);
   - failure (the worker, a web instance and Keycloak killed);
   - the restore drill;
   - the smoke check after deploy.

This runs on its own stack. The real accounts on staging (yours and your partner's) are left as they are.

**Done when:** the scenario is green from an empty database twice in a row.

### Step 10. Blockchain, later, on Polygon PoS as CargoX

1. **Evidence on chain:** the fingerprints of every document and act, anchored in batches. Anyone can check a document
   against the chain without trusting Sila.
2. **eBL title on chain:** each eBL's title, moved by the holder's signature (where the eBL is on).
3. **Corridors that use TradeTrust:** after the custody decision.

**Done when:** the anchors run on their own on staging and the verify page checks against the chain. Later (decided 26
October): on Polygon PoS (chain 137), the chain CargoX uses.

### Step 11. Release, and your run

1. **The full gate:**
   - CI green;
   - release to staging, with the reader and the antivirus;
   - the smoke check.
2. **Your run** as each party, on staging. The fixes follow the same day.
3. **For the pilot:**
   - terms and privacy for the pilot;
   - Sila's eBL rulebook, which every eBL user accepts, in force before the first real eBL (a negotiable eBL rests on
     its platform's rulebook; Law 20/2014 recognises the electronic record);
   - support;
   - the first design-partner brokers and their importers, run alongside their current process;
   - the Kuwait hosting plan.

## 4. The old task list, folded in

| Old task | Goes to |
|---|---|
| Agencies optional (508) | Step 1 |
| Customs and agencies window by window (497); each agency's real process (498) | Customs: Step 7. Agencies: set aside (27 October) |
| Government decisions: bans from circulars, licences as documents, milestones, arrival plans (499) | Steps 2–3 |
| B5 spec cards and catalogue (504) | Steps 2 and 5 |
| B6 scenario, every window (505) | Steps 7 and 9 |
| B7 release (506) | Step 10 |
| Rules from law only, plural Arabic, paper bill amendment, paper-to-bank test (471) | Steps 3 and 7 |
| Transport document dates and notional insurance (230) | Steps 2 and 3 |
| Uncovered configurations (411); coverage and dead code (453, 463) | Step 4 |
| Real-supplier checks (188) | Step 6 |
| Only verified importers and brokers act (180); security (223, 229); compliance (143) | Step 8 |
| Production readiness (85); CI (409); test and deploy (140, 194); staging (488) | Steps 9 and 11 |
| Function-by-function readiness (215); the owner's calls of 15 October (167) | Step 2: each checked against the code, done or carried |
| Sandbox bank (227) | Step 9, if the eBL is on |
| Workflow simulation (121) | Closed: the simulation was taken out of the product (11 October) |
| TradeTrust (86), anchoring (93) | Step 10 |
| Government deck (364, 365) | Apart from the build, unchanged |

## 5. Decided (26 October)

1. **Customs** keeps everything built:
   - look-up;
   - verify a document;
   - the pre-arrival review with questions and requests to the broker;
   - the check report;
   - officers, the arrival notice and the integrity brief for the head.
2. **The eBL is on,** as part of the core. Banks on an eBL credit or collection join Sila to hold it.
3. **Blockchain comes later,** on Polygon PoS (chain 137), the chain CargoX uses.
4. **Every window** is checked in English and in Arabic, on a laptop and on a phone.
5. **The declaration's field order** in the customs system is set aside: the sheet carries every field, and the broker
   keys it in, it doesn't paste it.
6. **Several invoices on one file,** in the core: a transport document covering more than one invoice, each with its
   packing list, every invoice and list carrying several goods; the checks add them up across the documents. One invoice
   shipped in parts goes on several files, the lots adding up to no more than the invoice. (PAFN's own system already
   takes every invoice of a shipment separately.)
7. **No duty step after the filing.** Sila estimates the duty before the filing; the customs system raises and collects
   it as part of its release. Nothing after the filing waits on the duty.

## 6. Decided (27 October)

1. **Everything outside the MVP is set aside,** switched off and kept for later: the agencies entirely, and everything
   after the filing (§1). No release until the core is consolidated.
2. **Sila's monitoring of suppliers** (sanctions and news) stays in the MVP. So does **the blockchain anchoring**, done
   towards the end, once everything else works: no transaction is paid for before then (staging connects no chain).
3. **The eBL between platforms** (DCSA) is decided once the core is consolidated.
4. **Now: Steps 7, 8 and 9,** each checked thoroughly and critically: every window of every core party, security and
   data, and the stack from an empty database. Everything has to work without a fault.

## 7. Progress (27 October)

### Step 7, every window of every core party: done

- **The live journeys** on the core build, each party in its own login: by air, eBL, eBL under a credit, meat, the
  exceptions, by road and the whole import with every party. All pass.
- **The crawl,** every page of every core party (Sila's reviewer; customs' head, officer and pre-arrival desk; the
  licensed broker and clerk; the importer and a colleague) and every request link, in English and Arabic on a laptop
  and a phone: 49 of 49, with no page, console or API error, no page scrolling sideways, no text cut. Each page's
  scripts and styles pinned by hash, so any inline code the build didn't pin would have shown as an error.
- **Read critically against the design rules,** screen by screen, and fixed:
  - the importer told nothing more is needed once approved only while the steps after the filing are off;
  - a reference in Arabic text kept whole on one line; a card's count kept apart from a name in Latin letters;
  - the filing package lists the checks to note, those that passed open on demand; the steps card no longer repeats
    its last step;
  - a link whose party owes nothing more after the declaration says so, instead of "no longer works";
  - the shipments list, the sent-and-received documents and Sila's audit log read in a few lines on a phone, instead
    of a table cut at the edge; the first tab of the shipments list is "Open"; a tab row shows the tab that is on;
  - customs' search box gets a hint that fits a phone; the integrity brief shows no problems in green;
  - the agencies are set aside on Sila's own screens too (its organisations, desks and audit log);
  - a credit its bank took up the documents under and released can't be amended (UCP 600: it is used).

### Step 8, security and data: done, no finding above low

- **Isolation, every command:** each command the walks give (every set of walks) is tried again by every company with
  no part in the file, and the commands no walk gives are tried by hand, each first by its own party. None goes
  through. What is set aside answers no one; a company's appointments and team are its own; another workspace's
  commands are refused before they run (`server/test/outsiders.test.ts`, `journeys-outsiders.test.ts`).
- **The agencies' desks are closed** while agencies are set aside: no seat offered, chosen, kept, reached by an API
  key or taken from an invitation (`server/test/api.test.ts`).
- **ZAP** signed in as Sila's reviewer, customs' head and officer, the licensed broker and clerk, and the importer, and
  signed out, on the pages and on what the API answers each of them: nothing above low (timestamps in the scripts).
- **Scripts and styles:** no `'unsafe-inline'` left in a page's policy; each page's header names its own hashes.
- **Uploads:** active content refused; every upload scanned by ClamAV in the stack, and production refuses to start
  without `CLAMAV` (an address, or `off` said outright, as Render's staging needs before its next deploy).
- **Sign-in:** Keycloak's password rules (12 characters, a blocklist), lockout after 10 failures, customs and Sila's
  staff signed out after 30 idle minutes; the second factor each person's to turn on (your call, kept). Only verified
  importers and brokers act.
- **The audit log** is append-only under its own database login; trade records, the log included, are kept five
  years after a file closes (`docs/compliance/isms/privacy.md`).
- **The backlog:** O1 and O4 were fixed on 25 October; O2 (link tokens kept readable for "Copy link") is low and stays.
- **Waiting outside the code:** an outside penetration tester; Kuwait hosting; a signing certificate for Sila's seal.

### Step 9, the core stack from an empty database: green

- **The A–Z scenario from an empty database,** every party in its own login on the production stack's parts (Keycloak,
  Postgres, the chain, the government sources' mirror). Run 1: 300 checks passed, 5 failed: the send step read the
  file's page before a busy server had drawn it and sent nothing, unseen (4 of them, the rest of that file following
  from it), and the dairy stage still expected PAFN's sampling on the importer's file, which is the agency's step at the
  border and set aside. Both fixed in the scenario; nothing in the product. Run 2: 309 of 309. Run 3, on the final build with the fixes
  below: 309 of 309.
- **Each party's work read critically on the cases,** against the research, the rules (UCP 600, URC 522, the GCC
  customs rules) and the MVP's scope. Fixed from it:
  - Sila's reviewer could verify a foreign supplier with its registry, signatory and account still to be checked,
    and its card then read "Verified" over them: what the rules haven't made is now checked by hand, with its issuer,
    as on every other application;
  - a closed agency desk still got notices from the files it was on, and its officers e-mails;
  - an unreviewed name likeness on a sanctions list marked the importer's own bank "On hold";
  - registering and opening an account now name Sila's terms and privacy policy before anything is collected.
- **The upgrade, rehearsed:** the live build made the data (its whole import with every party, the agencies seated and
  acting), then tonight's build opened every page of every core party on it, 49 of 49; an agency officer from before
  signs in to no seat (`RELEASE_2026-10-27.md`).
