# SEC: security, privacy and operations findings (M10, M15)

Agent SEC, wave 2, 6 December 2026. Branch `audit/completion-2026-12-06` on `release0`. Every run was made on the local
stack only (server on http://localhost:8080 as `serve.sh` starts it, Postgres container `pg`, Keycloak on :8180, the
demo scenario reset with one password for every seeded person). Nothing was sent to Test, Production, Neon or Render.
Scripts and their raw output: the scratchpad's `audit/SEC/` folder (`p01.mjs` to `chain.mjs`, `*.out`, `routes.json`).
No secret is quoted; the only key named is CI's public test secret that `serve.sh` uses.

Severity: Critical (exploitable now, data of others or the evidence lost), High, Medium, Low.

## Part 1. The review's security items (PLATFORM-REVIEW §5, items 1 to 13)

1. MFA never required: confirmed, SEC-A001.
2. Staff API keys reach the admin routes: confirmed, SEC-A002 (and SEC-A003 for the sandbox's mail view).
3. CSRF header compared with `!==`: confirmed in code, Low, SEC-A016 (with logout taking no CSRF header).
4. `TRUST_PROXY` defaults to "true": confirmed, SEC-A004.
5. Fallback CSP with `'unsafe-inline'`: dropped as a finding. All 87 HTML pages of the live build carry their hash pin
   (`find web/out-live -name '*.html'`: 87, unpinned 0) and are served with a hash-only `script-src`; the fallback
   reaches only static assets (an SVG such as `/next.svg`) and directory redirects (`/login` 301). Recorded in M10-asvs
   V14.4.3.
6. `/api/verify` describes documents to anyone: confirmed, Low, SEC-A017.
7. A session stays alive while Keycloak can't be reached: confirmed, SEC-A010.
8. Render's settings: each part confirmed where it can be run locally (the same settings): app as schema owner SEC-A005,
   no `FILES_KEY` SEC-A006, `CLAMAV=off` SEC-A007, mail to the log SEC-A008, backups SEC-A009, Frankfurt SEC-A011.
   Render's live values themselves were not read (this agent may not touch Render): `unknowns/SEC.md` U1.
9. Request links with no fixed expiry, tokens sealed not hashed: confirmed, SEC-A012.
10. `commands.args` and signatures' IP and user agent kept forever: confirmed, SEC-A013.
11. Outbound fetches follow redirects to any host: confirmed, SEC-A014.
12. CI's OWASP ZAP step never fails a release: confirmed, SEC-A015.
13. The test reset route has no authentication: confirmed, SEC-A018.

## Part 2. Findings

### SEC-A001 MFA is never required, for customs officers and Sila's staff included (High)
- Where: `server/src/routes/oidc.ts:222` and `server/src/routes/test-sign-in.ts:51` create every session with
  `mfaDone: true`; `http/caller.ts:83` then accepts any session with `mfaAt` set.
- Rule: ASVS 4.0.3 V4.3.1 (administrative interfaces use MFA), V2.2.1, V1.2.4; ISO 27001 A.8.5 as `soa.md` claims it;
  CLAUDE.md "government-grade from day one". CITRA Data Privacy Protection Regulation 26/2024 asks for appropriate
  technical measures (Body grade: the regulation does not name MFA).
- Evidence (P01, `p01.out`): signed in through Keycloak's form with the password alone as
  n.almutairi@customs.gov.kw, mariam@sila.kw (Sila owner, every permission) and khalid@almirqab.com.kw. Each
  `GET /api/auth/me` answered `"mfa":{"enabled":false,"done":true}`; each `GET /api/state` answered 200. Mariam then made
  an API key and deleted a person (SEC-A002) with no second factor at any step.
- Fix: require an authenticator (TOTP or passkey) at Keycloak for every seat at customs, an agency and Sila
  (`CONFIGURE_TOTP` required action for those users, or a realm flow by group), set `mfaDone` from the ID token's `acr`
  or `amr`, and refuse strict seats without it.
- Guarding test: a db test that signs in a customs and a Sila seat without an authenticator and expects 401
  `second_factor_needed`; a live suite that enrols one and acts.

### SEC-A002 A Sila staff API key reaches every admin route: account deletion, company removal, mail, previews (High)
- Where: `server/src/http/staff.ts:11` (`staffWith` checks the seat and its permissions, not how the caller came in);
  `http/caller.ts:77` (a bearer key becomes a seat); routes `api.ts:125,138,156,170`, `ops.ts:54,60,70,89`,
  `ledger.ts:131,137`, `reader.ts:48`, `regulation.ts:22`, `screening.ts:23`, `suggestions.ts:48`, `dcsa.ts:134`.
- Rule: ASVS V4.3.1, V3.5.2 (static keys only where unavoidable), V1.4.4; least privilege (V4.1.3).
- Evidence (P02, `p01.out`, `routes.json`): an "act" key made by mariam@sila.kw (sign-in again, then
  `POST /api/auth/api-keys/issue` 200, hint `sila_WqCu`) then, with only `Authorization: Bearer`:
  `POST /api/admin/people/delete {"person":"p-ravi","reason":"audit probe P02"}` 200 `{"ok":true}` (Ravi Menon's seat
  ended, his address erased); `POST /api/admin/companies/remove {"orgs":["izmir"],"preview":true}` 200;
  `GET /api/preview/desks` 200; `GET /api/admin/mail/recent` 200; `GET /api/ops`, `/api/admin/chain`,
  `/api/ledger/check`, `/api/reader/stats`, `/api/regulation`, `/api/screening`, `/api/admin/suggestions`,
  `/api/dcsa/partners` 200; `POST /api/ledger/batch` 200. A key lasts 90 or 365 days and is never asked for a second
  factor or an idle timeout (the 30-minute idle rule binds sessions only).
- Fix: `staffWith` refuses `w.key` (and so does every route whose caller is in the admin workspace), or a key made in
  Sila's workspace is refused at issue.
- Guarding test: `server/test/sila-permissions.test.ts` (or a new one): an admin-workspace key on each admin route
  answers 403.

### SEC-A003 In a sandbox, Sila's staff read every person's password reset link and can take the account (High on Test)
- Where: `server/src/routes/ops.ts:70` returns each e-mail's text where `SANDBOX=on` (`render.yaml:105`, Test).
- Rule: ASVS V2.5.6, V8.3.5; ADR 0017 accepts admins reading the sandbox's mail, but not taking accounts.
- Evidence (P02b, `chain.out`): with a read-only staff key, `POST /api/auth/password/forgot
  {"email":"mona@almirqab.com.kw"}` 200 (anyone may ask), then `GET /api/admin/mail/recent?to=mona@almirqab.com.kw` 200
  with the text "Set a new password: http://localhost:8080/reset-password/?token=…", then
  `POST /api/auth/password/reset` with that token 200, then Keycloak's form with the new password signed in to
  `/broker/` as Mona. The same works from a staff session.
- Fix: drop reset, invitation, e-mail-change and sign-code links from the sandbox's mail view (keep the subject and the
  rest of the text), or show them only for the reviewer's own address.
