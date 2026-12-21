# A to Z audit on Test: every step, what Sila does now against what it should do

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

## Settled: not defects
- Test's practice mode (the demo sign-in, one tester acting through any party's link, Sila's staff reading every
  e-mail, Sila Test Bank in the bank list) is on purpose. The demo companies and their files belong to the owner's
  demos: don't change them, never "clear all files", and use the demo account's staff seat only to verify your own
  companies.
- The chain after filing in customs' own system and the agencies' decisions are outside Sila; the agencies' desks are
  a view-only preview.
- The owner's decisions of 21 December: anyone on a company's team signs for it; only the company's admin changes its
  customs code, AEO and industrial exemption certificates; no top-up before Sila verifies the company; for a client off
  Sila the broker chooses, file by file, whether customs sees it before arrival; the bank releases goods returned to the
  seller as it does now (no new step); the file fee's no-refund rule lives in the terms, not on screens; the hosting
  claim stays; the Gmail contact is changed later. A step that does something other than these decisions is a finding.
- What can't run on Test, because its clock can't move: D/A maturity, papers running out after a year, a credit's
  expiry passing, the monthly brief, reminders more than a few hours away. Note what the screens say about those days;
  the lead checks them on the local copy, with the "link used by someone else" check.

## Earlier findings: check they hold on Test
Last night's audit (`docs/build/AUDIT-KW-2026-12-21.md`, the registers in `docs/build/audit-kw/`) fixed about 40
findings, now on Test. Each workstream re-checks the fixed ones in its area: holds (one line: what you did and saw) or
reopens (a finding with `Reopens: ws?-NN`). The ones it lists as open stay open: confirm them only if you meet them.

## Where
- **Test** only: https://sila-iyj8.onrender.com, its sign-in at https://sila-signin.onrender.com. SANDBOX is on (test
  data; Sila's test bank listed; a tester may act through another party's link) and PAYMENTS=sim (3 free files, then
  KWD 10.000 each, paid on Sila's simulated payment page). Note the commit `/api/health` reports at start.
- **Never Production** (sila-trading.com, sila-production.onrender.com). Don't deploy, change settings or write to any
  database. Don't call `/api/test/*` routes on Test.
- Real browser: Playwright (installed; `require('playwright')`, `chromium.launch()`), one browser context per party, so
  each party is its own person. Desktop 1360 px; key screens also at 390 px and in Arabic.

## Real inboxes
- `node /tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/rig/inbox.cjs`:
  `new <name>` makes a real mailbox (mail.tm) and prints its address; `list <name>`; `read <name> <id>` prints the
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
  session through `/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/rig/test-session.cjs` (`testPage("<seat name>")`): the account allows a few sign-ins an hour; never
  sign in as demo again yourself if the saved session works. Only verify companies your own workstream registered.
- Off-Sila parties (supplier, forwarder, line's agent, collecting/issuing bank, inspection company) act only from the
  links in their own inbox's mails.

## Documents
The packs in `scripts/packs` (each has "00 What to select.pdf"); they print fixed buyers. Register under the cast the
pack prints, or make a pack for your company with `scripts/packs/kit.cjs` / `web/tests/e2e-live/scenario/cast.cjs`, or
note the consignee flags Sila rightly raises. Dates in old packs may have passed: make fresh ones where a credit or
certificate has expired.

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
  the simulated payment page (pays, fails, is abandoned), the way back to the wizard with the draft kept, the balance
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

## Five workstreams (one agent each; its own companies, inboxes and browsers)
- **t1, joining (stages A, B, C):** the public site in both languages; an importer and a brokerage registering from
  cold, with good and bad input; every other way in (invited by a broker, invited on a file, a supplier, forwarder,
  line or agent claiming from its link); papers, Sila's verification and its mail; colleagues, roles, the account page.
- **t2, brokers, clients and money (stages D, E, G):** a brokerage's clients (recorded off Sila, invited, appointed by
  an importer on Sila; declined; ended mid-file), its desk; every payer case of stage E; two seats at once.
- **t3, importer files outside the banks (stage F rows 1, 9, 12, 13, 17, 22):** open account and advance, paper bill,
  telex release, sea waybill, the importer's forwarder, a file opened late, cancelled, two suppliers, no commercial
  value, clearance arranged by another party, a shipping guarantee.
- **t4, the banks (rows 3, 4, 10, 15, 16, 21):** collections paid, unpaid, returned; letters of credit issued,
  presented, honoured, refused, amended, drawn twice; financing; an eBL switched to paper.
- **t5, brokers' files, other modes, customs and access (rows 2, 5, 6, 7, 8, 11, 14, 18, 19, 20; stages H, I):** air,
  land from the GCC, bulk, multimodal, duty exemptions, the broker for a client off Sila; the customs tools and the
  agency preview; access between companies by address and API; Arabic at phone width.
Across t3, t4 and t5, every Incoterms 2020 family appears at least once: the buyer carrying (EXW, FCA, FOB), the seller
carrying (CFR, CPT), the seller insuring (CIF, CIP: the insurance certificate asked only here), and delivered (DAP, DPU,
DDP): who books the carriage, who insures, what the importer is asked for and what customs adds to the value.
Each workstream names its companies with its prefix (e.g. "T3 Al-Noor Trading"), so nothing collides.

Then a sixth agent, **the verifier**, takes every blocking and major finding and reproduces it on Test from its text
alone: confirmed, not reproduced (with what it saw), or already fixed. Only confirmed findings reach the report as bugs.

## What to hand back
`/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit-az/<ws>.md`:
1. Findings, most severe first: id (`<ws>-NN`); reopens (an earlier id, or "new"); step and window (or mail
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
Screenshots in `audit-az/<ws>/shots/`, numbered. End with: rows run to the end, counts by severity, the ten most
important findings.
