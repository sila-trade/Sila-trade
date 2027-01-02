# A to Z audit on Test: every step, what Sila does now against what it should do

**Run 3 (2 January 2027).** The same audit again, on Test at 0f75ba5e (batch DDD). Changed since run 2: the owner's
answers to run 2 (`docs/build/AZ2-WORKPLAN.md`, parts 1 to 11, on Test since batch CCC) and batch DDD:
- **The supplier named without its e-mail** (the owner, 1 and 2 January): a branch of every file, not a workflow of its
  own. Whoever opens the file (the importer, or a broker for its client) names the supplier and leaves its e-mail out;
  nothing is sent to the supplier, no order or proforma is waited for, and the opener sends every document itself, the
  supplier's own among them. This now works under every payment: open account, advance, letter of credit and
  documentary collection (D/P, D/A). Paid through the banks, the seller presents to them in their own systems: the
  importer records its bank's release from the bank's notice, under the bank's reference, and that record ends the
  bank steps on the file (goods consigned to the bank included). The D/A draft stays with the banks, so it is optional
  on such a file. Two things stay refused, because they ask the supplier to act on Sila: an eBL issued to it in Sila's
  register (eBL is off anyway), and the clearance left to the supplier (the opener names the broker itself).
- **The sender's statement by whose document it is.** Signing a document the sender issued: "I certify that what this
  document states is accurate." Signing one another issued (the supplier's invoice sent by the broker, a bank's letter,
  an authority's certificate): "To the best of my knowledge, what this document states is accurate." Nobody on Sila
  decides anything: they exchange documents that already stand, as they would by any other channel.
- **The bank's notice of the importer's record** goes only to a bank working on Sila, which is asked to confirm it; a
  bank working in its own system is sent nothing.

Check the new branch first (stage F rows 23 to 25, below), then the rest as in run 2. Run 2's findings the owner
answered are fixed on Test: each workstream re-checks those in its area (holds, or reopens with `Reopens: t?-NN`).
Run 2's registers went with its machine: each workstream audits its area fresh. The owner's computer isn't connected,
so what only answers from Kuwait (customs' HS search, Kuwait Al-Youm) is listed under "Not covered" with what it would
have checked. The lead reviews every finding against the owner's decisions (`docs/audit/OWNER-DECISIONS.md` and the
decisions in `docs/build/AZ2-WORKPLAN.md`) before anything is fixed: report what you see, and the rule you judge it by.

**Run 3 is four workstreams, not nine** (the owner, 2 January: every new change in it, fewer agents). They take
the eight areas below as follows, and the lead reproduces every blocking and major finding itself (no verifier agent):
- **w1, joining, brokers, clients and money** (t1 and t2: stages A to E and G). New here: a broker's file for a client,
  the supplier named with its e-mail and without it; the statement the broker signs for the client's and the
  supplier's documents.