- Guarding test: `sandbox.test.ts`: a reset e-mail read through `/api/admin/mail/recent` carries no token.

### SEC-A004 `TRUST_PROXY` defaults to "true": any client names its own address and walks past every per-address limit (Medium)
- Where: `server/src/config.ts:30`; `app.ts` `proxies()`. `render.yaml:111` sets "2" for the hosted app (not read live,
  U1); `serve.sh` and any deployment without the variable run with "true".
- Rule: ASVS V2.2.1, V11.1.4, V14.5.4.
- Evidence (P04, `p04.out`): 33 requests with a bad API key and the same `X-Forwarded-For: 203.0.113.7`: 30×401 then
  429, 429, 429; the same 33 with a new `X-Forwarded-For` each: 33×401, never 429. The same holds for the limits on
  links (`LIMITS.link`), sign-ups, `/api/verify` and the tariff, all keyed on `req.ip`.
- Fix: default `TRUST_PROXY` to "false" (or "1"), and make production refuse "true".
- Guarding test: `http-pages.test.ts`: with the default, an `X-Forwarded-For` does not change `req.ip`.

### SEC-A005 The app runs as the schema's owner: its own login lifts the append-only guards on the audit, the ledger and signatures (High)
- Where: `server/src/db/roles.ts` (`grantApp`) exists but `APP_DB_ROLE` is set only in `infra/stack/compose.yaml:100`;
  `render.yaml` has none, so Test and Production serve as the owner that ran the migrations. SECURITY_BACKLOG O1 is
  "fixed" in code, not where Sila runs.
