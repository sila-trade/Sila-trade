# CR3: code review of the screens (F2 method 1)

Scope: every file under `web/src/components`, `web/src/app`, and `web/src/lib` outside `lib/sila` (258 files, 30,840
lines; per-file status in `docs/audit/matrices/F2-code-web.csv`). Branch `audit/completion-2026-12-06` (b34f5b63, on
`release0`). Probes were vitest files run alone and then removed; copies, with their outputs, are in
`/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/CR3/` (cited below as `scratchpad/audit/CR3/`). Each finding says whether it is proved by a probe or by the code path traced from the control to the
command, with file:line on both ends.

Severity: high (wrong data, wrong decision or a party misled about a legal or customs act), medium (a party misled or
blocked on a working path), low (misleading or untidy, with a way round).

## Findings

### CR3-001 The importer's lead on a file at sea names one act and its button takes another
- Where: the screen `web/src/components/sila/next-step.tsx:126` (title) and `:148` (primary button), both from one
  `Plan`; the plan is made in `web/src/lib/sila/workflow/act-plan.ts:114-115` (`own` = "billsIn" whenever
  `canReceiveBills`, `policy.ts:1017`) and `:127` (`primary = own ?? message(by)`); the title from `leadAct`
  (`workflow/acts.ts:683`) through `leadWords`.
- What happens: on SF-26-0418 (desks, Jebel Ali, at sea, ETA 10 Dec, declaration `not_ready`, open account) the
  importer reads "Mark the goods released once customs releases them" and the one button is "Record the originals
  received" (`kind: billsIn`). The lead act is `release.record` (the importer's own act, tone `wait`, waiting on
  `time: arrived`), while the declaration is not prepared, approved or filed. The button's act (receiving the original
  bills) is not on the file's step list at all (`stepsNow` has no `originals.receive` act): `own` is chosen from the
  policy alone, in the `wait` branch, whatever the lead is. And the button does nothing: its dialog
  (`components/sila/bills-in.tsx:71-72`) draws only when `originalsOwed` finds bills owed, and on this file it finds
  none, while `canReceiveBills` (`billsOnTheWay`, `policy.ts:998`) says yes. Two rules on the same fact disagree, so
  the importer's one button on the file opens nothing.
- What should happen: one lead, one act. On a file at sea with no declaration, the importer waits on the broker and
  the agent (as SF-26-0377 shows: "Waiting for Al-Mirqab Brokerage to file the declaration", "Next for you: mark the
  goods released"), and D302 keeps release after arrival and filing. A button offered under a lead is the lead's act,
  or the lead names it.
- Evidence: proved-by-probe. `zz-audit-CR3-lead.test.ts` on `seed("2026-12-06T09:00:00Z")` with `fabricate: true`
  (the demo scenario the local stack loads, `server/src/core/fixtures.ts:24`): SF-26-0418, gulf: title "Mark the goods
  released once customs releases them", primary `{ kind: "billsIn", label: "Record the originals received" }`.
  `zz-audit-CR3-lead2.test.ts`: `leadAct` = `release.record`, org gulf, tone `wait`, on `{ time: "arrived" }`;
  `canReceiveBills` true, `billsOnTheWay` true, `originalsOwed` none; declaration `not_ready`.
  `zz-audit-CR3-dead.test.ts` (every seeded file, every trading party and broker, at +0, 5, 10, 20, 40 days): the only
  lead button whose dialog `next-step.tsx` never draws is this one, at every date. Copies:
  `scratchpad/audit/CR3/leads.json`, `lead-0418.json`, `dead-buttons.json`.
- Severity: medium (the importer is told to record a release before arrival and filing; its one button is another act
  and opens nothing).
- Fix: in `actPlan`'s wait branch, offer `own` only as a secondary act with its own words, never as the primary under
  another act's title; in `leadAct`, while the viewer's own act waits on another party's act (`decl:filed`), lead with
  that party's act, as on SF-26-0377; make `canReceiveBills` and `originalsOwed` one rule. All in `lib/sila` (CR1's
  area).
- Guarding test: a page-model test over every seeded file and party: the primary action's act equals the lead act (or
  the lead's words name it), and every `billsIn` action has `originalsOwed`; SF-26-0418's importer leads with the
  broker's declaration.

