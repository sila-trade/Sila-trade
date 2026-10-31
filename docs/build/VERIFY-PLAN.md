# Verifying Sila step by step: the plumbing

Asked for by the owner on 31 October 2026, with the release of that day: every feature, every step of every workflow and
every element on each step's screens, checked against what it must do, by a named method, with its evidence; nothing in
the product left off the list. The plan is about the plumbing (the owner, 31 October): that every act works end to end,
reaches the right parties and leaves the right data. Design and wording are not its subject: they are recorded only
where they stop a party from acting or would make it act wrongly, and otherwise left to the owner's own runs.

It continues `FINISH-PLAN.md` (its rules, severities and decisions stand) and `CHECK-PLAN.md` (the mechanics, and its
§5, the checks still to build, scheduled here as stage 3). Findings go on in `FINDINGS.md`, numbered from 63.

## 1. How the work runs

- **Inventory first.** Every item counted in §2 gets a row in `VERIFY-LEDGER.md` before its stage starts: what must hold
  and its source, the method, the evidence, the result. A gap is then an empty row, never something nobody thought of.
  A count that changes during the work is recounted at the stage's checkpoint.
- **What must hold comes from a source**: the law or instruction (cited), the trade's practice (UCP 600, URC 522, ISBP,
  Incoterms 2020, the carriers', banks' and agencies' own documents), or a recorded decision (`FINISH-PLAN.md`,
  `PRACTICE-REVIEW.md`, the ADRs; a later ADR replaces an earlier one). Never "what the code does".
- **Record, don't fix, during a stage.** Two exceptions, as before: what stops the review itself (the smallest fix, logged
  as such), and a problem on hosted that blocks the owner or a real shipment (it ships at once).
- **Severity:** **S1** a wrong rule, a compliance problem, a party blocked, a leak, data lost or wrong; **S2** a control
  missing or not working, a wrong figure, date or party shown, words that would make a party act wrongly; **S3**
  cosmetic, recorded and not fixed in this plan.
- **Evidence or it didn't happen:** the test's name and count, the walk's id, the live suite's line, the screenshot's
  path, the hosted file's number. Counts, never "all" or "every" without one.
- **Two views of every window**: English on a laptop (1280 wide) and Arabic on a phone (390 wide), checked for §8's
  working points; the other two views by machine.
- **At the end of each stage, a review**: the findings grouped by root cause with one proposed fix per group; the owner
  approves, defers or rejects each group; approved groups are fixed as one batch, each fix with a test that fails
  without it, through the gate (`scripts/check.sh --full`, the live suites the batch touches), then one release.
- **A checkpoint page per stage**: the counts, the findings by severity and cause, the questions only the owner answers,
  and three rows marked done, picked at random, for the owner to check.
- **Ask only what is the owner's.** Where the law, practice or a recorded decision answers, decide by it and say so.
- **No agents or workflows** (`CLAUDE.md`); state in files, committed as the work goes, read first after any break.
- **Pace measured**: the first hour of each stage is timed; the estimates in §16 are corrected from it.

## 2. Everything, counted

Counted from the code of the release commit. Each line is a set of rows in the ledger.

