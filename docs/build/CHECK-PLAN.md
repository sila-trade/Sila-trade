# What has to be checked for clients to run smoothly

30 October 2026. Every check a client's shipment depends on, how it is checked today, and what is missing. The goal: no
row without a check that runs where clients are (hosted, real PDFs, real e-mail, a phone in Arabic), and no window
without a person-level review.

## 1. Why defects still reach the owner

Sila's tests prove the rules agree with each other. They don't show what a person sees, and they don't run with what a
person brings.

| Layer | What it proves | What it can't see |
|---|---|---|
| Rules tests and walks (6,914; every configuration, every party's step at every step) | The order of steps, who is told what, who sees which document, the notices and e-mails in both languages, every planted defect caught and cleared | The rendered window. A button missing where a person looks for it. A design that is wrong but consistent, since the tests are written to it. Real documents. |
| Browser suites on a local stack (22 in CI; 7 more and the scenario runs outside it) | Real sign-in, clicks, uploads, links, signing, one path per suite | Values typed clean, never read from a PDF; the reader answered by a stand-in; local mail; outcomes checked in the data, not how the window reads |
| Crawl and layout check | No error and no overflow on any page | Whether the page makes sense |
| Check after a deploy | Health, scripts, admin pages, customs' preview | No shipment runs on hosted after a deploy |
| Text audit | Stale and banned words | Meaning |

The owner's eight points of 29 October fall into exactly these gaps: a leftover on another screen (1), an action missing
where a person looks (2), a design the tests were written to (3, 4), a form's columns nobody looked at (5), a test set
never run on hosted (7), a real PDF through the reader into a server limit (8).

## 2. The runs on hosted

Each run uses real PDFs printed for the run's companies. Every party works its own screens: the importer and the
brokerage signed in; the supplier, forwarder, line, agent and bank from the links Sila e-mails them. Each planted
defect is sent, flagged, then corrected. Every window is saved in English on a laptop, the key ones in Arabic on a
phone, and reviewed against §5.

A run passes when:
- the file reaches the declaration, and the bank's part ends where it is paid through a bank;
- each planted defect is flagged on the right documents, to the right parties, in words that say what differs and who corrects it, then cleared by the correction;
- every e-mail arrives and its link opens the right place, on another device, signed out;
- the reader's fields match the PDF, field by field, and the time to read is recorded;
- no page error, no failed call, no window failing §5.

### The runs

Chosen so that every value of every dimension (mode, transport document, payment, Incoterms group, goods, parties,
timing, defect, exit) appears at least once, with the riskiest pairs together.

| # | Run | Covers | Today |
|---|---|---|---|
| 1 | Routers by air, open account, CPT | Air waybill (pieces wrong, then right), CITRA type approval, handling agent's delivery order, broker requests a document, a suggestion | Pack 5 written, runs on this release |
| 2 | LED lamps by sea, letter of credit amended before shipment, CIF | Credit issued short, importer asks for the amendment, supplier accepts it; bill of lading (container check digit wrong, then right); bank's request for payment | Pack 6 written |
| 3 | Basmati rice by sea, documentary collection against acceptance, CFR | PAAF import permit, phytosanitary and health certificates; invoice total wrong, health certificate's batch wrong, bill of lading's weight wrong, each corrected; bill of exchange; bank presents, importer accepts, bank records the maturity | Pack 4 written |
| 4 | Credit refused at the bank, FOB, importer's forwarder | Discrepant presentation; importer waives, then a second refusal not waived; corrected set presented again; the forwarder books from its link | To write |
| 5 | eBL by sea, open account, supplier on Sila | eBL to order, endorsed, surrendered for the delivery order; an amendment; switched to paper | To write |
| 6 | Shared container (LCL), two suppliers, deposit and balance | Forwarder's house bill and delivery order; second supplier's invoice; 30% before shipment, balance against a copy of the bill | To write |
| 7 | Frozen meat by road from Saudi Arabia via Nuwaiseeb, DAP | GCC certificate of origin (duty-free), health certificate wanting twice, CMR, the land border | To write |
| 8 | Documents against payment financed by the bank, goods consigned to the bank | Trust receipt, then Murabaha; the bank's release for the goods | To write |
| 9 | The brokerage opens the file for a client new to Sila | Client invited by e-mail, registers, signs the appointment; a forwarder in Kuwait arranges the clearance | To write |
| 10 | Opened after arrival, originals not in | Shipping guarantee, delivery order against it, originals handed in; telex release on a second file | To write |
| 11 | Every exit, then every home checked | Supplier declines the order; broker declines; unsigned appointment withdrawn; file cancelled at three stages; file deleted; what each party's home, links and e-mails still show | To write |
| 12 | Arabic throughout on phones | Importer and broker work only in Arabic on a phone; Arabic PDFs (Kuwaiti papers, a GCC supplier's Arabic invoice) | To write |
| 13 | Documents as people really send them | Scanned bill of lading, phone photo of a certificate, multi-page invoice of 40 lines, password-protected PDF, an image, a Word file, a 20 MB file, the wrong document on a row | To write |
| 14 | Goods outside a sale | Samples of no commercial value; PAI exemption; goods returned after repair | To write |

## 3. Functions, by who uses them

"Today": **Rules** (rules tests and walks), **Local** (a browser suite on the local stack, named), **Hosted** (run on
hosted with real e-mail), **None**. The check to add is a hosted run (§2) unless the row says otherwise.

### Importer

| Function | Today | Check to add |
|---|---|---|
| Register, confirm the e-mail, give the papers, wait for verification | Local (empty, parties); Hosted (29 Oct) | Phone in Arabic; a paper rejected and given again |
| Colleagues: invite, make admin, remove, leave | Local (parties) | Run 9 |
| Appoint a broker (registered or invited by e-mail); renew; end; withdraw an unsigned one | Rules; Local (parties, choices); withdraw Rules only | Run 11 |
| Open a shipment: supplier new or known, goods by search, value, mode, Incoterms, payment, D/P or D/A, financing, transport document, post, broker, who clears | Local (choices, many); Hosted (owner) | Every option at least once across runs 1–14 |
| Correct details after opening | Local (choices) | Run 4 |
| Own documents (permits, approvals), add from the library, ask a document good to add, request a document, return one, release, remind, add as received outside Sila | Rules; Local (most); request a document Rules only | Runs 1, 3, 11 |
| The file's checks: what differs, who corrects | Rules; Local (defects) | Every run's planted defects |
| Goods and duty: the duty estimate, exemptions | Rules; Local (plant, exempt) | The estimate against a broker's own calculation on each run |
| The bank: name it, ask for the credit, check it, ask an amendment, take it; waive; mark paid or accepted; trust receipt; record the release of a bank not on Sila | Rules; Local (everyone, plant, defects-money, 3-desks) | Runs 2, 3, 4, 8 |
| Customs: consent before arrival, answer a question | Rules; Local (everyone-exceptions, 3-desks) | A customs officer's sign-in on hosted (to set up), asking one question on a run's file |
| Messages, notices, the daily e-mail | Rules; Local (reader, 2-rice) | Every run: each notice links to its place and clears when done |
| Cancel, delete, history, print | Rules; Local (everyone-exceptions) | Run 11 |
| Account: change e-mail, password reset, API keys, delete the account | Rules (change-email, account-deletion); Local (apikeys, live); password reset None | Password reset and e-mail change on hosted |
| Library, Suggestions, help | Rules; Suggestions None in the browser | Run 1; library searched by a broker on hosted |

### Supplier (link or account)

| Function | Today | Check to add |
|---|---|---|
| Open the link from the e-mail: another device, signed out, after a week | Local | Every run, from the mailbox |
| Read the order, accept or decline | Rules; Local (all suites) | Runs 1–3, 11 |
| Proforma, invoice (packages only where stated), packing list, certificate of origin, certificates, insurance, bill of exchange | Local with typed values | Every run, read from the PDF |
| Name its forwarder or line; hand documents to another company | Local (sharing, everyone-air) | Runs 4, 6 |
| Collection instruction; accept a credit's amendment; present to the bank; originals by courier | Local (plant, everyone) | Runs 2, 3, 8 |
| Correct a returned or flagged document | Local (defects) | Every run |
| Sign with the code Sila e-mails | Local; Hosted | Wrong code, expired code, sent again, code delayed |
| Finish sign-up from the link | Local (everyone-ebl) | Run 5 |

### Forwarder, line, agent at arrival

| Function | Today | Check to add |
|---|---|---|
| Bill of lading: paper, sea waybill; eBL draft, the shipper's check, issue, amendment, surrender | Local (everyone-ebl, ebl, 5b-platforms) | Runs 2, 3, 5 |
| House bill and house air waybill; CMR | Local (everyone, everyone-air, everyone-road) | Runs 6, 7 |
| Delivery order; against a shipping guarantee | Local (balance, plant) | Runs 1, 3, 10 |
| Several files from one line or agent; from an account | Rules | Runs 2 and 3 share the agent |

### Brokerage

| Function | Today | Check to add |
|---|---|---|
| Register, licence checked, licensed broker named | Local (parties); Hosted (29 Oct) | Phone in Arabic |
| Accept or decline an appointment; open a file for a client; invite a client | Local | Runs 9, 11 |
| Desk, client files, return a document, request a document | Local; request a document Rules only | Run 1 |
| Confirm the codes, prepare the declaration sheet, approve and sign (licensed), the filing package (WCO), record the filing in the customs system | Local (everyone, flows) | Every run: the sheet's figures against the documents by hand |

### Bank (link)

| Function | Today | Check to add |
|---|---|---|
| Take on a collection or issue a credit (its MT700 read), amend it | Local (plant, everyone, credit-draws) | Runs 2, 3 |
| Examine; comply or refuse with the discrepancies; accept a waiver | Local (defects-money, everyone-ebl-credit) | Run 4 |
| Originals received; request for payment or acceptance; record payment, acceptance and maturity; release; remit | Local | Runs 2, 3, 8 |
| Financing: decide it; trust receipt; Murabaha; release goods consigned to it; endorse an eBL | Local (sharing) | Runs 5, 8 |

### Customs (Sila for Customs) and Sila's team

| Function | Today | Check to add |
|---|---|---|
| Verify a document by its number (public page) | Local (live, 2-rice, 3-desks) | Every run: one document from each file checked on hosted |
| Pre-arrival review, questions, the check report, shipment look-up, monthly brief | Local (3-desks, 2-rice); Hosted read-only (the admin's preview of the desk after each deploy) | Each run's file on its post's desk, reviewed and asked a question by an officer's sign-in |
| Verification queue, screening alerts, remove a company, mail view, Suggestions tab, rules, regulation watcher | Local (empty, screening, regulation); Hosted (verification, mail view) | Suggestions tab on hosted (run 1) |

### Visitors

| Function | Today | Check to add |
|---|---|---|
| Home, solutions pages, legal pages, register, sign in, forgot password, contact | Rules (http-pages); crawl | Both languages, phone and laptop, on hosted |

## 4. Across every function

| Area | What to check | Today |
|---|---|---|
| E-mail reaching people | Every kind of e-mail arrives in the inbox, not spam, at Gmail, Outlook and a company domain; reads right in both languages; its link works | Hosted for Gmail test boxes only. Sila sends from a gmail.com address over Gmail's API: company filters distrust it, and it is capped near 500 a day (`LAUNCH.md` step 4) |
| Links | A forwarded link; two people at one company on one link; a link after the file is cancelled, the party removed, or the file declared | Rules; Local in part |
| Signing | The code: wrong, expired, resent, slow. A seat signing again at Keycloak: pop-up blocked on Safari and phones, session expired mid-signing | Local on Chromium only |
| The reader | Each document type: digital, scanned, photographed; English and Arabic; long fields; many lines; what it leaves blank; marked uncertain; the form usable when the reader is down | Measured once on real documents (task 487); hosted only through the owner's runs |
| Forms and limits | Every field: the same limit and format on the form and the server; a failed save says why; double click; back and refresh mid-form; Kuwait time on every date | Point 8 fixed the shared limits; the rest by Rules |
| Two people at once | Two parties on the same file; a window left open while another acts; acting on a stale window is refused with a clear message | Local (live: live updates between two) |
| Phones and Arabic | Every window at 390 px in Arabic: nothing clipped, numbers left to right, dialogs usable | Local (crawl, defects); hosted none |
| Browsers | Safari on iPhone and Mac, Chrome, Edge, Firefox | Chromium only |
| Speed on hosted | Hosted sleeps after 15 idle minutes on Render's free plan: the first person in waits about a minute, and reminders and timed jobs don't run while it sleeps | Phone first load measured locally (phone.cjs) |
| Hosted's data under a new build | Each release's migration on a copy of hosted's data first | Rehearsed for two releases, not each one |
| Numbers | Duty, CIF value, currencies, totals, the credit's tolerance, maturity dates: against a hand calculation | Rules |
| Printouts | Declaration sheet, bank set, filing package: equal to the documents | Rules; Local (flows) |
| Leftovers | After every decline, removal, withdrawal, cancel or delete: nothing left on any home, notice or link | Rules (walks, since today) |
| Security | One company never sees another's file; links and keys stop when they should; upload limits | Rules (isolation); security pass 27 Oct; the upload antivirus is built but not configured on hosted |

## 5. How each window is reviewed

Each saved window is read as the party who sees it, against these questions:

1. Does it lead with where things stand and the one thing to do now?
2. Is every action a person would look for here, where they would look for it?
3. Is the status shown once, finished work on one line, and nothing repeated from its heading?
4. Are the words the trade's own, in English and Arabic, and do they match what the documents say?
5. Is every figure, date and party right against the PDFs and the file?
6. Does the party see only what it should, and nothing it is owed missing?
7. On a phone in Arabic: nothing clipped or overlapping, numbers left to right, every dialog usable?
8. Does every button do what it says, and every link land where it says?
9. Are the empty, waiting and error states said plainly?
10. Is there nothing decorative, no badge that isn't a status, and no long text?

A window failing any of them goes into the run's defect list for the owner's review. Clear bugs are fixed; design
choices wait for the owner.

## 6. What changes in how Sila is tested

- After each deploy, one short shipment runs on hosted with real PDFs and real e-mail before the owner is told it's live.
- The fixed packs (runs 1–14) run on hosted in turn, each with its windows reviewed and its reader table kept.
- A test set is run on hosted before it is handed to anyone.
- Each defect the owner finds gets its test, and its kind becomes a check in the walks or the runs.
- Each run's defects go to `DEFECTS.md` with the run, the window and the fix or the decision.

## 7. For the owner to decide

1. E-mail on Sila's own domain with SPF, DKIM and DMARC: a client's or supplier's mail filter dropping a link stops the
   file. Needed before any real client.
2. An always-on server (any paid plan) so the first visitor doesn't wait and reminders fire on time.
3. The browsers and phones to support at launch; Safari on iPhone is the one most at risk (the signing pop-up).
4. The hosted sandbox's same-name test companies (three called "Sila Test Bank") cleared before clients see the lists.
5. A pilot: one real importer and one real brokerage run one live shipment alongside their usual way of working.
