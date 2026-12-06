# Screens, e-mails and printed documents (M11), and every control (F2 methods 2, 3, 12)

Agent SCR, 6 December 2026, on the second local stack (`release0` code, demo scenario). Matrices:
`matrices/M11-screens.csv` (975 rows: one per screen view, dialog, e-mail and PDF) and `matrices/M11-controls.csv`
(3,963 rows: every distinct control per page and party, plus every press of the dialog run). Findings:
`findings/SCR.md` (SCR-001 to SCR-018). Owner decisions, native-reader questions and what is left to verify:
`unknowns/SCR.md`. Evidence: the session scratchpad's `audit/SCR/` (910 screenshots at device scale 1, the probes'
records and scripts).

## 1. How it was run

1. **Survey** (`scripts/survey.cjs`): each seat signed in through Keycloak's form and opened every page of its
   workspace and up to four of its files, every tab, at 1360 px and 390 px, in English and Arabic (the main importer in
   all four combinations, the others at English 1360 and Arabic 390). Per view: a screenshot; the text; every control
   with its element, size, colour, underline and box; text contrast against its real background; fonts, capitals,
   italics, letter-spacing; fixed elements and what lies under them; fields without labels; images without text;
   horizontal overflow; console errors and failed requests; Latin words and digits in Arabic.
2. **Controls** (`scripts/ctl.cjs`): the same pages again, classifying each control as filled, outlined, tinted, word,
   row or icon from its computed border and background.
3. **Dialogs** (`scripts/dialogs.cjs`): every non-navigation button on 24 pages pressed one at a time on a fresh load
   (176 presses, 10 seats, one run in Arabic at 390 px): what opened (title, fields and their labels, buttons, focus
   inside, Escape closes), or what it did at once.
4. **Direct acts** (`scripts/direct.cjs`): the controls that acted without a dialog, pressed twice on a clean reset,
   the page compared before and after a reload.
5. **Inputs abused** (`scripts/abuse.cjs`, `upload2.cjs`, `misc.cjs`): the new-shipment wizard (supplier, goods search),
   the supplier's link (accept, Submit, upload, the entry form), the shipments search, customs' look-up, the public
   verify page; files empty, not a PDF, protected, over 25 MB, a crooked photo, a good PDF.
6. **E-mails**: every template rendered in both language orders (`scripts/mails.ts`, 101 renderings) and eight
   screenshotted at 600 and 390 px; real e-mails read from `GET /api/test/mail` after acts taken by the API
   (`scripts/acts.mjs`).
7. **PDFs and print**: three filing packages from `/api/files/:id/package` (pdfinfo, pdffonts, text, page images); the
   text function fed Arabic (`scripts/plain.mts`); five pages printed by Chromium to A4.

## 2. Coverage

| What | Done | Of | Not reached |
|---|---|---|---|
| Pages (`web/src/app`) | 82 | 84 | `/broker/clients` (redirects to the desk), `/workspaces` (only for a person with several seats; none seeded) |
| Request-link pages | 3 | 3 | `/request/bl` only with a forged token (no carrier link seeded) |
| Parties | 23 seats | 15 kinds asked | agency acting (switched off; preview only), a supplier on a link with several files, a bank with an account (none) |
| Views | 714 survey views + 62 extra seats | | |
| Language x width | EN 1360 and AR 390 for every seat; all four for the main importer and the link pages | | AR 1360 and EN 390 for the other seats |
| Dialogs and drawers | 82 opened (request a document, history, change dates, correct the details, close the file, party cards, duty exemption, delivery order, sign drawer "Review and sign", remove a person, renew a paper, verify or reject a company, add an agency, bank or carrier, add an officer) | | new-shipment wizard past the mode step (the probe could not choose the mode), bank acts (no set presented in the demo), checklist dialogs on a credit |
| E-mails | 50 templates x 2 language orders rendered; 5 real e-mails after acts | | e-mails of acts not taken (bank, eBL, release) only as rendered templates |
| PDFs | filing package x 3 | 3 kinds | bank set (no set in the demo) and monthly brief (made once by the round, gone after a reset): judged by their shared code only |
| Print | 5 pages, EN and AR | | |
| Browsers | Chromium | Chrome, Safari, Firefox | Safari and Firefox not available here |

