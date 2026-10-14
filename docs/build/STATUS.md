# Build status

The single resume point for the build (research/23). Updated 9 Oct 2026. How to run, deploy, watch and test
Sila: `README.md`. What runs on its own, how much it holds and what waits on a decision: `READINESS.md`.

## Where it stands

**12 Oct 2026: the regulatory corpus, the eBL's parties, and two hosted test matters A–Z** (a letter of credit and a
documentary collection, every party in its own seat or link, own test mailboxes): what was built, tested, fixed and
left for the owner is in `NIGHT_2026-10-12.md`.

**11 Oct 2026: the workflow simulation is out of the hosted product** (ADR 0017, superseded). Its companies, people,
officers and files were removed from hosted, and its code with them (seat opening, mail reader, resets, starting
points, the two-world rules). Hosted holds only real parties; the demo site is where made-up parties live.

The live product runs end to end from an empty database, the way production starts: the base scenario (Sila, customs,
the agencies, the posts, the document rules) and one Sila staff account. `web/tests/e2e-live/empty.cjs` walks a whole
import through the screens: a brokerage and an importer register, confirm their e-mail, upload their papers and are
verified by Sila; the importer appoints the broker and opens a file with a supplier abroad; the supplier sends its
invoice, packing list, certificate of origin, inspection report and bill of lading from its link, which reach the
importer first and the broker once the importer releases them (ADR 0014); every document is in and checked; the
licensed broker prepares and approves the declaration sheet, Sila's last step (ADR 0024); customs at the post sees the
file. Every consequential act is signed, every document carries its uploaded file, and nothing is made up.

`web/tests/e2e-live/everyone.cjs` runs one import with every kind of party, each on its own screens: Sila brings in
the head of a customs post (who adds an officer), the pre-arrival desk, PAI and PAFN; a brokerage (licensed broker and
clerk) and an importer (manager and colleague) register and are verified; the colleague opens a sea file paid by
letter of credit with the credit's own number, amount and dates, naming a supplier and a forwarder not on Sila. The
supplier sends its documents; the forwarder drafts the house bill in Sila, the supplier approves it, and it is issued
on paper (an eBL is offered only between verified companies); the importer asks Burgan Bank for the credit through a
link, the bank uploads it there, and the importer shares the shipping documents with it (the bank decides in its own
systems); PAI checks the documents and plans its check
before arrival; the forwarder moves the arrival date, and the agent it named at Shuwaikh on the bill sends the
delivery order once its charges are paid and the original handed in; the clerk prepares the declaration and the
licensed broker approves it, which closes the file on Sila (the broker files it in MicroClear); customs (officer, desk,
head) sees it.