| Area | Count | Where it is |
|---|---|---|
| Pages | 82: public site and verification 20, sign-in, account and links 9, importer and exporter 12, broker 14, customs 9, Sila's admin 12; and the agencies' 6, out of this plan | `web/src/app/**/page.tsx` |
| Commands (every act a person or the server takes) | 177, each with its rule | `actions.ts` (`RAW`), `policy.ts` |
| Document types | 106, in 8 families | `library.ts` |
| Document rules | 20 in the catalogue (baseline 4, mode 6, origin 4, payment 4, terms 2) | `catalog.ts` `RULES` |
| Requirements by tariff line | 80, over the agencies' laws | `regulation/requirements.ts` |
| Checks on documents | 27, and the 5 proofs of a duty-free origin claim | `engine.ts` `runChecks`, `originClaim` |
| An agency's own checks | 12 (health certificate's match, dates and verification, halal, shelf life, the packing list, inspection report, G-mark, the measure…) | `agency.ts` |
| Customs signals | value against Kuwait's imports, anti-dumping, the checks customs sees, a body's ban, the supplier, approvals missing near arrival, short notice | `signals.ts` |
| Messages (notices and e-mails) | 401 rows | `server/test/spec/messages.json`, `MESSAGES.md` |
| The trade's steps | 21 on the spine (S1 to S21), 4 payment orders (P1 to P4) and samples, 8 transport ends | `TRADE-FLOWS.md` §2, §4, §5 |
| Orders Sila enforces | 23 | `workflow/flows.ts` |
| The importer's stages on a file | 11 (proforma, advance, credit, supplier, shipping, papers, arrival, approvals, declaration, balance, payment) | `process.ts` |
| Settings a file is opened on | 3 modes (and multimodal, bulk), 11 Incoterms rules, 5 payments (with D/P, D/A and 2 financings), 3 bill forms (and telex release, shipping guarantee), 7 posts, several invoices or suppliers, a shared container, opened late, the broker at 4 moments | `types.ts`, `catalog.ts` |
| Parties | 7 kinds of company, 5 workspaces, and request links for those without an account | `types.ts` |
| Server | 13 route modules, 59 tables, 41 migrations; the recurring jobs: the daily round (reminders, digests, the monthly brief), the outbox (e-mail, eBL transfers, the reader's queue), alerts, screening, diligence, prices, rates, country risk, the regulation watcher, the ledger's batches and anchoring, idle sessions | `server/src/main.ts` |
| Outside services | Keycloak, Gmail, storage, the virus scanner, the reader (model, OCR, rules), DCSA PINT eBL, the chain, GLEIF and VIES, the sanctions lists, the Central Bank's rates, UN Comtrade, the government sources | `server/src` |
| Tests today | 201 server test files; 30 live suites (22 in CI's release run); the generated walks | `server/test`, `web/tests/e2e-live` |
| Decisions | 30 ADRs, `PRACTICE-REVIEW.md`, `FINISH-PLAN.md` decisions | `docs/` |

Every one of the 177 commands is placed on at least one step of §4 in the ledger; a command on no step is a gap row,
and so is a step no command makes.

## 3. The step card: what every step is checked for

Every step of every workflow in §4 is checked for these fourteen things, in this order. A step's row in the ledger has
fourteen cells; an empty one is a gap.

1. **Who acts**, by the rule in `policy.ts`; everyone else refused with a reason they can act on.
2. **Before**: what must be true first; until then the step can't be taken and its party reads whom it waits on.
3. **The control**: on the window where the step says, in English and Arabic, and it does what it says.
4. **The form**: each field the document or act states and nothing else; what is required; limits and formats equal to
   the server's; what is adaptive (§5) says what follows from each choice.
5. **The reader**: from a real PDF, only what the document states; low confidence marked; never a value the form
   refuses; the sender confirms.
6. **The signature**: who signs, what is sealed, the version kept, the earlier one on the record.
7. **The checks** it triggers: pass, warn or fail, with the message, the documents named and who corrects.
8. **The checklist after**: what is added, dropped, re-owned or re-dated, and why, in the file's history.
9. **Who sees it**: each party's view; what each must not see (the never-sees rules).
10. **Who is told**: each notice and e-mail, its catalogue row, both languages, once, its link landing right.
11. **The next step** of every party on the file: its banner, its waiting line, nothing stale or repeated.
12. **The history**: one entry, the right actor and words.
13. **Undo**: return, correct, withdraw, decline, cancel or delete at this step; what the record keeps; where the file
    resumes.
14. **Time**: its due date, reminder and overdue state, the days counted in Kuwait across midnight.

## 4. The workflows, step by step

Each step below is a ledger row with its step card. **Commands** are the acts that make it.

### 4.1 Before any shipment

| # | Step | Commands | Must hold (source) |
|---|---|---|---|
| A1 | A company registers: its sign-in, its e-mail confirmed | `registerCompany`, `claimAccount` | One company per registration; the e-mail proves the address |
| A2 | Its papers: commercial registration, import licence, signatory, chamber membership, its broker's or agent's licence | `addPaper`, `renewPaper`, `papersToAccounts` | Each paper's own fields; expiry watched (Law 43/1964 for the licence) |
| A3 | Sila verifies it: the registry, who owns and signs, screening, due diligence | `decideVerification`, `screened`, `diligenced`, `giveKyb`, `kybCarried` | Nothing acted before verification but finishing registration (`BEFORE_VERIFIED`) |
| A4 | Its team: people, roles, the signatory, leaving, Sila adding a seat | `addMember`, `removeMember`, `setAccess`, `addPersonAt`, `renamePersonAt`, `removePersonAt` | Only a signatory signs; a person leaving loses access at once |
| A5 | The broker's appointment (the mandate), signed, renewed, ended, shared | `appointBroker`, `appointBrokerByEmail`, `acceptAppointment`, `declineAppointment`, `endMandate`, `setMandateSharing` | The broker declares in the importer's name only under its appointment (CCL Arts. 110–111) |
| A6 | Partners, a client invited by its broker, a supplier invited | `inviteOrg`, `inviteClient`, `inviteBroker`, `addOrg` | An invitee joins only from its own link |
| A7 | Settings: contact, customs code, e-mail change, digest, API keys, two-factor | `setContact`, `setCustomsCode`, `changeEmail`, `setOwnEmail`, `setDigest`, `changeAccount` | An e-mail change confirmed at the new address |
| A8 | Leaving Sila: an account closed, a company closed, deleted | `closeAccount`, `closeCompany`, `deleteAccountOf` | What its open files then do (CHECK-PLAN 2.14) |
| A9 | A supplier on a link: accepts the order, gives its company details and bank account, may make an account | `openedLink`, `answerOrder`, `giveKyb`, `claimAccount` | The link sees its own file only |
| A10 | Messages: to a company or a person, about a file or not; read, e-mailed | `sendMessage`, `readMessages`, `markRead` | Only the two people read a person's message |

### 4.2 The spine of an import

| # | Step (TRADE-FLOWS §2) | Commands | Documents |
|---|---|---|---|
| S1 | The goods' tariff lines, the new file and its checklist | `createShipment`, `confirmCodes`, `askOptional` | MANDATE |
| S2 | The order: sent, accepted or declined; corrected after | `askForOrder`, `answerOrder`, `correctDetails`, `declineRequest` | PO, CONTRACT, ORSP |
| S3 | The proforma invoice | `submitDocument` | PROFORMA |
| S4 | The payment's start: advance paid, credit opened, collection agreed (§4.3) | `confirmPayment`, `nameBank`, `confirmCredit`, `answerCollection` | SETTLE, LC, BANKADV |
| S5 | Booking the carriage: who books by the Incoterms rule, the forwarder or the line | `nameForwarder`, `askLine`, `setCarriage`, `nameSupplier` | BKRQ, BKCF, SI |
| S6 | The supplier's documents: invoice, packing list, certificate of origin, certificates by the goods; several invoices and suppliers; handed to a forwarder at origin (S6a) | `submitDocument`, `addInvoice`, `dropInvoice`, `handOver`, `takeBack`, `chooseSender` | INV, PL, COO, HEALTH, PHYTO, VET, HALAL, KTIR, GTEC, COA, SDS, … |
| S6b | The documents passed on to the broker, customs and the agencies: by the importer's release, or automatically as they come in | `releaseDocuments`, `setDistribution`, `setShared`, `passOn`, `requestItems` | Each to the parties that use it, never one it mustn't see |
| S7 | Export clearance at origin | `submitDocument` | EXPORTDECL |
| S8–S9 | Shipping instructions, the draft bill checked by the shipper, the bill issued; eBL issued, endorsed, transferred; bulk's charter party bill; multimodal | `startBl`, `saveBl`, `sendBlForCheck`, `answerBl`, `issueBl`, `endorseEbl`, `transferEbl`, `attachEbl`, `eblIssuedByCarrier` | BL, EBL, HBL, FBL, SWB, AWB, HAWB, CMR, BIMCO |
| S10 | Insurance where the terms put it on the seller | `submitDocument` | INSCERT, INSPOL |
| S11 | The documents travel: courier, the banks, telex release | `sendOriginals`, `receiveBills`, `makeBankSet`, `presentBankSet`, `releaseByTelex`, `sendSetOriginals`, `receiveOriginals` | TELEX, BOE |
| S12 | Arrival and the manifest | `updateDates` | ARRIVAL, MANIFEST |
| S13 | The delivery order: against an original, the eBL surrendered, a guarantee, a telex release | `surrenderEbl`, `answerSurrender`, `recordGuarantee`, `returnGuarantee`, `submitDocument` | DO, GUARANTEE |
| S14 | The declaration: the broker prepares it from the documents, approves it, files it in the customs system and records its number | `prepareDeclaration`, `approveDeclaration`, `recordFiled`, `recordPackagePdf`, `recordAfterFiling` | DECL, the sheet, the filing package, the WCO dataset |
| S15 | The agencies: their approvals by the goods' lines | `planAgency`, `viewAgencyFile`, `markAgencyChecked`, `recordOutcome` | PAFN, PAI (KUCAS), MOH, PAAF releases |
| S16 | Duty, exemptions | `recordDutyExempt`, `recordIndustry`, `recordExemption`, `setIndustry` | DUTY |
| S17–S18 | Customs before arrival and at release: review, questions, documents asked, the release | `viewPack`, `markReviewed`, `askQuestion`, `askDocuments`, `answerQuestion`, `replyQuestion`, `releaseGoods` | RELEASE, CHECKREP |
| S19–S21 | Out of the port: gate, a hold on disposal, the container back | (outside Sila; what Sila shows) | GATE, NODISPOSE |
| S22 | The file closes: balance paid, the bank's part ended, archived; or cancelled, deleted | `confirmBalance`, `cancelShipment`, `deleteShipment`, `clearFiles` | REMIT |

### 4.3 Each payment, in its order (TRADE-FLOWS §4)

| # | Payment | The steps to walk, each with its card |
|---|---|---|
| P1 | Advance, whole or a deposit and the balance | Proforma, the transfer checked against it (`transfer`), the seller ships on funds received, the balance against a copy of the bill |
| P2 | Open account | Nothing before shipment; documents straight to the buyer; payment outside Sila |
| P3 | Collection, D/P and D/A (URC 522) | The collecting bank named and agreeing, the seller's instruction, the documents presented in the seller's name, paid or accepted, released, the proceeds remitted; refused, unpaid at maturity, returned, released to another party; financed by trust receipt or Murabaha |
| P4 | Letter of credit (UCP 600, ISBP 821) | Applied for, issued, advised, amended (asked, accepted, declined), the documents presented, examined, complying or discrepant, waived or refused, re-presented, honoured, the bill endorsed; cancelled; one credit drawn over several files |
| P5 | Samples, no commercial value | The no-commercial-value invoice; no payment step |

### 4.4 Each transport document's end (TRADE-FLOWS §5)

Paper order bill (originals by courier or through the banks); sea waybill (no originals); eBL (endorsed, surrendered,
amended, switched to paper, sent to or from another platform under DCSA PINT, every refusal reason); telex release;
shipping guarantee (issued, returned); air waybill (and house); road consignment note through a GCC border; multimodal
bill by sea then road; charter party bill for bulk, with the seller's weight certificate.

### 4.5 The wrong turns

Every turn in `DEFECTS.md` and the walks' turns, each with its card: a document flawed, returned and corrected (every
type, every sender: supplier, forwarder, line, agent, bank, importer, broker); a document asked and withdrawn; the order
declined; the broker declining, replaced, its draft left; a party named wrongly, suspended, removed, leaving mid-file;
a credit short and amended; a collection refused; a draft dishonoured; a body's ban on the goods and its lifting; a
prohibited line refused at opening; a barred origin; a certificate lapsed; the file corrected after opening, field by
field and stage by stage (CHECK-PLAN 2.13); cancelled at each stage; deleted; opened late (after shipment, after
arrival, originals not in).

### 4.6 Customs

The desk's arrivals (by post, by notice given), the pack (review, documents, goods and value, checks, questions,
history), signals and their ranks, look up and verify (a document by its number, a shipment), heads-up notices, the
monthly integrity brief, the officers and the post's settings, the library. Decisions stay in MicroClear: Sila records
them with their reference and never shows itself granting (`CLAUDE.md`). The agencies' own screens are out of this
plan (the owner, 31 October); what the agencies' rules ask of a file (§2's requirements and agency checks) is in.

