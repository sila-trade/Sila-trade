# PS: screens, e-mails, the site, security, data and server (third audit)

Auditor PS. Audited commit `fbaa3707` (batch KK, app `29ec2508`). Stand: `http://localhost:8107` on `sila_stand_ps`;
tests' database `sila_test_ps`.

## 1. Covered and not covered

**Cards:** 7, all Low or Medium: PS-01 (Medium), PS-03 (Medium), PS-02, PS-04, PS-05, PS-06, PS-07 (Low). Each has a
proof test in `server/test/zz-audit/PS/` that fails on fbaa3707 for its reason (`SILA_AUDIT=1`).

**Covered**
- **Re-check:** all 75 rows of `recheck-PS.csv` (section 3): 71 hold, 4 regressed in part (SCR-007 → PS-01, CR3-008 →
  PS-02, SEC-A022 → PS-05, SEC-A008 → PS-07), none without a proof possible. Two more patterns the findings fixed were
  found on screens they did not name (SCR-005 → PS-03, SCR-009 → PS-06). New proofs: `CR11-002`, `SEC-A015-A026`,
  `SCR-005-007-012` (core); `SEC-A017`, `SEC-A016-A024`, `CR2-001` (database); `PS-recheck.cjs` (live, stand PS).
  Tests that wipe Keycloak's users (`accounts-hardening`, `api` and the others) were not run: replaced by database
  tests that make sessions in the database.
- **Functions:** the 27 PS rows of `functions-91.csv` (section 4): 25 pass, 1 passes in part (F1-WEB-002: PS-05),
  1 left out (F1-WEB-001: WRD-002).