- **w2, importer files outside the banks** (t3: stage F rows 1, 9, 12, 13, 17, 22, 23, 25). The new branch first: rows
  23 and 25; then a supplier named with its e-mail whose documents the importer sends for it anyway; the statement on
  every document sent (own and another's).
- **w3, the banks** (t4: rows 3, 4, 10, 15, 16, 21, 24). Row 24 first, under a letter of credit, D/P and D/A: the
  importer records the release from the bank's notice; what ends, what the bank is told (only a bank on Sila, asked to
  confirm); the D/A draft optional. Then the rest of t4 with a bank on Sila and one by link. From t8, only the clock
  items on banks (D/A maturity, a credit's expiry) where Test's screens show them.
- **w4, other modes, customs, agencies, access and Arabic** (t5, and t7 items 1, 3 and 9 for the files w4 opens: what
  customs and each desk see). One of its files has the supplier named without its e-mail, read from customs' and a
  desk's side. Its Arabic pass covers the new sentences (the two statements, the release record, the notices).
Not run this time, because nothing they check changed since run 2 (name them under "Not covered"): t6 (the legal
database), t7 items 2 and 4 to 8 (the values, anti-dumping, bans, price flags, the sheet against MicroClear's), t8
(volume, mail at size, Production settings). Each workstream works alone, at most 60 e-mails, screenshots only for
findings, and hands back `audit-az3/<ws>.md` in the format at the end. Stage F rows a workstream can't reach in time are
listed under "Not covered", never skipped silently.

The owner (21 December 2026): "Everything from registration to approvals, everything A-Z. Auditing of what's now vs what
it should be at every step", with real e-mails. Built on the Kuwait readiness prompt (AUDIT-PROMPT-READINESS-KW.md), run
on Test instead of the local copy, every party with its own real inbox.

## The job
Go through Sila as real Kuwaiti companies and their counterparties would, from the first visit to customs release and
closing the file, every party, every window, every e-mail, by hand in a browser. At every step write down two things:
**what Sila does now** (what the screen shows, who acts, what is asked, what each party is told and mailed) and **what it
should do** (by Kuwaiti law and customs practice, the GCC Common Customs Law, UCP 600, URC 522, ISBP, Incoterms 2020,
the carriers' and agencies' own rules, and Sila's own rules in CLAUDE.md). A step where the two agree is a pass, noted
in one line. A step where they differ is a finding.

Scope: import into Kuwait up to the declaration recorded as filed, the importer's release mark, the delivery order and
closing the file. The chain after filing in customs' own system (channel, examination, duty payment, gate pass, the
agencies' release) is switched off: don't log it as missing. The agencies' desks are a view-only preview.

Rules of the run:
- No design or workflow changes. A finding that would change a step, a screen's structure or who does what is a short
  proposal for the owner.
- Bugs, wording (English and Arabic), wrong names, broken plumbing: logged; the lead fixes them at the root.
- Every check is a fixed rule on codes and confirmed fields; the reader only reads uploads into fields
  (research/21_AI_SCOPE.md). Note what it misreads and correct it as the sender would.
- Don't stop at a blocker: log it, work around it if a real company could, else go on with the next step.
- **The law only at its source, in the version in force.** Kuwait and the GCC: the GCC Common Customs Law and its rules
  of implementation; Kuwait's customs instructions and circulars; the agencies' resolutions (PAFN, PAI and KUCAS, PAAF,
  MOH, MOCI, EPA, CITRA); the Commercial Law (68/1980), the Civil Code, the Maritime Commercial Law; the Electronic
  Transactions Law (20/2014). The trade's rules: Incoterms 2020, UCP 600, ISBP 821, eUCP 2.1, URC 522, Hague-Visby,
  IATA and CMR practice, DCSA. Sila's corpus (`web/public/law/*.json`) says whether its copy is official; a "should be"
  resting on an unofficial copy says so, and one whose source isn't found is marked "uncertain".
- **One finding, one defect.** Two causes are two findings; one cause seen in several places is one finding naming
  every place. Name the rule beneath it (the function or check whose answer is wrong), not only the symptom.

## The plan (the owner's answers of 21 December, and how the run is ordered)

**What changed after the gap check.** The owner is in Kuwait and wants the audit itself to do what was left to people,
gaps surfaced as well as bugs:
- Gaps count. Besides bugs, every workstream lists **gaps**: what a Kuwaiti import needs that Sila doesn't have or
  doesn't hold (a document, a rule, a law text, a tariff line, an agency's test, a screen a party needs). A gap is its
  own kind of finding (`kind: gap`), with what practice needs and where Sila falls short.
- The whole tariff, not a sample: all 13,467 lines against Kuwait Customs' own HS search (customs.gov.kw/HSCode). The
  search answers only from Kuwait, and refuses this cloud machine ("not allowed to view due to security reasons"), so
  it is read from the owner's computer in Kuwait (Remote Control), with `scripts/tariff/kgac-search.py`'s capture
  extended to every chapter and page. The same computer reads Kuwait Al-Youm (the Gazette) and the other sites that
  answer only from Kuwait.
- The law texts Sila lacks are searched for and added. For each of the 56 instruments the rules cite with no text in
  Sila, and each of the 43 Sila holds from an unofficial copy, t6 finds the official text (the Gazette, the body's own
  site, the GCC Secretariat, the UN), and the lead adds it to the library (`web/public/law/`) with its source, the day
  read and its checksum. What can't be found is listed as a gap.
- All six agency desks on Test. The desks exist in the code for PAFN, PAI, PAAF, MOH, EPA and CITRA; Test's data has only
  PAFN and PAI as companies with officers. Before the run, Sila's admin opens PAAF, MOH, EPA and CITRA on Test
  (admin/organisations) with an officer each, so every desk is checked on Test.
- Price flags fire for customs only (settled: not a defect that the importer and broker don't see them). The tests each
  agency's law sets for the goods are shown to that agency and to customs: a desk or customs view missing a test the law
  sets is a finding.
- Volume on Test, within what Test's servers carry: one volume brokerage and one volume importer with `.example`
  addresses (Sila sends them no e-mail), built through the API at a steady pace; sizes stepped up (50, 100, 200 files;
  invoices of 500, 1,000, 2,000 lines; threads of 200, 500 messages) and stopped at the step where Test slows (a page
  over 3 seconds, errors) or at the largest step; run outside the owner's working hours (Kuwait time), never while
  others use Test. Bigger sizes, the clock and Production's settings on the local copy.
- Brokers' practice and the Arabic are the audit's own job: t7 compares Sila's declaration sheet with MicroClear's
  declaration as customs publishes it (its guides and forms) and with any real declaration the owner provides; every
  workstream reads its screens and mails in Arabic as a Kuwaiti trade reader would, and t5 makes one full Arabic pass
  over every screen family at phone width.

**Order of the run.**
1. **The lead prepares** (before any agent): the owner's computer connected for the Kuwait-only sites; PAAF, MOH, EPA
   and CITRA opened on Test with officers; a fresh pack set per workstream; the local copy up (t8's second server on
   its own database); the inbox helper; the run's start noted (Test's commit, the time).
2. **Reading first:** t6 (the legal database) starts alone, because its tables feed t7. Its tariff pass on the owner's
   computer runs in the background through the rest.
3. **On Test, five at a time:** t1 to t5 (the flows), then t7 (goods by goods and the values) once t6's expected tables
   are out.
   **How the tests are shown to customs and the agencies (t7, first of its jobs; the owner: "now it's completely non
   user friendly").** For a sample file per desk, screenshot exactly what the officer sees today: the desk's file page,
   its details panel, customs' view at the post, in English and Arabic, desktop and phone. Judge it as an officer at a
   busy post would: can they tell in ten seconds which goods need which test, what to sample and how much, what must be
   in before release, and what the law is (on demand, not in the way)? Then write the screen as it should be, in the
   design rules of CLAUDE.md (where things stand and the one thing to do first; one line per goods line with its tests;
   the trade's own test names; standards and articles behind a click; finished items collapsed), as a short spec with a
   drawn mock-up per desk and for customs, from the same data (`regulation/tests.ts`, `conformity.ts`). It goes to the
   owner as the first proposal of the run; the lead builds it once the owner says yes. Never more than five agents on Test at once (Test's server, the Gmail budget of about 500 e-mails a day).
4. **Volume:** t8 on Test at a quiet hour, within the steps above, then on the local copy.
5. **The verifier** reproduces every blocking and major finding; the lead fixes what needs no decision, re-runs the
   affected steps, and writes one report: each area of SHIP-READY.md ready or not, the bugs, the gaps, the owner's
   decisions, and what wasn't covered.

**Comments and risks.**
- Test is shared with the owner's demos: the audit's companies carry their workstream prefix and are listed at the end
  for the owner to keep or remove; nobody changes the demo companies.
- The Gmail account sending Test's mail carries about 500 a day; if mail stops for everyone the run goes on with the
  screens and the lead notes it.
- The tariff capture from the owner's computer is the long pole: thousands of searches, paced so customs' site isn't
  strained.
- A finding that needs a design or workflow change is a proposal, never built; last night's open majors (partial
  shipments, a credit held on Sila's check) are re-confirmed and wait for the owner.

## Settled: not defects
- Test's practice mode (the demo sign-in, one tester acting through any party's link, Sila's staff reading every
  e-mail, Sila Test Bank in the bank list) is on purpose. The demo companies and their files belong to the owner's
  demos: don't change them, never "clear all files", and use the demo account's staff seat only to verify your own
  companies.
- The chain after filing in customs' own system and the agencies' decisions are outside Sila: Sila records no agency's
  decision (the owner, 11 December); the agencies' desks are a view-only preview, and see only files shared with customs.
- Price flags show to customs only; the importer and broker don't see them (the owner, 21 December).
- The owner's decisions of 21 December: anyone on a company's team signs for it; only the company's admin changes its
  customs code, AEO and industrial exemption certificates; no top-up before Sila verifies the company; for a client off
  Sila the broker chooses, file by file, whether customs sees it before arrival; the bank releases goods returned to the
  seller as it does now (no new step); the file fee's no-refund rule lives in the terms, not on screens; the hosting
  claim stays; the Gmail contact is changed later. A step that does something other than these decisions is a finding.
- What can't run on Test, because its clock can't move: D/A maturity, papers running out after a year, a credit's
  expiry passing, the monthly brief, reminders more than a few hours away. Note what the screens say about those days;
  t8 checks them on the local copy, with the "link used by someone else" check.

## Earlier findings: check they hold on Test
Last night's audit (`docs/build/AUDIT-KW-2026-12-21.md`, the registers in `docs/build/audit-kw/`) fixed about 40
findings, now on Test. Each workstream re-checks the fixed ones in its area: holds (one line: what you did and saw) or
reopens (a finding with `Reopens: ws?-NN`). The ones it lists as open stay open: confirm them only if you meet them.

## Where
- **Test** only: https://sila-iyj8.onrender.com, its sign-in at https://sila-signin.onrender.com. SANDBOX is on (test
  data; Sila's test bank listed; a tester may act through another party's link) and PAYMENTS=tap with Tap's sandbox key
  (3 free files, then KWD 10.000 each, paid on Tap's own card page with Tap's published test cards). Note the commit `/api/health` reports at start.
- **Never Production** (sila-trading.com, sila-production.onrender.com). Don't deploy, change settings or write to any
  database. Don't call `/api/test/*` routes on Test.
- Real browser: Playwright (installed; `require('playwright')`, `chromium.launch()`), one browser context per party, so
  each party is its own person. Desktop 1360 px; key screens also at 390 px and in Arabic.

## Real inboxes
- `node /tmp/claude-0/s/947390211694/scratchpad/rig/inbox.cjs`:
  `new <name>` makes a real mailbox (`addr <name>` prints it again) (maildrop.cc; public to anyone who knows its name, so each carries a random suffix; it keeps about 10 mails a box, so read them as they come) and prints its address; `list <name>`; `read <name> <id>` prints the
  text and every link; `wait <name> <subject-regex> [seconds]` waits for the next matching mail. Name inboxes with your
  workstream prefix (e.g. `t1-importer`, `t3-supplier`). Never use a real company's address, and never `.example`
  addresses here (Sila doesn't send to those).
- Sila caps mail to one address at 30 an hour, and Test sends through a Gmail account (about 500 a day for everyone):
  one inbox per party, no loops that resend. Budget about 80 e-mails per workstream: where a step would send many, check
  a few and note the rest; if mail stops arriving for everyone, tell the lead and go on with the screens.

## Signing in
- New companies: register on Test with your real inbox, as a real company would (the confirmation mail, the password).
  Passwords: make your own strong ones and keep them in your folder, never in the register.
- Sila's side (verifying a registration, a bank's account): the shared demo account's staff seat. Reuse the saved
  session through `/tmp/claude-0/s/947390211694/scratchpad/rig/test-session.cjs` (`testPage("<seat name>")`): the account allows a few sign-ins an hour; never
  sign in as demo again yourself if the saved session works. Only verify companies your own workstream registered.
- Off-Sila parties (supplier, forwarder, line's agent, collecting/issuing bank, inspection company) act only from the
  links in their own inbox's mails.

## Documents
The packs in `scripts/packs` (each has "00 What to select.pdf"); they print fixed buyers. Register under the cast the
pack prints, or make a pack for your company with `scripts/packs/kit.cjs` / `web/tests/e2e-live/scenario/cast.cjs`, or
note the consignee flags Sila rightly raises. Dates in old packs may have passed: make fresh ones where a credit or
certificate has expired.

## Before the run (the lead)
- Each workstream makes its own fresh packs first (`scripts/packs/kit.cjs`): its own company names, CRs and licences,
  and dates that haven't passed, so nothing collides with the companies already on Test (Humoud, Nour, Vas) and no
  credit has expired.
- PAAF, MOH, EPA and CITRA opened on Test (t7's first job, as Sila's admin through the demo account's staff seat:
  admin/organisations, "Add a government agency", then an officer each with a real inbox), so all six desks are on
  Test.
- The owner's computer connected (Remote Control) for customs' HS search and the Gazette, which answer only from Kuwait.
- The local copy up for t8: the second server on :8095 with `sila_load_test`, never `sila_manual`.
- After the run: the audit's companies on Test listed, for the owner to keep or remove.

## What the owner still decides
What is switched on at launch (the eBL, live payments, the agency desks), and the open findings that need a design or
workflow decision.

## What to ask at every step (besides now against should be)
1. Does it work at all, and does the server allow what the screen offers (and refuse what it doesn't)?
2. Does it lead with where things stand and the one thing to do now, for this party?
3. Is the right party acting, in the right order? Is a decision left with the body that owns it (customs, the agency,
   the bank, the carrier), recorded with that body's reference, never shown as Sila's or the user's?
4. Is the same thing named the same way everywhere (the file, its documents, the parties, the steps, the mails)?
5. Does it ask for, and show, what Kuwaiti law and practice need: the commercial registration (CR) and its number as
   printed, the import licence, the authorised signatory and their authority, the customs broker's licence from the
   General Administration of Customs, the civil ID where a person is named, the KWD amounts in fils (three decimals),
   the tariff's 12-digit codes, the ports and border posts (Shuwaikh, Shuaiba, Doha, Kuwait International Airport,
   Nuwaiseeb, Abdali, Salmi), the agencies' own permits (PAFN, PAAF, PAI/KUCAS, MOH, EPA, CITRA)?
6. Are names the trade's own (GCC Common Customs Law, Kuwait customs, UCP 600, URC 522, ISBP, Incoterms 2020, the
   carriers' and agencies' own documents), in English and in Arabic, never coined phrases? Does it promise anything the
   product doesn't do? Never "Kuwait-only" framing on the brand, never market strategy on the public site.
7. Is the Arabic Arabic as Kuwaiti practice writes it: no English left in it, no broken plural or gender agreement, no
   text from another case (a reefer clause on cookware, a credit's words on an open account)? Numbers and dates as Sila
   writes them in each language?
8. Is anything said twice, or shown that this party doesn't need? Does finished work collapse to one line?
9. Wrong input: is it caught, with a clear message in the screen's language that names the field?
10. Layout: phone and desktop, LTR and RTL, the one light theme, nothing overlapping or cut off.

11. Holds: where Sila stops a party (opening, sending, approval, filing, release, a bank act), which law makes it a
    hold? Only a full prohibition blocks; everything else flags, and everyone concerned is told at once. A hold no law
    justifies, or a flag where the law does hold, is a finding.
12. Printed and downloaded documents: the file's Record (PDF), the declaration sheet and the filing package for
    MicroClear, the WCO data download, the bank set's PDF, the customs pack. Field by field against the documents and
    the screen: the same values, every check named, A4, Arabic shaped, fonts embedded.
13. What the flow leaves behind: once a file is filed and released, the data Sila holds for customs (the customs pack,
    the WCO dataset, the file's checks) is the confirmed data, never a value only read with low confidence.
14. The browser's console: no error beyond the expected 401 on a signed-out request; keyboard focus visible, touch
    targets about 44 px on phone width.
15. Every e-mail the step sends (the catalogue of what each mail should say: `docs/build/EMAILS.html`): it arrives once, to the right party only; sender and subject right; both languages
    right; its link opens the right page in the right state (phone too), and says so plainly once used or ended; what it
    says matches the screen; reminders only when due.

## Stages
**A. Before signing in.** The public site (home, solutions per party, platform pages, FAQ, about, contact, terms,
privacy, /show) in both languages; sign-in (and Test's demo sign-in); forgotten password (known, unknown and
malformed address) and the reset link; the footer's contacts; the eBL rulebook. Verification of a document by its
number is customs' look-up (/customs/lookup), not a public page.

**B. New companies joining.** Only two kinds register themselves: a Kuwaiti importer (trading) and a brokerage. Every
other way in:
- an importer from a cold start (`/register?kind=trading`); a brokerage from a cold start (`?kind=broker`);
- an importer invited by its broker (by e-mail, and by the broker's shareable invitation link); a brokerage invited by
  an importer appointing it on a file (the file waits for it: "awaitingBroker");
- a supplier, forwarder, line or ship's agent from its request link, asking for an account there (claim, then
  /accept); one an eBL passes through must register; a foreign supplier gives its KYB checklist on its link;
- a bank: never self-registered, opened by Sila's team (admin/organisations), reached by its link;
- customs officers from a head's /join link or an invitation; colleagues accepting seats at /accept.
Good input, then bad input: a CR in the wrong form, the customs code (required for importers) missing or malformed, an
address already registered (the same answer on screen, and its owner gets the "registerExisting" e-mail), an
unconfirmed registration taken over by a second one, the company's e-mail different from the person's, passwords that
differ or are weak, a missing field, Arabic and English names, a name with an apostrophe. The confirmation e-mail
arrives and its link works once (and says so on a second use); signing in before confirming says what to do. Then the
company's papers, by the product's names: importer CR, import licence (IL), signature authentication (PAM), chamber
membership (KCCI); broker CR, customs broker licence (CBL), PAM, KCCI. Uploaded, read, corrected; Sila's reviewer
verifies them (admin/verifications). The IL, PAM, KCCI and CBL run for a year: expiry and renewal wait for the lead's
clock pass. Before verification only the commands in `BEFORE_VERIFIED` work (actions.ts): try to open a file, answer an
appointment, top up, and see each refused or allowed as the rule says, with a message that says why. What does the
first sign-in show each kind of company? The civil ID isn't asked at registration: don't log it as missing.

**C. The company and its people.** Invite a colleague, roles and access, who signs (a licensed broker and a clerk
approving the declaration; assigning a client to people on the team); a second seat; the account page (e-mail change
and its revert, language, password, end other sessions, API keys, my data, the daily digest, the AEO number, the Arabic
name); a person only invited isn't offered as a contact; leaving and closing an account.

**D. The broker and its clients.** Record a client not on Sila (CR, IL copy and its validity, customs code, the
client's authorization and its date), invite it, the client's page, the appointment by an importer on Sila (accept,
decline), end an appointment mid-file; the broker's desk and its lists (requests, files, messages, questions,
library, papers, package: the filing PDF for MicroClear).

**E. Paying for files.** Importers pay; brokers use Sila free (OD-42; the north star). Test every case:
- an importer's first three files free, the fourth at KWD 10.000 from its balance, a balance that doesn't cover it,
  Tap's card page (paid, declined and abandoned, with Tap's test cards), the way back to the wizard with the draft kept, the balance
  and statement (trade/settings) after each;
- a broker opening for a client on Sila: the client's free files and fee; the client's balance short (who is told,
  what the broker sees, whether the broker's screen leaks the client's balance, what the broker can do);
- a broker opening for a client off Sila, past three files: charged to no one (fixed 21 December: it was refused for a
  payment a broker can't make);
- a clerk against a signatory starting a payment; the payment limits;
- a file closed, deleted or cancelled: no refund, and is it said where it matters?
Every amount in KWD with three decimals, in both languages, and the same on the screen, the statement and the e-mail.

**F. Shipment files, each to release.** Open each set-up below; the payer per E. In each, every party's window at every
step: the opening form, the documents asked of whom, uploads and the reader, corrections and sent-back documents, the
checks, the bank's steps under the payment terms, the declaration sheet (values for MicroClear, the customs value,
duty), approving and signing, recording it filed, the release mark, the delivery order, the file's history, its Record
(PDF), and every e-mail each party gets, checked against docs/build/EMAILS.html.

| # | Goods and pack | Route and terms | Payment | Transport document | Who opens |
|---|---|---|---|---|---|
| 1 | humoud-1 or nour-20 | Sea, CFR Shuwaikh | Open account | Paper bill, originals by courier | A new importer, past its free files |
| 2 | demo-54, vas-13; nour-30 for D/P | Sea, CFR Shuwaikh, reefer (PAFN) | Advance; D/P | Paper bill | Broker for its client on Sila |
| 3 | demo-55, vas-15 | Sea, CFR Shuwaikh (KUCAS, EPA) | Collection, D/P | Bill to the bank's order | Importer |
| 4 | demo-58, nour-22 (MOH in nour-19, nour-27) | Sea, CFR or CIF Shuwaikh | Letter of credit | Bill to order, through the banks | Importer, broker appointed |
| 5 | demo-53, vas-12, nour-38 | Air, CPT KWI (CITRA) | Open account | Air waybill | Broker alone, client off Sila |
| 6 | demo-56, vas-14 | Road from the Jebel Ali free zone via Saudi Arabia, DAP Nuwaiseeb | Open account | CMR, the declaration at the first point of entry | Importer |
| 7 | nour-17 | Road, PAAF goods | Open account (no D/A-by-road pack) | CMR | Broker for its client |
| 8 | nour-39 | Chartered vessel, CFR Shuaiba | Open account | Charter party bill | Importer |
| 9 | demo-57, vas-16; nour-33 telex; nour-25 or 45 waybill | Sea, FOB, the importer's forwarder | Advance with the transfer copy | Telex release, sea waybill | Importer |
| 10 | nour-31 | Sea | LC, financed (Murabaha or trust receipt); D/P financed; D/A never financed | eBL, then switched to paper | Importer |
| 11 | any | Any | Any | Any | Broker: duty exemptions by basis (industry/PAI, KDIPA investment, military, diplomatic, charity, returned, repaired) |
| 12 | nour-37, nour-42 | Any | Any | Any | A file opened after the goods left; cancelled; a declined order; two suppliers on one file; no commercial value (NCV) |
| 13 | nour-35 | Any | Any | Any | Clearance arranged by the forwarder, the line (door delivery) or the supplier under DDP |
| 14 | any | Any | LC, D/P or eBL | Any | Broker for a client off Sila: refused (`client_off_sila`) with a clear reason |
| 15 | nour-42 | Sea | LC: a second shipment drawn on it, partial shipments | Any | Importer |
| 16 | nour-47, vas-52 | Sea | LC amendment declined, then accepted | Any | Importer |
| 17 | nour-32 | Sea | Any | Shipping guarantee or LOI before the originals | Importer |
| 18 | nour-40 | Multimodal | Any | FIATA multimodal bill | Importer |
| 19 | vas-10, vas-11, nour-28 | Road, goods from Saudi stock (a car over 10 years) | Any | CMR, the declaration at the first point of entry | Importer |
| 20 | any | Doha Port; Abdali from Iraq (and a GCC truck refused there) | Any | Any | Broker for its client |
| 21 | any | Any | Collection unpaid: held, returned, protested | Any | Importer |
| 22 | any | Any | Any | Any | A brokerage new to Sila invited on the file; no broker until later; the broker declining; an appointment ended mid-file; sending by hand against automatically; sharing with customs on and off |
| 23 | any, a fresh pack | Sea, air and road; opened with the goods at sea, and once they have arrived | Open account; advance | Paper bill, sea waybill, air waybill, CMR | A broker for its client (on Sila and off it), the supplier named without its e-mail: the broker sends every document itself |
| 24 | any, a fresh pack | Sea, CFR or CIF | Letter of credit; D/P; D/A | Paper bill; a sea waybill consigned to the bank | The importer, then a broker for its client on Sila, the supplier named without its e-mail: the importer records its bank's release from the bank's notice |
| 25 | any | Any | Any | eBL; the clearance left to the supplier | The supplier named without its e-mail: refused, with the reason on the form and from the server |

**G. Several people at once.** Importer and broker on the same file at the same time; two seats of one company; what
each seat may do; a signatory and a clerk.

**H. Access.** Can a party reach another company's file, document, set or desk by its address or through the API? Does
the server refuse each action the screen doesn't offer that party? A broker whose appointment ended; a request link
used twice or expired (Test's practice mode lets anyone act through any link: that one check is the lead's, on the local copy).

**I. Around the product.** Messages, notifications and their e-mails (subject and link, in the reader's language), the
broker's desk, the team page, the account page; the importer's partners, documents and library; the banks' and
carriers' link pages (request/bank-set, request/bl, trade/bl); the customs tools (look-up, officers, post, arrivals,
brief, questions, pack); the agency desk preview (look-up, measures, questions); the admin seat (reviews of the reader,
organisations, verifications, rules, suggestions, monitoring, audit, team, desks, analytics).

## Eight workstreams (one agent each; its own companies, inboxes and browsers)
- **t1, joining (stages A, B, C):** the public site in both languages; an importer and a brokerage registering from
  cold, with good and bad input; every other way in (invited by a broker, invited on a file, a supplier, forwarder,
  line or agent claiming from its link); papers, Sila's verification and its mail; colleagues, roles, the account page.
- **t2, brokers, clients and money (stages D, E, G):** a brokerage's clients (recorded off Sila, invited, appointed by
  an importer on Sila; declined; ended mid-file), its desk; every payer case of stage E; two seats at once.
- **t3, importer files outside the banks (stage F rows 1, 9, 12, 13, 17, 22, 23, 25):** open account and advance, paper bill,
  telex release, sea waybill, the importer's forwarder, a file opened late, cancelled, two suppliers, no commercial
  value, clearance arranged by another party, a shipping guarantee.
- **t4, the banks (rows 3, 4, 10, 15, 16, 21, 24):** collections paid, unpaid, returned; letters of credit issued,
  presented, honoured, refused, amended, drawn twice; financing; an eBL switched to paper.
- **t5, brokers' files, other modes, customs and access (rows 2, 5, 6, 7, 8, 11, 14, 18, 19, 20; stages H, I):** air,
  land from the GCC, bulk, multimodal, duty exemptions, the broker for a client off Sila; the customs tools and the
  agency preview; access between companies by address and API; one full Arabic pass over every screen family and
  every e-mail kind met, at phone width, read as a Kuwaiti trade reader would (terms as the trade and customs write
  them, agreement, numbers and dates).
Across t3, t4 and t5, every Incoterms 2020 family appears at least once: the buyer carrying (EXW, FCA, FOB), the seller
carrying (CFR, CPT), the seller insuring (CIF, CIP: the insurance certificate asked only here), and delivered (DAP, DPU,
DDP): who books the carriage, who insures, what the importer is asked for and what customs adds to the value.
Three more, for the areas of docs/build/SHIP-READY.md the flow of a file doesn't prove (the legal database, what
customs and each agency see for given goods, the values and price flags, volume, the clock, every message, Production's
settings):

**t6, the legal database (reading data and code against sources; no Test writes, no e-mail).** Write scripts in your
own folder; never change the repository. Grade every row Text (the official text), Copy (an unofficial copy), Practice,
or Not found.
1. **The tariff (13,467 lines).** (a) By script, every line: twelve digits; a unit; a duty; each agency number one of
   the 35 the data names, each mapped to a body in `law.ts`; each prohibition mark with its instrument; the KUCAS decree
   index valid; Arabic present; no "Other" without its full description. (b) Every line customs' own HS search shows
   (`scripts/tariff/kgac-hs-search-2026-10.tsv`, 969 lines): duty and Arabic equal. (c) The code set against the GCC
   Integrated Customs Tariff (Dubai Customs' HS master, as `scripts/tariff/build.py` reads it): lines in one and not
   the other. (d) A sample for someone in Kuwait to read in customs' HS search, agencies first: one line per chapter
   (97), every line of each agency number with under 20 lines and 5 of each other, every line marked agency 99 (123),
   every prohibited line (123), the 18 marked, 20 added and 9 unlisted lines: about 450 lines, as a sheet with the
   page to open. A stratum with more than 2% wrong is checked whole. **Now all of it (the owner, 21 December):** every
   line read in customs' HS search from the owner's computer in Kuwait (duty, Arabic description, the agencies it
   names, the prohibition marks), and every difference listed; the sample above is the order to read in, not the limit. (e) Specific and minimum duties: none in the copy;
   check the tobacco and alcohol lines against the GCC tariff.
2. **The registry's texts.** For each of the 83 instruments the registry, test groups and desks cite, say whether its
   text is in `web/public/law`. For the 56 that aren't, fetch the public ones (the UN Security Council resolutions,
   CITES, Stockholm, Rotterdam, GCC bulletins) and list the rest for Kuwait (customs' instructions and circulars, MOCI
   and PAFN decisions, the boycott law) or as sold (GSO). **Then add them:** for each one found at its official source,
   hand the lead the text with its source, the day read and its checksum, to add to the library (`web/public/law/`);
   what can't be found is a gap. Kuwait Al-Youm and other sites that answer only from Kuwait are read from the owner's
   computer.
3. **The corpus (43 texts).** Fetch each `source.url`; compare with `source.sha256`; note any change and any amendment
   since `source.read`; for each text a hold or required document rests on, find the official publication (Kuwait
   Al-Youm, the body's own site) and say if the copy matches; where the official text is found and Sila's copy isn't
   official, hand the official one to the lead to replace it.
4. **Circulars.** The 262 Sila holds against the list of 841: which of 2007 to 2021 still in force touch imports (by
   title), and which Sila lacks. List everything customs and the agencies published after 29 October 2026 that someone
   in Kuwait must read.
5. **Anti-dumping (8 measures).** Each: goods, lines, origins, every producer's rate, the rate for others, the start
   and end days, against customs' instruction and the GCC bulletin; the two not yet instructed, still not instructed.
6. **Bans and lifts.** Read admin/rules on Test as Sila's admin, read only: every ban and lift in force; compare each
   with `research/kuwait/T1-*.json`, `T2-*.json`, `T3-*.json` and its source. The goods lists in `regulation/lists.ts`
   (North Korea, Iran's arms, ivory, asbestos and the rest) against the resolution or law each cites.
7. **Requirements and tests.** Every requirement in `regulation/requirements.ts` (134): its trigger, document, who gives
   it, when, what follows when unmet, against the article it cites. Every test and inspection point in
   `regulation/tests.ts` (28 groups) and every plan rule in `desk.ts`: its article or standard, and its grade.
8. **Over and under asking.** From `docs/build/REQUIREMENTS-TABLE.md`, for each rule: three lines it fires on and the
   two neighbouring codes it doesn't, each judged against the law's scope words.
9. **Holds.** Every `blocker` and `flag` in `procedure.ts` and every refusal in `actions.ts` that stops a party: the law
   that makes it a hold, or none. Only a full prohibition blocks; a hold no law justifies is a finding.
10. **Calendars and places.** The holidays against the Central Bank's announcements; the posts and their UN/LOCODEs.
Hand back `t6.md` (findings as the prompt's format) and `t6/*.csv` (one per item, a row per unit, its grade and source).

**t7, what customs and each agency see for given goods, and the values (Test for all six desks and customs, once the
lead has opened PAAF, MOH, EPA and CITRA there; the local copy for the boundary cases).** One importer of your own on Test, one broker; every sample file shared
with customs.
1. **The sample.** For each of the 28 goods groups in `regulation/tests.ts` one tariff line inside it and, for the PAFN
   general food group, one cereal, one fruit, one oil and one drink; one line per body with no desk (Interior,
   Information, Fire Force, NCCAL, Civil Aviation, Defence, MOCI's precious metals). About 40 lines, a few per file.
2. **The expected table.** By script from `regulation/` and `conformity.ts`, for each line: the desk, its group, what
   Kuwait accepts, the points checked on arrival, the tests with their citations, and the line every party reads
   (`testsOwed`). t6 judges the law in it; you prove the screens show it.
3. **The screens.** Open each file through admin/desks as the PAFN and PAI officers on Test, and as the PAAF, Ministry of
   Health, EPA and CITRA officers on Test (opened by the lead before the run). Customs, at the post, sees the same
   tests for the file's goods: a test the law sets missing from customs' view or the desk is a finding. The
   desk's details panel against the table, word for word, in English and Arabic; the line the importer, the broker and
   customs read; nothing listed that the table lacks.
4. **Anti-dumping on a file.** Coated aluminium sheet from China (760612100002) by a producer the measure names, then by
   one it doesn't: the duty and rate on the declaration sheet; a measure customs hasn't instructed shown beside, not
   added.
5. **Bans on a file.** Goods and origin under a ban t6 found in force: the file says so with its instrument; after a
   lift (local copy), it goes.
6. **Worked examples (local script, then Test).** Every Incoterms rule; invoices in USD, EUR and CNY and one in two
   currencies; freight and insurance in another currency; a D-term with after-import costs shown apart; DDP; GCC and
   Arab origin, with the certificate and with the claim failing; an industrial exemption; a nicotine line (postponed
   rate); anti-dumping. Each: the customs value and duty by hand at the sheet's rate and day, against the sheet, to the
   fils. On the local copy, approve on one day and file the next: which rate the sheet keeps.
7. **Price flags.** Local copy: put benchmarks in `ref_benchmarks` for a product and origin and its world price; lines
   at 0.49, 0.50, 0.51, 0.9, 1.1, 2.99, 3.00 and 3.01 times the benchmark; duty-free goods; no commercial value; no
   packing list; an FOB invoice without its freight invoice; a country price over three times the world's. The signal
   fires where the rule says and not elsewhere, with its basis and the duty at stake. On Test: one file under half,
   one over three times, one on par, read as customs (wait for admin/monitoring to show the benchmark fetched); then
   confirm the importer and the broker can't see the signals by screen or by API.
8. **Sila's declaration sheet against MicroClear's.** Field by field against the declaration as customs publishes it
   (its guides and forms on customs.gov.kw, read from the owner's computer where the site refuses this machine) and
   against any real declaration the owner provides: every box Sila fills, every box it leaves, the values.
9. **Customs' tools for these files.** The pre-arrival view, the checks, the declared values, the signals and the pack,
   against the documents.
Hand back `t7.md` and `t7/expected-tests.csv` with each line's result.

**t8, volume, time, messages and Production settings (Test within its limits for volume; the local copy for the rest).**
On Test first: one volume brokerage and one volume importer of your own, every address on `.example` (Sila sends those
no e-mail), files, invoices and messages built through the API at a steady pace in steps (50, 100, 200 files; invoices of
500, 1,000, 2,000 lines; threads of 200 and 500 messages), each list and the big file opened at every step and timed;
stop at the step where a page takes over 3 seconds or errors appear, and note it. Outside the owner's working hours
(Kuwait time), never while others use Test. Then on the local copy, for the sizes Test can't carry: Where: a second server on :8095 with its
own database `sila_load_test` (the scale script empties a database's public schema and refuses one not named for
tests: never point it at `sila_manual`), `MAIL_TRANSPORT=log`, background jobs on; sessions from `npm run load --
prepare` (no Keycloak needed), set as the `sila_session` cookie in the browser. Never on Test.
1. **Data at size.** `npm run scale -- prepare --files 500 --people 50`, then the same grown for an importer (500 files,
   200 suppliers), a customs post (2,000 shared files), admin (300 companies waiting). Record `npm run scale --
   measure` and a load run as the nightly job does it.
2. **Every list at size.** Each list page as its party at 1360 and 390 px: how long to show, paging, sort, search and
   filter, the counts against the list. Those with no pages (customs arrivals, broker clients and papers, admin reviews
   and suggestions, customs officers, a message thread of 1,000 messages) first. Notices past 300 and messages past
   1,000: what the screens say about older ones.
3. **One big file.** A file of 3,000 lines by the API (as `server/test/large-invoice.test.ts`), and one of 5,000 with
   500-character descriptions: the file screen, the declaration sheet, the checks, the Record PDF, the filing package,
   the WCO download, the customs pack, the agency desk's lines. A 40-page invoice PDF through the reader. A file with
   200 documents and 1,000 history entries.
4. **Mail at size.** With the log transport, one day's work on 500 files: e-mails per address and per company, the
   ones held by the limits, the digest.
5. **Every message once.** Build the mail register from `web/src/lib/sila/mail.ts` (40 kinds, link and seat forms) and
   `server/src/mail/templates.ts` (13 account e-mails), in English and Arabic; mark what t1 to t7 met on Test; meet the
   rest here and read each through `GET /api/test/mail?to=<address>&all=1`, its HTML at 390 px too. Agencies' questions
   with a desk acting (`AGENCY_DESKS=pafn=act`).
6. **Changes to the law reaching files.** As Sila's admin: read a circular, publish a ban, lift it, add a rule: every
   open file it touches is told, and only those.
7. **The clock forward** (the test clock route): D/A maturity and protest; papers running out after a year and their
   reminders; a credit's expiry passing and one falling on a holiday; a request link expiring; the monthly brief; the
   daily digest at its hour; free-time warnings; Kuwait's midnight on a deadline.
8. **Production settings.** `SANDBOX=off`, `TEST_SIGN_IN=off`, `AGENCY_PREVIEW=off`, `CLAMAV` on where available: a link
   used by someone else is refused, the test bank and the demo sign-in are gone, the agencies see nothing, an upload
   with active content is refused. `PAYMENTS=tap` with Tap's test key if the owner gives one.
Hand back `t8.md`, with the measurements as tables and the mail register with each row met or not.

Each workstream names its companies with its prefix (e.g. "T3 Al-Noor Trading"), so nothing collides.

Then a ninth agent, **the verifier**, takes every blocking and major finding and reproduces it from its text alone, on
Test or on the local copy where it was found: confirmed, not reproduced (with what it saw), or already fixed. Only confirmed findings reach the report as bugs.

## What to hand back
`/tmp/claude-0/s/947390211694/scratchpad/audit-az3/<ws>.md`:
1. Findings, most severe first: id (`<ws>-NN`); kind (bug, or gap: what practice needs that Sila lacks); reopens (an earlier id, or "new"); step and window (or mail
   subject); party; **now** (what Sila does, quoted exactly, with the values that show it); **should be** (with the rule
   or article, its version and whether the copy is official, or the owner's decision); what it threatens for the
   company (only what follows from the rule: "may" stays "may"); severity; confidence (checked, medium, uncertain, and
   why); evidence (screenshot with the place circled, or inbox and mail id, and the file number); the rule beneath it
   and `file:line` where found.
   Severity by what it means for a company: **blocking**, it may lose goods, break the law, pay wrongly or be left
   without the service; **major**, extra work, a wrong document or a wrong party told, an error in part of the cases;
   **minor**, wording, layout, small things.
2. Proposals for the owner (changes to a step, a screen or who does what).
3. Passed: the steps where now and should be agree, one line each.
4. Not covered, and why.
5. Questions for the owner, at most five, each one plain line with an example.
Screenshots in `audit-az3/<ws>/shots/`, numbered. End with: rows run to the end, counts by severity, the ten most
important findings.