- Rule: ASVS V7.3.3, V1.2.1, V14.1.3; Law 20/2014 on Electronic Transactions (evidence integrity, Body grade).
- Evidence (P08, `p08.out`), as the app's login `sila`: an `update audit` with the guard on: `ERROR: the audit table is
  append-only`; then `alter table audit disable trigger user; update …; delete …; enable trigger user` all succeeded
  (11 rows of 12 left), rolled back. The same on `ledger_events` (`DELETE 1`). Tamper detection then catches a careless
  change (`/api/ledger/check`: "its content doesn't give its hash", "the head doesn't point at the history's last
  event", "audit:AU-… changed since its last recorded event", `tamper.out`, `tamper2.out`), but the same login can
  also rewrite `ledger_heads` and the batches, and anchoring is off: a consistent rewrite is not proved detectable
  (U5).
- Fix: on Render, a separate login for the app (`APP_DB_ROLE`, migrations run by the owner as a pre-deploy job), and
  anchoring switched on or the batch roots published elsewhere.
- Guarding test: `db-roles.test.ts` exists; add a start-up check that refuses `NODE_ENV=production` when the app's
  login owns the guarded tables.

### SEC-A006 No `FILES_KEY`: one secret, `APP_SECRET`, opens every file, every link and every Keycloak refresh token (Medium)
- Where: `server/src/core/blobs.ts:35-36` derives the files key from `APP_SECRET` when `FILES_KEY` is unset (Render
  sets none); `core/sealed.ts` seals link tokens, and `auth/kc-session.ts` refresh tokens, under the same secret.
- Rule: ASVS V6.4.1, V6.4.2, V1.6.1 to V1.6.3.
- Evidence (`fixtures.mjs`): with `APP_SECRET` alone (CI's public test secret, as `serve.sh` sets it), HKDF and
  AES-GCM opened `requests.data.tokenSealed` of REQ-0412, and the opened token used as `x-sila-link` answered
  `GET /api/state` 200 with the file (`routes.json`, caller "link"). A database copy plus that one variable opens all.
- Fix: set `FILES_KEY` apart from `APP_SECRET` on both platforms and run `rewrapFiles`; keep each in a secrets store,
  not a dashboard field; document rotation in `MOVING-SERVERS.md`.
- Guarding test: production start refuses a missing `FILES_KEY` (config.ts), as it does `CLAMAV`.

### SEC-A007 No antivirus where Sila runs: a file carrying the EICAR test signature is kept (Medium)
- Where: `render.yaml:40` `CLAMAV=off`; `server/src/lib/scan.ts` `admissible()` then checks only the type and a PDF's
  active names.
- Rule: ASVS V12.4.2.
- Evidence (P20, `pup.out`): `POST /api/blobs` with a PDF whose `/Info` holds the EICAR string: 201
  `application/pdf`. The other hostile files were refused as designed: HTML as PDF 415, `/JavaScript`, `#`-escaped
  `/J#61vaScript`, JavaScript in a compressed object stream, `/Launch`, `/EmbeddedFiles` all 422 `active_content`; a
  200 MB deflate bomb 422 `too_complex` in 43 ms; a PNG declaring 60000×60000 422 `image_too_large`; SVG 415; empty
  422; 26 MB 413. Accepted beside EICAR: a PDF header followed by HTML and script (served back as `application/pdf`,
  `nosniff`, `inline`, CSP `default-src 'none'`), a PDF with a ZIP appended, a TIFF header followed by HTML, a PDF with
  a `/URI` open action (SEC-A022).
- Fix: ClamAV beside the app (the production stack has it, `infra/stack`), `CLAMAV` required, not `off`, when
  `NODE_ENV=production`.
- Guarding test: `scan.test.ts` with a clamd stand-in that reports EICAR.