### 4.7 Sila's admin

Verifications, reviews of what the reader read, organisations (add, edit, suspend, remove, a person at a company), the
document rules (add, turn off, publish) and their effect on running files, the regulation watcher's changes (decide,
publish a ban, lift it), monitoring and health, the audit log, help and suggestions, desks, alerts.

## 5. The adaptive rules, case by case

The documents a file asks for change with what the documents say. Each case below is a row whose expected checklist is
written from the source first, then compared with the rules (unit test), a walk and the screens of every party.
The invoice, the packing list and the certificate of origin under Customs Instruction 43/2024 are the first such table:

| Case | Expected |
|---|---|
| Goods of GCC origin | GCC certificate of origin asked (CCL Art. 25; the GCC rules of origin) |
| Goods of Arab origin | Arab certificate of origin asked (GAFTA rules of origin) |
| Other origin, invoice certifying the origin | No certificate of origin |
| Other origin, invoice not certifying it (box unticked) | Certificate of origin asked of that invoice's supplier, with the reason; off while unsent once a corrected invoice certifies it |
| An invoice sent before the box existed | Nothing asked or dropped |
| Animals and their products from outside the GCC | PAAF's certificate, attested by the Kuwaiti embassy |
| A credit calling for a certificate or a packing list | Asked of the seller as the credit's |
| The importer asks for one | Asked; nothing automatic added beside it |
| Goods an anti-dumping measure covers, from a named country | A certificate naming the producer good to add, for its own rate |
| Invoice giving each line's packages and gross and net weight | No packing list; the sheet takes them from the invoice |
| Invoice without them | Packing list asked; back, with the reason, if a corrected invoice drops them |
| Food; an invoice shipped in parts; a credit calling for it | Packing list stays |
| Bulk on a chartered vessel | The seller's weight certificate instead of the packing list |
| A second invoice, a second supplier | Its own packing list and, where it doesn't certify the origin, its own certificate, asked of its sender |
| The carriage or origin changed after opening | Nothing the invoice stands for comes back |
| A rule turned off and on | Nothing the invoice stands for comes back, and no trace in the history |

