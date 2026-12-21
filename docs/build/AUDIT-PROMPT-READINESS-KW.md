# Readiness audit on Sila (Kuwait): from registration to release, as real parties

Adapted on 21 Dec 2026 from the Russian platform's readiness prompt (RA-01 to RA-167) for the Kuwaiti platform, at the
owner's request: deeper on new companies joining (importers and brokerages), on who opens and pays for a file, and on
the simulated payment at set-up. Reusable as the prompt for the next run.

## The job
Audit Sila the way real Kuwaiti companies would meet it, from the first visit to customs release and after: every
window, every party, by hand. Not a script that hides the screens: open each window, read it, act, and write down what
is wrong. The goal is a product fit for industrial customers in Kuwait, and the government after them.

Scope: import into Kuwait up to the declaration recorded as filed, the importer's release mark, the delivery order and
closing the file. There are no export files in the product. The chain after filing (channel, examination, duty
payment, gate pass, the agencies' release) is switched off (env `afterFiling`), so don't log it as missing. The
agencies' desks are a view-only preview: agency rows show only on the agency desk (reach it through admin/desks), never
on the importer's or broker's screens; audit what they show, not decisions they can't take. Wording and layout count,
but a workflow break comes first.

Rules of the run (the owner, 21 December):
- No design or workflow changes. A finding that would change a step, a screen's structure or who does what is written
  up as a short proposal for the owner, never built.
- Bugs, wording errors (English and Arabic), wrong names, broken plumbing (a link that leads nowhere, a mail that
  never goes, a count that disagrees with its list, a server that allows what the screen doesn't offer) are fixed at
  the root, each with its test, by the lead.
- Every check, signal and suggestion is a fixed rule on codes and confirmed fields; the reader only reads uploads into
  fields (research/21_AI_SCOPE.md). Don't tune the reader to a pack: note what it misreads and correct it as the
  sender would. A reader fix needs the reference set (157 documents) to stay at "0 sure and wrong".

## Where and with what
- Two targets, each for what it alone shows:
  - **The local stack on the current work branch** (wip): server on :8080 with the live web build, its own Postgres
    database, Keycloak on :8180, SANDBOX on, PAYMENTS=sim (the first 3 files free, then KWD 10.000 each, paid at
    /pay/simulated/). Registration, confirmation e-mails, invitations, request links and payments run here, with as
    many new companies as the stages need. Read every e-mail with `GET /api/test/mail?to=<address>` (`&all=1`: the last
    50, newest first): it keeps the links; the server's log does not. Addresses on `example.com`/`.example` are kept,
    never sent.
  - The test routes are global: `/api/test/reset` wipes everything (Keycloak's users too) and turns payments off;
    clock, sandbox, desks, payments, diligence and admin/reset change the platform for everyone. Only the lead calls
    them. Simulated payments live in the server's memory (a restart loses them) and only the person who started one can
    open its page.
  - Per-address limits are shared by every browser on this machine (server/src/ratelimit.ts): registrations and claims
    100 an hour, mail to one address 5 an hour, reads 60 an hour per uploader, payments started 20 an hour per person,
    signings 20 per 15 minutes per person. Keycloak locks an account after wrong passwords: test those on a throwaway
    account. Screening and diligence are off locally.
  - **Test** (https://sila-iyj8.onrender.com, the last release): the shared demo account only (one sign-in reused:
    the account has a sign-in limit per hour), for what differs on hosted: the sandbox sign-in, the simulated payment
    page, health and headers. Note the commit `/api/health` reports. Never Production.
- A real browser (Playwright, already installed), desktop width and phone width (390 px) for the key screens, in
  English and in Arabic (right to left). Screenshot each window you judge, numbered in the order you met them.
- Documents: the Kuwaiti packs in `scripts/packs` (each with its "00 What to select.pdf"; families demo-53-58, vas-*,
  nour-17 to 47, humoud-*), uploaded as files and read by Sila's reader. Make new ones with `scripts/packs/kit.cjs` and
  `web/tests/e2e-live/scenario/cast.cjs` where a stage needs a document no pack has. The packs print fixed buyers
  (Gulf Horizon, Vas, Nour, Humoud's cast): register the importer with the name, CR and import licence the pack's
  select sheet prints, or make the pack again for your company's cast, else Sila rightly flags the wrong consignee.
- Off-Sila parties (supplier, forwarder, the line's agent, the bank, an inspection company) act through their request
  links, or the broker or importer uploads what they sent "as received outside Sila". The local bank is "Sila Test
  Bank" (Qibla Bank exists only in the demo seed), never a real bank's e-mail; e-mail addresses on `example.com` or
  `.example` only. With SANDBOX on anyone may act through another party's link: the "link used by someone else" checks
  wait for the lead's last pass with the sandbox off.
- Don't deploy, don't change hosted settings, don't write to a hosted database. On the local stack, the test routes
  (`/api/test/...`: clock, reset, payments) are allowed to set up a stage; say so in the finding when used.

## What to ask of every window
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

## Stages
**A. Before signing in.** The public site (home, solutions per party, platform pages, FAQ, about, contact, terms,
privacy, /show) in both languages; sign-in (and on Test the sandbox sign-in); forgotten password (known, unknown and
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
used twice or expired (the "used by someone else" checks wait for the lead's pass with the sandbox off).

**I. Around the product.** Messages, notifications and their e-mails (subject and link, in the reader's language), the
broker's desk, the team page, the account page; the importer's partners, documents and library; the banks' and
carriers' link pages (request/bank-set, request/bl, trade/bl); the customs tools (look-up, officers, post, arrivals,
brief, questions, pack); the agency desk preview (look-up, measures, questions); the admin seat (reviews of the reader,
organisations, verifications, rules, suggestions, monitoring, audit, team, desks, analytics).

**Last, by the lead alone:** the sandbox off for the link checks; an agency desk switched to act; the clock forward (D/A
maturity, papers expiring after a year, the monthly brief, the daily round).

## What to hand back
- One register, a row per finding: number (KW-RA-nn), window, person, question (1–10), what is wrong, what it should be
  by law or practice (with the article or rule), severity (blocking, major, minor), status. Name the code where you can.
- Fix at the root, with its test, only where the product breaks a rule it already has. Anything that changes a step, a
  screen or who does what goes to the owner as a short proposal.
- Owner questions in batches of five, each one line with an example, plain words.
- At the end: what passed, what is fixed (commit), what waits on the owner, and what wasn't covered and why.