### SEC-A008 Mail transport `log`: nothing is delivered, and each recipient and subject goes to the host's log (Medium)
- Where: `render.yaml:49-50`; `server/src/mail/outbox.ts:275,306`.
- Rule: ASVS V7.1.2 (personal data in logs), V8.3.4; CITRA DPPR 26/2024 (purpose and minimisation, Body grade).
- Evidence (`serve.log`): lines such as `{"to":"khalid@almirqab.com.kw","subject":"Shipment SF-26-0418 · Gulf Horizon
  Trading …","msg":"e-mail (log transport: not sent)"}`; 31 addresses in the local log after the runs. On Render the
  log is kept by Render (Frankfurt, its retention).
- Fix: a real transport (Brevo or Gmail as `render.yaml` describes) with the domain set up (SEC-A020); log the outbox
  id, never the address and subject.
- Guarding test: a test that the log transport's line carries no `@`.

### SEC-A009 No backup apart from the provider, and no restore drill on record (Medium)
- Where: `docs/compliance/isms/continuity.md:23-24` ("Waiting on the owner: storage under another account"); nothing in
  the repository schedules an export.
- Rule: ASVS V8.1.5, V8.1.6 (level 3, here because the review raised it); ISO 27001 A.8.13 as `soa.md` claims it.
- Evidence (local drill, this run): `pg_dump -Fc sila_manual` 1.01 s (1.78 MB dump of a 21 MB database),
  `pg_restore` into a new database `sila_restore_audit` 1.04 s, row counts equal on nine tables (shipments 11, docs 87,
  audit 14, ledger_events 55, blobs 10, blob_chunks 10, users 33, sessions 25, requests 5), 8 user triggers restored;
  a server started on it (port 8081, same `APP_SECRET`) answered `/api/health`, `/api/verify` and
  `/api/ledger/batches`. The restore needs `APP_SECRET` (SEC-A006) to open any file: a backup without it is unreadable.
- Fix: the daily encrypted export the continuity plan names, a restore drill every six months logged in
  `continuity.md`, and the secret's sealed copy tested with it.
- Guarding test: a scheduled job that restores last night's export into a scratch database and runs `/api/ledger/check`.

### SEC-A010 A Sila session outlives Keycloak: a disabled officer keeps working while Keycloak can't be reached (Medium)
- Where: `server/src/auth/kc-session.ts:25-27` (`catch { return true; }`).
- Rule: ASVS V3.3.1, V3.3.2; CLAUDE.md "government-grade".
- Evidence (P07, `p07.out`): n.almutairi@customs.gov.kw signed in; her Keycloak user disabled (admin API 204); the
  session's last check set ten minutes back; Keycloak stopped: `GET /api/auth/me` 200 and `GET /api/state` 200. Once
  Keycloak was back: 401. With no bound, a session lives its 12 hours (30 idle minutes for customs) on an outage.
- Fix: after a failed check, allow a short grace (say 15 minutes since the last good check), then end strict seats'
  sessions; log each failed check.
- Guarding test: a db test with an `idpCheck` that throws, beyond the grace, expects 401 for a strict seat.

### SEC-A011 Every document, declaration and person is held in Frankfurt; nothing is hosted in Kuwait (High against the north star)
- Where: `render.yaml:12,121` `region: frankfurt`; Neon `eu-central-1` (CLAUDE.md, `isms/privacy.md` sub-processors).
  Data that leaves on top: e-mail through Gmail (United States), the reader through Anthropic where switched on,
  company names and domains to Wikidata, GLEIF, GDELT, RDAP.