The same treatment, a table each: the terms (`reterms`: the freight invoice under E and F terms), the payment
(`repay`: the credit's and the collection's papers), the carriage (`recarry`), the goods' lines (`retariff`: the
agencies' approvals), the credit's own calls (`applyCredit`), and the rules' release onto running files
(`publishRules`).

## 6. The configurations

Every pair of settings walked, and the triples where risk sits (payment × transport document × who books), as the
walks do today; the rest named in `COVERAGE.md`. Added here: several suppliers under a collection; a shared container
under a credit; two invoices in two currencies; a credit over several files with a correction on one; the broker chosen
at each of its four moments under each payment. Each configuration also once on screen, every party, both views.

## 7. Every document type

For each of the 106: its name in English and Arabic as practice uses it; its form against the document's published
standard, field by field (no real specimens, the owner, 31 October): the UN Layout Key and the GCC's own forms for the
invoice and the certificates of origin, IATA's air waybill, the CMR Convention's Art. 6 for the road consignment note,
DCSA's data model and the carriers' published bills for the bill of lading and the eBL, UCP 600 and ISBP 821 for what
a credit's documents show, each agency's own form where it publishes one; the reader's fields on the run packs' printed
documents (digital, scanned, photographed; English and Arabic); the checks it feeds;
who issues, sends, sees and may return it; its guide sheet and library entry; its due date. The types Sila asks for on a
file first (invoice, packing list, certificate of origin, the transport documents, the delivery order, the health,
phytosanitary, inspection and conformity certificates, the credit), then the rest.

