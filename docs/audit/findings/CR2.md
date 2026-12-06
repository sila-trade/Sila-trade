# CR2: code review of the server (F2 method 1), findings

Scope: `server/src`, `server/scripts`, `server/drizzle`, on `release0` (worktree at 563a1037). Files reviewed and their
state: `docs/audit/matrices/F2-code-server.csv` (246 files: 73 read whole, 54 in part, 119 not read). Each finding
below was proved by a probe run on a database of its own (`audit_cr2_test`, local Postgres container) or in memory.
The probes are kept at `scratchpad/audit/CR2/` (`zz-audit-CR2-db.test.ts`, `zz-audit-CR2-ocr.test.ts`) and were taken
out of the repository.

How to run a db probe: `cd server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/audit_cr2_test npx vitest
run test/zz-audit-CR2-db.test.ts` (vitest's config sets `DATABASE_URL` from `TEST_DATABASE_URL`, not from the shell).

---

## CR2-001 The outbox rewrites a sent invitation's e-mail outside the ledger: the ledger check then reports it as tampered

- **Where:** `server/src/mail/outbox.ts:201` (in `drainOutbox`, `done`); read by `server/src/ledger/check.ts:181-191`
  (`checkLedger`, served at `routes/ledger.ts:134` and `scripts/ledger.ts`).
- **What happens:** once a client's or a brokerage's invitation e-mail is out, and the deployment is not a sandbox and
  has no test routes, `done` runs `update mails set data = jsonb_set(data, '{href}', '"/register/"'), version = version + 1`
  to drop the one-time token from the stored link. `mails` is one of the ledgered tables (`core/rows.ts` COLLS), and this
  write records no ledger event. `checkLedger` then compares the row with the digest its last event recorded and reports
  `{ kind: "row", where: "mails:<id>", why: "changed since its last recorded event" }`: the evidence of a change made
  outside the rules, for a change Sila made itself. Every invitation sent adds one such false alarm.
- **What should happen:** a check of the ledger against the data reports nothing after Sila's own routine work. The
  href is either never written with the token (the token lives only in the outbox payload or a sealed field), or the
  rewrite goes through the rules with its event (as `restorePartners` and `removeCompanies` do with `appendEvents`).
- **Where it runs:** not on Test or Production today (`SANDBOX=on` keeps the links, `keepLinks`); it starts the day a
  deployment runs with `SANDBOX=off`, as launch will.
- **Probe:** `zz-audit-CR2-db.test.ts`, "CR2-001". Output:
  `ledger problems before: 0 after: 1 [{"kind":"row","where":"mails:ML-0V2NPQYB05GPNXEA","why":"changed since its last recorded event"}]`
- **Severity:** medium (the tamper evidence the ledger exists for cries wolf on every invitation; a real tamper hides
  among them).
- **Fix:** keep the token out of `mails.data.href` (render the invitation link from a sealed field the outbox drops),
  or write the change through a system command so it has its event.
- **Guarding test:** a db test that sends an invitation with `SANDBOX=off, TEST_ROUTES=false`, drains the outbox and
  expects `checkLedger(pool).problems` to be empty.

## CR2-002 The regulation watcher never reports a change to a text it reported once before

- **Where:** `server/src/regulation/watch.ts:145` (`execute(..., "regulationChanged", [found], \`reg:${s.id}:${digest}\`)`).
- **What happens:** each change a source shows is sent to the rules under the key `reg:<source>:<digest of the new
  text>`. The command log answers a key it holds with its first result and runs nothing. A page that goes A, then B,
  then back to A, then B again (a ban notice added, lifted, added again; a circular list that shows a decision, drops
  it, shows it again) is recorded as changed each time in `reg_sources`, but the second change to B is a replay: no
  `reg_changes` row, no notice to Sila's reviewer, and the watcher logs it as changed. The same for a document watched
  by its bytes (`kind: "file"`).
- **What should happen:** every change the watcher finds reaches the reviewer. The key should name the change, not its
  destination: for example the source, the digest before and the digest after, or the time of the read.
- **Probe:** `zz-audit-CR2-db.test.ts`, "CR2-002" (four forced reads of one page, A, B, A, B). Output:
  `runs: [{"changed":[],"changes":0},{"changed":["probe-src"],"changes":1},{"changed":["probe-src"],"changes":2},{"changed":["probe-src"],"changes":2}]`
  (reads 2, 3 and 4 each report the page changed; only two changes reach the reviewer).
- **Severity:** medium (the watcher is off today, `REGULATION_WATCH`; once on, a re-imposed measure can pass unseen,
  against principle 3 and the owner's rule that everyone a change concerns is told).
- **Fix:** key the command by `reg:<source>:<previous digest>:<new digest>:<checked_at>` (or by a random id per read),
  and keep the `reg_sources` update in the same order.
- **Guarding test:** the probe's four reads, expecting three `reg_changes` rows.

## CR2-003 Cancelling a file whose invoice another of the importer's open files repeats fails with a server error

- **Where:** `server/src/core/registry.ts:167` (`cancelShipment`'s need: the file and the importer's unsigned
  appointments only), `server/src/core/slice.ts:205-219` (`relatedNumbers` loads the other file read-only), `server/src/core/persist.ts:36`
  (a read-only row changed throws), rule side `web/src/lib/sila/actions.ts:3055` (`closeFile` rechecks every file whose
  checks name the one closed).
- **What happens:** two open files of one importer carry the same supplier's commercial invoice (a second file opened
  for the same goods). The later file's duplicate check names the earlier one ("Invoice JAD-26-8102 is also on
  SF-26-0418"). When the importer cancels the earlier file, `closeFile` rechecks the later one, which the slice loaded
  only to compare numbers (read-only). `diff` throws a plain `Error("shipments:SF-26-0409 was loaded to read only, and
  the command changed it")`, which is not an `HttpError`: the API answers 500, nothing is cancelled, and every try fails
  the same way. The same path is reached by `recordCreditCancel` (`actions.ts:3101`, need `onFile`) when a credit's
  cancellation closes the file. `deleteShipment` does not fail: its need loads the files whose checks name it
  writable (`registry.ts`, `(data->'checks')::text like ...`).
- **What should happen:** the file is cancelled and the other file's duplicate finding is lifted.
- **Probe:** `zz-audit-CR2-db.test.ts`, "CR2-003" (demo scenario; SF-26-0409 made Gulf Horizon's and Jebel Ali's, its
  invoice given SF-26-0418's number, `recheckFiles` run, then `cancelShipment` by Gulf Horizon on SF-26-0418). Output:
  `SF-26-0409's checks name SF-26-0418 (duplicate invoice): true` then
  `cancelShipment threw: Error: shipments:SF-26-0409 was loaded to read only, and the command changed it`.
- **Severity:** medium (the importer cannot cancel the file the check tells them is duplicated; the screen shows a
  server error with no reason).
- **Fix:** give `cancelShipment` and `recordCreditCancel` the same need as `deleteShipment` (the files whose checks name
  the file, writable); and in `Slice.loadFiles`, promote a file already loaded read-only when a later need asks for it
  writable instead of skipping it.
- **Guarding test:** the probe, expecting the cancel to succeed and SF-26-0409's duplicate check to pass.

## CR2-004 Sila's OCR draws a PDF it has no page sizes for at full size, whatever the page's size

- **Where:** `server/src/reader/engine.ts:28-29` (`drawSize(undefined)` gives `-r 300`) reached from
  `server/src/reader/rules.ts:818` (and `:1865`) with no page sizes when `pdfText` returns null.
- **What happens:** `pdfText` returns null for a PDF it won't read (more than 5,000 text runs on a page or 20,000 in
  all, a pdf.js error, the 20 s limit). `readWithRules` then calls `engineText(bytes, undefined, undefined)`, and each of
  up to 12 pages is drawn at 300 dpi with no size cap. The cap the engine has for large pages (`MAX_SIDE`, drawn down to
  3,508 px: the comment records a 1,654-point page taking 814 MB in Tesseract, more than Test's server) applies only when
  the page sizes are known. Such a PDF passes the upload checks (`admissible`: few objects, nothing active).
- **What should happen:** a page is never drawn larger than `MAX_SIDE`; without the PDF's own sizes, `pdftoppm` is
  asked with `-scale-to 3508` (or the size is read with `pdfinfo` first).
- **Probe:** `zz-audit-CR2-ocr.test.ts` (a 2,000 x 2,000 point page with 5,001 text runs; `child_process.execFile`
  replaced to record the calls). Output: `what the page should be drawn at: ["-scale-to","3508"]`, then
  `pdftoppm asked: [["pdftoppm","-r","300","-gray","-png","-f","1","-l","1",...]]` (8,333 x 8,333 px, 69 megapixels).
- **Severity:** low (the reader's local OCR is off on Test and Production today; once on, one upload can take the
  server's memory).
- **Fix:** in `engineText`, when `own` is absent, draw with `["-scale-to", String(MAX_SIDE)]` for any page larger than
  A4 (or always), as `drawSize` does with sizes.
- **Guarding test:** the probe, expecting `-scale-to 3508`.

---

## Note on the probes' database

The first run of the db probe went to `sila_test` instead of `audit_cr2_test`: vitest's config overrides `DATABASE_URL`
with `TEST_DATABASE_URL ?? .../sila_test`, so the shell's `DATABASE_URL` was ignored and `freshDb` wiped and reseeded
`sila_test` once (about 15:21 local). Every later run used `audit_cr2_test`. Any agent whose db test ran on `sila_test`
at that moment may have seen it reset.