- Rule: CLAUDE.md principle 4 (Kuwait hosting); CITRA Cloud Computing Regulatory Framework (government data classified,
  Text grade for the framework's existence, the classification of customs data is U2); CITRA DPPR 26/2024 on transfers
  (Body grade).
- Evidence: the configuration above; `privacy.md` "Production is to be hosted in Kuwait". No run can change where a
  host is; the finding is the gap between the stated rule and the configuration.
- Fix: an owner decision (OWNER-DECISIONS: hosting in Kuwait) and a host in Kuwait before customs data flows.
- Guarding test: none possible in code; the release gate names the region.

### SEC-A012 Request links never expire on their own, and their tokens are kept sealed, not hashed (Low)
- Where: `web/src/lib/sila/view.ts:51-67` (`linkLive`: a link lives while its party is on the file; `until` only for
  bank spaces); `server/src/core/sealed.ts` (tokens sealed so the importer can copy a link again); SECURITY_BACKLOG O2.
- Rule: ASVS V3.3.2, V2.7.2 by analogy, V6.4.1.
- Evidence: all five demo requests have `token_hash` (64) and `data.tokenSealed`, none `until`
  (`select … from requests`); the sealed token opened with the app's secret worked as a link (SEC-A006). A withdrawn
  link (state done, withdrawn) and a cancelled file's link answered 410 on every protected route and reached only the
  public ones (`closed.json`).
- Fix: as O2 proposes; plus a fixed lifetime (for example 90 days from the last use) renewed by the importer.
- Guarding test: `links-keys.test.ts`: a link unused past its lifetime answers 410.

### SEC-A013 Personal data is kept forever: commands' arguments, signatures' IP address and browser (Medium)
- Where: no purge for `commands`, `signatures`, `messages`, `mails`, `docs` (only sessions, rate limits, auth tokens,
  the outbox after 12 months and unreferenced uploads are swept: `grep "delete from"` over `server/src`).
  `isms/privacy.md` promises "5 years after the file closes".
- Rule: CITRA DPPR 26/2024 (storage limitation, Body grade); GDPR Art. 5(1)(e) for people in the EU; ASVS V8.3.8.
- Evidence: `commands` columns `args`, `result`, `user_id`, `person`; `signatures` columns `ip`, `user_agent`. After
  the staff key deleted Ravi Menon's account (P02), the command row `deleteAccountOf ["p-ravi","audit probe P02"]`
  stays, and every command he sent keeps its arguments; nothing in the code ever removes them.
- Fix: a retention job: commands' arguments dropped (digest kept) after the file closes plus 5 years, signatures' IP
  and browser after the same; the ledger keeps its hashes.
- Guarding test: a db test that runs the job on a file closed six years ago.

### SEC-A014 Outbound fetches follow a redirect to any host, an internal address included (Low)
- Where: `server/src/lib/get.ts:34-37`.
- Rule: ASVS V5.2.6, V12.6.1.
- Evidence (P11, `p11.out`): `get("http://127.0.0.2:18090/registry")`, whose answer is `302 Location:
  http://127.0.0.1:18091/latest/meta-data/`, returned 200 from `http://127.0.0.1:18091/latest/meta-data/` with
  "internal-only answer". The callers fetch fixed public hosts (sanctions lists, GLEIF, VIES, Comtrade, FX, RDAP,
  Wikidata) and the regulation watcher's sources, so the risk is a compromised or redirected upstream, and https→http
  downgrades.
- Fix: refuse redirects to private, loopback and link-local addresses and from https to http; cap to the source's
  registrable domain where it is fixed.
- Guarding test: a unit test with a local redirecting server, expecting a refusal.

### SEC-A015 The release run's OWASP ZAP scan can never fail it (Low)
- Where: `.github/workflows/ci.yml:339-346`: `continue-on-error: true`, `zap-baseline.py … -I` and `|| true`.
- Rule: ASVS V1.14.3, V14.1.1.
- Evidence: the file as committed; no run needed.
- Fix: fail on High and Medium alerts with a reviewed rules file of accepted ones.
- Guarding test: the workflow itself.

### SEC-A016 Account routes compare the CSRF header with `!==`, and sign-out takes none (Low)
- Where: `server/src/routes/auth.ts:80` (`!==`, not `safeEqual` as `http/caller.ts:108` uses); `auth.ts:174` logout.
- Rule: ASVS V4.2.2, V13.2.3, V6.2.8 (level 3).
- Evidence (P03, `p04.out`): `POST /api/auth/logout` with `x-sila-csrf: wrong` answered 200 `{"ok":true}` and ended
  the session (the next command 401 `signed_out`). A cross-site sign-out is held off by `SameSite=Lax` on the cookie;
  the timing difference of `!==` over the network was not measured and is not practical to exploit.
- Fix: `safeEqual` in `sessionFor`; logout through `sessionFor`.
- Guarding test: `accounts-hardening.test.ts`: logout with a wrong header keeps the session.

### SEC-A017 `/api/verify` tells anyone who sent a document and when, and with the file's fingerprint the signer's name (Low)
- Where: `server/src/routes/verify.ts:67-97`, `describe()`.
- Rule: ASVS V8.3.4; CITRA DPPR (a person's name to the public, Body grade). By design for customs' verification
  (research/06); the question is how much.
- Evidence (P06, `pver.out`), signed out: `GET /api/verify?q=PGLU2690550` 200 type EBL, number, version, date,
  sender "Jebel Ali Distribution", verified; `GET /api/verify?q=<SHA-256 of the file>` 200 adds the signer "Rashid
  Khan", the fingerprint, the eBL's state "surrendered" and its holder "Gulf Maritime Agencies"; `?q=CR 412086` names
  Gulf Horizon. Limited to 300 look-ups per 5 minutes per address, which SEC-A004 lets a client multiply.
- Fix: by number, show only "issued through Sila on <date>, sender verified"; the signer's name only to the parties.
- Guarding test: `api.test.ts` verify: no `signer` for a signed-out look-up.

### SEC-A018 The test routes answer anyone where they are on: reset the whole platform, read anyone's e-mail (Low)
- Where: `server/src/routes/test.ts:20-62`; held off only by `TEST_ROUTES` and `NODE_ENV !== "production"`
  (`config.ts` refuses `TEST_ROUTES` in production; Test runs `NODE_ENV=production` by `render.yaml`).
- Rule: ASVS V14.2.2, V14.3.2.
- Evidence (`t1.mjs`): `POST /api/test/reset {"scenario":"demo","password":"…"}` with no cookie: 200 `{"ok":true}` in
  5.1 s, every Keycloak user recreated; `GET /api/test/mail?to=fatima@gulfhorizon.com.kw` signed out: 200
  (`routes.json`, caller anon).
- Fix: also require a token (`TEST_ROUTES_TOKEN`) and refuse the routes on any `PUBLIC_URL` that is not localhost.
- Guarding test: a config test that `TEST_ROUTES` with a public https `PUBLIC_URL` is refused.

### SEC-A019 A command named after an Object property answers 500 (Low, bug)
- Where: `server/src/core/execute.ts:60` (`REGISTRY[name]` reads inherited properties).
- Rule: ASVS V5.1.3, V7.4.1.
- Evidence (M12, M13, `misc.out`): `POST /api/commands/constructor` and `/api/commands/__proto__` as the importer: 500
  `{"error":"internal"}`; log `TypeError: Cannot read properties of undefined (reading '_zod') at parseArgs
  (execute.ts:67)`.
- Fix: `Object.hasOwn(REGISTRY, name)`.
- Guarding test: `api.test.ts`: both names answer 404 `unknown_command`.

### SEC-A020 sila-trading.com has no SPF, DKIM or DMARC, and the configured sender would fail DMARC (Medium)
- Where: DNS at Wix (CLAUDE.md); `render.yaml:55` `MAIL_FROM=Sila <SilaTeam@proton.me>`.
- Rule: RFC 7208, 6376, 7489; ASVS V14.1.3 by extension.
- Evidence (public DNS over HTTPS, `dns.google/resolve`): `sila-trading.com TXT` only the Google site verification, no
  `v=spf1`; `_dmarc.sila-trading.com` NXDOMAIN; no MX; no DKIM key at the selectors google, default, selector1,
  selector2, brevo, mail, k1, protonmail, protonmail2, protonmail3, s1, s2, dkim. `_dmarc.proton.me` is
  `p=quarantine; aspf=s; adkim=s`: mail sent from Brevo or Gmail as `@proton.me` fails alignment and is quarantined.
  Anyone can send mail as `@sila-trading.com` today.
- Fix: send from `@sila-trading.com` (or a subdomain) with SPF for the provider, its DKIM key, and DMARC `p=none`
  then `quarantine`; an MX or a null MX.
- Guarding test: a release check that resolves the three records.

### SEC-A021 A busy brokerage's whole state is slow and large (Low, M15)
- Where: `GET /api/state` (`routes/api.ts:187`, `core/projection`).
- Rule: research/23 §12.5 targets (p95 under 300 ms for slices: met); the whole read is "for the record".
- Evidence (`npm run scale` on a scratch database, 300 files and 30 people at Al-Mirqab, 1,472 documents): one person's
  state 4,818 KB JSON (141 KB compressed), built in 2,300 ms (median of 7, slowest 2,820 ms); 20 people reading at once
  for 11 s: p50 882 ms, p95 1,141 ms. Slices met the targets (10/s for 60 s: state p95 64 ms; 100/s for 10 s: state
  p95 79 ms, writes p95 72 ms, no errors).
- Fix: page the whole read (files by page, as the round does), or keep it per person.
- Guarding test: `load.yml` with a whole-state target.

### SEC-A022 Uploads accept polyglot files and PDFs with link actions (Low)
- Where: `server/src/lib/scan.ts` (`ACTIVE` has no `/URI`; `sniff` reads only the first bytes).
- Rule: ASVS V12.2.1, V12.5.2.
- Evidence (P20, `pup.out`): kept: `%PDF-1.4` followed by `<html><script>` (served as `application/pdf`, `nosniff`,
  `inline`, CSP `default-src 'none'`, so not run by a browser from Sila's origin); a PDF with a ZIP appended; a TIFF
  header followed by HTML; a PDF whose open action is `/URI` to an outside address. A party downloading such a file
  opens it in its own viewer.
- Fix: parse the PDF (pdf-lib already loads it for pages) and refuse trailing data after `%%EOF` and open actions of
  any kind; re-render images.
- Guarding test: `scan.test.ts` with each sample.

### SEC-A023 No alert on attacks: failed sign-ins, refused keys or request spikes reach nobody (Low)
- Where: `ops/` health checks cover jobs only (`/api/health/jobs`); Keycloak keeps events 90 days
  (`eventsExpiration 7776000`), unread by Sila.
- Rule: ASVS V7.1.3 (logged: yes), V8.1.4, V11.1.7, V11.1.8 (alerting: missing).
- Evidence: 11 wrong passwords locked yousef@gulfhorizon.com.kw (B01, `brute.out`) and 33 bad API keys hit 429 (P04)
  with no notice in Sila's admin or the log beyond the request lines.
- Fix: a job that reads Keycloak's login errors and Sila's 401/403/429 counts and tells Sila's admin past a threshold.
- Guarding test: a db test of the job with planted counts.

### SEC-A024 The session cookie has no `__Host-` prefix, and people can't see or end their other sessions (Low)
- Where: `server/src/routes/oidc.ts:224` (`sila_session`, `path=/`, `SameSite=Lax`, `Secure` only from an https
  `PUBLIC_URL`); no route lists or ends one's sessions (only a password change ends them).
- Rule: ASVS V3.4.4, V3.3.4.
- Evidence: the cookie set at sign-in (`lib.mjs` jar: `localhost:8080|sila_session`); `/api/auth/my-data` lists
  sessions, no route ends another.
- Fix: `__Host-sila_session`; an account page list with "sign out everywhere else".
- Guarding test: `accounts-hardening.test.ts`.

### SEC-A025 A deeply nested command body answers 500 (Low, bug)
- Where: `server/src/routes/api.ts:253` (`JSON.stringify(b.data.args)` on a 5,000-deep array).
- Rule: ASVS V5.1.4, V7.4.1.
- Evidence (M10, `misc.out`): `{"args":[[[[…5000 deep…]]]],"key":"deep-json-0001"}` as the importer: 500; log
  `RangeError: Maximum call stack size exceeded at JSON.stringify … api.ts:253`. The server kept serving (health 200).
- Fix: a depth limit before parsing (Fastify's `onProtoPoisoning` does not cover depth; a custom parser or a
  `z.array(...).max` on nested arrays).
- Guarding test: `resources.test.ts` with a deep body expecting 422.

### SEC-A026 No software bill of materials is kept (Low)
- Where: `.github/workflows/ci.yml` (npm audit at high, secret scan; no SBOM step).
- Rule: ASVS V14.2.5.
- Evidence: no `cyclonedx`, `sbom` or `syft` anywhere in the workflows.
- Fix: `npm sbom --sbom-format cyclonedx` for server and web, kept with each release run.
- Guarding test: the workflow.
