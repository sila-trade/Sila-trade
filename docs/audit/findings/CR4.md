# CR4: code review of the server, second half (F2 method 1), findings

Scope: the server files CR2 left unread or read in part (`docs/audit/matrices/F2-code-server-2.csv` lists each with
its state). Branch `release0` (worktree at 9e786aa7). Every finding below was proved by a probe run in memory (no
database was needed for any of them; no local server, Keycloak or hosted system was touched). The probes are kept at
the scratchpad's `audit/CR4/` folder (`zz-audit-CR4-*.test.ts`) and were taken out of the repository. To run one:
copy it to `server/test/` and `cd server && npx vitest run test/<file> --reporter=verbose`.

Severity: High (wrong result that reaches a decision or a party unseen), Medium, Low.

---

## CR4-001 Sanctions screening misses an Arabic name written with its article or "Abd" joined

- **Where:** `server/src/screening/match.ts:22-33` (`fold`, `words`), `:39-50` (`skeleton`, `howSame`), `:64-90`
  (`nameMatch`).
- **What happens:** names are compared word by word. The Arabic article is set aside only as a word of its own
  (`al`, `el` in `STOP`) or, in Arabic script, as a prefix (`/^ال\p{L}{2,}/`); compound names are compared as the
  words they are split into. So the spellings of one Gulf name that differ only in where the spaces fall never match:
  1. "Khalid Alrashidi" against a listed "Khalid Al-Rashidi": no match ("Khaled Al Rashidi" matches);
  2. "Abdulrahman Yousef" or "Abd al-Rahman Yousef" against a listed "Abdul Rahman Yousef": no match;
  3. "Abdul Rahman Saleh" against a listed "Abdulrahman Saleh": no match;
  4. "عبدالرحمن العتيبي" against a listed "عبد الرحمن العتيبي": no match;
  5. a company "Alhamra Trading Co" against a listed "Al-Hamra Trading Company": no match ("Al Hamra Trading" matches).
  Latin spellings with the article joined (Alghanim, Alshaya, Alsabah) are the usual way Kuwaiti and Gulf names are
  written in Latin, and the UN, OFAC and UK lists carry the same names spaced and hyphenated.
- **What should happen:** a name written with its article or its "Abd" joined or apart is the same name for the
  match: the article taken off a word that starts with it (`al`, `el` before four letters or more, as the Arabic rule
  already does), and "abd/abdul/abdel + name" compared as one word (both sides folded the same way).
- **Probe:** `zz-audit-CR4-match.test.ts` (an index of seven made-up entries). Output:
  `["person","Khalid Alrashidi","P1",[]]`, `["person","Abdulrahman Yousef","P2",[]]`,
  `["person","Abd al-Rahman Yousef","P2",[]]`, `["person","Abdul Rahman Saleh","P3",[]]`,
  `["person","عبدالرحمن العتيبي","P4",[]]`, `["company","Alhamra Trading Co","E1",[]]` (empty: no possible match);
  controls `["person","Khaled Al Rashidi","P1",["P1"]]`, `["company","Al Hamra Trading","E1",["E1"]]`.
