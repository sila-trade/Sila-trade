# Findings of agent PST (M14 data, M17 earlier audits), 6 December 2026

Branch `audit/completion-2026-12-06` (from `release0`, a19b447e plus the audit's prompt). Rows: `matrices/M17-earlier.csv`
(788) and `matrices/M14-data.csv` (81). Each finding names its rows. Probes: one vitest file,
`server/test/zz-audit-PST-reader.test.ts`, run once and deleted (its text kept in the agent's scratchpad as
`probe-reader.test.ts.txt`). Grades: Text (the instrument read), Body, Practice, Not found.

## Earlier findings still open, re-stated with today's evidence

### PST-001 A bank's five banking days skip the weekend only, never Kuwait's public holidays
1. Where: `web/src/lib/sila/bank.ts:62-67` `addBankingDays` (used by `examineBy`, `actions.ts:4569-4579`).
2. Rule: UCP 600 Art. 14(b) (five banking days to examine) and Art. 2 ("banking day": a day the bank is regularly
   open at the place the act is performed). Text (ICC rule, as Sila cites it). Earlier: the Russian fork's CF-01 (H).
3. Evidence: probe `addBankingDays("2027-03-08T08:00:00Z", 5)` returns 15 Mar 2027 (Tue to Thu, Sun, Mon), across the
   expected Eid al-Fitr 1448 holidays (around 9-11 March 2027; dates are announced each year, Practice). The probe
   failed: no holiday is ever skipped.
4. Severity: medium. The date a bank's examination falls due, and the flag when it is past, are wrong by the holiday's
   length around each Eid and National Day; a bank is told it is late when it is not.
5. Fix: a holiday table per deployment (home.ts), as reference data with its source and as-of date, kept by Sila's
   admin when the Cabinet announces the days; `addBankingDays` skips it.
6. Guarding test: five banking days from a day before a recorded holiday end after it.
7. Rows: RU-CF-01.

### PST-002 The reader reads a decimal comma with three decimals as a thousands separator
1. Where: `server/src/reader/rules.ts:436-448` `amountIn` (and `kgIn`, `countIn` read through it).
2. Rule: principle 8 (AI reads uploads into fields; only the sender confirms a low-confidence read). A confident wrong
   prefill is outside that rule. Earlier: the Russian fork's RD-04 (H), "10310,840 kg read a thousand times too heavy".
3. Evidence: probe `kgIn("10310,840 kg")` = 10310840 (expected 10310.84); `amountIn("1250,375")` = 1250375. Both failed.
   A Kuwaiti invoice states fils to three decimals; a European packing list states kilograms with a decimal comma.
4. Severity: medium. The reader is off on Test, and the sender checks every field before signing; switched on, a gross
   weight or a KWD amount a thousand times too large is prefilled at full confidence.
5. Fix: a figure whose only separator is one comma followed by exactly three digits is ambiguous: read it with the
   document's other figures (a "." thousands group elsewhere, the currency's minor units, the packing list's totals),
   and where nothing settles it, mark it below the confidence bar so the sender confirms it.
6. Guarding test: `kgIn("10310,840 kg")` is 10310.84 or is returned as low confidence; `amountIn("KWD 1.250,375")` is 1250.375.
7. Rows: RU-RD-04.

### PST-003 Faint text fails WCAG contrast; the 2 October proposal still waits
1. Where: `web/src/app/globals.css:32` `--color-faint: #8a9bb5`; 293 uses of `text-faint` in `web/src`.
2. Rule: WCAG 2.1 SC 1.4.3 (4.5:1 for text). Text. Principle 4 (government-grade). Earlier: research/19 D1.
3. Evidence: #8A9BB5 on white is 2.82:1 (computed); on the page background #EEF3FA lower still. research/19 D1 proposed
   #5E6F89 (5.0:1) "waiting for approval, since it is a theme change"; unchanged since.
4. Severity: medium (counts, dates, document numbers and e-mails are in this colour).
5. Fix: the proposed palette, or the owner's decision on it (OWNER-DECISIONS).
6. Guarding test: a token test computes each text colour's contrast against the surfaces it sits on.
7. Rows: R19-D1.

### PST-008 The tariff is a secondary copy of 2 October, refreshed by hand, never watched
1. Where: `web/public/data/kw-tariff.json` `source` (hscode-kw.com, retrieved 2 Oct 2026; GCC tariff via Dubai Customs;
   37 lines from customs' own search); `server/src/regulation/sources.ts:12-13` (the tariff is data, refreshed by hand).
2. Rule: the decisions run "from lists Sila holds" (READINESS); research/15 "Not yet: refreshing the tariff from KGAC on
   a schedule". Customs Instruction 57/2024 attaches customs' own file (research/15). Body.
3. Evidence: as of 2 Oct 2026; no job, no watcher source; customs' Circular 28 of 8 Sep 2026 (updating the schedules
   of a 2026 law) and later instructions are not checked against it.
4. Severity: medium. Duty, agencies and prohibitions on 13,467 lines rest on a copy two months old from a non-official
   site; a full ban (the one thing that blocks) is a tariff mark.
5. Fix: customs' own tariff file as the source of record, its as-of date shown with every estimate, and a watched
   source (its page on customs.gov.kw, see PST-009) that sends a change to the reviewer.
6. Guarding test: the tariff import refuses a file without a source and as-of date; the watcher lists the tariff source.
7. Rows: M14-R-tariff, R15-4.

### PST-009 Customs' circulars are marked "Kuwait only" yet answer from outside; one newer circular is not held
1. Where: `server/src/regulation/sources.ts:36-41` (`kgac-circulars`, `kuwaitOnly: true`), `watch.ts:34` (skipped unless
   the host is in Kuwait or a mirror is set); `web/public/data/kw-circulars.json` (262 items, newest 23 Sep 2026).
2. Rule: REGULATORY-GAPS "KGAC's circulars answer only from Kuwait"; the open research item "customs announcements
   after 23 September 2026".
3. Evidence: 6 Dec 2026, from this audit's network, `GET https://www.customs.gov.kw/CustomAnnouncement` answered 200
   (753 KB) with the circulars table ("موضوع المستند الجمركي · النوع · التاريخ · الرقم"). It lists Circular 31 of
   1 Nov 2026 ("بشأن تنظيم حيازة وصرف مستحضرات المؤثرات العلقية على قائدي الطائرات والسفن ...") that Sila doesn't
   hold. Whether Render's Frankfurt address is refused is not known (hosted systems untouched).
4. Severity: medium. The one source that tells Sila of new customs instructions is never read; the research's "Kuwait
   only" list may hold more that is reachable.
5. Fix: try the source from Test once (read only); if it answers, drop `kuwaitOnly`; refresh `kw-circulars.json`; and
   re-test the other "Kuwait only" URLs in `needs-kuwait-browser.md`.
6. Guarding test: `watch-sources.test.ts` names which sources are skipped and why, from a recorded reachability check.
7. Rows: M14-R-circulars, REGGAP-N2, REGGAP-K6, NOV-NKB.

### PST-010 The November research's PAFN ban chains in force were never loaded
1. Where: `research/kuwait/` holds PAAF live-animal decisions (T1) and MOCI 216/217/2026 (T2); nothing else.
2. Rule: the owner's rule, a full ban blocks (principle 9); `docs/audit/RESEARCH-INTEGRATION.md:88-93` "Also to load:
   the November chains: 21 poultry and 6 red-meat bans in force ... after checking which are already reviewed bans on Test".
3. Evidence: PAFN answer sheet Appendix A (`research-border-agencies-2026-11/bodies/pafn/answer-sheet.md:25-60`) lists
   poultry bans in force for Spain, Czech Republic, Algeria, Denmark, Netherlands, Sweden, Senegal, Belgium, Niger,
   Romania, Slovakia, Lesotho, Poland, Hungary, India, Laos, Togo, Canada, Mexico and regions of the US, UK, France and
   Portugal. No curated file carries them; Canada, Niger, Lesotho and Laos appear in no research file at all (grep).
   Whether some were reviewed on Test by hand is not known (Test's database untouched).
4. Severity: high, if Test holds none: poultry meat from an origin under a full ban opens and passes.
5. Fix: curate Appendix A with `scripts/research/kuwait-curate.mjs` under the owner's grading rule (circulars 2018-2026
   block once approved; earlier flag), check against Test's reviewed bans, load for the reviewer.
6. Guarding test: `research-load.test.ts` loads the curated file; a frozen-chicken file from a banned origin is held.
7. Rows: NOV-BANS-A, M14-R-research-bans.

### PST-012 API keys can be made for customs and Sila staff seats
1. Where: `server/src/routes/auth.ts:395-404` (checks the session's second factor and the seat, never its workspace);
   `server/src/http/caller.ts:136-150`.
2. Rule: the Russian fork's SEC-16 (M): no API keys for admin or customs seats. PLATFORM-REVIEW 5.1-5.2 (MFA always
   marked done; staff routes by seat).
3. Evidence: code read; no workspace refusal on key creation. Not exercised here (db lane).
4. Severity: medium. Overlaps M10's rows: the lead merges.
5. Fix: refuse keys for `customs`, `agency` and `admin` workspaces, or for staff with any admin permission.
6. Guarding test: key creation answers 403 for a customs seat and a Sila staff seat.
7. Rows: RU-SEC-16, M14-T-api_keys.

### PST-013 Four coverage gaps from FINDINGS.md stand (G6 to G9)
1. Where: `server/test/journeys*.test.ts`, `server/test/refusals-who.test.ts`, `web/tests/e2e-live/`.
2. Rule: FINDINGS.md's own coverage gaps; CLAUDE.md "every walk ... in CI's release run".
3. Evidence: G6, the value card's own acts in no live suite (matrix.cjs:650 asks by question; 2-rice.cjs:120-125 marks
   reviewed). G7, none of the 15 check ids (`duplicate` ... `transfer-balance`) is planted in any journeys file (grep: 0
   each). G8, 18 who-may-act codes provoked, 112 others not. G9, no record of commands the screens never send.
