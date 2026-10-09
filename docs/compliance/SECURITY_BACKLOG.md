# Security backlog

What the security review of 8 October 2026 found that is still open, worst first, with the fix proposed for each. The
review traced each finding through the code and kept only those it could not refute (120 reports, many of them the same
issue seen from different sides; merged here). Written 9 October 2026.

## Fixed on 9 October

| Finding | What changed | Held by |
|---|---|---|
| Script injection on the signing window's last page | The page reflects only Sila's own codes and a well-formed signature id; its one script is pinned by hash; every HTML answer under `/api/` runs no script | `server/test/http-pages.test.ts` |
| Account takeover from a request link | Asking for an account from a link e-mails a set-up link to the company's address on record; whoever holds the request link gets nothing more | `server/test/api.test.ts` |
| An unconfirmed account catching an invitation | Accepting an invitation sets a new password on an account nobody confirmed, signs out its sessions and detaches its seats | `server/test/api.test.ts` |
| E-mails and links between two parties seen by everyone on the file | A request's link is visible only to the two companies it is between; a company sees only the e-mails Sila sent it | `server/test/projection.test.ts` |
| The importer recording the bank's decisions | A bank is named by an address at that bank's own domain; a bank signs on its link with its full name and a code Sila e-mails to that address (5 tries a code, 10 codes an hour) | `server/test/sign.test.ts`, `bank-space.test.ts` |
| One crafted PDF freezing the server | The active-content check reads the file once, inflates compressed object streams with a 64 MB cap, and refuses what it can't read (encrypted object streams, other filters, unfinished streams) | `server/test/scan.test.ts` |
| The reader's grouping of text lines growing with the square of the words; endless retries | Lines grouped in one pass; pages with more text runs than a document carries are unreadable; a read that stopped the process six times is set aside | `server/test/reader-bounds.test.ts` |
| Client-chosen IP address | `TRUST_PROXY` takes the hop count (2 on the hosted app: Cloudflare, then Render's balancer); the address is the one Cloudflare saw | `server/test/http-pages.test.ts` |
| Every command loading every non-trading company | A command reads the public bodies (customs, the agencies, Sila) and the companies on its files or named in its arguments, nothing else | `server/test/slice-load.test.ts` |
| E-mail bursts | The same e-mail to the same address goes once in 30 minutes; an address gets at most 30 workflow e-mails an hour; a company or link at most 300 sent for it an hour; past these the e-mail is held (the notice stays in Sila). A conversation e-mails once until it is read. Invitations: 20 a day before Sila verifies the company, 100 after; the same address can't join a team twice. Account e-mails: 5 an hour per person, 20 per address | `server/test/mail-burst.test.ts` |
| `claimAccount` callable from a link | System only | `server/src/core/registry.ts` |

## High

**H1. Naming any company as a party.** On a file, a party is named by its id: the supplier, the forwarder, the
shipping line or agent, the target of a request. Nothing checks that the company named is one the namer deals with, so
an importer (or a supplier on its link) can name another real company, a bank, customs, PAFN or Sila itself, and Sila
then issues a link that acts as that company on that file. In the paper world a company can write any name on a form,
but the other company is never bound by it: the paper doesn't carry its stamp. Here the link does act as it, and what
it does (an eBL issued, a delivery order, a document) carries that company's name in the record. Fix: a party named by
id must be one the namer already works with (on its files or its appointments) or one Sila's directory lists for that
role (carriers, banks); never customs, an agency or Sila; otherwise it is named by e-mail as a new party. Acts that
carry title (issuing and endorsing an eBL, a delivery order) on a link take the same e-mailed code as a bank's, to the
carrier's address in Sila's directory. Findings 6, 29, 30.

**H2. Memory exhaustion from images.** A PNG declares its own width and height; a small file can declare 20,000 ×
20,000 pixels and needs several gigabytes to decode. Joining photos into one PDF (`/api/blobs/pages`) and building a
bank set or filing package decode them in full, and the join reads up to 30 files of 25 MB before checking the total.
One upload can take the server down. Fix: read the dimensions from the file's header and refuse past 40 megapixels at
upload and before every decode; check the total size before reading the files. Findings 11, 14, 21, 22, 48, 51.

**H3. Text wrapping in Sila's PDFs.** When Sila builds a filing package or a bank set, it wraps each line of text by
trying longer and longer pieces of it, and for a word with no spaces it does this letter by letter. A goods
description of a few thousand characters without spaces makes the build run for minutes, holding the server. Fix: wrap
in one pass, measuring each word once and breaking long words at a fixed width. Finding 15.

**H4. Large bodies read before the caller is known.** Uploads (25 MB) and DCSA's JSON (40 MB) are read in full before
the server checks who is sending them, so anyone can make it read and hold that much per request, many at once; there
is also no overall request timeout, so a slow upload holds a connection indefinitely. Fix: check the session or link
in a hook that runs before the body is read on the upload routes; DCSA's routes check the partner's signature header
first; a request timeout. Findings 23, 42, 61.

## Medium

| # | Finding | Proposed fix |
|---|---|---|
| M1 | Request links never expire: a cancelled file, a party swapped off the file or a closed bank space still opens with the old link (35, 54, 74) | The link checks that its request is open and its party still on the file, in `who()` |
| M2 | `giveKyb` from a link overwrites a verified supplier's registry, signatory and bank account, and the bank check stays "ok" (36, 71) | Once verified, a change from a link is a proposal Sila's reviewer accepts; the bank check goes back to pending |
| M3 | A broker that opened a file can cancel or correct it after it was replaced or its appointment ended (37) | Check the broker is still the file's broker under a live appointment |
| M4 | `sendEblAway` and `surrenderElsewhere` write into any file id given, not the eBL's own file (38) | Take the file from the eBL |
| M5 | Bank decisions reach customs and the agencies through the file's history, though bank sets are hidden from them (39) | Bank events go in the importer's and the bank's view only |
| M6 | A brokerage another importer invited can be registered by a third party with its registration link; client invitations aren't tied to the address (40, 72) | The invitation token carries the address; registering with another address is refused |
| M7 | The public ledger event answer includes the previous event's hash, so one document opens the whole history of its file (43, 67, 84) | Drop `prev` from the public answer; parties get the history through their own view |
| M8 | Inbound DCSA can attach any existing Sila file to an eBL without sending its bytes; files arriving over DCSA skip the active-content check and antivirus (45, 50) | Attach only bytes the envelope carries; run the same checks as uploads |
| M9 | Customs and Sila staff's 30-minute idle timeout ends Sila's session but not Keycloak's, which signs them straight back in (31) | Keycloak's own idle timeout set to the same 30 minutes for those clients, or `prompt=login` after an idle expiry |
| M10 | A session can change the account's sign-in e-mail without signing in again (33) | Re-authentication at Keycloak before the change |
| M11 | Tokens in URLs (request links, invitations, resets) are written to the request log (34, 52, 66) | Redact the query string of those routes in the log serializer |
| M12 | Live updates: no limit on event streams per session, and the session isn't rechecked; state reads have no limit and one change makes many browsers refetch (58, 59) | One stream per session, rechecked on each event; a per-viewer limit and a shared in-flight read; browsers refetch at most every 2 s |
| M13 | Downloads and PDF builds hold whole files in memory with no rate or concurrency limit (60) | Stream from storage; a limit per caller |
| M14 | Uploads limited by count, not bytes; files nothing refers to are never deleted (62) | A daily byte budget per uploader; an hourly sweep of unreferenced uploads older than two days |
| M15 | Starting a signature has no limit and its rows are never swept (63) | A limit per caller; delete pending rows after a day |
| M16 | Every command, refused or not, stores its full arguments; the limit counts requests, not bytes (64) | Cap the stored arguments; count bytes |
| M17 | The daily round loads every open file into one command; repeated updates pile up unread notices (65) | Rounds in pages of 200; a repeated unread notice replaces the earlier one |
| M18 | Acts through a link are recorded as the link party's named person, not whoever was at the keys (68) | Record the link (and the sandbox admin, when there is one) as the actor, with the typed name |
| M19 | A signature isn't bound to the act it authorises: any fresh signature of the signer passes any signed command (73, 82, 92) | The statement's digest includes the command and its arguments; the command checks it |
| M20 | Sandbox reset fails once a real company's ledger events were batched, and rolls back security state (removed staff return, rotated keys work again) (70, 77) | Keep security state and batched events out of the reset |
| M21 | The public chain will publish the raw SHA-256 of each delivered document, which the public verifier treats as the key to the document's details (76) | Publish a keyed hash; the verifier asks for the file itself |

## Low

| # | Finding | Proposed fix |
|---|---|---|
| L1 | Registration answers differently for an address already registered (78) | The same answer either way |
| L2 | Keycloak's account console lets a person change their e-mail there, outside Sila's confirmation (79) | Turn the account console's e-mail editing off |
| L3 | A newer reset or e-mail-change link doesn't end the older ones (80, 96) | Using or issuing one ends the others |
| L4 | A supplier's record shows its other buyers and their refused files to every company dealing with it (81) | Show each buyer only its own |
| L5 | The invitation-link route bypasses the command pipeline (suspension and verification gates, audit) (83) | Run it as a command |
| L6 | Internal error messages reach clients; no root error handler (85, 106) | One error handler: a code and a reference, the detail in the log |
| L7 | Documents are cached by the browser for 24 hours (86) | `no-store`, as the rest of the API |
| L8 | Verifying by document number shows an eBL's current holder (87) | Show the holder only to parties |
| L9 | `editOrg` takes any string as a company e-mail; the mail library can split it; `mailto:` links unencoded (88, 99) | Validate as one address; encode |
| L10 | Rule conditions have no length caps (89) | Caps |
| L11 | Outbound fetches: idle timeout, not total; no size cap on bodies (90) | A total timeout and a size cap |
| L12 | The sandbox mail view shows Sila staff's own reset and e-mail-change links to every Sila admin (91) | Hide account e-mails of Sila staff |
| L13 | Gmail consent state replayable for 15 minutes, not bound to the admin's browser (93) | Bind it to the admin's session |
| L14 | Live one-time tokens kept in plain text in the outbox and mails (94, 104) | Drop the token from the stored payload once sent |
| L15 | The secret scan misses Sila's own secret variable names; `.gitignore` misses some secret files (95) | Add them |
| L16 | Production accepts a non-HTTPS `PUBLIC_URL` (97) | Refuse it in production |
| L17 | The new-shipment draft stays in the browser after sign-out (98) | Clear drafts on sign-out |
| L18 | Public verify, ledger history and the jobs health check run unbounded queries per call (100, 101, 102) | Indexes, pagination and a short cache |
| L19 | Starting a sign-in writes a row per call with no limit (103) | A per-address limit |
| L20 | Sandbox reset erases the admin accountability trail (105) | Keep it |
| L21 | Append-only tables have no `TRUNCATE` guard, and the app's role can disable the guards (107) | A `TRUNCATE` trigger; a role without that right |
| L22 | `my-data` omits some data the privacy notice says Sila holds (108) | Add it |
| L23 | eBL transfers check only "verified", not suspension or a sanctions hold (109) | Check both |
| L24 | Inbound DCSA accepts envelopes for unverified recipients and an issuance manifest signed by an unknown key (110, 112) | Refuse both |
| L25 | A simulated customs or agency seat can act on a real company's file by id (111) | The world check covers the acting officer |
| L26 | The OCR service: no page-size limit; open when `OCR_TOKEN` is unset; token compared in non-constant time (113, 114) | Limits; refuse without a token; constant-time compare |
| L27 | Live-update events give officers the ids of every shared file and its parties (115) | Send ids only to those who see them |
| L28 | In the sandbox, a Sila admin can open another Sila staff member's seat (116) | Refuse staff seats |
| L29 | `/api/dcsa/receiver` lets unverified and suspended companies use Sila's partner credential (117) | Verified, not suspended |
| L30 | Bank-set references have 24 random bits but unlock signer names on the public verifier (118) | 128 bits |
| L31 | CI workflows run unpinned third-party code with an unrestricted token (119) | Pin actions; read-only token by default |

## Note

The banks' domains (`web/src/lib/sila/banks.ts`) come from the banks' own sites. A bank whose trade finance desk writes
from another domain is refused until the domain is added there.