| Area | Where | Verified by |
|---|---|---|
| Rules core shared by browser and server | `web/src/lib/sila` (ADR 0001, 0003) | server `commands.test.ts`; the demo suite |
| Dates are Kuwait's days: every rule on a date (due and overdue, arrived, a licence valid on arrival, shipped and presented under a credit, shelf life, a paper expired, a document dated ahead) counts whole days in Kuwait, so it answers the same at any hour | `web/src/lib/format.ts` (`kwDay`, `kwDays`) | `days.test.ts` (each rule at 00:30 and 23:30 Kuwait), `checks.test.ts` |
| Sign-in through Keycloak: its pages in Sila's look, sessions tied to Keycloak's (refresh checks, back-channel logout), the second factor required of customs and Sila's staff, accounts made by Sila through the admin API, old accounts moved with their passwords and authenticators | `server/src/auth`, `routes/oidc.ts`, `routes/auth.ts`, `infra/keycloak` (ADR 0015) | `api.test.ts`; `live.cjs` |
| Invitations, links, registration, confirming an address, a new password | `routes/auth.ts` (ADR 0015) | `api.test.ts`; `live.cjs`, `empty.cjs` |
| API keys: a person's own systems read and act as them in one seat, never sign; made after signing in again, shown once, kept hashed, revocable, on the record | `server/src/auth/apikeys.ts`, `http/caller.ts`, `routes/auth.ts`, the account page (ADR 0027) | `api-keys.test.ts`; `apikeys.cjs` |
| State projection, commands, live updates, uploads | `server/src/core`, `routes/api.ts` | `api.test.ts`; `live.cjs` |
| Real document intake (no fabrication) | ADR 0007 | `live.cjs`; `empty.cjs` |
| Signatures: signing in again at Keycloak for the statement (the ID token kept as evidence), typed names on links | `server/src/auth/signing.ts`, `routes/oidc.ts` (ADR 0011, 0015) | `sign.test.ts`; every live run |
| Evidence ledger, Merkle batches, anchoring, open verifier | `server/src/ledger`, `contracts/` (ADR 0009) | `ledger.test.ts`, `anchor.test.ts`, Foundry tests; `live.cjs` |
| Each delivery and each eBL's title on chain, as CargoX: a token per document per recipient, title tokens moved by the holder's signature, gasless (ADR 0022, research/24) | `contracts/contracts/SilaDocuments.sol`, `SilaTitles.sol`, `server/src/chain/`, `web/src/lib/sila/deliveries.ts` | `SilaDocuments.t.sol`, `SilaTitles.t.sol`, `documents.ts` (gas), `abi.ts`; `chain.test.ts` on a local chain |
| eBLs between platforms: DCSA PINT 3.0, Issuance and Surrender | `server/src/dcsa` (ADR 0010) | `dcsa.test.ts`; `ebl.cjs` |
| Reader: uploads read into fields, measured first | `server/src/reader` (ADR 0012) | `reader.test.ts`; `reader.cjs` |
| Scans through Sila's OCR; Autofill on the sender's request, filled fields tinted, the document beside the form | `infra/ocr`, `server/src/reader/ocr.ts`, `web/src/components/sila/autofill.tsx` (ADR 0023) | `reader-rules.test.ts`; `reader.cjs` |
| Every link goes out the way the sender talks to the party: copied, in a WhatsApp message, or in an e-mail from their own mailbox, beside Sila's e-mail (requests, the bank's link, a broker's client and an importer's broker invited to register: a one-time link of the inviter's own) | `components/sila/share-link.tsx`, `lib/sila/request-message.ts`, `POST /api/invitations/:org/link` (`server/src/routes/api.ts`) | `api.test.ts` (invitations); `p1.cjs`, `walk4.cjs`, `invite.cjs`, `appoint.cjs` |
| A paper document photographed page by page on a phone goes in as one PDF: each photo turned upright and shrunk in the browser, joined in order on the server | `lib/live/state.ts` (`uploadChosen`), `POST /api/blobs/pages` | `api.test.ts` (uploads) |
| A line's value is compared with Kuwait's imports like for like: at its share of the file's CIF value, once an FOB or EXW price has its freight invoice | `lib/sila/signals.ts` (`cifUplift`), `valuation.ts` | `rules.test.ts` |
| Sila stops at the declaration: approval by the licensed broker is the last step; no filing, release, duty or port steps copied in; no arrival notice | `web/src/lib/sila/engine.ts` (`isDeclared`), `procedure.ts`, `components/sila/next-step.tsx` (ADR 0024) | `procedure.test.ts`, `closed.test.ts`; `decl.cjs`, `p4.cjs` |
| Sanctions screening (UN, EU, US SDN), GLEIF registry check, Comtrade benchmarks | `server/src/screening`, `registries`, `reference` (ADR 0013) | `screening.test.ts`, `reference.test.ts`; `screening.cjs` |
| The registry watch: a verified company's LEI record read again daily at GLEIF, a change raised to Sila's reviewers and holding the registry check | `server/src/registries/watch.ts`, `registryChanged` (ADR 0013) | `registry-watch.test.ts` |
| A file's history checked in the browser: the steps recomputed, the ledger's events linked, each batch's proof, the newest anchor asked of the chain | `web/src/lib/live/ledger.ts`, `components/ledger.tsx` (ADR 0009) | A–Z stage 7 |
| Job monitoring | `server/src/ops`, `/api/health/jobs`, `/api/ops` | `screening.test.ts` |
| A whole import from an empty database | — | `empty.cjs` |
| Every kind of party, one import from start to end: sea by letter of credit (paper bill through the banks, PAI) | — | `everyone.cjs` |
| The same with an eBL: food on open account, supplier and forwarder verified, eBL issued, endorsed and surrendered, PAFN and PAAF | — | `everyone-ebl.cjs` |
| By air against documents: a collection the bank presents and releases, PAI conformity, CITRA, the Ministry of Information, the airport's post | — | `everyone-air.cjs` |
| By road from a GCC country: Sila's registry and chamber checks, a GCC certificate naming the producer, duty-free, an invoice in riyals, the land pre-clearance, the Nuwaiseeb border | — | `everyone-road.cjs` |
| Kuwait's tariff as a versioned reference, the Central Bank of Kuwait's exchange rates, ISO 3166 countries | `server/src/reference` (ADR 0013) | `reference.test.ts`, `screening.test.ts` |
| Kuwait's tariff and PAI's conformity list refreshed from their publishers, with what changed | `server/scripts/refresh-tariff.ts` (`npm run ref:tariff`) | reproduces the current file exactly |
| When something is wrong: an invoice sent back and corrected, a draft bill changed, a discrepancy waived (signed) and accepted, a customs question answered, a file cancelled, a mandate ended | `web/tests/e2e-live/everyone-exceptions.cjs` | CI's live job |
| Every page of every workspace, as each party an A–Z run leaves behind, in English on a laptop and Arabic on a phone (no sideways scroll) | `web/tests/e2e-live/crawl.cjs` | CI's live job, after the A–Z runs |
| Document rules published on start, release by release (added, updated, retired; staff's choices kept) | `server/src/reference/rules.ts`, `publishRules` (ADR 0013) | `rules-release.test.ts`; `parties.cjs` (the head signs) |
| Documents reach the importer first; it releases them (signed) to the parties it tags; each party's slice, its downloads and its screens hold only what reached it | `web/src/lib/sila/view.ts`, `releaseDocuments` (ADR 0014) | `release.test.ts`, `api.test.ts`, `commands.test.ts`; every A–Z run |
| The regulation watcher: KGAC's circulars, KPA's agent process and fees, PAFN's procedures and the US ITA's guide read weekly (daily with one setting), each change raised to Sila's reviewer with its lines, the decision signed | `server/src/regulation` (ADR 0016) | `regulation.test.ts`; `regulation.cjs` |
| The PDFs Sila makes, on the server from the documents' own files: a bank set, the broker's filing package, each post's monthly integrity brief (made by the clock); each kept once with its fingerprint, in the ledger, verifiable by SHA-256, sealed once a certificate is set | `server/src/pdf`, `server/src/ops/briefs.ts` (ADR 0020) | `pdf.test.ts`, `brief.test.ts`, `seal.test.ts`; `empty.cjs`, A–Z `3-desks.cjs` |
| Many people at once: changes to every instance's screens through Postgres, a lost race retried, state paged to current files | `server/src/http/bus.ts`, `core/execute.ts`, `core/projection.ts` | `bus.test.ts`, `projection.test.ts`; `npm run load` (docs/build/READINESS.md) |

CI (`.github/workflows/ci.yml`) runs the server tests against PostgreSQL and Keycloak, the contracts' tests, the demo's
browser suite, the app's and Keycloak's Docker image builds, and every live run above against a real server, Keycloak,
a local chain and stand-ins for the other platform, the model and the sanctions lists. `.github/workflows/scenario.yml`
runs the A–Z scenario below every Sunday and on demand, on the real outside feeds, and keeps
its screenshots, documents and logs (the schedule and the button work from the default branch, `main`).

## The A–Z scenario (5 Oct 2026)

`web/tests/e2e-live/scenario/` runs a working week through the live product from an empty database, every step by the
person who would take it, on their own screens, with documents printed as their issuers print them and nothing
filled in by the test: Sila's admin brings in customs (four heads of post, the pre-arrival desk, officers), PAFN, PAI,
two banks and a shipping agent; two importers and a brokerage register and are verified; the broker invites a client.
Then: rice by sea on open account (an eBL issued in Sila, PAFN's lab, the importer's warehouse), desks by sea under a
letter of credit (paper bill, the bank's examination and a waived discrepancy, customs' valuation question), dairy by
road from the GCC (PAFN's precautionary measure, the border post, duty-free origin), electrical goods by air under a
collection (PAI's conformity, the exporter's bank account changed and cleared, customs asking for the export
declaration), eBLs on other platforms (DCSA PINT: received, pledged to a lender there, returned, surrendered there;
issued into Sila by a line's own system, switched to paper), a repeat order with parties already on Sila, and the
exceptions (a cancelled order, a line named by the supplier, the supplier's pro-forma from the library on its link, a
clerk's licence, a renewed import licence, consent withdrawn and given, an appointment ended and renewed, a registration
rejected, a supplier suspended and reinstated, rules added and turned off, the government sources read and a new PAFN
guide reviewed by Sila, notifications, a look-up, an inspector scanning a document's QR with a phone camera, public
verification). Stage 7 opens every party's seat from the sandbox (ADR 0017) and checks the rules core's command list
against the server's command log, and checks a file's history in the importer's browser down to the chain. Run:
`SCENARIO_PW=… SCENARIO_DB=… tests/e2e-live/scenario/run.sh --fresh` in `web/`, against a server set up as
`.github/workflows/scenario.yml` sets it up (the server's `REGULATION_MIRROR` on `scenario/sources-mirror.cjs` on port
8097: the live pages, or the edition a stage stages next).

A sandbox (ADR 0017, `SANDBOX=on`, test data only) lets Sila's admin open any party's seat from `/sandbox/` and read the
mail Sila sent; every act is still checked as that seat, the audit names the admin, the signature is the admin's own.

## Waiting on decisions or accounts outside the code

| What | Why it waits | Who |
|---|---|---|
| The A–Z scenario's weekly run | GitHub runs schedules from the default branch (`main`, which holds only the first commit); merging `sila-redesign` into `main`, or making it the default, starts the weekly run and the "Run workflow" button. Every night instead of weekly costs about 3,000 Actions minutes a month on a private repository | Owner |
| KGAC's circulars for the watcher | KGAC's sites answer only from Kuwait: from a server elsewhere the watcher leaves that source and says it waits for a Kuwaiti host (`HOST_COUNTRY=KW` reads it), rather than failing every week (gate G1) | Owner |
| Sending e-mail | The hosted app sends through Sila's Gmail account (Sila.team.kw@gmail.com) once Sila's admin has connected it at `/api/admin/gmail/start`: until then e-mails wait in the outbox and go out when it is connected (`MAIL_TRANSPORT=gmail`, over Gmail's HTTPS API). Every workflow e-mail has its own template (`web/src/lib/sila/mail.ts`, laid out in `server/src/mail/templates.ts`): the people who must act get it at once, the rest goes in the day's e-mail; addresses on reserved domains (`.example`, `example.com`, `.test`) are kept for the sandbox's mail view, never sent. Google's app is unverified (fine under 100 users): a verification review is due before wider use | Owner |
| Always-on worker | Done: the `sila` service runs on Render's Starter plan and stays up, so mail, screening, batching and anchoring run around the clock. `sila-signin` is still on the free plan and sleeps after 15 minutes idle (the first sign-in after a pause is slow) | Owner |
| Hosting real data in Kuwait | ADR 0006: Neon and Render (Frankfurt) are staging; production data belongs on a Kuwaiti host | Owner |
| Anchoring, deliveries and eBL titles on a public chain | Which chain (Base recommended; a test network for the sandbox, free), the three contracts deployed, a funded relayer or Coinbase's gas credits, `ANCHOR_*` and `CHAIN_*`; off until set (research/24 §7) | Owner |
| DCSA platform code | DCSA registers Sila's platform code; until then PINT runs against partners Sila registers itself | Owner, DCSA |
| The reader in production | An in-country model gateway (`ANTHROPIC_BASE_URL`), or `READER_ALLOW_ABROAD` on staging | Owner |
| Sila's OCR for scans | Where the OCR service runs (`infra/ocr`: about 400 MB and a few seconds a page); the server reads scans once `READER_OCR_URL` points at it | Owner |
| TradeTrust title mirror (#86) | Who holds custody of title on the mirror | Owner |
| Sila's seal on the PDFs it makes (#87) | The server seals each PDF it makes once a key and certificate are set (`SEAL_KEY`, `SEAL_CERT`); which certificate (a key in an HSM, or a qualified provider's, with its timestamp service) is still to choose | Owner |
| Kuwait's tariff straight from KGAC | KGAC's sites don't answer from outside Kuwait, so the tariff comes from hscode-kw.com's copy of it (`npm run ref:tariff`); from a Kuwaiti host, or under an agreement with KGAC, it can come from KGAC itself | Owner, KGAC |
| A rule Sila changes after a post's head signed it | New rules wait for the head's signature; a changed one (its wording or conditions) applies at once, recorded in the audit. Whether a changed rule should wait for a signature too | Owner, KGAC |
| Amending a paper bill issued in Sila | The holder of an eBL asks the issuer for an amendment from the file; a paper bill has no such step on the screens (the rule allows it to the importer or the broker). Amending paper means the originals going back to the issuer, which the flow would have to carry | Owner |
| An importer letting its broker release for it | Today the importer releases each document; its broker may pass on to customs and the agencies what it was given, where the appointment consents. Whether an appointment can also let the broker release to the supplier, the forwarder or the bank | Owner |
| Opening a file for goods that already left | The new-file form's departure date starts at today, so an importer can't record a shipment the supplier reports after it sailed | Owner |
| Withdrawing a release | A release is not withdrawn: the party may already have opened or downloaded the document. Stopping a party seeing a document from then on is possible, if wanted | Owner |
| A bill under a letter of credit consigned to the order of the issuing bank | Common practice; the bill editor offers the importer as consignee and the consignee check expects the importer. Allowing the bank changes the check and the endorsement chain | Owner |

## Fixed while running every party through

- The live screens sent commands concurrently, so a save and a send could reach the server out of order (a bill of
  lading went to the shipper without its number, vessel or weights); they now go one at a time, and the rules refuse
  to send or issue an incomplete bill.
- Issuing the bill of lading in Sila never handed the documents to the bank under a credit or collection.
- A bank or agent Sila added to its directory had no desk to open its link.
- The credit's number, amount and dates were made up; they are now the bank's, from the importer's copy.
- The import licence's validity was set to a year from registration; a company paper now counts on a file once its
  file is uploaded, and goes into the open files waiting for it.
- A technical evaluation's test date was set to the day it was entered; it is asked for.
- PAI's approved inspection bodies matched only by exact name ("Intertek", not "Intertek Testing Services Shanghai").
- Link rate limiting counted every request, so one office working several links was locked out; it counts only links
  that don't exist.
- "Yesterday" for a date due today, by the afternoon; the new-file form's "today" in UTC; dates are Kuwait's.
- Only 24 countries could be chosen; all of ISO 3166-1 can.
- Invoices in currencies other than the six known ones were converted at the dollar's rate.
- `GET /api/ref/tariff-version` failed on a wrong column name.
- Surrendering an eBL from the next step or the checklist went unsigned and the server refused it; it is signed.
- A foreign supplier finishing sign-up was told its registry extract had been uploaded; it uploads one on its papers.
- A file's nil duty showed as "KWD 0.000 · paid"; it says none to pay.
- PAI's approved-body check missed "SGS-CSTC Standards Technical Services" (names are now matched by their words).
- A GCC or Arab duty-free origin could never pass in the live product: the certificate of origin had no way to name the
  producer, and nothing recorded whether a company is registered to make goods. The supplier now says the certificate
  names it as producer, and Sila's reviewer records the registry's answer with the registry check.
- Production's base data carried a signature of Shuwaikh's document rules by a demo person; it starts unsigned, and
  the head of each post signs.
- A database set up before a change to the document rules kept the old ones (only a reset brought them in); the server
  now publishes each release's rules when it starts.
- Kuwait's tariff lacked HS 2022's six new headings (nicotine products, refrigerant mixtures, display modules, e-waste,
  drones, aircraft parts): the download had walked HS 2017's headings, so their codes were refused. Their 100 lines
  are in, with KGAC's agencies (a drone with a camera needs the Interior Ministry's security systems release).
- The land pre-clearance rule named Customs Instructions No. 24 of 2026 as a circular in Arabic. The rules' other sources
  were checked against their publishers on 4 Oct 2026: the instruction's 30 days, the GCC Common Customs Law's
  manifest articles (36 by land, 38–39 by air), the US ITA guide (April 2026), PAI's conformity list (unchanged).
- An amount in a currency Sila had no rate for was converted at the dollar's rate (an invoice in yen would have shown
  a duty estimate and a valuation signal hundreds of times too high), and the estimate from the supplier's invoice
  used the file's currency rather than the invoice's own. Without a rate there is no estimate and no comparison now;
  the currency pickers offer every currency in the Central Bank of Kuwait's table, and the invoice's currency is one.
- Two document sets for a bank on the same file could get the same reference (one time in sixteen): the demo's hash
  kept four bits of state, so ids cut from its tail barely varied. The hash is a proper mix now, and a set's reference
  is never one another set has. This was the intermittent failure in CI's bank-set suite.
- The declaration sheet filled in a made-up MicroClear temporary number and declaration number in the real product, so
  a broker could record an invented reference with one press. They start empty; the demo still fills them in.
- The importer's waiver of a credit's discrepancies wasn't signed, though it commits them to the documents as they are
  and the bank's own decision is signed. It is signed now.
- The bank's check compared the invoice's total with the credit's amount as if both were in the file's currency. An
  invoice in another currency than the credit's now fails the check (UCP 600 Art. 18 a), each figure in its own.

- A shipment arriving "today" counted as not arrived between midnight and 3 a.m. in Kuwait: the new-file form turned
  the day picked into midnight UTC. It is the start of the day in Kuwait now. This was why the road run couldn't record
  the release in CI: it ran in those hours.
- Dates without a time showed the viewer's own day, and the server's (UTC) in e-mails, so a day stored as the start of
  Kuwait's showed as the day before outside Kuwait. Every date shows Kuwait's day now, as times already did.
- The sanctions run read the lists page when the first of the three lists had come in; it waits for all three now.

Fixed in the A–Z scenario (5 Oct 2026):

- A verification showed no sanctions line until the daily screening ran; it says "not screened yet" until then, and
  the screening fills that line with its result (a first version of this fix left it unfilled when nothing matched).
- The Arabic notice for a document sent back used a masculine verb for every document; it reads "تصحيح مطلوب: <document>".
- An agency could only ask about documents already on the file; it can ask for any certificate issued abroad, and the
  question goes to the exporter.
- The importer's list dated the arrival notice from the loading date; it gives the day the agent can send it.
- Under a letter of credit, the broker was told "nothing for you to do" while the agent waited on it to hand in the
  original bill (the importer hadn't released the bill itself to the broker yet); the step follows the originals now.
- A company couldn't see the code other eBL platforms send its eBLs to; Company and team shows it.
- Colleagues who accepted their invitation stayed "Invited" for good; accepting clears it.
- Documents a link's contact signed read "Signed by docs · Supplier contact"; the contact is named by the name it signs
  with, and a forwarder's contact is labelled as one.
- A supplier could never change the bank account on its invoices (offered only on its link, which the server refuses);
  it changes it signed in, under Company and team, and the link says so.
- An eBL with a goods description or marks longer than 35 characters couldn't go to another platform; they go as
  DCSA's 35-character lines.
- A documentary collection took the invoice's amount but kept the file's currency, so the bank saw a euro invoice
  against a dollar collection; the collection takes the invoice's currency with its amount.
- An eBL a line issued into Sila from its own system read "From Sila" among the eBLs to attach; it names the line.
- The regulation watcher couldn't read PAFN's procedures manual after PAFN renamed the footer heading that ends its
  content; the marker takes the new heading.
- A supplier or forwarder could never add a document beyond its list (a pro-forma, a weight or analysis certificate):
  the link page has "Add a document" now.
- Customs' look-up showed demo references under "Try:" in the live product; only the demo shows them.
- "Scan a QR" never used a camera in the live product (a picked document stood in for a scan); it reads the camera,
  decoded on the device, and opens the document or Sila's public verification. The server's Permissions-Policy had
  forbidden the camera outright; it allows it for Sila's own pages (camera=(self)).
- A file's history in the live product showed every step "time-stamped" half an hour after it happened, the demo's
  rule, whatever the ledger held, and its check recomputed only the steps on screen. The check now verifies the
  ledger's own events for the file, each batch's Merkle proof and the newest anchor on the chain, and says how many
  are anchored and how many wait.
- The demo's supplier was told to sign in to change its bank account (a fix for the live product reached the demo,
  where the link is where it is changed); the demo keeps its own wording.
- `server/.env.example` said it listed every setting and missed fifteen (the exchange rates, the regulation watcher,
  the explorer and public node for anchors, the process's role); it lists all of them now.

## The procedure in one model (ADR 0018)

The order of an import's steps lives in `web/src/lib/sila/procedure.ts`. What isn't the user's to do (who acts, what
the record needs) is refused with its reason on the screen and a 409 from the server, logged as refused; what is only
still open is a flag: the screen says it beside the step and asks once, the user may go ahead, and the file records
who went ahead past what (`Shipment.wentAhead`, its history). Sila guides; the people doing the work decide
(`server/test/procedure.test.ts`). What it corrected:

- PAFN's food release and PAI's certificate of conformity were required before the declaration, and the dairy script
  had been arranged around that. MicroClear sends a declaration to the agencies once it is filed, so the agency now
  decides after filing and arrival; its recorded release fills the item with its reference, seen by the broker and
  customs at once; a re-test is not final; re-export or destruction blocks customs' release; an agreed warehouse
  request is the temporary release: customs releases the goods into that warehouse and the agency still decides there
  (its screen used to close once customs had released). The importer applies before the declaration, once what it
  applies with is in.
- Customs' signal "certificate not in yet; the goods arrive in N days" and the officer's "Not in yet" badge fired on
  those agency releases; they now say "After the declaration".
- The document guide told a broker it "declares with" the food release; it now shows the real steps (apply, the
  declaration reaches the agency, the agency's decision, customs' release). The next step told the broker to record
  customs' release while an agency still hadn't released; it now says what it waits for.
- The importer was told to apply for PAI's certificate before the supplier's inspection report it applies with was in.
- The demo's turmeric file had PAFN's release on a declaration still waiting for approval; PAFN's release now follows
  the declaration there too.
- Out-of-order commands were dropped silently; they are refused with the reason, in English and Arabic.
- Port steps took any order: the charges before the arrival notice, the delivery order before the charges and the
  bill, collection before release, the container's return before collection, the originals before the bank released
  them. Each now waits for what comes before it.
- A bill of lading with no container was taken to be part of a shared one; it now says so only when the issuer ticks it.
- A viewer's state was read query by query, so a command committing in between could show half done (CI saw an eBL
  attached to its file while the file still showed its bill of lading missing). It is now read in one snapshot
  (`server/test/projection.test.ts`).
- A carrier's or agent's link stopped offering the arrival date once the declaration existed, its own rule rather than
  the policy's; on a road import the declaration is filed before the truck arrives, so nobody could report the
  arrival that customs' release and the agency wait for. The link now asks the policy (dates move until release).
- Changing the supplier or forwarder on a file after they had sent documents, or naming a broker that isn't appointed,
  went through; both are refused. Dates with the ship leaving after it arrives are refused.

**Flags, not a fixed sequence.** The first version refused every step before its time, which forced users through a
fixed order. Now only who acts and what the record needs are refused. Going past what is open, at the user's
discretion and recorded: the broker prepares while a document is out for correction, missing, unconfirmed or not
released to it, or a check fails; the broker records customs' release from MicroClear while Sila's record still shows the
goods not here, the duty unpaid or an agency's release not in; an agency records its decision before the declaration is
filed or the goods arrive; a supplier, forwarder or agent sends a document before its usual date or before what it
usually follows (the agent's delivery order before its charges are paid); the carrier issues a bill before the shipper
approves the draft; the bank examines or releases before the presentation is complete; the port steps the guide offers.
Still refused: someone else's document, a declaration approved by someone not licensed, filed without approval or
without MicroClear's number, checked or released when nothing is filed, an agency outcome without its reference, a step
taken twice, anything on a cancelled file.

**Every record held to the procedure.** `outOfOrder` in `procedure.ts` reads a whole state and names each fact
recorded before what it waits for, by the times on the record: a declaration filed unapproved or before its approval,
checked before filing, released before the check, the arrival or the payment; an agency's document or decision before
the declaration was filed or the goods were here; customs' release before an agency's (except into an agreed
warehouse); the port's steps out of turn. A step past a flag is fine when the file records who went ahead
(`unrecorded` keeps only what the record can't hold and steps with no such record: data written around the actions).
`npm run check-order` runs it on a database. It runs on the demo seed and the fixtures
(`server/test/procedure.test.ts`), on the record the live run leaves (CI's live job) and at the end of the A–Z
(stage 7). What it found and what changed:

- The demo seed had four facts out of order, written straight into its files: PAI's certificate of conformity
  submitted by the importer on two files before their declarations were filed, PAI's release recorded on one of them
  a day before its filing, and a released declaration nobody had prepared or approved. Customs' question on one asked
  about that certificate before it could exist; it now asks about the inspection report. The seed records PAI's
  releases through the agency's own action at the time they happened, and its two supplier requests, which listed four
  documents by hand and missed the inspection report, are built from what each supplier owes.
- Tests that edited stored data to reach a case now reach it the way users would: the broker's message to the
  supplier is sent from the file, a declaration is prepared, approved, filed and checked from the declaration sheet,
  the supplier's request asks for the inspection report because the checklist does. Two demo tests that rewrote a
  file's codes or a supplier's profile in the browser's storage became server tests through the real commands: the
  supplier's invoice adding and dropping the tariff's releases (`server/test/tariff.test.ts`) and a free-zone origin
  (`server/test/rules.test.ts`); a contact known only by e-mail is now one the importer invited, signing from the link
  in Sila's e-mail (`server/test/sign.test.ts`). Database edits left in the server tests prove the database refuses or
  detects them (append-only tables, the ledger), stand in for the passing of time, or rebuild what an older release
  left behind.

## Security review (8–9 October 2026)

A review of the whole app traced 120 findings through the code. Fixed on 9 October, each with its test: script
injection on the signing window's last page; account takeover from a request link; an unconfirmed account catching an
invitation; links and e-mails between two parties seen by everyone on the file; the importer recording a bank's
decisions (a bank is named by an address at its own domain and signs on its link with a code e-mailed there); a PDF
that froze the active-content check; the reader's quadratic grouping and endless retries; the client choosing its own
IP address (`TRUST_PROXY=2` on the hosted app); every command loading every non-trading company; e-mail bursts. A
second batch the same day, on the owner's rulings: staff idle sign-out, e-mail change and old links; tokens out of the
log and out of stored e-mails; links that stop when their request closes or their party leaves; a supplier's changed
details re-checked and shown to its buyers; a brokerage's registration link only for the importer that alone invited
it; who was at the keys on a link; a replaced broker no longer amending; eBL acts and DCSA exchanges bound to the
eBL's own file, its bytes checked like uploads; bank decisions only to the importer and the bank; signatures bound to
their act and file; the ledger's history for the file's parties only; resource limits that hold the server up without
capping real work; the sandbox's reset and seats. Still open, with the fix proposed for each:
`docs/compliance/SECURITY_BACKLOG.md`. Then: the server takes only the parties the screens offer (a company of the kind its role takes, never a public body or Sila; a party asked only for what it owes); PNGs up to the standard 268 megapixels, large ones shrunk line by line for Sila's PDFs; the live scripts follow the product again (no certificate of conformity on the file, the forwarder's freight invoice under FOB, the supplier's verification checklist).

The live suites, brought up to the product on 9 October (run locally against a fresh database, Keycloak and chain):
`empty`, `everyone`, `everyone-air`, `everyone-road` and `everyone-exceptions` pass every step. The scripts no longer
look for what the product dropped when the declaration became Sila's last step (the land pre-clearance, PAFN's food
release and PAI's certificate as items, the eBL surrender after filing); the forwarder sends its freight invoice under
terms that leave the freight to the buyer (EXW, FCA, FAS, FOB), as the checklist asks; and links read as the server
answers them now (a closed space or a cancelled file stops the link). Found and fixed on the way: a corrected invoice
kept the old version's total although its lines changed (the totals the form adds up from the lines are added up again).
`live.cjs` runs first on a fresh chain, as in CI (a contract that already holds batch 1 refuses a second root).

Sila's admin can remove a company registered by mistake or for a test (gone from every list, its people's sign-ins
and links ended, its own files cancelled with their parties told; the record stays for the audit), and someone Sila
added at customs, an agency, a line or a bank. The hosted app's real world held only the 8 October test run's five
companies (file SF-26-01015) and two test officers (customs, PAI): they were removed on 9 October through the admin
screens, so the real world is empty for real users. The workflow simulation is apart and untouched.

## The regulatory corpus (12 October 2026, ADR 0025)

Sila holds 34 instruments article by article (`web/public/law/`, built by `scripts/law/build.py`) and cites 25 more;
every agency the tariff names is a body with its requirements (`requirements.ts`), each citing the articles it rests
on. The PAFN and PAI plans, the lab tests and the duty-free origin finding are built from those citations; every
citation opens the article. `server/test/law-corpus.test.ts` holds it together; the regulation watcher reads every
instrument's source. Gaps (sources that answer only from Kuwait, texts not obtained): `research/25_REGULATORY_CORPUS.md` §4.

## The eBL's parties (12 October 2026, ADR 0026)

Suppliers, forwarders, shipping lines, NVOCCs, ship agents and banks are parties with a role in law (`parties.ts`):
each gives the papers its role asks, with the article it is asked under (a bank its licence, BIC and LEI; a carrier its
terms and code; a ship agent its register entry and appointment), joining through a request link and the reviewer.
Title moves only along the path the bill's form and the payment set (credit, collection, open account, a bank the
goods are consigned to), a bank's move under its own reference, a refused set's eBL back to its presenter
(`transferEbl`); the seller names its bank (`nameSellerBank`). Carrier and bank seats open on their bills of lading
(`titles.tsx`). Tests: `ebl-title.test.ts`; citations in `law-corpus.test.ts`. Open: beneficial owners for every
party, the owner's call (`research/26_EBL_PARTIES.md` §5).

### The credit run on hosted (night of 12 October)

A file under a letter of credit from a new importer, broker, supplier, line, ship agent and both banks, each from its
own seat or link and its own test mailbox: draft bill, a change asked and made, the eBL issued to the issuing bank's
order, endorsed to the nominated bank, presented through it, honoured, endorsed to the importer, surrendered, the
delivery order issued. What it found, fixed (`research/26_EBL_PARTIES.md` §3): the port of loading required on a bill;
an eBL suggested under a credit when the banks are verified; the credit shown to its beneficiary and nominated bank; no
discrepancy for an invoice that doesn't state the credit number; one endorsement releasing the documents and the goods
(no separate release); the importer's bank card without the seller's bank; the broker held up only by what it declares
from; endorsements e-mailing only the new holder; the agent told the eBL was surrendered to it.

The same night a second file between the same parties, paid by cash against documents (SF-26-01025): supplier's
documents, the line's draft and eBL, endorsed to the remitting bank, the set presented through it to the collecting
bank, presented to the importer, endorsed to it on payment, the agent named, surrendered, the delivery order, the
declaration approved and filed (2026/IMP/551877). Fixed from it (§3 of the same note): URC 522 for a collection's
return, the collecting bank named as such, the supplier presenting only once the bill is issued, the importer told to
pay its bank first, the importer asked to name a missing agent, bank-step mails worded for who reads them, the line
offered the agents it already named.

## Next

1. The hosted sandbox runs (Render `sila` on the Starter plan, `sila-signin` on the free plan) with the workflow simulation's parties; the
   decisions it waits on for real users are in `READINESS.md`.
2. Vessel screening against the SDN list's vessels (the B/L names the vessel), as a signal on the file, if wanted.
3. #26 plain-language sweep; #23 the platform as a guide through the process.
4. Once `npm run kc:import` has run on every database: a migration dropping what sign-in kept before Keycloak
   (`users.password_hash`, the authenticator columns, recovery codes, sign-in counters, the `passkeys` table).
5. Website and films (`docs/build/FILMS_AND_SITE.md`): the home page's new opening and party sections are committed,
   not deployed; the Arabic walkthrough films come from `brand/film/walkthrough.cjs` (the importer's first cut has a
   draft voice; the published voice is the owner's choice).