### CR3-002 Screens and the live layer hold text of their own, and the wording check cannot see it
- Where: the check `server/scripts/check-wording.mjs:30-37` matches only `tx("…",` / `b("…",` and
  `lang === "ar" ? "…"`, and scans only `components` and `app` (`:24`). Text it misses, for example:
  `components/sign-drawer.tsx:40-42, 87`; `components/live/auth.tsx:32-38` (password rules in Arabic);
  `components/sila/advance-payment.tsx:56, 69` ("I have paid" / "دفعتُ", the singular where Sila addresses a company in
  the plural); `components/sila/customs.tsx:168` (customs' remittance request); `components/sila/checklist.tsx:385`;
  `components/sila/next-step.tsx:197`; `components/sila/financing.tsx:38`; `components/sila/bank-space.tsx:331`;
  `components/sila/paper-upload.tsx:26-30` (issuing bodies); `components/sila/circulars.tsx:62-68`;
  `components/sila/verify-company.tsx:97-160` (`ta(` helper, 10 lines); `components/sila/send-elsewhere.tsx:20-22`;
  `components/sila/kyb.tsx:207`; `components/sila/platform.tsx:127-130`; `components/sila/join-link.tsx:111`
  (day counts built by hand); `components/sila/bits.tsx:141`; `components/sila/law.tsx:88`;
  `app/admin/rules/page.tsx:23-28`; `app/admin/monitoring/page.tsx:166`; `app/register/page.tsx:91`
  (`tx(kind === "broker" ? "…" : "…", …)`); `components/sila/new-shipment.tsx:156, 158`; and outside the scanned
  folders `lib/live/state.ts:192-227, 339-361` (every refusal and upload message), `lib/format.ts:51, 172-178`.
- What happens: `node server/scripts/check-wording.mjs` prints "no screen holds text of its own" on this branch,
  while these sentences sit in screens and in `lib/live`. The consolidation roadmap's "Screens with text of their own:
  0" rests on this check. Some carry wording defects the catalogue's tests would catch (the singular "دفعتُ").
- What should happen: every sentence from the catalogue (the owner, 29 November); the check sees every form.
- Evidence: proved-by-trace (the regexes at check-wording.mjs:30-37 against the lines listed) and the check's own run
  output on b34f5b63.
- Severity: medium (the measure the consolidation relies on reads 0 while the rule is broken).
- Fix: move these into `*-ui.ts` / `msg-catalogue.ts`; widen the check to `{ en: "…", ar: "…" }` literals, any call
  whose arguments hold an English and an Arabic literal, and `lib/live`, `lib/format.ts`.
- Guarding test: check-wording.mjs fails on a fixture screen holding `{ en: "x y", ar: "س ص" }` and on `ta("…","…","…")`.

### CR3-003 A refused or failed act is shown as done
- Where: `lib/sila/store.ts:166-167` and `lib/live/state.ts:256-259` resolve `undefined` when the rules or the server
  refuse; the screens below go on as if it went through:
  `app/broker/requests/page.tsx:116-121` (accept or decline a client or a shipment: "answered" status set);
  `components/sila/party-screen.tsx:409` (decline a request: the "You declined" page);
  `components/sila/close-account.tsx:47` (close the company: sent to the workspaces page);
  `components/sila/bank-acts.tsx:930` (a bank declines a collection: sent to the shipments list);
  `components/sila/change-email.tsx:41, 80, 115, 156` (the editor closes, "changed" shown);
  `components/sila/messages.tsx:182-187` (the typed message is cleared before Sila answers, lost if refused).
- What happens: the error toast says the act was not done while the page says it was, or the typed text is gone.
- What should happen: the page moves on only on success; a refused message keeps its text.
- Evidence: proved-by-trace (each control to `command()` in store.ts and `send()` in state.ts).
- Severity: medium.
- Fix: `command()` resolves `{ ok, out }` (or throws) and each caller acts on it.
- Guarding test: a component test with a refusing transport: requests page shows no "answered" line; message text kept.

### CR3-004 Customs' look-up says "no file carries this number" when the look-up failed
- Where: `components/sila/lookup.tsx:39` (`lookUp(x).catch(() => {}).finally(() => setRan(x))`) and `:42` (opened by
  address: the result shows before the look-up answers); the result from `lookupPage` (`:47`).
- What happens: on a network error, a 429 or a 5xx, the page shows the "none" line for the number, as if no file on
  Sila carried it. Opened with `?q=`, "none" shows until the server answers.
- What should happen: a failure says the look-up did not run; "none" only after the server answered.
- Evidence: proved-by-trace.
- Severity: medium (a customs officer verifying a document number is told it is unknown).
- Fix: keep the look-up's state (running, failed, answered) and draw the result only once answered.
- Guarding test: Lookup with a rejecting `lookUp`: no `page.none` text, a failure line instead.

### CR3-005 A failed first read of the session leaves every signed-in page loading for ever
- Where: `lib/live/session.ts:215-223` (`refreshMe` rethrows anything but a 401; `me` stays `undefined`; `ensureMe`
  calls it with `void` once); `lib/auth.ts:300-315` (`undefined` session); `components/guard.tsx:112` (`<Loading />`
  while not ok; its retry loop needs `s.org`, so never starts); `app/workspaces/page.tsx:149` (a blank page).
- What happens: if `/api/auth/me` answers 502/503 (a sleeping or restarting host) or the network drops at that moment,
  the page spins until reloaded, with an unhandled rejection in the console.
- What should happen: retried with back-off, as `ensureState` is in the guard, or a message with a retry.
- Evidence: proved-by-trace.
- Severity: medium (Render's hosts sleep; the first request after waking is the likeliest to fail).
- Fix: in `refreshMe`, on a non-401 failure, schedule another `refreshMe` with back-off and emit.
- Guarding test: a unit test of session.ts with a fetch that fails once then answers: `currentMe()` becomes the user.

### CR3-006 `/admin/reset` by address offers "Clear every file" to any Sila seat, outside a sandbox too
- Where: `app/admin/reset/page.tsx:22` (`if (LIVE) return <Clear />`) and `:83-87` (the button); the menu hides it with
  `(!LIVE || inSandbox()) && staffCan(…, "ops")` (`components/shell.tsx:144`); the rule `canClearFiles`
  (`lib/sila/policy.ts:1147`) is never asked by the page; the act refuses `not_sandbox` (`lib/sila/actions.ts:3190`).
- What happens: any Sila seat opening the address sees the destructive card, types a reason, confirms, and is refused.
- What should happen: the page asks `canClearFiles` and shows nothing to do (or why) when it is false.
- Evidence: proved-by-trace. Confirms PLATFORM-REVIEW §5 item 6.
- Severity: low (refused by the rules, locally and on the server).
- Fix: `if (!canClearFiles(me.st, me.actor)) return <Empty …/>` before `<Clear />`.
- Guarding test: page test: a seat without "ops", or no sandbox, renders no "Clear every file" button.

### CR3-007 Sila's admin pages show acts to seats that lack the permission for them
- Where: `app/admin/organisations/page.tsx:117-120, 139-142` (Edit, Suspend, Reinstate) against `suspendOrg`
  (`needPerm "remove"`, `actions.ts:8200`) and `editOrg` (`"companies"`, `:8261`);
  `app/admin/verifications/page.tsx:114-115` (Confirm, Reject) against `decideVerification` (`"companies"`, `:8089`);
  `app/admin/monitoring/page.tsx:92-111` against `decideAlert` (`"companies"`, `:7613`);
  `app/admin/rules/page.tsx:61` (Add a rule) against `addRule` (`"rules"`, `:8280`).
- What happens: the buttons show to every Sila seat; a seat without the permission is refused on pressing.
- What should happen: shown only with `staffCan(st, actor, perm)`, as `canRemoveOrg` already gates Remove (`:121`).
- Evidence: proved-by-trace.
- Severity: low.
- Fix: gate each by its permission (a `can…` per act in policy.ts).
- Guarding test: admin pages rendered for a seat holding only "preview": no act buttons.

### CR3-008 The admin's read-only view of a customs or agency desk draws every act, and a signed act opens the drawer onto a raw code
- Where: no screen reads `usePreview()` except `components/shell.tsx:359` (grep); acts are stopped at the press by
  `lib/sila/store.ts:159-162` ("You're viewing this desk as its officer…"). A signed act opens `SignDrawer`, whose
  `beginSigning` POST carries `x-sila-preview` (`lib/live/api.ts:32`) and is refused `preview_read_only`
  (`server/src/http/caller.ts:158`); the drawer shows `e.message` = "preview_read_only" (`components/sign-drawer.tsx:108`,
  `lib/live/api.ts:42`, `caller.ts:185`).
- What happens: customs' value card (`customs.tsx:168`), questions, review marks and every agency act look live in the
  preview; the drawer shows an untranslated code.
- What should happen: the preview shows no act controls (or disabled ones that say why), as the party screen does with
  its `fieldset disabled` (`party-screen.tsx:334`).
- Evidence: proved-by-trace. Confirms PLATFORM-REVIEW §5 item 5.
- Severity: low (nothing is done; Sila's staff only).
- Fix: wrap desk screens in a disabled fieldset while `usePreview()`; map `preview_read_only` in the drawer.
- Guarding test: customs pack rendered with a preview set: no enabled act button.

### CR3-009 Unlisted server codes are shown raw, in English, on Arabic screens
- Where: `components/sign-drawer.tsx:108` (`e.message`); `components/live/auth.tsx:68` (`detail ||`); `lib/live/state.ts:228`
  covers unknown codes with a generic sentence, but `SAID` has no `preview_read_only`, `key_reused`, `not_this_person`.
- What happens: e.g. "preview_read_only", "invalid_arguments", or a server's English message ("start signing again",
  `server/src/auth/signing.ts:148`) shows as the reason.
- What should happen: every code a screen can receive has words in both languages; unknown ones get the generic line.
- Evidence: proved-by-trace.
- Severity: low.
- Fix: a shared code-to-words table in the catalogue, used by state.ts, auth.tsx and sign-drawer.tsx.
- Guarding test: every `HttpError` code in server/src routes reachable from these screens has an entry.

### CR3-010 Three number fields drop Arabic digits and thousands separators (DAT-12 again)
- Where: `components/sila/customs.tsx:156, 196` (the officer's declared value), `components/sila/new-shipment.tsx:115,
  317` (the shipment's approximate value), `components/sila/bill.tsx:190-194` (B/L packages, gross weight, volume).
  `NumberField` and `parseAmount` (`lib/format.ts:190-195`) exist for this and are not used here.
- What happens: "٤٣٬٩٢٠" as the declared value compares as 0 (no comparison shown); "12,500" or "١٢٥٠٠" as the
  shipment's value is dropped (`undefined`); "١٢٠" packages and "١٤٣٠٠٫٥" kg on the bill become 0.
- What should happen: read as 43920, 12500, 120 and 14300.5, as every other amount field reads them.
- Evidence: proved-by-probe: the exact expressions run in node (`scratchpad/audit/CR3/digits.txt`): declared 0;
  wizard undefined, undefined; bill 0, 0.
- Severity: medium (an eBL issued with 0 packages or 0 kg from an Arabic keyboard; customs' comparison silently empty).
- Fix: `NumberField` / `parseAmount` in all three.
- Guarding test: the three forms fed Arabic-Indic digits keep the value (component test or walk input).

### CR3-011 File lists open a file only by mouse
- Where: `components/sila/table.tsx:74` (`<li onClick>`) and `:91` (`<tr onClick>`), no link, no `tabIndex`, no key handler.
- What happens: the shipments list of every workspace can't be opened by keyboard or a screen reader, and a file
  can't be opened in a new tab.
- What should happen: the file's number (or the row) is a real link (WCAG 2.2 AA 2.1.1).
- Evidence: proved-by-trace.
- Severity: medium (accessibility on the main list).
- Fix: a `<Link>` in the first cell (stretched over the row), the row's onClick removed.
- Guarding test: the list's rows each hold an `a[href]` to `fileHref`.

### CR3-012 The Suggestions pill sits over the content of every working screen
- Where: `components/sila/suggestions.tsx:33` (`fixed bottom-5 end-5 z-40`, a 44 px labelled pill), drawn on every seat's
  page (`components/shell.tsx:452`) and every request link (`party-screen.tsx:130`); the error toast takes the same
  corner (`components/live.tsx:42`). Its panel is `role="dialog"` with no focus move, trap or Escape (`:35`).
- What happens: as the page scrolls, the pill covers whatever passes under it (the tour: payment and invoice facts,
  the customs toggle, the step list on a phone); `pb-24` only clears the page's end.
- What should happen: nothing covers content (CLAUDE.md, M11): an entry in the header or account menu, or the footer.
- Evidence: proved-by-trace; the tour's screenshots (PLATFORM-REVIEW §6.5).
- Severity: low.
- Fix: move the entry out of the content's layer; make its panel a `Modal`.
- Guarding test: none in code; wave 3's 390 px pass.

### CR3-013 Documents saved as PDF from the browser carry the viewer's time zone, not Kuwait's
- Where: `components/sila/paper.tsx:310-330` (`PrintDocs`, "Save documents as a PDF") drawing `Paper`, whose times use
  `fmtDate(…, true)` (`:193` signature time, `:248`, `:252` eBL steps, `:362` "When"), which formats in
  `viewTimeZone()` (`lib/format.ts:57`).
- What happens: a supplier in Ningbo saves a document as PDF with its signature at Shanghai time, "(Shanghai)" after it.
- What should happen: O9 (`docs/build/RUN-PLAN.md:1065`): "PDFs say Kuwait time".
- Evidence: proved-by-trace.
- Severity: low.
- Fix: a print context in which `fmtDate` uses `HOME.timeZone` (as the server's PDFs do).
- Guarding test: Paper rendered with a view zone of Asia/Shanghai inside PrintDocs shows Kuwait time.

### CR3-014 Download and open failures are silent
- Where: `components/live/file.tsx:29` (`download(…).catch(() => {})`), `:133` (the new tab closes, nothing said);
  `components/sila/paper.tsx:397`; `components/sila/doc-inline.tsx:35`; `app/account/page.tsx:141` (the daily e-mail
  switch posts with no handling: an unhandled rejection and the switch flips back unexplained).
- What happens: pressing "Download" or "Open" on a document whose file is gone, or with the session ended, does nothing.
- What should happen: the problem toast says why (as `bank-set.tsx:238` and `broker/package/page.tsx:85` do).
- Evidence: proved-by-trace.
- Severity: low.
- Fix: `.catch((e) => reportProblem(…))`.
- Guarding test: a component test with a failing download shows the toast.

### CR3-015 Account pages opened without their token wait for ever
- Where: `app/verify-email/page.tsx:35, 65`; `app/accept/page.tsx:99, 131`; `app/join/page.tsx:169, 218`.
- What happens: `/verify-email/`, `/accept/` or `/join/` with no (or a cut) query shows "One moment" with a spinner
  indefinitely; nothing is asked of the server.
- What should happen: "This link isn't complete" with a way to sign in.
- Evidence: proved-by-trace.
- Severity: low (a mail client that cuts the link).
- Fix: when the token is empty, set the problem at once.
- Guarding test: each page with an empty query shows the problem line.

### CR3-016 A Sila admin on a request link outside a sandbox gets an active page whose every act is refused
- Where: `components/sila/party-screen.tsx:101-102` (`elsewhere` excludes `session.ws === "admin"`, so `preview` is
  false), `:107` (`openedLink` sent), `:334` (the fieldset stays enabled); the server refuses writes from a session at
  another company unless in a sandbox (`server/src/http/caller.ts:91-98`, `preview_only`).
- What happens: opening the link raises "You're signed in to Sila at another company…" at once (the opened mark is
  refused) and every act after it the same.
- What should happen: outside a sandbox the admin's view is the read-only preview, as for any other company.
- Evidence: proved-by-trace.
- Severity: low (Sila staff only).
- Fix: `elsewhere = … && (session.ws !== "admin" || !inSandbox())`.
- Guarding test: PartyScreen with an admin session and sandbox off renders the disabled fieldset and sends no openedLink.

### CR3-017 The bank-set link page loses why a link closed
- Where: `app/request/bank-set/page.tsx:69-74`: on `link.failed` it falls through to "This link is not valid… it may
  have expired"; the request page says the reason (`components/sila/party-screen.tsx:136-144`: cancelled with who and
  why, withdrawn, declined, taken back, closed).
- What happens: a supplier on a cancelled credit file is told its link may have expired.
- What should happen: the same reasons as the request page.
- Evidence: proved-by-trace.
- Severity: low.
- Fix: share the request page's failure screens.
- Guarding test: the bank-set page with `failed = "file_cancelled"` shows the cancelled words.

### CR3-018 Files opened by address pile up in every state read, then the read drops all its filters
- Where: `lib/live/state.ts:28` (`wanted`), filled by `useFileById` (`:126`) and `lookUp` (`:105`), emptied only by
  `resetLiveState` (`:280`); sent as `files=` on every read (`:35`). The server keeps 100 ids (`server/src/routes/api.ts:191`)
  and refuses the whole query object past 2,000 characters (`:189`), then reads with no `files`, `only`, `since` or
  `posts` (`:192-197`).
- What happens: after about 100 files opened by address or found by look-up in one sitting, later ones never load
  ("not sent to customs" on a file that was); past about 180, every refetch drops the desk's chosen posts and the
  partial refresh becomes a full read merged as a partial one.
- What should happen: the list bounded (the open page's file and the last few), or the server told by POST.
- Evidence: proved-by-trace.
- Severity: low (a long look-up session at a customs desk).
- Fix: keep `wanted` to the files on screen; drop the rest on navigation.
- Guarding test: state.ts unit test: 200 look-ups keep the URL under the server's limits.

### CR3-019 A badge for what is not a status
- Where: `components/sila/sila-team.tsx:92` ("Owner" as a badge).
- What happens: a role is drawn as a status badge.
- What should happen: "Badges only for real status" (CLAUDE.md, Design): plain text.
- Evidence: proved-by-trace.
- Severity: low.
- Fix: plain text after the name.
- Guarding test: none (wave 3 visual pass).

### CR3-020 A history check that could not run reads as a failed integrity check, its reason in English
- Where: `components/ledger.tsx:85-87` (any error from `checkHistory`, a dropped connection, a 401 or 404 on a ledger
  read, sets phase `broken` with `why: e.message`) and `:142-145` (a red shield, "The history could not be checked: …");
  the reasons are English sentences built in `lib/live/ledger.ts:178, 196, 205, 210` ("step 4 doesn't give its
  fingerprint", "recorded event … ") or the raw error ("Failed to fetch", "signed_out").
- What happens: a party or an officer pressing "Check the history" offline, or on a link whose ledger read is refused,
  sees the same red result as a history whose fingerprints don't link, with an English reason on an Arabic page.
- What should happen: "couldn't check now, try again" apart from "the history does not verify"; reasons from the
  catalogue in both languages.
- Evidence: proved-by-trace.
- Severity: medium (a verification tool that can report tampering when the network failed).
- Fix: catch fetch errors as a third state (`unavailable`); give `HistoryCheck.why` a code the catalogue words.
- Guarding test: LedgerTimeline with a rejecting `checkHistory` shows the unavailable line, not the broken one.

## What this review found working
1. The Incoterm place keeping its spaces while typed (`components/sila/entry.tsx:149-161`, on `release0` with no test
   of its own, PROMPT §2): proved-by-probe (`zz-audit-CR3-incoterm.test.ts`, the field's own expressions with
   `incotermOf`): rule then place, place then rule, a rule switched, an Arabic place, typed character by character, all
   keep "Shuwaikh Port" / "ميناء الشويخ" with its spaces and the rule apart. The stored text keeps extra spaces as typed
   ("CIF   Jebel Ali", "CIF Shuwaikh "); `incotermOf` trims them when read (unknowns item 13).
2. The lead and its button agree on every seeded file but SF-26-0418, for every trading party and broker, at +0 to +40
   days (`zz-audit-CR3-dead.test.ts`).
3. Times: `lib/format.ts` keeps dates in Kuwait days and clock times in the viewer's zone, named when not Kuwait's
   (O9); no screen formats dates with `toLocale*`, `getDate()` or a UTC slice (grep over the scope).
4. No physical-direction classes that break RTL on working screens (grep: only a centred tooltip and the login tagline).

## Items from PLATFORM-REVIEW §5 this review settles
1. §5 item 5 (admin preview shows action buttons): confirmed, CR3-008.
2. §5 item 6 (`/admin/reset` by address): confirmed, CR3-006.
3. §5 item 7 (auth pages call the API with no live-mode guard): dropped. True in code (`forgot-password/page.tsx:174`,
   `reset-password/page.tsx:212`, `verify-email`, `accept`, `join`), but only the live build is deployed
   (`Dockerfile:9` sets `NEXT_PUBLIC_SILA_MODE=live`; `render.yaml` holds the app and the sign-in only), so no deployed
   page calls a missing API.
4. §6.1 (SF-26-0418's lead): reproduced and traced, CR3-001.