## 8. Every window works

Each of the 82 pages, as each party that sees it, at each state the walks reach (sampled: before, during, after each
stage of §4), in both views, for these working points:

1. It loads for every party that may open it, and refuses everyone else.
2. The step the party is told to take has its control there, and pressing it moves the file as the rules say.
3. Every button does what it says; every link lands where it says; every form submits or says why not.
4. Every figure, date and party shown is right against the documents and the file.
5. The party sees only what it should, and nothing it is owed is missing.
6. A refused act, a slow server or another party acting first is said, and the page recovers.
7. On a phone in Arabic every control can be reached and every dialog used.

And by machine on every page in four views: no console error, no overflow, no control without a name. How the page
reads (order, wording, emphasis) is the owner's, from the owner's own runs.

## 9. Every message

Each of the 401 rows: the act that sends it, to whom, both languages, once, its e-mail's template, the link landing on
the right window for its reader, and cleared or still true when its matter is done (CHECK-PLAN 2.8).

## 10. Time

The clock run: a file's whole life with the clock moved day by day through the server's daily round; every due date,
reminder, overdue mark, the credit's expiry and last day to present, a draft's maturity, a post's notice period, the
daily digest and the monthly brief fire on their day, once, and stop when the matter is done; across Kuwait's midnight.

## 11. Figures

