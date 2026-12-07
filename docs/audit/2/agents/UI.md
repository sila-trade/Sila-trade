# UI: screens, e-mails and the site (second audit)

Agent UI, second audit of Sila. Commit audited: `7f1b7a95` on `sila-redesign` (checkout `/home/user/wt`, head
`2006f416` adds only the audit's prompt). Date of the checks: 7 December 2026.

**Findings: 8.** High 1, medium 5, low 2. Critical 0.

| ID | Severity | Section | Title |
|---|---|---|---|
| UI-01 | High | The file's flow and roles | The importer can't end its broker's appointment: "End" opens a signing panel the server refuses |
| UI-02 | Medium | The file's flow and roles | A date typed with its year cut short is saved as a day years back, and the notices hide the year |
| UI-03 | Medium | E-mails and notices | The e-mail that corrects an earlier one about the same file is held for good |
| UI-04 | Medium | E-mails and notices | Banks, shipping agents and lines are offered "Ask Sila's team", and every question is refused |
| UI-05 | Medium | Plan and site | The verify page promises who signed a document; the public is never shown the signer (WRD-010, widened) |
| UI-06 | Medium | E-mails and notices | E-mails that never went (timed out, held) are counted nowhere and told to no one (OD-20, CR11-008) |
| UI-07 | Low | E-mails and notices | Everyone who joins from an invitation gets every later e-mail English-first, for good |
| UI-08 | Low | E-mails and notices | "Your client registered" takes the broker to its desk, not to the client |

## The stand

- Server: `server/` at `7f1b7a95`, `npx tsx src/main.ts`, port 8106, database `sila_stand_ui`, `SANDBOX=on`,
  `TEST_SIGN_IN=on`, `MAIL_TRANSPORT=log`, `TEST_ROUTES` off (the five-minute e-mail batching as in a deployment), the
  demo scenario (`npx tsx scripts/seed.ts demo`), web built with `NEXT_PUBLIC_SILA_MODE=live` in a private copy of
  `web/` and served from `web/out-ui`.
- Sign-in without the shared Keycloak: the sandbox's own sign-in reads passwords from Keycloak's tables in the app's
  database; `docs/audit/2/scripts/UI/stand-accounts.mjs` made a two-table copy of them in a schema `kc_ui` of
  `sila_stand_ui` (`TEST_SIGN_IN_SCHEMA=kc_ui`), one sign-in per demo address. No user was created, changed or deleted
  at Keycloak. The stand's own `testsignin:` rate-limit rows were cleared between runs (`ui.cjs`).
- Browser: Playwright (chromium), 1360 x 900 and 390 x 844, English and Arabic. Scripts and their helpers:
  `docs/audit/2/scripts/UI/` (`ui.cjs` signs in, sets the language, draws the red rings).
- Proofs: `server/test/zz-audit/UI/UI-01.test.ts` to `UI-08.test.ts`, each failing on `7f1b7a95` for the reason its
  card gives (`TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_ui npx vitest run test/zz-audit/UI/`:
  10 failed, 2 passed, the 2 being the control cases inside UI-02 and UI-04).

---

## UI-01 The importer can't end its broker's appointment: "End" opens a signing panel the server refuses

| Field | |
|---|---|
| **ID** | UI-01 |
| **Severity** | High |
| **Section** | The file's flow and roles |
| **Title** | The importer can't end its broker's appointment: "End" opens a signing panel the server refuses |
| **Where** | Importer → Partners and broker → "Your broker" → End → "Review and sign" panel |
| **What it's about** | An importer appoints a licensed customs broker (the broker appointment, "تفويض") and may end it, for example to move its files to another brokerage. The first audit's SCR-013 found "End" ended it on one press; the owner asked for one confirmation naming the broker's open files and what happens to them (OWNER-ANSWERS batch 2, answer 0). |
| **What's wrong** | The fix (commit `04867180`) opens the signing drawer with the act `endMandate` (`partners/page.tsx:135`). `endMandate` is not in the signed acts (`actions.ts` `SIGNED`, 8775-8780), so `POST /api/sign/begin` answers 422 `{"error":"invalid","message":"act.name: not a signed act"}` (`routes/sign.ts:21`). The panel prints that raw text in red under "Sign with" / "التوقيع بواسطة", and its button "End the appointment" / "أنهوا التفويض" stays disabled. On the stand, Fatima (Gulf Horizon) pressed End for Al-Mirqab: the panel named SF-26-0412 and SF-26-0418, and nothing could be confirmed; the appointment stayed `active`. The broker's own side ends it without signing (`broker/clients/page.tsx:111`), so only the importer is stuck. Every other act a screen opens the drawer for is a signed act (checked by the test). |
| **What it threatens** | The importer cannot end the authority of a brokerage it no longer wants: the appointment, and the access to the company's papers and open files it gives, stays until the brokerage ends it itself. The screen shows a code in English on the Arabic page. |
| **How it should be** | Pressing End opens one confirmation naming the open files and what happens to them, as the owner decided; confirming it ends the appointment. No raw server text is shown in the panel: a refusal is said in the reader's language. |
| **The fix** | In `web/src/app/trade/partners/page.tsx` replace the `SignDrawer` for `ending` (lines 135-139) with a `Modal` titled `ending.title`, body `ending.what`, buttons Cancel and `T_PARTNERS_UI.endTheAppointment` (`btn.danger` or `btn.primary`), whose confirm calls `endMandate(me.actor, ending.id)` and closes on success. (Alternatively add `"endMandate"` to `SIGNED` in `actions.ts`, but then the broker's unsigned End on `broker/clients/page.tsx:111` is refused; the owner asked for a confirmation, not a signature.) In `components/sign-drawer.tsx:263` show a refusal through the same words the store uses for refused acts (`useSay` of the server's code), never `error` as the server sent it. |
| **The test** | `server/test/zz-audit/UI/UI-01.test.ts`: scans `web/src/**/*.tsx` for `act={{ name: "…"` and asserts each is `isSigned`; fails with `endMandate (app/trade/partners/page.tsx)`. After the fix (a Modal) the act is gone from the scan; add a live-suite step in `web/tests/e2e-live` where the importer ends an appointment from Partners and the mandate reads `ended`. |
| **Basis** | The owner, OWNER-ANSWERS round 0 follow-ups 4 and batch 2 answer 0 (SCR-013: "End opens one confirmation naming the broker's open files and what happens to them"); CLAUDE.md design (no raw codes; Arabic-first). |
| **How checked** | Stand `sila_stand_ui`, demo; `node docs/audit/2/scripts/UI/end-sign.cjs` (logs the 422 on `/api/sign/begin`, the disabled button) in English and Arabic; `select data->>'state' from mandates where data->>'importer'='gulf'` stays `active`. Test `server/test/zz-audit/UI/UI-01.test.ts`. |
| **Confidence** | Checked |
| **For the developer** | `web/src/app/trade/partners/page.tsx:135`; `web/src/lib/sila/actions.ts:8775`; `server/src/routes/sign.ts:21`; `web/src/components/sign-drawer.tsx:263` |
| **Screenshot** | `docs/audit/2/shots/UI/UI-01-sign-raw-code-ar.png` (and `-en.png`): stand UI, Fatima Al-Mutawa, `/trade/partners/` → End, the raw code and the disabled button circled |

---

## UI-02 A date typed with its year cut short is saved as a day years back, and the notices hide the year

| Field | |
|---|---|
| **ID** | UI-02 |
| **Severity** | Medium |
| **Section** | The file's flow and roles |
| **Title** | A date typed with its year cut short is saved as a day years back, and the notices hide the year |
| **Where** | Importer → file → Key facts → Change dates → Leaves around; the same field on every form that takes a day (documents' entry forms, the bill of lading form, the agencies' and banks' dates) |
| **What it's about** | The file's departure and arrival dates set every document's deadline and tell every party when the goods move. OD-66 replaced the browser's date field with Sila's own, which takes a typed day ("4/12/2026", Kuwait's day-first order) or one picked from the month (commit `6b20c098`). |
| **What's wrong** | `date-field.tsx` `typed` (line 50-53) makes the value whatever the text reads as at each keystroke. `day-typed.ts` reads a two-digit year as 20xx, so "4/12/2026" passes through "4/12/20" = 4 Dec 2020. A year left one digit short ("4/12/202") keeps 4 Dec 2020 as the value; "Write the day as 4 Dec 2026" only appears on leaving the field, and Save stays enabled. On the stand Hamad (Sahara) typed "4/12/202" for SF-26-0409 and pressed "Save the new dates": the file's `etd` became `2020-12-04T07:37:00.000Z`. The server took it (`updateDates` checks only that arrival follows departure, `actions.ts:2934`). Everyone on the file was told "By Sahara Building Materials: shipped 4 Dec, not 8 Dec" (the notice and e-mail write both days without their year, `actions.ts:2952` `year: false`), and the file's bar reads "Due to ship 4 Dec". |
| **What it threatens** | A wrong departure date moves every deadline that counts from it, tells the supplier, forwarder and broker the goods have shipped, and nobody can see from the message that the year is wrong. On a document's entry form the same slip records an invoice or bill date six years back, which the checks then judge. |
| **How it should be** | While typing, a two-digit year is never taken; the value changes only to a whole day with a four-digit year (two digits only when the field is left or Enter pressed). A form's save is refused while a date field holds text that isn't a day. The server refuses a departure or arrival more than a year before the file was opened. A notice naming a moved date names the year whenever the two days are in different years. |
| **The fix** | `web/src/components/date-field.tsx` `typed`: commit only when `dayFromTyped(t)` is set and the text's year has four digits (`/\d{4}\s*$/.test(latinDigits(t))` or the ISO form); keep two-digit years for `commit`. Expose the field's `problem` (an `onInvalid` callback or `aria-invalid` read by the form) and disable `DatesModal`'s save while it is set (`file-view.tsx:476`, `ok`). `actions.ts updateDates` (2922): `need(!etd || Date.parse(etd) > Date.parse(s.opened ?? s.at) - 365 * 86_400_000, "dates_far_back", …)` and the same for `eta`. `actions.ts:2952`: `year: to.slice(0, 4) !== from?.slice(0, 4)` for both days. |
| **The test** | `server/test/zz-audit/UI/UI-02.test.ts`: `updateDates` on SF-26-0409 with `etd` 2020-12-04 must be refused (fails: accepted). The browser half: `docs/audit/2/scripts/UI/date-partial.cjs` types "4/12/202" and saves; after the fix the `etd` stays as it was. |
| **Basis** | OD-66 (date fields write the day as Sila does, as the audit decided it); CLAUDE.md principle "every flow leaves verified data behind". |
| **How checked** | Stand, demo, SF-26-0409; `node docs/audit/2/scripts/UI/date-partial.cjs en 0409` (resets to 8 Dec 2026, types "4/12/202", saves, reads `shipments.data->>'etd'`); the outbox rows for the broker and supplier ("shipped 4 Dec, not 8 Dec"). The file was put back to 8 Dec 2026 afterwards. |
| **Confidence** | Checked |
| **For the developer** | `web/src/components/date-field.tsx:50`; `web/src/lib/sila/day-typed.ts:39`; `web/src/components/sila/file-view.tsx:470-481`; `web/src/components/sila/entry.tsx:137,330,331`; `web/src/lib/sila/actions.ts:2934,2952` |
| **Screenshot** | `docs/audit/2/shots/UI/UI-02-typed.png` (the field with "4/12/202", Save enabled) and `UI-02-saved.png` (the file's step dated "4 Dec 2020" circled): stand UI, Hamad Al-Shammari, `/trade/shipment/?id=SF-26-0409` |

---

## UI-03 The e-mail that corrects an earlier one about the same file is held for good

| Field | |
|---|---|
| **ID** | UI-03 |
| **Severity** | Medium |
| **Section** | E-mails and notices |
| **Title** | The e-mail that corrects an earlier one about the same file is held for good |
| **Where** | Server: the outbox (`mail/burst.ts`); seen by Sila's admin in Platform health → E-mail → Show recent e-mails |
| **What it's about** | Sila e-mails each party what happened on a file. To avoid floods it gathers a file's e-mails to one address for a few minutes into one (`MAIL_BATCH_MINUTES`), and holds "the same e-mail to the same address" within 30 minutes. A held e-mail is never sent. |
| **What's wrong** | `queueWorkflowMails` holds an e-mail as "same" when its subject went to this address in the last 30 minutes (`burst.ts:59`), even where `joins` (computed just above) shows an e-mail about the file still waiting to go to that address. Subjects carry no news ("New dates · SF-26-0409"), so a second, different event of the same kind is held even while the first is still waiting to go. On the stand the departure of SF-26-0409 moved to 4 Dec and back to 8 Dec within three minutes: the broker's three people, the forwarder and the supplier (Hansa) each received "shipped 4 Dec, not 8 Dec" (outbox rows 15-19, sent at 20:15); every later change (rows 21-36, the corrections "ships 8 Dec, not 4 Dec" among them) is `held` / `same`, though rows 15-19 were still `pending` in their batch when they came. The admin's list says "Held: the same e-mail to this address minutes before"; it wasn't the same e-mail. |
| **What it threatens** | The parties are left with the superseded news by e-mail (here, a departure six years back); the correction exists only on the screen of whoever opens the file. A dates change, a document sent back twice, a second question from customs: any second event of a kind within half an hour is dropped from e-mail. |
| **How it should be** | An e-mail that joins a batch still waiting is never held for "same": it joins, and the batch goes with every event in it, newest first. The "same" rule holds only an e-mail identical in subject and body to one already sent. |
| **The fix** | `server/src/mail/burst.ts` `queueWorkflowMails`: skip the `mailsame` check when `joins` is true (the e-mail joins the waiting batch); hash `subject` and `body.en` together for `same` (`createHash(...).update(`${to}\n${m.subject}\n${body}`)`, selecting `data->'body'->>'en' as body`). |
| **The test** | `server/test/zz-audit/UI/UI-03.test.ts` (database): two `update` mails "New dates · SF-26-0409" with different bodies queued a moment apart with batching on; the second must be `pending` in the same batch (fails: `held`, `same`). |
| **Basis** | `web/src/lib/sila/mail.ts` (the e-mail kinds: a file's news gathered into one e-mail, "not six"); CLAUDE.md principle "every flow leaves verified data behind"; F2 method 11 of the first audit ("sent to the right people only, once"). |
| **How checked** | Stand, demo; the Change dates walk of UI-02 (`date-partial.cjs`, `restore-etd`), then `select o.id, o.status, o.payload->>'held', m.data->>'email', m.data->'body'->>'en' from outbox o join mails m on m.id = o.ref where o.id > 14`; `node docs/audit/2/scripts/UI/mail-view.cjs`. |
| **Confidence** | Checked |
| **For the developer** | `server/src/mail/burst.ts:52-60` |
| **Screenshot** | `docs/audit/2/shots/UI/UI-03-held.png`: stand UI, Mariam Al-Ali, `/admin/health/` → Show recent e-mails, the broker's held correction circled |

---

## UI-04 Banks, shipping agents and lines are offered "Ask Sila's team", and every question is refused

| Field | |
|---|---|
| **ID** | UI-04 |
| **Severity** | Medium |
| **Section** | E-mails and notices |
| **Title** | Banks, shipping agents and lines are offered "Ask Sila's team", and every question is refused |
| **Where** | Bank (Qibla), shipping agent (Gulf Maritime), line (Pearl Gulf) → header → Help → "Ask Sila's team" → Send |
| **What it's about** | Help inside the product (OD-24, on at launch, commit `0f0a0fbf`): a question from the header goes to Sila's team as a message, answered in the asker's Messages and by e-mail. |
| **What's wrong** | `HelpButton` shows for anyone in the trade or broker workspace (`help.tsx:43`), which banks, shipping agents and lines work in. `sendMessage` takes a question to Sila's team only from a trading company or a brokerage (`actions.ts:8679`), so for the others it falls to `messageable` and is refused: "Not done: Messages go between companies that work together on a file, or a broker and its client" / "لم يتم: تُرسل الرسائل بين الشركات…". Seen on the stand for Qibla Bank, Gulf Maritime Agencies and Pearl Gulf Line in both languages; an importer's question went (Al-Dhow, and Sila's two staff were e-mailed). These parties have no Messages page to read an answer in either. |
| **What it threatens** | The parties least familiar with Sila (a bank's trade finance desk, a line's documentation desk) are told help is there and are refused with a sentence about file partners; they have no other way to reach Sila in the product. |
| **How it should be** | Every company the Help button is shown to can ask, and reads the answer where it works; or the button is shown only to those who can. |
| **The fix** | `web/src/lib/sila/actions.ts:8679`: `(asker?.kind === "trading" || asker?.kind === "broker" || asker?.kind === "bank" || asker?.kind === "carrier")`, and give banks and carriers the general conversation with Sila in their nav (`components/shell.tsx`, the trade nav's Messages for `me.org.kind` bank and carrier). If help is not for them: in `help.tsx:43` return null unless `me.org.kind` is `trading` or `broker`. |
| **The test** | `server/test/zz-audit/UI/UI-04.test.ts`: `sendMessage` to `OPERATOR` with help on, from `qibla`, `gma` and `pearl`, each must be taken (fails: refused); the importer's is taken (passes). If the button is hidden instead, the test asserts `HelpButton` renders nothing for those kinds. |
| **Basis** | OD-24 (help on at launch); OD-69 (help for each party); CLAUDE.md design ("a screen leads with … the one thing to do now": no act offered that is refused). |
| **How checked** | Stand, demo; `node docs/audit/2/scripts/UI/help-ask.cjs en,ar`. |
| **Confidence** | Checked |
| **For the developer** | `web/src/components/sila/help.tsx:43`; `web/src/lib/sila/actions.ts:8679-8681` |
| **Screenshot** | `docs/audit/2/shots/UI/UI-04-bank-en.png` (and `-ar.png`): stand UI, Dalal Al-Ajmi, `/trade/` → Help → Send, the question and the refusal circled |

---

## UI-05 The verify page promises who signed a document; the public is never shown the signer (WRD-010, widened)

| Field | |
|---|---|
| **ID** | UI-05 |
| **Severity** | Medium |
| **Section** | Plan and site |
| **Title** | The verify page promises who signed a document; the public is never shown the signer |
| **Where** | Public look-up → `/verify/` → a document's number, or its file's fingerprint |
| **What it's about** | Sila Verify lets anyone a Sila document reaches (a bank, an agency, a buyer) check it with no account. The first audit's WRD-010 found the page promising the signer by number while the service returns only the sender. Commit `8eb13a6a` (SEC-A017) then withheld the signer from anyone not on the file, by the file's fingerprint too. |
| **What's wrong** | The page still says "Its number shows who sent and signed it, when, and whether a newer version exists" (`verify/page.tsx:35`) and, before a search, "You will see who sent the document, who signed it, when, and whether your copy has changed" (`live-verify.tsx:98`, `library-ui.ts:284`), in English and Arabic. The service gives no signer by number (`verify.ts:111`, `describe(docs, false)`) and, by fingerprint, only to a company on the file, customs or an agency (`verify.ts:32,64`). On the stand, invoice MSE/EX/26/0457 looked up signed out, by number and by its fingerprint, shows "Sent by Mumbai Spice Exports", "Company checked by Sila", "When", and no signer. |
| **What it threatens** | A bank or an agency told it will see the signer and seeing none may read the document as unsigned, or rely on the page for a check it doesn't make. |
| **How it should be** | The page says what the look-up shows: who sent it and when, whether a newer version exists, and that the copy is unchanged; the signer named only where it is shown (to the file's parties). |
| **The fix** | `web/src/app/verify/page.tsx:35`: "Its number shows the company that sent it, when, and whether a newer version exists." (and the Arabic and Russian); `web/src/lib/sila/library-ui.ts:284` and `web/src/app/verify/live-verify.tsx:98`: "You will see who sent the document, when, and whether your copy has changed." |
| **The test** | `server/test/zz-audit/UI/UI-05.test.ts`: the page's and the box's words don't promise the signer (fails). |
| **Basis** | First audit WRD-010 (`docs/audit/findings/WRD.md`), not among the site items the owner left to launch (OWNER-ANSWERS batch 1, answer 6: WRD-002, 003, 005, 012, 037); SEC-A017 as built. |
| **How checked** | Stand, signed out; `node docs/audit/2/scripts/UI/verify-signer.cjs`; `curl /api/verify?q=…`. |
| **Confidence** | Checked |
| **For the developer** | `web/src/app/verify/page.tsx:35`; `web/src/app/verify/live-verify.tsx:98`; `web/src/lib/sila/library-ui.ts:284`; `server/src/routes/verify.ts:32,64,111` |
| **Screenshot** | `docs/audit/2/shots/UI/UI-05-verify.png`: stand UI, signed out, `/verify/` with the invoice's fingerprint; "Sent by" (no signer row) and the promise circled |

---

## UI-06 E-mails that never went (timed out, held) are counted nowhere and told to no one (OD-20, CR11-008)

| Field | |
|---|---|
| **ID** | UI-06 |
| **Severity** | Medium |
| **Section** | E-mails and notices |
| **Title** | E-mails that never went (timed out, held) are counted nowhere and told to no one |
| **Where** | Sila's admin → Platform health (the outbox checks, the E-mail card); the person whose invitation or confirmation never went |
| **What it's about** | An e-mail that waited more than two hours (provider down, no account connected) is set `expired` and never sent (`FRESH_FOR`); one past a sending limit is `held` and never sent. OD-20 (decided by the audit, OWNER-ANSWERS "Decided by the audit" 4, planned in R4) asks that such an e-mail be counted on the health page and the person told on screen "we couldn't confirm the e-mail was sent: send it again"; CR11-008 proved the health check stays green. |
| **What's wrong** | R4 shipped without it. `opsStatus` counts only `pending, working, sending, failed, unsure` (`status.ts:65`), and the E-mail card says "{sent} sent · {waiting} waiting" plus unsure (`platform-words.ts:33-37`). On the stand an invitation planted three hours old went `expired`; the health page stayed "Everything is keeping up" and the card read "22 sent · 0 waiting" with 16 held and 1 expired in the outbox. No screen tells the invited person's company that the invitation didn't go. |
| **What it threatens** | An invitation, a confirmation link or a request link that never left is noticed only when someone asks why nobody answered; Sila's admin sees nothing wrong. |
| **How it should be** | The health page counts expired and held e-mails (by kind) and turns the outbox check amber when any account e-mail expired in the last day; the screen that sent an account e-mail (Team for an invitation, the registration's "check your e-mail") says it couldn't be confirmed sent and offers "Send again". |
| **The fix** | `server/src/ops/status.ts:65`: add `'expired'` and `'held'` to the statuses read (counted where `created_at > now() - interval '1 day'`), add `${expired} not sent in time` / `${held} held` to `detail`, `ok` false when account e-mails expired; `web/src/lib/sila/platform-words.ts mailCountsWords`: name `expired` and `held` counts; the Team page's invited row (`components/sila/team.tsx`) reads the invitation's outbox status (a field on `/api/state`'s person, `inviteMail: "expired"`) and shows the resend. |
| **The test** | `server/test/zz-audit/UI/UI-06.test.ts` (database): an invitation queued three hours ago, `drainOutbox`, then `opsStatus`: an outbox check must name it (fails: no outbox check at all). |
| **Basis** | OD-20 (OWNER-DECISIONS §2, 20; OWNER-ANSWERS "Decided by the audit" 4; ROADMAP R4 item 4); first audit CR11-008. |
| **How checked** | Stand: one `account` row inserted three hours old in `sila_stand_ui`, drained by the server to `expired`; `node docs/audit/2/scripts/UI/health-expired.cjs`; `select status, count(*) from outbox group by 1`. Test `UI-06.test.ts`. |
| **Confidence** | Checked |
| **For the developer** | `server/src/ops/status.ts:64-74`; `server/src/mail/outbox.ts:177,190`; `web/src/lib/sila/platform-words.ts:33` |
| **Screenshot** | `docs/audit/2/shots/UI/UI-06-health.png`: stand UI, Mariam Al-Ali, `/admin/health/`, the E-mail card's "22 sent · 0 waiting" circled (1 expired and 16 held in the outbox) |

---

## UI-07 Everyone who joins from an invitation gets every later e-mail English-first, for good

| Field | |
|---|---|
| **ID** | UI-07 |
| **Severity** | Low |
| **Section** | E-mails and notices |
| **Title** | Everyone who joins from an invitation gets every later e-mail English-first, for good |
| **Where** | Server: `/api/auth/invite/accept`; every e-mail after it (the daily e-mail, the file's notices, account e-mails) |
| **What it's about** | Each e-mail is in both languages, the reader's first: the account's `users.lang`, else the company's country (`outbox.ts:125`). Customs officers, a company's colleagues, agency staff and a party claiming its account all join from an invitation. |
| **What's wrong** | The invitation goes in the language asked or the company's (`hooks.ts invitePerson`), Arabic for Kuwait. Accepting it creates the account with no language (`auth.ts:526`), which `accounts.ts:66` stores as `"en"`; nothing in Sila changes `users.lang` afterwards (the language toggle stays in the browser). An officer who asked to join in Arabic, and every Kuwaiti colleague, reads every later e-mail English-first, subject included. |
| **What it threatens** | Arabic-first is a principle (government-grade, Arabic-first); customs officers and agency staff get English-led mail from a platform pitched to their administration. |
| **How it should be** | The account takes the invitation's language (the join request's `lang`, else the company's country), and the account page lets the person choose the language of Sila's e-mails. |
| **The fix** | `server/src/routes/auth.ts:526` and `:531`: pass `lang: (t.data?.lang as "en" \| "ar") ?? langOfCountry(at.country)`; `hooks.ts:68` store `data: { lang }` on the invite token; add `POST /api/auth/lang` writing `users.lang`, called by the language toggle (`components/lang-toggle.tsx`) when signed in. |
| **The test** | `server/test/zz-audit/UI/UI-07.test.ts` (database, Keycloak's admin API stood in for with `vi.mock`, nothing made at Keycloak): an invitation to the demo's p-noura (customs, Kuwait) accepted; `users.lang` must be `ar` (fails: `en`). |
| **Basis** | CLAUDE.md ("government-grade from day one (… Arabic-first)"); `server/src/mail/templates.ts` header ("the reader's language first when known"). |
| **How checked** | Code read; test `UI-07.test.ts`; on the stand the demo's people (accounts made without a language) all receive English-first e-mail (outbox rows 1-14). |
| **Confidence** | Checked |
| **For the developer** | `server/src/routes/auth.ts:526,531`; `server/src/auth/accounts.ts:66`; `server/src/mail/outbox.ts:125`; `server/src/core/hooks.ts:68-72` |
| **Screenshot** | Server: not on a screen |

---

## UI-08 "Your client registered" takes the broker to its desk, not to the client

| Field | |
|---|---|
| **ID** | UI-08 |
| **Severity** | Low |
| **Section** | E-mails and notices |
| **Title** | "Your client registered" takes the broker to its desk, not to the client |
| **Where** | Broker → notice and e-mail "{company} registered on Sila" → Open Sila |
| **What it's about** | A brokerage invites an importer; when the importer registers, the brokerage is told, and its appointment then waits for the importer's signature. |
| **What's wrong** | The event's link is `/broker/clients/` with no client (`events.ts:71`); the client page without `?id=` returns to the desk (seen on the stand: `/broker/clients/` lands on `/broker/`). The e-mail's button ("Open Sila") goes there too. |
| **What it threatens** | The broker looks for the client among its desk; a small extra step. |
| **How it should be** | The notice and the e-mail open the client's page. |
| **The fix** | `web/src/lib/sila/workflow/events.ts:71`: `href: \`/broker/clients/?id=${x.org}\``. |
| **The test** | `server/test/zz-audit/UI/UI-08.test.ts`: `EVENTS["company.registered"]` for a pending mandate links `/broker/clients/?id=newco` (fails: `/broker/clients/`). |
| **Basis** | CLAUDE.md design ("a screen leads with … the one thing to do now"); `mail.ts` (each e-mail's one button takes the reader there). |
| **How checked** | Code read; stand crawl (`crawl.cjs`): `/broker/clients/` → `/broker/` for Khalid and Mona; test `UI-08.test.ts`. |
| **Confidence** | Checked |
| **For the developer** | `web/src/lib/sila/workflow/events.ts:71` |
| **Screenshot** | None needed (the link lands on the desk, which is right in itself) |

---

## The first audit's findings in this area, checked again on `7f1b7a95`

Fixed and confirmed on the stand:

- SCR-004 (phone, Arabic, Customs tab sideways): no view of any file, any tab, at 390 px in either language overflows
  (`files.cjs`: 300 views across importer, second importer, seller, forwarder, agent, broker, bank, officer, agency).
- SCR-012 (time zones in English on the Arabic account page): listed in Arabic.
- SCR-013 (End without asking): asks now, but see UI-01: it can't be confirmed.
- SCR-016, DEF-005 (Arabic digits and look-alike hyphens in look-ups): `JAD‐26‐٧٧٣١` finds JAD-26-7731 on Verify.
- W1-012, OD-70 (Suggestions over content): in the header.
- OD-90 (public pages answer 401 in the console): no console error on 22 public pages in four modes.
- WRD-030 (FAQ against the privacy notice on retention): both say ten years after the file closes.
- CR10-011 (legal pages mark Arabic as English): privacy, terms and the eBL rulebook carry `lang="ar"`.

Still open (not fixed, not reported again):

- RUN-006: Ceramica Levante got "2 overdue on SF-26-0416" and "For you today on Sila: 3 due" listing the same two
  documents in the same morning round (outbox rows 1 and 8).
- CR10-010: at 1024 to 1279 px the public header hides "Verify a document" and no menu or footer link reaches it
  (checked at 1024, 1100 and 1279 on `/about/`).
- WRD-024 (`notice.recordRelease.3` Arabic "سجّله" drops the release), WRD-017 (`seats-page.ts:30` "اطلب دعوة جديدة",
  singular), WRD-022 (demo people at real government domains): unchanged.
- WRD-002, 003, 005, 012, 037 and the film: left to launch by the owner (batch 1, answer 6; OD-43 to OD-45); not
  checked further.

## Good things that hold

- Every party's own pages, signed in by the sandbox's sign-in, in English and Arabic at 1360 and 390 px (importer,
  supplier, forwarder, shipping agent, line, broker clerk and licensed broker, bank, pre-arrival officer, head of post,
  PAFN acting, PAI in preview, Sila's admin; about 290 page views) and 22 public pages in four modes (88 views, /law/ having no index page): no sideways
  scroll, no raw codes, no failed API call, no console error, no English runs left on Arabic pages (`crawl.cjs`).
- Every file and every tab each party can open, at phone width in both languages (300 views): the same (`files.cjs`).
- A supplier on a request link with no account (Izmir, SF-26-0405): the link page reads in both languages at both
  widths with the buyer's verified particulars, the terms, the payment, the route and the documents owed.
- The date picker's month stays on the phone's screen in both directions (`date-popup.cjs`).
- E-mail text: both languages in each, the reader's greeting, the file's box (file, goods, arrival), one button; the
  daily e-mail per person with what is due first; a help question e-mailed once to each of Sila's staff and not again
  while unread; the subject of a file's e-mails kept as one conversation.
- Help in the file's guide (`step-help.ts`): each party's part at each step in the trade's terms; the bank's line under a
  credit cites UCP 600 article 16 (examination and refusal with each discrepancy), under a collection says the bank
  presents and does not examine (URC 522); no line repeats a step's own description.
- The signing drawer opens only for signed acts on every screen but one (UI-01).

## Not covered

- Registration and invitation acceptance through Keycloak's own pages in a browser (the stand has no Keycloak, by the
  rule against touching the shared one); the account e-mails were read in their templates and in the outbox.
- The bank's and the agency's acting screens beyond their pages and files (FL and AG own the acts); PDFs (SCR-002/003
  were DT's area this time).
- The M11 and M12 matrices row by row: their "Wrong" rows were read against the register; the screens were recrawled
  instead of the 4,000 control rows.