- **G8:** 71 of the 113 unprovoked refusal codes provoked (section 5).
- **Screens:** `web/tests/e2e-live/audit/PS-crawl.cjs`: 15 parties (importer, seller, forwarder, line, carrier's agent,
  broker and its clerk, bank, officer and head, agency and its head, Sila's admin and rules editor, public), 68 pages,
  English and Arabic, laptop and 390 px: 416 views, checked for Latin on Arabic screens, raw codes, overflow, pages
  stuck loading, console errors, targets under 24 px.
- **Security (M10, in part):** headers and CSP on pages and the API; the upload screen (PS-05); the mail log (PS-07);
  dependencies (`npm audit --omit=dev`: web 0; server 2 moderate, `glob`/`minimatch` under `@fastify/static`, whose
  patterns are the server's own, not a caller's: no card); the SEC re-checks.
- **Data and strain (M14, M15, in part), on stand PS only:** `web/tests/e2e-live/audit/PS-strain.cjs`: two people
  (Fatima and Yousef) moving one file's dates with 20 commands at once: 10 saved, 8 answered 409 `conflict` after the
  server's six retries, 2 refused by the dates rule; the file's history grew by exactly the 10 saved. Then the
  database's connections killed (`pg_terminate_backend`, 10) in the middle of a second burst of 20: 10 answered 500
  `internal`, 6 saved, 3 conflict, 1 refused; the history grew by exactly the 6 saved (no half-written command); the
  server answered `/api/health` and the next command at once.
- **E-mails:** the stand's outbox: both languages in one mail, a link and never a document (no attachment in 115).
- **CI's release run (coverage only):** the ZAP step (`ci.yml:354-360`) is a passive baseline of
  `http://localhost:8080` with no session, spidering for 3 minutes: it reaches the public site, the sign-in redirect and
  the API's 401s, not one signed-in page. The gate works (SEC-A015 holds), but the step's name ("baseline scan of the
  running app") claims more than it reaches. No card (nothing fails on a reading of the config); a note for whoever
  sizes the outside penetration test (`ROADMAP.md`).

**Not covered, and why**
- M10's full ASVS 4.0 level 2 list (about 280 verdicts) and the threat model per asset and actor: not redone; time
  went to the re-checks, the functions and G8. The routes matrix is covered only through the re-checks.
- M11's e-mails in every state and every PDF Sila prints: e-mails sampled from the outbox; PDFs not opened. Screens
  were judged in the seed's states only, not every state a file can be in.
- M12 (words): left to the catalogue checks (`check-wording`, `check-values`, `check-facts`) and agent RL; only what
  the crawl saw on screens.
- M14 per table and field (owner, retention, encryption): not done beyond F1-CMP-005 and the SEC-A013 re-check.
- M15's load test at a busy broker's month and 5,000-line invoices: not run (SC-03's re-check holds); costs not
  reviewed.
- M16 (terms, DPA, pricing, onboarding): not reached; WRD-002, 003, 037 and 026 left out (section 7).
- F1-runs (by-hand runs): not done; the live steps above stand in for some.
- Hosting against Kuwait's data rules, backups and a timed restore: not done (hosted settings, Render and Neon are
  not mine to read or branch in this audit). Kuwait's data privacy regulation (CITRA): source not reached, uncertain.
- 42 G8 codes (section 5, with why).
- Not looked for, as the prompt says: the Test platform's sign-in bypass and moving between test accounts.

## 2. Cards

### PS-01 Customs' review card says documents already in are "still to come"

| Field | |
|---|---|
| **ID** | PS-01 |
| **Reopens** | SCR-007 (in part) |
| **Severity** | Medium |
| **Section** | 8. Agencies and customs (customs' desk) |
| **Title** | Customs is told a file's invoice, packing list or bill of lading is "still to come" when it is in and sent back for correction |
| **Where** | Customs officer → Pre-arrival → file SF-26-0416 → Review → "Pre-arrival review" card |
| **What it's about** | Before a ship arrives, customs' pre-arrival desk reviews the file. The Review card says where the declaration stands and which documents the broker is still waiting for, so the officer knows what to look at and what is missing. |
| **What's wrong** | The sentence lists every open checklist item, a document already sent and flagged for correction among them. On the stand, SF-26-0416 (invoice CL-2026-0871 and its packing list in, both "needs correction" by the duplicate check): "Al-Bahar Clearing prepares the declaration from the documents: the commercial invoice, packing list and delivery order are still to come." On the seeded file the bill of lading and the KUCAS report (both in, needs correction) are named the same way. Key facts on the same screen say "Documents in 4 of 7", the Documents tab counts 3. SCR-007's fix (205dbda7) changed only the Documents tab (`notYet`). |
| **What it threatens** | The officer may read that the invoice is missing while the Signals card on the same screen cites it; a document waiting for correction is not looked at as one to correct. Extra work and confusion, no decision changes in Sila. |
| **How it should be** | The sentence names only documents not yet sent. A document in and sent back is said as "back for correction" (or left to the Signals and Documents cards), never as still to come. |
| **The fix** | `web/src/lib/sila/customs-card.ts` `standsCard`, line 123: `const open = s.checklist.filter((i) => isOpen(i) && !docIn(i) && gateOf(i) !== "release" && !fromFiling(i))` (`docIn` from `rows.ts`). If the documents back for correction are to be said, add a second list `back = s.checklist.filter((i) => docIn(i) && i.state === "needs_correction")` and a catalogue message beside `desk.preparing` (`msg-catalogue.ts:274`) for it. |
| **The test** | `server/test/zz-audit/PS/PS-01.test.ts`: on the seeded SF-26-0416, `standsCard`'s sentence names no item that has a document and is `needs_correction` (bill of lading, KUCAS report); with the invoice and packing list set to `needs_correction`, it names neither. Fails now: `expected 'bill of lading, delivery order and te…' not to contain 'bill of lading'`. Move to `server/test/manual12-words.test.ts` once fixed. |
| **Basis** | CLAUDE.md design ("a screen leads with where things stand"; "a status shows once per screen"); SCR-007's finding (first audit, grade Practice). No law. |
| **How checked** | Stand PS, `n.almutairi@customs.gov.kw`, `/customs/pack/?id=SF-26-0416`; proof `server/test/zz-audit/PS/PS-01.test.ts` (`SILA_AUDIT=1 npx vitest run …`, core). |
| **Confidence** | Checked |
| **For the developer** | `web/src/lib/sila/customs-card.ts:123-124`; `web/src/lib/sila/customs-words.ts:64`; `web/src/lib/sila/msg-catalogue.ts:274` |
| **Screenshot** | `docs/audit/3/shots/PS/PS-01-review-card-still-to-come.png` |

### PS-02 The admin's preview of a customs or agency desk still draws every act live

| Field | |
|---|---|
| **ID** | PS-02 |
| **Reopens** | CR3-008 (in part) |
| **Severity** | Low |
| **Section** | 14. Server, data and security (Sila's admin) |
| **Title** | Sila's admin, opening a desk "as" an officer, sees every act as if it could take it; only pressing says it can't |
| **Where** | Sila admin → Desks → "Open as them" (an officer) → Pre-arrival → SF-26-0416 → Review → "Mark reviewed before arrival" |
| **What it's about** | Sila's admin may open a customs or agency desk read-only, to see what an officer sees. Nothing may be done from it; the server refuses any change and audits each viewing. |
| **What's wrong** | The desk screens never read the preview (`usePreview()` is used only in `components/shell.tsx:361`), so "Mark reviewed before arrival", the value card's acts, questions and review marks are drawn filled and enabled. Pressing one now says "Not done: You're viewing this desk as its officer: acting stays with them." (the words half of CR3-008's fix holds). The finding's first half (no act controls, or disabled ones saying why, `fieldset disabled` as `party-screen.tsx` does) was not built. |
| **What it threatens** | Confusion for Sila's staff; nothing is changed (the store and the server refuse). |
| **How it should be** | While previewing, every act on a desk screen is disabled, with one line at the top saying the desk is read-only. |
| **The fix** | In `web/src/components/shell.tsx`, wrap `{children}` in `<fieldset disabled={!!viewing} className="contents">` when `viewing` (it already holds `usePreview()`), so every control in main is disabled at once; or in `app/customs/pack/page.tsx` and `app/agency/file/page.tsx` read `usePreview()` and pass `disabled`. |
| **The test** | `server/test/zz-audit/PS/PS-02.test.ts` (static): the customs pack and agency file pages (or their layout) read the preview. Fails now for `app/customs/pack/page.tsx`. Once fixed, a live step in `web/tests/e2e-live/crawl.cjs`: as Mariam, "Open as them", `/customs/pack/?id=SF-26-0416`: no enabled act button in main (`PS-recheck.cjs` CR3-008 lists them). |
| **Basis** | CR3-008's finding (first audit); the owner's principle "decisions stay with whoever owns them". |
| **How checked** | Stand PS, `mariam@sila.kw`, `/admin/desks/` → Open as them → `/customs/pack/?id=SF-26-0416`; pressed "Mark reviewed before arrival". |
| **Confidence** | Checked |
| **For the developer** | `web/src/components/shell.tsx:361`; `web/src/app/customs/pack/page.tsx`; `web/src/app/agency/file/page.tsx`; `web/src/lib/sila/store.ts:164` (the refusal) |
| **Screenshot** | `docs/audit/3/shots/PS/recheck-CR3-008-preview-acts.png` (the act drawn live); `docs/audit/3/shots/PS/PS-recheck-CR3-008-preview-press.png` (the refusal in words) |

### PS-03 The broker's client page calls approved, unfiled declarations "declared"

| Field | |
|---|---|
| **ID** | PS-03 |
| **Reopens** | SCR-005 (in part) |
| **Severity** | Medium |
| **Section** | 7. The file's flow and roles (the broker's screens) |
| **Title** | A broker reads its client's declarations approved and not yet filed in the customs system as "declared" / "قُدّم البيان" |
| **Where** | Licensed broker or clerk → Clients → a client (`/broker/clients/?id=gulf`) → the summary line under the client's name |
| **What it's about** | A declaration is prepared in Sila, approved by the licensed broker, then filed by the broker in Kuwait's customs system, which gives its number. Until that number is recorded it is not declared. SCR-005 found the broker's desk and customs' brief counting approved declarations as "declared". |
| **What's wrong** | 205dbda7 renamed the count on the desk (`BROKER_DESK_UI.declared` "approved") and on the brief (`BRIEF_UI.declared` "Declaration approved"), not on the client page, which counts the same stage: `client-page.ts:37` `[count("declared"), b("declared", "قُدّم البيان")]`, `count` taking every open file whose `stage(s)` is `declared`, approved ones included (the badge itself, `catalog.ts:215`, says "Declared" only once filed). With SF-26-0361 approved and not filed, the summary reads "1 declared" / "1 قُدّم البيان". On the stand both of Gulf Horizon's files are filed, so the line reads "2 declared" correctly today; it reads the same for an approved file. |
| **What it threatens** | A broker may read a declaration still to file as filed and not file it in the customs system: the goods wait at the port until it is. |
| **How it should be** | The client page counts approved-not-filed and filed apart, with the badge's names: "approved, to file" / "معتمدة، تُقدَّم" and "declared" / "قُدّم البيان" only once the customs number is recorded. |
| **The fix** | `web/src/lib/sila/client-page.ts:25-37`: count `stage(s) === "declared" && declStage(s) === "approved"` under `BROKER_DESK_UI.declared` ("approved"), and `stage(s) === "declared" && declStage(s) !== "approved"` under a "declared" label (move both labels into `broker-ui.ts`, `BROKER_CLIENTS_UI`). |
| **The test** | `server/test/zz-audit/PS/PS-03.test.ts`: seeded SF-26-0361 set to approved (no `tempNo`); `clientPage(khalid, "gulf")`'s summary has no label "declared"/"قُدّم البيان" for it. Fails now: `expected 'declared' not to be 'declared'`. |
| **Basis** | SCR-005's finding (first audit, Practice: a declaration is declared when lodged in the customs system); CLAUDE.md "names come from practice", "a status shows once per screen". |
| **How checked** | Stand PS, `khalid@almirqab.com.kw`, `/broker/clients/?id=gulf` (en and ar); proof test (core). |
| **Confidence** | Checked |
| **For the developer** | `web/src/lib/sila/client-page.ts:25`, `:37`; `web/src/lib/sila/catalog.ts:214-215`; `web/src/lib/sila/broker-ui.ts:206` |
| **Screenshot** | `docs/audit/3/shots/PS/PS-03-client-page-declared-en.png`, `-ar.png` (the label ringed; the stand's two are filed) |

### PS-04 Sila's pages opened without their permission show "no_permission" or "couldn't be loaded"

| Field | |
|---|---|
| **ID** | PS-04 |
| **Reopens** | new (the pattern CR3-006 fixed for /admin/reset only) |
| **Severity** | Low |
| **Section** | 14. Server, data and security |
| **Title** | A Sila seat without "ops" or "preview" opening Platform health, Autofill, Suggestions or Desks by address gets a raw code or a false "try again" |
| **Where** | Sila admin (rules editor, omar@sila.kw) → `/admin/health/`, `/admin/reviews/`, `/admin/suggestions/`, `/admin/desks/` by address |
| **What it's about** | Sila's staff hold permissions (ops, preview, rules…). The menu hides pages a seat can't use; a page opened by its address (a bookmark, a link from a colleague) should say why it shows nothing. |
| **What's wrong** | The server refuses with a bare `{"error":"no_permission","message":"no_permission"}` (`http/staff.ts:16`). Platform health prints it as is (`platform.tsx:126,148`): "no_permission", in English on the Arabic page too; Autofill likewise (`app/admin/reviews/page.tsx:32`). Suggestions says "Suggestions couldn't be loaded. Try again." / "تعذّر تحميل الاقتراحات. حاولوا مجدداً." (`app/admin/suggestions/page.tsx:31`), Desks "The desks couldn't be loaded": a refusal told as Sila being unreachable. The overview asks `/api/ops` on every open and logs a 403 in the console for this seat. |
| **What it threatens** | Sila's staff retry a page they will never see; a raw code on an Arabic screen. Staff only. |
| **How it should be** | The refusal carries its reason in both languages ("This page needs the operations permission. Ask someone who manages admins."), as `preview_read_only` now does, and each page shows it; or each page asks `staffCan` first and shows the reason, as `/admin/reset` does (CR3-006). |
| **The fix** | `server/src/http/staff.ts:16`: `throw new HttpError(403, "no_permission", reason.en, reason)` with `reason` naming the permission (the catalogue's word for each `Perm`). `platform.tsx:126` and `app/admin/reviews/page.tsx:32`: show `e.reason[lang]` (or a catalogue line), never `e.message`; `app/admin/suggestions/page.tsx:31` and `app/admin/desks/page.tsx`: on a 403 show the reason, not "couldn't be loaded". `app/admin/page.tsx`: ask `/api/ops` only when `staffCan(…, "ops")`. |
| **The test** | `server/test/zz-audit/PS/PS-04.test.ts` (database): as p-omar, `/api/ops`, `/api/admin/suggestions`, `/api/reader/stats`, `/api/preview/desks` answer 403 with `reason.en` and `reason.ar`; and the two pages don't print `e.message`. Fails now: `/api/ops: expected undefined to be truthy`. |
| **Basis** | The prompt's PS area 2 ("failures said, not silent: raw server codes, English on Arabic screens"); CLAUDE.md wording architecture ("a screen holds no words of its own"). |
| **How checked** | Stand PS, omar@sila.kw (companies, rules), the four pages in en and ar; proof test. |
| **Confidence** | Checked |
| **For the developer** | `server/src/http/staff.ts:16`; `web/src/components/sila/platform.tsx:126,148`; `web/src/app/admin/reviews/page.tsx:32`; `web/src/app/admin/suggestions/page.tsx:31`; `web/src/app/admin/desks/page.tsx` (`setFailed`); `web/src/app/admin/page.tsx` (`/api/ops`) |
| **Screenshot** | `docs/audit/3/shots/PS/PS-04-health-raw-code-ar.png`; `PS-04-suggestions-refused-said-as-failure-en.png` |

### PS-05 A PDF that opens an outside address by itself is kept

| Field | |
|---|---|
| **ID** | PS-05 |
| **Reopens** | SEC-A022 in part |
| **Severity** | Low |
| **Section** | 14. Server, data and security |
| **Title** | An uploaded PDF whose open action, or a page's open action, is `/URI` to an outside address passes the upload screen |
| **Where** | Every upload (a party's document, a company paper, a request link's sender): `server/src/lib/scan.ts` `admissible()` |
| **What it's about** | Sila screens what parties upload so that a document only shows, never does something, when the other parties open it in their own viewers (the site's promise F1-WEB-002: "scripts and embedded content refused"). |
| **What's wrong** | SEC-A022 found a PDF whose open action is `/URI` to an outside address kept, and its fix asked to refuse "open actions of any kind". The fix (bba083d4) refuses polyglots, trailing data and the `ACTIVE` names (JavaScript, Launch, embedded files, RichMedia, XFA, SubmitForm, ImportData, GoToE), but not `/URI` reached from `/OpenAction` or from a page's additional actions (`/AA /O`). `scan.test.ts` has no `/URI` sample. A document built with pdf-lib with `OpenAction << /S /URI /URI (https://attacker.example.com/track?doc=1) >>` is `{ ok: true }`. |
| **What it threatens** | The importer, broker, bank or officer who opens the document in a desktop viewer that follows open actions is sent to an outside address on opening: it tells the sender who opened which document and when (a tracking beacon), or lands them on a phishing page dressed as the document. Viewers that ask first reduce it; the file still reaches every party as a Sila-screened document. |
| **How it should be** | A PDF with an action that runs on opening (`/OpenAction` or `/AA` with any action other than a go-to inside the document) is refused with `active_content`, as the ACTIVE names are; a link the reader clicks (`/Annots /Link /URI`) stays allowed. |
| **The fix** | `server/src/lib/scan.ts`: after loading with pdf-lib, read `catalog.get("OpenAction")` and every page's and the catalog's `/AA`; refuse when any action dictionary there (following `/Next`) has `/S` other than `/GoTo`. Add the two samples of `PS-05.test.ts` to `server/test/scan.test.ts`. |
| **The test** | `server/test/zz-audit/PS/PS-05.test.ts` (core): a PDF with `/OpenAction /URI` and one with a page `/AA /O /URI` must be refused `active_content`; a plain PDF is kept. Fails now: `expected { ok: true, mime: 'application/pdf' } to match object { ok: false, code: 'active_content' }` (twice). |
| **Basis** | OWASP ASVS 4.0.3 V12.2.1 (files of the expected type and content) and V12.5.2; SEC-A022's own fix. |
| **How checked** | Proof test against `admissible()` on fbaa3707. No screen. |
| **Confidence** | Checked |
| **For the developer** | `server/src/lib/scan.ts:13` (`ACTIVE`), `:195` (`admissible`); `server/test/scan.test.ts` |
| **Screenshot** | none (no screen) |

### PS-06 The account page draws three filled acts at once

| Field | |
|---|---|
| **ID** | PS-06 |
| **Reopens** | new (SCR-009's rule, on a screen it did not name) |
| **Severity** | Low |
| **Section** | 2. Screens |
| **Title** | "Set it up", "Add a passkey" and "Create a key" are all filled buttons on /account/; two stay filled once two-step sign-in is on |
| **Where** | Every party → `/account/` (Account and security), en and ar |
| **What it's about** | A screen leads with the one thing to do now (CLAUDE.md Design); SCR-009 fixed two filled acts on the file pages. |
| **What's wrong** | `app/account/page.tsx:106` makes two-step sign-in's act primary while it's off (right), but `:129` makes "Add a passkey" `btn.primary` always and `:282` (ApiKeysCard) "Create a key" `btn.primary` always. A person with nothing set up sees three dark buttons in a row (screenshot), an importer's clerk who never uses API keys sees "Create a key" weighted like the security step. |
| **What it threatens** | The page doesn't say what matters: two-step sign-in (the only one tied to the account's safety) reads no more urgent than an API key. |
| **How it should be** | One filled act: two-step sign-in's while it's off; otherwise none (or the passkey's while there is none). "Create a key" is a secondary act always. |
| **The fix** | `web/src/app/account/page.tsx:129`: `className={cx(page.twoStep.status && !page.passkeys.count ? btn.primary : btn.secondary, "mt-4")}`; `:282`: `btn.secondary`. |
| **The test** | `server/test/zz-audit/PS/PS-06.test.ts` (static): the passkey and key acts aren't unconditionally `btn.primary`. Fails now with both lines. Belongs in a live step (the account page: at most one filled act in main). |
| **Basis** | CLAUDE.md Design ("a screen leads with where things stand and the one thing to do now"); SCR-009. |
| **How checked** | Stand PS, fatima@gulfhorizon.com.kw, `/account/` en and ar: three acts with a filled background (computed style). |
| **Confidence** | Checked |
| **For the developer** | `web/src/app/account/page.tsx:106,129,282` |
| **Screenshot** | `docs/audit/3/shots/PS/PS-06-account-three-filled-acts-en.png`; `PS-06-account-three-filled-acts-ar.png` |

### PS-07 The log transport still writes each recipient's address and subject to the host's log

| Field | |
|---|---|
| **ID** | PS-07 |
| **Reopens** | SEC-A008 in part |
| **Severity** | Low |
| **Section** | 14. Server, data and security |
| **Title** | With `MAIL_TRANSPORT=log` (render.yaml's value until a transport is set up), every e-mail's address and subject goes to Render's log |
| **Where** | `server/src/mail/outbox.ts:283,314`; `render.yaml:49-50` |
| **What it's about** | Sila keeps personal data in Kuwait and out of places it doesn't need to be; a host's log is kept by the host, abroad, for its own retention. |
| **What's wrong** | SEC-A008's fix had two halves: say on the health page that mail isn't set up (done, bba083d4, `launch-settings.test.ts`), and "log the outbox id, never the address and subject", guarded by "a test that the log transport's line carries no @" (not done). Both lines still log `{ to: o.to, subject: o.mail.subject }`. On the stand: `{"to":"elena@ceramicalevante.es","subject":"Shipment SF-26-0416 to Sahara Building Materials · …","msg":"e-mail (log transport: not sent)"}`. |
| **What it threatens** | People's e-mail addresses with the companies and files they work on, in a log kept by the host outside Kuwait (Render, Frankfurt) for as long as the host keeps it, readable by whoever reads the logs. |
| **How it should be** | The line names the outbox row and the kind of mail, never the address or the subject. |
| **The fix** | `server/src/mail/outbox.ts:283` and `:314`: `log.info({ outbox: r.id, kind: r.kind }, "e-mail (log transport: not sent)")` (`lead.id` at :314). |
| **The test** | `server/test/zz-audit/PS/PS-07.test.ts` (static): no log-transport line logs `to: o.to` or `subject:`. Fails now: `['outbox.ts:283', 'outbox.ts:314']`. |
| **Basis** | OWASP ASVS 4.0.3 V7.1.2 (no sensitive personal data in logs); SEC-A008's own fix. Kuwait's data privacy regulation (CITRA): source not reached in this audit, uncertain. |
| **How checked** | Source read; the stand's `server.log` (14 such lines). Hosted Test's setting not read (Render settings are not mine to read). |
| **Confidence** | Checked (the code); the hosted value of `MAIL_TRANSPORT` is render.yaml's, unconfirmed |
| **For the developer** | `server/src/mail/outbox.ts:283,314` |
| **Screenshot** | none (no screen) |

## 3. Re-check table

Every row of `docs/audit/3/recheck-PS.csv` (75). Existing proofs ran on `sila_test_ps` (database lane, 19+2 files, 92
tests) and in the core lane (23 files, 274 tests): all passed. Three proofs were not run because they delete every user
of the shared Keycloak (`accounts-hardening.test.ts`, `api.test.ts`; rule 4 of the brief): their rows got new proofs
that make sessions in the database instead.

| id | verdict | proof test (path) | note |
|---|---|---|---|
| CR11-001 | holds | server/test/reader-rules.test.ts (ran, passed on fbaa3707) |  |
| CR11-002 | holds | server/test/zz-audit/PS/CR11-002.test.ts (new, core) | No proof before. A packing list total read by the OCR at 0.4 stays under 0.9; one printed clearly but 150 kg off its lines is not confirmed (rules.ts:1712-1715, half the last printed unit). |
| CR11-003 | holds | server/test/reader-rules.test.ts (ran, passed on fbaa3707) |  |
| CR11-004 | holds | server/test/reader-rules.test.ts (ran, passed on fbaa3707) |  |
| CR11-005 | holds | server/test/reader-rules.test.ts (ran, passed on fbaa3707) |  |
| CR11-006 | holds | server/test/reader-rules.test.ts; server/test/reader-table.test.ts (ran, passed on fbaa3707) |  |
| CR11-007 | holds | server/test/reader-rules.test.ts (ran, passed on fbaa3707) |  |
| CR11-008 | holds | server/test/mail-not-sent-counted.test.ts (ran, passed on fbaa3707) |  |
| CR11-012 | holds | server/test/dcsa.test.ts (ran, passed on fbaa3707) |  |
| CR11-016 | holds | server/test/reader-rules.test.ts (ran, passed on fbaa3707) |  |
| CR2-001 | holds | server/test/zz-audit/PS/CR2-001.test.ts (new, database); server/test/api.test.ts not run | api.test.ts wipes every Keycloak user (test/api.test.ts:37-like beforeAll), forbidden on the shared Keycloak; the new test signs in by a database session and asserts the same: no ledger problem on the invitation e-mail once its link is cut. |
| CR2-002 | holds | server/test/watch-repeat-change.test.ts (ran, passed on fbaa3707) |  |
| CR2-003 | holds | server/test/duplicate-race.test.ts (ran, passed on fbaa3707) |  |
| CR2-004 | holds | server/test/reader-country-page.test.ts (ran, passed on fbaa3707) |  |
| CR3-003 | holds | server/test/command-outcome.test.ts (ran, passed on fbaa3707) |  |
| CR3-004 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, CR3-004) | A 503 on /api/lookup shows "The look-up didn't run", no "none" line (lookup.tsx:39-45, 74). Shot: docs/audit/3/shots/PS/recheck-CR3-004-lookup-failed.png. |
| CR3-005 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, CR3-005) | /api/auth/me answers 503 once: the desk loads on the retry (session.ts:44-50, back-off up to 30 s). No message shows while it retries; the page loads within 1 s here. |
| CR3-006 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, CR3-006) | omar@sila.kw (companies, rules; no ops) on /admin/reset: no "Clear every file", the reason shown (policy.ts:1199 canClearFiles). Shot: recheck-CR3-006-reset-omar.png. |
| CR3-007 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, CR3-007) | Omar sees no Suspend and no Remove on /admin/organisations; Mariam (owner) sees 10 Suspend. |
| CR3-008 | regressed in part: card PS-02 | server/test/zz-audit/PS/PS-02.test.ts (fails); live PS-recheck.cjs CR3-008 | The refusal is now said in words (caller.ts preview_read_only with en/ar, seen on the stand); the acts are still drawn live in the preview (no desk screen reads usePreview()). |
| CR3-010 | holds | server/test/arabic-digits.test.ts (ran, passed on fbaa3707) |  |
| CR3-011 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, CR3-011) | 8 rows on /trade/shipments/, each with an a[href] to its file (table.tsx Link). |
| CR3-020 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, CR3-020) | A 503 on /api/ledger/** shows "The history couldn't be checked just now", not "does not verify" (ledger.tsx:88, 149). Shot: recheck-CR3-020-history-unavailable.png. |
| SCR-001 | holds | server/scripts/check-colours.mjs (run: "colours ok"), in scripts/check.sh and CI | A guard, not a test file; it ran clean on fbaa3707. |
| SCR-002 | holds | server/test/pdf-text.test.ts (ran, passed on fbaa3707) |  |
| SCR-003 | holds | server/test/pdf-text.test.ts (ran, passed on fbaa3707) |  |
| SCR-004 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, SCR-004) | 390 px, Arabic: /trade/shipment, /broker/file and /customs/pack of SF-26-0416 each overflow 0 px. |
| SCR-005 | holds | server/test/zz-audit/PS/SCR-005-007-012.test.ts (new, core) | BROKER_DESK_UI.declared "approved"/"معتمدة"; BRIEF_UI.declared "Declaration approved". (The broker's client page still counts approved declarations as "declared": card PS-03, a screen the finding did not name.) |
| SCR-006 | holds | server/test/manual12-words.test.ts (ran, passed on fbaa3707) |  |
| SCR-007 | regressed in part: card PS-01 | server/test/zz-audit/PS/SCR-005-007-012.test.ts (Documents tab, holds); server/test/zz-audit/PS/PS-01.test.ts (Review card, fails) | The Documents tab holds (notYet never true for a document in). The Review card still says documents in and flagged are "still to come", which the finding named too. |
| SCR-009 | holds | web/tests/e2e-live/audit/PS-recheck.cjs (live, SCR-009) | /broker/file SF-26-0361 and /trade/shipment SF-26-0409#documents: no two filled acts. (The account page has three: card PS-06, a screen the finding did not name.) |
| SCR-010 | holds | server/test/theme-contrast.test.ts (ran, passed on fbaa3707) |  |
| SCR-012 | holds | server/test/zz-audit/PS/SCR-005-007-012.test.ts (core); live PS-recheck.cjs SCR-012 | On the stand 11 of 168 Arabic zone names keep a Latin city (e.g. "توقيت Godthab") where Chromium has no Arabic name; the finding counted 891 Latin words. Left as a note. |
| SCR-013 | holds | server/test/end-appointment.test.ts; live PS-recheck.cjs SCR-013 | "End" on /trade/partners opens a confirmation naming the effect before anything is done. Shot: recheck-SCR-013-end-asks.png. |
| SCR-015 | holds | server/test/lead-release-wait.test.ts (ran, passed on fbaa3707) |  |
| SCR-016 | holds | server/test/admin-routes.test.ts; server/test/arabic-digits.test.ts (ran, passed on fbaa3707) |  |
| SCR-017 | holds | server/test/scan.test.ts (ran, passed on fbaa3707) |  |
| SEC-A002 | holds | server/test/api-keys.test.ts (ran, passed on fbaa3707) |  |
| SEC-A003 | holds | server/test/admin-mail.test.ts (ran, passed on fbaa3707) |  |
| SEC-A004 | holds | server/test/http-pages.test.ts (ran, passed on fbaa3707) |  |
| SEC-A008 | regressed in part: PS-07 | server/test/launch-settings.test.ts (ran, passed on fbaa3707); server/test/zz-audit/PS/PS-07.test.ts (new, fails) | The health page names the mail setting; the log line still carries the address and subject. |
| SEC-A010 | holds | server/test/keycloak-timeout.test.ts (ran); server/test/accounts-hardening.test.ts not run | accounts-hardening wipes every Keycloak user; keycloak-timeout.test.ts covers the strict sessions ending past the grace. |
| SEC-A012 | holds | server/test/links-close.test.ts (ran, passed on fbaa3707) |  |
| SEC-A013 | holds | server/test/retention.test.ts (ran, passed on fbaa3707) |  |
| SEC-A014 | holds | server/test/lib-get.test.ts; server/test/redirect-mapped.test.ts (ran, passed on fbaa3707) |  |
| SEC-A015 | holds | server/test/zz-audit/PS/SEC-A015-A026.test.ts (new, core) | zap-gate.py exits 1 on an unaccepted high-risk alert and on a missing report; 0 once accepted. What the passive scan can reach: section 1, CI. |
| SEC-A016 | holds | server/test/zz-audit/PS/SEC-A016-A024.test.ts (new, database) | Sign-out without or with a wrong x-sila-csrf: 403; with the session's: 200. accounts-hardening.test.ts not run (Keycloak wipe). |
| SEC-A017 | holds | server/test/zz-audit/PS/SEC-A017.test.ts (new, database) | /api/verify is gone (404, also on the stand); the ledger's event and history routes and /api/lookup answer 401 signed out. |
| SEC-A018 | holds | server/test/http-pages.test.ts (ran, passed on fbaa3707) |  |
| SEC-A019 | holds | server/test/api-keys.test.ts (ran, passed on fbaa3707) |  |
| SEC-A022 | regressed in part: PS-05 | server/test/scan.test.ts (ran, passed on fbaa3707); server/test/zz-audit/PS/PS-05.test.ts (new, fails) | Polyglots and trailing data are refused; a `/URI` open action is still kept. |
| SEC-A023 | holds | server/test/refusals.test.ts (ran, passed on fbaa3707) |  |
| SEC-A024 | holds | server/test/zz-audit/PS/SEC-A016-A024.test.ts (new, database) | end-others ends the other session, keeps this one, 403 without CSRF; cookie __Host-sila_session when secure. |
| SEC-A025 | holds | server/test/api-keys.test.ts (ran, passed on fbaa3707) |  |
| SEC-A026 | holds | server/test/zz-audit/PS/SEC-A015-A026.test.ts (new, core) | ci.yml:89-94 and 241-246: CycloneDX SBOM for server and web, uploaded with the run. |
| WRD-007 | holds | server/test/seed-true.test.ts (ran, passed on fbaa3707) |  |
| WRD-008 | holds | server/test/seed-true.test.ts (ran, passed on fbaa3707) |  |
| WRD-009 | holds | server/test/seed-true.test.ts (ran, passed on fbaa3707) |  |
| SC-01 | holds | server/test/year-keys.test.ts (ran, passed on fbaa3707) |  |
| UI-01 | holds | server/test/signed-acts.test.ts (ran); live PS-recheck.cjs SCR-013 | web/tests/e2e-live/everyone-exceptions.cjs not run whole (Keycloak sign-in); the confirmation seen on the stand. |
| SC-03 | holds | server/test/desk-state-speed.test.ts; server/test/view-paced.test.ts (ran, passed on fbaa3707) |  |
| SC-02 | holds | server/test/retention.test.ts (ran, passed on fbaa3707) |  |
| UI-02 | holds | server/test/dates-year-short.test.ts (ran) | The second audit's UI-02 proof, renamed in 86777477. |
| UI-03 | holds | server/test/mail-burst.test.ts; server/test/mail-correction-joins.test.ts (both ran) |  |
| UI-04 | holds | server/test/help-every-company.test.ts (ran); live PS-recheck.cjs UI-04 | A bank, a shipping agent and a line send to Sila's team. |
| UI-06 | holds | server/test/invite-again.test.ts; server/test/mail-not-sent-counted.test.ts (ran, passed on fbaa3707) |  |
| UI-07 | holds | server/test/invite-lang.test.ts (ran, database) | Renamed from zz-audit/UI/UI-07 in 86777477. |
| UI-08 | holds | server/test/client-registered-link.test.ts (ran) | Renamed from zz-audit/UI/UI-08 in 86777477. |
| SC-04 | holds | server/test/mail-sweep-ledger.test.ts (ran, passed on fbaa3707) |  |
| SC-05 | holds | server/test/file-end-records.test.ts (ran, passed on fbaa3707) |  |
| SC-06 | holds | server/test/keys-revoked.test.ts (ran, passed on fbaa3707) |  |
| SC-07 | holds | server/test/keycloak-timeout.test.ts (ran, passed on fbaa3707) |  |
| SC-08 | holds | server/test/package-parts.test.ts; server/test/pdf-parts.test.ts; server/test/pdf-worker.test.ts (ran, passed on fbaa3707) |  |
| SC-09 | holds | server/test/year-keys.test.ts (ran, passed on fbaa3707) |  |
| SC-10 | holds | server/test/redirect-mapped.test.ts (ran, passed on fbaa3707) |  |

## 4. Functions now tested

Core: `server/test/zz-audit/PS/functions.test.ts` (12 tests, all pass; belongs in `server/test/sila-seats.test.ts` and
`account-rules.test.ts`, core lane). Live: `web/tests/e2e-live/audit/PS-functions.cjs` on stand PS (14 steps, all pass;
belongs in `web/tests/e2e-live/crawl.cjs`, CI's release run).

| function | party | test (path) | suite it belongs in | result |
|---|---|---|---|---|
| F1-IMP-004 warned before a company paper expires | importer (p-fatima) | functions.test.ts | account-rules.test.ts | passes: the desk carries a "paper" row 10 days ahead. The row names no file it blocks (the function's second half): an expired paper holds no file in the rules, so nothing to name; a broker's own licence is not on its desk (matrix note, not re-reported) |
| F1-IMP-018 close the company's account | importer admin | functions.test.ts | account-rules.test.ts | passes: a colleague refused; `files_in_progress` while files run; closed once none |
| F1-IMP-095 keep and retrieve a file's documents and history | importer | PS-functions.cjs | crawl.cjs | passes: a released file's page and history open; no retrieval by period (the function's "partly": FUN-003, PST-004, not re-reported) |
| F1-CMP-005 archive and retention stated and kept | importer | PS-functions.cjs (privacy page); server/test/retention.test.ts, file-end-records.test.ts | crawl.cjs | passes: ten years after close stated; the sweep holds it (SC-05 re-check) |
| F1-SIL-003 due diligence; each finding reviewed | Sila (p-mariam) | functions.test.ts | sila-seats.test.ts | passes; an importer refused |
| F1-SIL-004 suspend, reinstate, fix, remove a company | Sila owner / rules editor | functions.test.ts | sila-seats.test.ts | passes: the rules editor fixes, may not suspend or remove |
| F1-SIL-006 document rules added, switched, published; files rechecked | Sila rules editor (p-omar) | functions.test.ts | sila-seats.test.ts | passes; an importer refused |
| F1-SIL-008 research loaded, bans approved and lifted | Sila reviewer | functions.test.ts | sila-seats.test.ts | passes; an importer refused |
| F1-SIL-009 uncertain reads and the audit log (read-only) | Sila owner | PS-functions.cjs | crawl.cjs | passes (Autofill, audit log 10 dated lines) |
| F1-SIL-010 Sila's team, permissions, ownership | Sila owner | functions.test.ts | sila-seats.test.ts | passes; the rules editor refused (`owner_only` for ownership) |
| F1-SIL-011 platform health and alerts | system → Sila | functions.test.ts | sila-seats.test.ts | passes: an alert becomes a notice |
| F1-SIL-012 overview: queues and adoption | Sila owner | PS-functions.cjs | crawl.cjs | passes |
| F1-SIL-013 users' suggestions | Sila owner | PS-functions.cjs | crawl.cjs | passes; the rules editor's view by address: PS-04 |
| F1-SIL-014 help inside the product | Sila owner; importer | PS-functions.cjs | crawl.cjs | passes: the admin's Help page and the importer's Help button |
| F1-SIL-015 the sandbox's clear every file | Sila owner | functions.test.ts | sila-seats.test.ts | passes: `not_sandbox` outside, refused without ops, done by the owner in a sandbox |
| F1-SIL-016 delete a person's account at their request | Sila owner | functions.test.ts | sila-seats.test.ts | passes; the rules editor refused |
| F1-SIL-024 preview customs' and agencies' desks | Sila owner | PS-functions.cjs | crawl.cjs | passes ("Viewing as … Read-only"); acts drawn live: PS-02 |
| F1-PUB-006 choose a workspace with several companies | a broker added to an importer's team | PS-functions.cjs | crawl.cjs | passes: Gulf Horizon's admin added khalid@almirqab.com.kw; /workspaces lists both |
| F1-CMP-003 a preparer and a signatory at trading companies | importer colleague | PS-functions.cjs | crawl.cjs | passes as far as built (brokers only; the function's "partly") |
| F1-CMP-016 directories of brokers | importer | PS-functions.cjs | crawl.cjs | passes: brokers offered by name on a new file; no public directory ("partly") |
| F1-CMP-017 reports and statistics | customs head | PS-functions.cjs | crawl.cjs | passes: the integrity brief; traders have none ("partly", FUN-003) |
| F1-WEB-001 records anchored to a public blockchain | public | none | none | left out: WRD-002 (the owner, 8 December) |
| F1-WEB-002 uploads screened | public | PS-functions.cjs; server/test/scan.test.ts; server/test/zz-audit/PS/PS-05.test.ts | crawl.cjs; scan.test.ts | passes in part: the page promises PDFs and images only, scripts and embedded content refused, which scan.ts does, except a `/URI` open action (PS-05); it no longer promises a virus scan |
| F1-WEB-005 recognised in law | public | PS-functions.cjs | crawl.cjs | passes: names Law No. 20 of 2014 (law content is RL's) |
| F1-WEB-010 requests and reminders when due | importer | functions.test.ts | account-rules.test.ts | passes: `remindDue` makes notices |
| F1-AUT-004 the day's reminders, automatic | system | functions.test.ts | account-rules.test.ts | passes (with F1-WEB-010) |
| F1-IMP-019 the company's contact address | importer | functions.test.ts | account-rules.test.ts | passes; another company's person refused |

## 5. Coverage gap G8 (who-may-act refusal codes)

**What was done.** A scan of every `need(…)`, `needSaid(…)` and `blocker(…)` code in `web/src/lib/sila` against every
test file on fbaa3707 found 113 codes no test provokes (`/tmp/audit3/PS/codes-status.txt`, scratch). 71 of them are
now provoked in `server/test/zz-audit/PS/G8-refusals.test.ts` (core lane, 71 cases, all pass): each as the party that
must be refused (or, for a bad input, the party that may act giving it), on a file in the state that refuses, asserting
the code and that the reason is there in English and Arabic. Belongs in `server/test/refusals-who.test.ts`.

**Provoked (71):** who may act: `client_names_supplier` (through `nameSupplier`: createShipment's own check is
unreachable under O15, `client_opens` first), `importer_arranges` (through `arrangeClearance`, likewise), `not_issuer`,
`not_shipper`, `not_your_papers`, `not_broker`, `own_document`, `not_monitored`, `importer_draws` (a broker that
opened the file, as before O15: `createdBy` set by hand, no current flow reaches it), `not_your_file`, `not_for_bank`,
`title_on_file` (an eBL put on a fresh file by hand: every seeded eBL file is declared, and `declared` is said first);
nothing to act on, or a bad input: `no_link`, `no_such_invoice`, `has_supplier`, `no_item`, `no_ebl`,
`nothing_asked`, `not_theirs`, `no_dates`, `not_a_country`, `nothing_to_release`, `no_text`, `no_appointment`,
`no_paper`, `not_a_paper`, `no_question`, `not_optional`, `no_alert`, `no_finding`, `no_verification`, `no_rule`,
`no_records`, `no_body`, `regions_one_country`, `except_not_covered`, `no_measure`, `no_rules_named`, `no_post`,
`bad_basis`, `no_forwarder`, `no_broker`, `no_arranger`, `not_through_banks`, `too_many_rules`, `nothing_sent`,
`already_returned`, `not_with_you`, `no_amendment`, `bill_locked`, `bad_lei`, `bad_bic`, `bad_code`,
`bad_signatories`, `no_extract`, `no_registry`, `no_signatory`, `no_detail`, `not_a_forwarder`,
`broker_not_appointed`, `dates_filed`, `dates_shipped`, `agencies_set_aside`, `not_approved`, `already_prepared`,
`already_filed`, `no_result`, `no_note` (with `afterFiling` on), `no_file`, `no_code`, `no_bill`.

**Not provoked (42), and why.** Each needs a state the core seed doesn't hold and that only a long chain of acts makes
(the generated walks reach some of them without asserting the code):
- a bill of lading in draft or being checked (none in the seed: SF-26-0377's is issued): `arrives_before_loading`,
  `bad_notify`, `bill_incomplete`, `law_requires`;
- an eBL in Sila with its steps (endorsed, presented, from the carrier): `already_attached`, `already_holding`,
  `ebl_not_with_it`, `no_carrier`, `not_from_carrier`, `not_next`, `paid_or_title_passed`;
- a bank's set or collection under way (presented, refused, ended unpaid, the bank's space): `bad_kind`, `no_credit`,
  `no_draft`, `no_tenor`, `not_ended`, `not_honoured`, `not_refused`, `bill_not_held`, `space_closed`,
  `order_before_bank`;
- a broker's request to the importer open on a document: `no_answer`, `not_correcting`, `not_returnable`;
- a supplier or forwarder that has sent on the file, or an agent: `agent_sent`, `forwarder_sent`, `no_agent`;
- an agency desk acting (agencies are set aside in the MVP: `agencies_set_aside`, provoked above):
  `no_report`, `sample_details`;
- a join link at customs, a question, a finding or a verification paper in the seed: `join_full`, `already_answered`,
  `already_reviewed`, `no_check`;
- a supplier's bank account on record, a link-acting company's signatory paper, a bank's licence paper:
  `already_given`, `no_signatories`, `no_bic`;
- the rest: `not_registered` (an appointment ahead of registering), `not_replaceable`, `same_version` (a resubmission
  of the same file), `no_invoice` (a file without an invoice and packing list), `tariff_loading` (the tariff not
  loaded: the core test loads it).

## 6. Good things

- **The screens are clean.** 416 views (15 parties, 68 pages, two languages, two widths): no Latin text on an Arabic
  screen beyond names, no raw code, no overflow at 390 px, no page stuck loading; the only console error is the rules
  editor's `/api/ops` 403 (PS-04). Targets under 24 px (174 views) are 16 px checkboxes and 19-20 px text links set in
  lines with room around them: judged within WCAG 2.2 2.5.8's spacing exception (not measured one by one).
- **Headers:** pages carry a hash-based CSP, `frame-ancestors 'self'`, `object-src 'none'`, nosniff and a tight
  permissions policy; the API answers with `default-src 'none'`, `no-store`, `X-Frame-Options: DENY` and CORP; HSTS is
  sent where the app runs secure. Signed-out API routes answer 401 or 404.
- **Two people at once, and the database lost mid-command:** writes are version-checked and retried six times; what
  can't be saved is refused whole, and the client says it in both languages ("Someone changed this at the same time…",
  "Sila couldn't save this…", `lib/live/state.ts` SAID). Killing every connection mid-burst left no half-written
  command, and the server recovered without a restart.
- **The upload screen** refuses polyglots, trailing data and the active names in every escaped spelling (`scan.ts`
  `ACTIVE_NAMES`): only the `/URI` open action is missing (PS-05).
- **E-mails** carry both languages, a link, and never a document.
- **Refusals carry their reason in both languages:** every one of the 71 codes provoked in G8 did.
- **71 of 75 earlier findings hold**, most with a proof test that ran on fbaa3707.

## 7. Left out (the owner's 8 December decision)

WRD-002 (blockchain anchoring), WRD-003 ("verified at source"), WRD-037 (2FA for staff and officers) and WRD-026 (the
price list): left as they are, by the owner's decision of 8 December. Not checked further.