## 3. The clickable-words survey

On the English desktop views, 1,584 distinct controls outside navigation and tabs:

| Look | Count | Examples |
|---|---|---|
| Filled (navy) | 89 | the lead's act; also "Send documents", "Name the forwarder's agent at the airport", "Declaration sheet", "Message Siam Tyre Industry", "Accept the order" |
| Outlined | 205 | History, Messages, Request a document, the desk's "Open", "Decline it", "Add an invoice", "Add it to the list", "Upload renewed", "Create my account", "Send a reminder" |
| Tinted | 10 | "Reject", "Count as a risk", "Send documents automatically" |
| Word | 698 | "What happens", "Show the 9 checks", "Let it send them", "Update", "Change", "Change dates", "Correct the details", "Close this file", "End", "Remove", "View" |
| Row (a whole card or line opens) | 580 | file rows, client cards, document rows |
| Icon only | 2 | |

What the survey shows:
1. The same kind of act takes different looks on different screens: opening the messages is an outlined button in a
   file's header and a filled primary on the bank's link page; adding is outlined ("Add an invoice") and a word ("Add
   a document" in some cards).
2. Words come in four colours: accent (#2b5c9e, most), muted (#5a6f8e: "Change dates", "Close this file", "End",
   "Remove"), body (#0a1a33: "Correct the details", and SCR-001's six words through a colour that doesn't exist) and
   faint (the "?" help icons, 2.82:1). Only the party names are underlined at rest.
3. 29 of 287 views have two or three filled acts at once (SCR-009).
4. Acts that change things for others take the faintest look: "End" (a broker's appointment, in one press, SCR-013),
   "Remove" (a person, with a dialog), "Close this file" (with a dialog), "Checked with the issuer" (Sila staff, at
   once), "Accept the order" (at once, filled).
5. 3,129 word controls on the views are under 24 px tall (SCR-014).

The rule proposed for the owner is in `unknowns/SCR.md` D1. In five lines:
1. One filled button per screen: the lead's act.
2. Acts that sign, pay, file, present, release, accept, refuse, cancel, end, remove or delete open a dialog that names
   what happens and to whom; the act is the dialog's button (signed where the act table says so).
3. Everything else becomes a clickable word: opening, viewing, correcting, adding to a list, help, and the
   alternative in the same sentence ("Accept the order, or decline it").
4. A word is a real button or link, in the accent token (a destructive one in `--color-bad`), weight 500, underlined on
   hover and focus and always inside running text, 44 px target on touch (24 px minimum), the shared focus ring.
5. In Arabic the polite plural imperative, agreeing with a company subject, "،" between choices, pointing icons
   mirrored.

Every control the rule would change is in `M11-controls.csv`, column `proposed` ("make a word", "make outlined or a
word", "review: an act as a word must open a confirming dialog", "keep a button (act)"): 27 opening labels, 39
secondary labels, 20 acts-as-words to review, 6 filled buttons that aren't the primary act. The column comes from the
control's look and words; read it as a first sort for the owner, not a verdict.

## 4. By party

1. **Importer** (Gulf Horizon, Al-Dhow, Sahara, Kuwait Auto Parts, staff Yousef): every page and file reached in both
   languages and widths. The file screen leads, lists and collapses as CLAUDE.md asks; dialogs are labelled, trap
   focus and close on Escape. Wrong: the lead at sea (W1-001) and its dead button (SCR-015); the duty exemption and
   PAI exemption words invisible (SCR-001); the Customs tab scrolls sideways on a phone in Arabic (SCR-004); "End" on
   the broker (SCR-013); the Suggestions pill over the Payment row and its help "?" (W1-012); search labelled by placeholder (SCR-011); time zones in English (SCR-012).
2. **Supplier with an account** (Ningbo) and **on a link** (Izmir): the order card, accept or decline, Submit and the
   entry form work; empty, wrong-type and oversize files are refused in clear words in both languages. Wrong: the
   route names the country twice (SCR-006); a protected PDF is taken (SCR-017); "Required" shown before typing
   (SCR-018); the goods search ignores Arabic digits (SCR-016, in the importer's wizard).
3. **Forwarder, shipping line, shipping agent**: their files and pages are right and short; the agent's decline asks
   its reason inline. The line sees the importer's payment terms (to verify, SEC).
4. **Broker** (licensed Khalid, clerk Mona, Al-Bahar): desk, files, declaration sheet, team, papers. The sign drawer
   ("Review and sign": the act, the signer, the method, "I understand this action is final") is the model the rule
   follows. Wrong: "declared" for approved declarations, and a third meaning in Arabic (SCR-005); two filled acts on
   the file (SCR-009); the filing package's "?" (SCR-002) and its English-only, unembedded fonts (SCR-003).
5. **Bank on a link** (Qibla): the credit's documents as they come in, the request and amendment; the primary act is
   "Message Siam Tyre Industry" (a messaging act, a word under the rule). `/request/bank-set` with the credit link
   says "This link is not valid": that page takes a set's link, and none exists in the demo.
6. **Customs** (pre-arrival desk, officer, head): the desk's tabs by signal, the pack, look-up, questions, officers,
   post settings, brief. Wrong: flagged invoice and packing list under "Later, not due yet" (SCR-007); look-up misses
   Arabic digits and look-alike hyphens (SCR-016); "Declared" in the brief (SCR-005). "Mark reviewed before arrival"
   acts at once with "Take back mark": right.
7. **Agency in preview** (PAFN): the decision card says "You decide in your own system", as principle 7 asks.
8. **Sila staff**: reviewer and rules editor. Wrong for the rules editor: raw "no_permission", failed calls (SCR-008).
   Known: W1-013, W1-014.
9. **The public**: 26 public pages in English and Arabic at both widths, the 404, the request pages with a forged
   token ("This link is not valid"). The only console errors are the 401 on `/api/auth/me` (FINDINGS #73, deferred);
   on signed-in pages there was none, against PLATFORM-REVIEW §6.6.

## 5. E-mails and PDFs

1. **E-mails**: both languages in one message, the reader's first; one button; facts in a small table; the footer says
   documents stay in Sila. No overflow at 390 px; fonts Inter and IBM Plex Sans Arabic with Arial as fallback. The
   button's blue (#0f5fd7) is not one of the app's tokens (the app's primary is navy #0e2a4f): to align. Real e-mails
   after acts went once to the right person with a link to the right place.
2. **PDFs Sila makes**: A4, but the 14 standard fonts, not embedded, English only; Arabic would print "?" (SCR-003);
   every label break prints "?" (SCR-002).
3. **Browser print**: A4, fonts embedded as subsets, Arabic shaped and right to left, the menu hidden: right. Buttons
   and copy icons print with the page.

## 6. Design rules checked on every view

1. One light theme, one sans family: Inter and IBM Plex Sans Arabic everywhere; JetBrains Mono for references (owner
   decision D2). No capitals, italics or letter-spaced labels found on any view.
2. Contrast: faint text (#8a9bb5) under 4.5:1 on every signed-in view (PST-003); the focus ring 2.67:1 (SCR-010).
3. Nothing covering content: the Suggestions pill (W1-012) on 185 of 776 views, over facts, a tab, a signal's text and
   the Payment help icon.
4. Arabic: every Arabic view is right to left; no Arabic-Indic digits are shown anywhere (Latin digits throughout, a
   choice to confirm with a native reader); Latin words only in names, e-mails, codes and the time-zone list.
5. Phones: one screen of 714 scrolls sideways (SCR-004); dialogs fit at 390 px.