- **Severity:** Medium (a false negative in sanctions screening; screening is off today, `SCREENING=off`, and starts
  the day it is switched on; the reviewer never sees what isn't raised).
- **Fix:** in `words()`, split a leading `al`/`el` off a Latin word of six letters or more, and fold `abd al X`,
  `abdul X`, `abdel X`, `abd X` and `abdulX` to one token on both sides (the index keys are built from the same
  `words()`, so the index needs no other change).
- **Guarding test:** the probe's six cases, each expecting its entry.

## CR4-002 A protected PDF is accepted, then comes out unreadable in the bank set and the filing package

- **Where:** `server/src/pdf/kit.ts:105-111` (`documentPages`: `PDFDocument.load(..., { ignoreEncryption: true })`
  then `copyPages`); the upload check `server/src/lib/scan.ts:50` refuses `/Encrypt` only inside an object stream.
- **What happens:** a PDF protected with the standard security handler and no open password (the "permissions only"
  protection banks, chambers and certifying bodies put on their PDFs) opens in every reader and passes the upload check
  (`admissible`: ok). pdf-lib does not decrypt: its pages are copied into Sila's bank set PDF (`bank-set.ts`) and
  filing package PDF (`filing.ts`) with their content still encrypted, in a file that no longer says it is. The page
  comes out blank or garbled, inside a PDF Sila seals and lists as "each document as the company that sent it uploaded
  it", with no warning to the seller presenting it to a bank or to the broker attaching it in MicroClear.
- **What should happen:** either the upload refuses a protected PDF with the same message as other unreadable PDFs
  ("save it as a plain PDF"), or the PDF is decrypted (empty user password) before its pages are copied, or the page is
  replaced by its details page (as for a file that can't be carried) with a line saying so.
- **Probe:** `zz-audit-CR4-encrypted.test.ts` (an RC4 40-bit protected one-page PDF built in the probe, empty user
  password). Output: `the upload, as a reader reads it: "INVOICE SECRET 4471"`,
  `admissible: {"ok":true,"mime":"application/pdf"}`, then poppler on `documentsPdf`'s output:
  `Syntax Error (61): Unknown operator '<e4><d9><d5>…'` and `the same page in Sila's PDF: ""`.
- **Severity:** Medium (a presentation to a bank, or the package attached to a declaration, carries an unreadable
  document under Sila's seal; principle 3).
- **Fix:** in `admissible`, refuse any PDF whose trailer carries `/Encrypt` (`unreadable: "protected"`), or in
  `documentPages` detect `src.isEncrypted` and fall back to the details page.
- **Guarding test:** the probe, expecting either `admissible` to refuse or the output page's text to read
  "INVOICE SECRET 4471" or the details page.

## CR4-003 The registry extract check finds a registration number that is only digits run together from other figures

- **Where:** `server/src/diligence/extract.ts:68,74` (`number: no.length >= 4 && plainNo(text).includes(no)`);
  consequence in `web/src/lib/sila/actions.ts:7881-7882` (`kybByRules`: `x.number && x.name` makes the registry
  check "ok" by itself, `act.extractPrinted`).
- **What happens:** the whole extract's text is joined with every space, dash, dot and slash taken out, and the number
  the supplier gave only has to occur somewhere in that one long string. Digits from separate figures (a telephone
  number, a date, another code) run together and "carry" a number the extract never prints. A supplier who gives a
  wrong or invented registration number with a genuine extract gets its registry check made "ok" by the fixed rule,
  with the text "printed on the extract".
- **What should happen:** the number is found only as a whole printed token (or a run of tokens on one line that
  together spell it, separators allowed only inside it), bounded by non-alphanumerics on both sides.
- **Probe:** `zz-audit-CR4-extract.test.ts` (extract lines: "Unified social credit code: 91330200MA2H7Q8X1K",
  "Tel: 0574 8912 3456", …). Output: `given 89123456 (digits of the phone number) ->
  {"read":true,"number":true,"name":true,"signatory":true}`.
- **Severity:** Medium (a KYB check passed by a rule on false evidence; Sila's reviewer still decides the supplier, but
  sees the registry as confirmed).
- **Fix:** match per line with a boundary: `new RegExp("(^|[^A-Z0-9])" + spaced(no) + "($|[^A-Z0-9])")` where
  `spaced` allows `[\s\-./]*` between characters, on each line's `latin()` upper-cased text.
- **Guarding test:** the probe, expecting `number: false` for 89123456 and `true` for "91330200MA2H7Q8X1K" typed with
  or without its spaces.

## CR4-004 A country of origin printed in a phrase is read as another country for five countries

- **Where:** `server/src/reader/rules.ts:484-489` (`countryIn`: the first country, in table order, whose name occurs
  in the text). Reached from `:762` (an origin cell), `:1383` (the head of a certificate), `:1548` ("originating in …").
- **What happens:** "Made in South Sudan" reads SD (Sudan); "Made in Papua New Guinea", "Made in Equatorial Guinea"
  and "Made in Guinea-Bissau" read GN (Guinea); "South Georgia & South Sandwich Islands" reads GE (Georgia). The name
  alone ("Papua New Guinea") reads right; only a phrase goes wrong. The origin is read at 0.95 (not marked for the
  sender). Arabic names in a phrase ("صنع في الصين") are never found (JavaScript's `\b` does not work on Arabic letters:
  0 of 249 countries), which is safe (nothing read) but a gap.
- **What should happen:** the longest country name found wins; Arabic names matched with Arabic word boundaries.
- **Probe:** `zz-audit-CR4-country.test.ts` (every country in `COUNTRY`, as "Made in <name>"). Output:
  `WRONG ["Equatorial Guinea (GQ) -> GN","South Georgia & South Sandwich Islands (GS) -> GE","Guinea-Bissau (GW) -> GN",
  "Papua New Guinea (PG) -> GN","South Sudan (SS) -> SD"]`, `AR in a phrase, not read: 249`.
- **Severity:** Low (rare origins; the sender confirms the form, but nothing marks this value).
- **Fix:** sort the candidate names by length, longest first, before `find`; use
  `(?<![\p{L}])name(?![\p{L}])` with the `u` flag instead of `\b`.
- **Guarding test:** the probe, expecting `WRONG []` and the Arabic phrases read.

## CR4-005 An impossible date is read as sure

- **Where:** `server/src/reader/rules.ts:401` (`iso`: day 1 to 31 whatever the month) used by `dateIn` (`:403-430`).
- **What happens:** "31/02/2026", "30.02.2026", "2026-02-30", "31 Apr 2026" and "29/02/2027" are read as
  `2026-02-31`, `2026-02-30`, `2026-02-30`, `2026-04-31`, `2027-02-29`, each with confidence 1, so the sender is not
  asked to check it. An OCR misread or a forged date is the usual source of such a date. JavaScript turns
  `new Date("2026-02-31")` into 3 March 2026, so the stored text and the date the checks and PDFs work with differ.
- **What should happen:** a date that is not a real calendar day is not read (or read at 0.6 for the sender to check).
- **Probe:** `zz-audit-CR4-reader.test.ts`. Output: `dateIn "31/02/2026" -> {"s":"2026-02-31","conf":1}`,
  `dateIn "31 Apr 2026" -> {"s":"2026-04-31","conf":1}`, `dateIn "29/02/2027" -> {"s":"2027-02-29","conf":1}`, and
  `new Date("2026-02-31")` printed as `Tue Mar 03 2026`.
- **Severity:** Low.
- **Fix:** in `iso`, check `new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d`.
- **Guarding test:** the probe's five dates, expecting `undefined`.

## CR4-006 An amount with four decimals loses its last digit, and can be read as sure

- **Where:** `server/src/reader/rules.ts:436-448` (`amountIn`: groups of three digits, decimals `\d{1,3}`).
- **What happens:** unit prices are often printed to four decimals. "0.0425" reads 0.042 and "12.3456" reads 12.345.
  The line's own sum check (`:768-771`) accepts a difference up to 0.1% of the line's amount, so on a line of 10 at
  12.3456 = 123.456 the truncated price still "agrees" and is marked sure (confidence 1).
- **What should happen:** a figure with one decimal separator and four or more digits after it keeps them all (a group
  of three after a separator is a thousands group only when it is the last group and no other separator follows).
- **Probe:** `zz-audit-CR4-reader.test.ts`. Output: `amountIn "0.0425" -> 0.042`, `amountIn "12.3456" -> 12.345`.
- **Severity:** Low (the unit price only; the line's amount is read on its own).
- **Fix:** try `-?\d+[.,]\d{4,}` before the grouped pattern, or let the decimals run to the end of the figure.
- **Guarding test:** the probe's two figures, expecting 0.0425 and 12.3456.

## CR4-007 A goods line read without its unit is prefilled as "pcs" and not marked for the sender

- **Where:** `server/src/reader/fields.ts:246` (`prefill`: `unit: String(l.unit?.value ?? "pcs")`); the screen marks
  only what the reading read below the threshold (`web/src/lib/sila/entry-rules.ts:306-309`, `autofillMarks`).
- **What happens:** a line whose unit the reader didn't find (a quantity column "25,000" under "Quantity (kg)" that
  wrapped, a scan) comes onto the sender's form as 25,000 pcs, shown as read by Sila, with no mark to check it. The
  unit feeds the tariff quantity and the declaration sheet.
- **What should happen:** a field the reader did not read stays empty for the sender to fill, or is marked as a doubt.
- **Probe:** `zz-audit-CR4-reader.test.ts` ("CR4 prefill …"). Output:
  `prefill line: {"desc":{…"Basmati rice"…},"qty":25000,"unit":"pcs",…} doubt: []`.
- **Severity:** Low (the sender reviews the whole form; nothing tells them this value is Sila's guess, against
  principle 8: only what was read is prefilled).
- **Fix:** leave `unit` empty when `l.unit` is absent (or push `lines.<i>.unit` into `doubt`).
- **Guarding test:** the probe, expecting `unit` empty or `doubt` to contain `lines.0.unit`.

## CR4-008 Keycloak answering with its host's error page makes registration and invitations fail with a bare 500

- **Where:** `server/src/auth/kc-admin.ts:40-41` (`call`: `JSON.parse(text)` before `r.ok` is looked at).
- **What happens:** when Keycloak's host answers an admin call with an HTML page (a 502 from the proxy while
  Keycloak restarts or wakes), `JSON.parse` throws a `SyntaxError` that is not a `KcError`; `asHttp` and `sendError`
  pass it on and the app answers `500 {"error":"internal"}` instead of `502 sign_in_unavailable`. Registration,
  accepting an invitation, a password reset and the account e-mail steps all go through `call`.
- **What should happen:** a non-JSON body on an error status is a `KcError(status, "keycloak")`, answered 502 with the
  "sign-in unavailable, try again" wording.
- **Probe:** `zz-audit-CR4-kc.test.ts` (`fetch` stubbed: the token call answers, the admin call answers HTML 502).
  Output: `thrown: SyntaxError Unexpected token '<', "<html><bod"... is not valid JSON | HttpError: false` and
  `sendError threw …` (the app's error handler then answers 500).
- **Severity:** Low.
- **Fix:** `const data = text ? (() => { try { return JSON.parse(text); } catch { return undefined; } })() : undefined;`
- **Guarding test:** the probe, expecting `HttpError` 502 `sign_in_unavailable`.

## CR4-009 `db:reset` wipes a database named for Production: its only guard is the shell's NODE_ENV

- **Where:** `server/scripts/db-reset.ts:6,12` (refused only when `NODE_ENV=production` is in the environment, and
  only for a database whose name does not start with `sila`); `server/package.json:20` (`db:reset` loads `.env` when
  there is one). The check Sila already has for Production by its database's name, `onProduction` in
  `server/src/config.ts` (used only for `TEST_SIGN_IN`), is not used here.
- **What happens:** Production's database is `sila_production` (CLAUDE.md, Hosted), so it passes the name guard, and
  NODE_ENV is "production" only on the host, not in a developer's or an agent's shell. `npm run db:reset` with
  Production's `DATABASE_URL` (pasted for a read, or left in `.env` after a hosted check) drops every schema and
  migrates an empty database: every file, document, signature and ledger event gone. The other wiping scripts
  (`real-checks.ts`, `scale.ts`, `test/db.ts`) refuse any database whose name lacks "test", "check" or "load"; this one
  is the only one that accepts `sila_production`.
- **What should happen:** `db-reset` refuses whenever `onProduction({ PUBLIC_URL, DATABASE_URL })` is true, and asks
  for the database's name typed back (or accepts only names with "test", "dev" or "local", as the other scripts do).
- **Probe:** on the local Postgres only, a database of the probe's own, `sila_production_cr4probe`, with a table
  `canary`; then `env -u NODE_ENV DATABASE_URL=postgresql://…/sila_production_cr4probe npx tsx scripts/db-reset.ts`.
  Output: `reset sila_production_cr4probe`, and the canary table is gone (`select count(*) … where table_name='canary'`
  answers 0). `zz-audit-CR4-onprod.test.ts`: `onProduction` on the same address answers `true`. (The probe database was
  dropped afterwards.)
- **Severity:** Medium (no defect in normal running; the one command that can erase Production by a wrong address has
  the weakest guard of the wiping scripts).
- **Fix:** `if (onProduction({ PUBLIC_URL: process.env.PUBLIC_URL ?? "", DATABASE_URL: url }) || !/test|dev|local/.test(name)) throw …`.
- **Guarding test:** a core test that runs the guard (moved into a function) on `sila_production` and on `sila`
  (Test's database, also refused) and on `sila_dev` (allowed).

## CR4-010 A sanctions list that keeps failing is downloaded again every two minutes (CR2's U-06, proved)

- **Where:** `server/src/screening/screening.ts:55` (a list is skipped only while it was checked within
  `everyHours` and has no error); `server/src/main.ts:192-207` (`screen()` runs `refreshLists(…, false, …)` every
  120 s).
- **What happens:** once a list's last attempt failed (its source down, a 503, a cut download, the "far fewer listed"
  guard), every round fetches it again: up to 128 MB with a 300 s time-out, every two minutes, for as long as the
  source fails, with a warning in the log each time. Against a body's own server this is the traffic pattern that gets
  a client blocked (the UN and OFAC services rate-limit), and it holds the screening round (and the other lists' checks)
  for up to five minutes a time.
- **What should happen:** a failed list is tried again after a back-off (for example 15 minutes, doubling to the list's
  own interval), as the due diligence does with `DILIGENCE_RETRY_HOURS`.
- **Probe:** `zz-audit-CR4-u06.test.ts` (the UN list failed a minute ago, the four others fresh; `get` answers 503;
  three rounds as `main.ts` runs them). Output: `fetches in three rounds (force=false): 3
  ["https://un.example/un.xml","https://un.example/un.xml","https://un.example/un.xml"]`.
- **Severity:** Low (screening is off today).
- **Fix:** skip while `error_at` is within the back-off: `if (!force && was?.error && Date.now() - Date.parse(was.error_at) < backoff) continue;` (`error_at` is already stored).
- **Guarding test:** the probe, expecting 1 fetch in three rounds two minutes apart.

## CR4-011 A removal that fails after its hook leaves the person on the team with their sign-in deleted (CR2's U-02, proved)

- **Where:** `server/src/core/hooks.ts:83-93` (`signInsGo`: `deleteKcUser` called inside the command's transaction),
  run from `server/src/core/execute.ts:197` (`HOOKS[name]`), before the command log's insert (`:203`) and COMMIT
  (`db/q.ts:15`). The same hook serves `removeMember`, `removePersonAt`, `closeAccount`, `deleteAccountOf`, `removeOrg`
  and `closeCompany`; `auth/staff.ts:37` does the same in `createStaff`'s transaction.
- **What happens:** Keycloak's user is deleted at once, over HTTP, while the database changes wait for COMMIT. If
  anything after the hook fails (the connection drops, a deadlock, the server stops or is redeployed, COMMIT fails),
  the transaction rolls back: the seat is not ended, the person still works at the company and their `users` row still
  names the Keycloak user, but that user is gone. They can't sign in (the callback finds no Sila user for a new
  Keycloak one), and nothing repairs it: `endedSignIns` looks only at people who left. A retry by the admin then
  succeeds and removes them, but a failed `closeAccount` or `deleteAccountOf` leaves a person who wanted to stay (or a
  colleague not meant to be touched by a failed company removal) locked out.
- **What should happen:** the Keycloak deletion runs after COMMIT (queued in the outbox as a job, or collected by the
  hook and run by `execute` once the transaction returned), so a rolled-back command touches nothing outside the
  database.
- **Probe:** `zz-audit-CR4-kcgone.test.ts` (db probe on the probe's own `audit_cr4_test`; demo scenario; Mona given a
  Sila user with Keycloak id `kc-mona`; `deleteKcUser` replaced to record its calls; the database fails once on the
  command log's insert with `57P01`, as a dropped connection does; Khalid runs `removeMember p-mona`). Output:
  `removeMember threw: terminating connection due to administrator command`,
  `Keycloak sign-ins deleted: ["kc-mona"]`; then, read with psql: p-mona `left = f`, her `user_id` unchanged, the user's
  `kc_id = kc-mona`, and no command recorded.
- **Severity:** Medium (rare, but the person is locked out with no repair path but Sila's staff, and a failed deletion
  can't be undone at Keycloak).
- **Fix:** move the Keycloak calls out of the transaction: the hook returns the ids, `execute` deletes them after
  COMMIT (and a daily sweep deletes Keycloak users whose `kc_id` no Sila user holds).
- **Guarding test:** the probe, expecting no `deleteKcUser` call when the command fails, and one when it commits.