4. Severity: medium (what no run proves).
5. Fix: as FINDINGS.md proposes for each.
6. Guarding test: the gaps' own tests.
7. Rows: FIND-G6 to FIND-G9.

### PST-014 Sila's own configuration still carries the Russian fork's OPS findings
1. Where: `render.yaml:40-41` (`CLAMAV=off`), `:49-50` (`MAIL_TRANSPORT=log`), no `APP_DB_ROLE`, no `FILES_KEY`;
   files in Postgres (`server/src/core/blobs.ts`); Render and Neon in Frankfurt (privacy.md sub-processors).
2. Rule: the fork's AR-11/PP-04 (C), AR-08 (H), SEC-08, SEC-13, PP-10 (M); principle 4 (Kuwait hosting).
3. Evidence: the repository's blueprint; hosted settings not read by this agent.
4. Severity: high before real data. Overlaps M10/M15 and PLATFORM-REVIEW 5.8: the lead merges.
5. Fix: as those rows say; Kuwait hosting decision (OWNER-DECISIONS).
6. Guarding test: a deploy check that refuses Production without these settings.
7. Rows: RU-AR-11, RU-PP-04, RU-AR-08, RU-PP-10, RU-SEC-08, RU-SEC-13, READY-2, READY-3.

### PST-015 Small open items from the fork, confirmed in Sila's core
1. Currency codes are any three characters, not ISO 4217 (`server/src/core/registry.ts:55,143`). RU-DR-05. Low.
2. HEIC photos (a phone's default) are not among the accepted types (`server/src/routes/api.ts:396`); whether the refusal
   says so is not traced. RU-RD-01. Low.
3. No server lint: `scripts/check.sh:25-27` lints changed web files only. RU-AR-13. Low.
4. One staff seat with the mail permission changes the mailbox Sila sends from; no second approver (`server/src/mail/gmail.ts`,
   a823bc40 permissions). RU-SEC-12. Low (M10 to weigh).
5. Fix each as the fork's answer says; tests: a currency outside ISO 4217 refused; a HEIC upload answered with a reason.

## New data findings (M14)

### PST-004 No retention end is implemented for trade records, though the privacy notice promises one
1. Where: no purge or crypto-shredding job in `server/src` for `shipments`, `docs`, `bank_sets`, `messages`, `notices`,
   `verifications`, `signatures`, `screened`, `sanction_hits`, `audit`, `ledger_events` (grep of every `delete from`).
   `docs/compliance/isms/soa.md` 8.10: "Partly: scheduled purge after retention to be added with the first real data".
2. Rule: `docs/compliance/isms/privacy.md:24` (5 years after the file closes); CITRA Data Privacy Protection Regulation
   26/2024 (cited by Sila; text not in the corpus: Not found here). The periods the law sets for the parties: Commercial
   Law DL 68/1980 Art. 32 (books 10 years, correspondence and documents 5 years; Text), AML Law 106/2013 Art. 11
   (5 years after the relationship, binding financial institutions and DNFBPs; Text), GCC Common Customs Law Art. 175
   (customs may destroy its records after 5 years; Text).
3. Evidence: tables listed above have no deletion path but a file's own deletion before anything left it
   (`core/hooks.ts:138-157`) and company removal (`ops/remove-companies.ts`); `audit` and `ledger_events` are append-only
   by trigger (`drizzle/0001`, `0005`).
4. Severity: medium (before real data; government-grade).
5. Fix: a retention schedule per table with its legal basis (the longest of the parties' duties, Art. 32's 10 years for
   what a merchant's books rest on), a scheduled purge for mutable tables, crypto-shredding of personal fields for the
   append-only ones.
6. Guarding test: a file closed beyond its period is purged or shredded; one within it is kept.
7. Rows: M14-T-shipments, -docs, -bank_sets, -messages, -notices, -verifications, -signatures, -audit, -ledger_events,
   -screened, -sanction_hits, -orgs.

### PST-005 The e-mails Sila wrote are kept for ever, though the notice says 12 months
1. Where: `server/src/db/schema.ts:148` (`mails`); `server/src/mail/outbox.ts:319` deletes only `outbox` rows after 12 months.
2. Rule: `privacy.md` records of processing, "E-mail notices ... 12 months".
3. Evidence: no statement deletes from `mails` (grep); each row holds the recipient's address and the subject.
4. Severity: low.
5. Fix: purge `mails` rows with their outbox rows. Test: a mail row older than 12 months is gone after the round.
6. Rows: M14-T-mails.

### PST-006 The command log and the suggestions are personal data the notice doesn't declare, kept for ever
1. Where: `server/src/db/schema.ts:307-326` (`commands.args` keeps every argument typed: e-mails, names, reasons);
   `schema.ts:746` (`suggestions`, free text with the sender).
2. Rule: GDPR Art. 30 and CITRA DPPR 26/2024 as `privacy.md` applies them (records of processing); `privacy.md`
   Erasure: "the e-mail address is erased".
3. Evidence: `privacy.md` has no row for either; `auth/account-deletion.ts` ends seats and the sign-in but never
   touches `commands`, so an address typed into an invitation survives the person's erasure.
4. Severity: medium.
5. Fix: declare both with a period; keep commands' arguments for the idempotency window and the evidence the ledger
   already hashes, then drop or redact them; give suggestions a period.
6. Guarding test: after the window a command row keeps its name and result, not its arguments.
7. Rows: M14-T-commands, M14-T-suggestions.

### PST-007 A dead table keeps companies' LEI records
1. Where: `server/src/db/schema.ts:568-581` (`registry_watch`, from line 573: "nothing reads or writes the table, kept until a
   migration drops it").
2. Rule: data minimisation (`privacy.md`, DPPR 26/2024).
3. Evidence: grep finds no reader or writer.
4. Severity: low. Fix: a migration drops it. Test: the schema has no `registry_watch`.
5. Rows: M14-T-registry_watch.

### PST-011 The release is recorded on the importer's word, customs' reference optional
1. Where: `web/src/lib/sila/actions.ts:6593-6605` `recordRelease` (`ref` optional; only its shape is checked).
2. Rule: principle 7 ("records the decision with that body's reference") and principle 3 ("every flow leaves verified
   data behind"); the stage-2 pilot reads release times.
3. Evidence: code read; the release stands with no reference at all.
4. Severity: medium for the data the pilot inherits; low for the MVP.
5. Fix: ask customs' release reference as MicroClear shows it (once its format is known, research K2), or mark a
   release without one as reported, apart from one with customs' reference, on every screen and in the brief.
6. Guarding test: a release without a reference is recorded as "reported by the importer"; the brief counts the two apart.
7. Rows: M14-F-release-record.