Twenty files calculated by hand (each payment, Incoterms group, currency other than the file's, an exemption, duty paid
at the first GCC entry, DDP, a credit's tolerance, partial drawings, deposit and balance), compared figure by figure
with the declaration sheet, the WCO dataset, the customs value card and the bank's printed set; the Central Bank's rate
of the right day; KWD to three decimals.

## 12. Accounts, security and privacy

Sign-in through Keycloak, two-factor, sessions and their end, rate limits, signing (what is sealed, by whom), API keys
and their scope, a link's token (its file only, its expiry), roles inside a company, the never-sees rules at the server
(the projection), encryption at rest of documents and links, the audit log and the ledger anchored to the chain,
screening and due diligence, deletion and what it keeps, the security headers and the CSP.

## 13. The services Sila depends on

For each service in §2: working, slow, failing and back. E-mail kept and sent later; storage full; the scanner down (a
file refused until scanned); the reader failing (the sender types); the eBL partner refusing or unreachable; the rates,
prices and sources stale (never erased, the admin alerted); Keycloak down. The upgrade rehearsal: hosted's data under
the new build, every page.

## 14. The public website

Every page loads in both languages and four views without an error; every link and form works (contact, sign-up,
sign-in, the document verification by number). Its copy is the owner's.

## 15. On hosted

- **The runs with real PDFs** (CHECK-PLAN §3, 14 runs), each with its run pack: real documents printed for its
  companies, each planted defect sent and then corrected, every window saved in both views. Runs 1 to 3 and the Shsh
  and Vas packs exist; runs 4 to 14 are written in stage 6.
- **After each deploy**: the hosted check, e-mail to the owner's test mailboxes, the monitoring page.
- **The owner's run**: findings through the log.

## 16. The stages

| Stage | What | Output | Estimate |
|---|---|---|---|
| 0 | The release of 31 October deployed and checked on hosted; the ledger built from §2 (every row, no results) | `VERIFY-LEDGER.md` | half a day |
| 1 | Sources: what must hold, for every row, from the law, practice or a decision; questions for the owner where none answers | The ledger's first column; checkpoint | 1 day |
| 2 | The rules and figures: §5's tables, the checks, the requirements, the signals, §11's twenty files | Findings; checkpoint; fix batch | 1 day |
| 3 | The checks still to build (CHECK-PLAN §5): the walk turns for the 15 checks and 5 proofs not planted, the 12 commands outside the walks, the step's control pressed on the window, the refused act on a stale window, every form field against the server's schema, the clock run, the reader's corpus, the pairs, the corrections by field and stage, the library against the checklist | Tests; findings; checkpoint | 2 to 3 days |
| 4 | The step cards: §4's steps through their fourteen points, each payment, transport end and wrong turn | Findings; checkpoint; fix batch | 2 days |
| 5 | Every window works (§8), every message (§9), every document type (§7), the website (§14) | Shots; findings; checkpoint; fix batch | 2 days |
| 6 | Security, services and the upgrade rehearsal (§12, §13); runs 4 to 14 written | Findings; fix batch; one release | 1 day |
| 7 | On hosted: the runs with real PDFs, then the owner's run (§15) | Findings through the log | the owner's pace |

## 17. Not in this plan

Design and wording choices (how a page reads, its order, its emphasis): the owner's, from the owner's own runs, unless one stops a
party or misleads it (then S2 here). New features. The parking lot's improvements.

## 18. For the owner

1. Carried from `CHECK-PLAN.md`: a changed order after the supplier accepted it, back to the supplier to accept again or
   standing with a notice (explained to the owner, 31 October); `resolveReview` (the retired demo's) to be removed.

Decided, 31 October: the agencies' screens are out of this plan; no real specimens, so §7 compares each form with its
document's published standard.
