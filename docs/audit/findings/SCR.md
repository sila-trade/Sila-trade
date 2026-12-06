# Findings SCR: screens, e-mails and printed documents (M11), controls and inputs (F2 methods 2, 3 and 12)

Agent SCR, completion audit, 6 December 2026, on the second local stack (`release0` code, server :8081, Keycloak
:8181, database `sila_manual2`, demo scenario reset with the audit password). Evidence sits in the session scratchpad,
`/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/SCR/` (called `SCR/` below):
`shots/` (screenshots at device scale 1), `data/*.jsonl` (one record per screen view: the text, every control with its
size, colour and kind, console and network errors, overflow, contrast, fields without labels), `pdf/`, `mail/`,
`scripts/` (the probes). A bug is listed once reproduced twice (two seats, two files or two runs); otherwise it is in
`unknowns/SCR.md` under "To verify".

Known and cited, not raised again: W1-001 (lead at sea), W1-011 (goods title by language), W1-012 (Suggestions pill
over content: seen on 185 of 776 views, among them a tab, a signal's text and the Payment row's help icon), W1-013 (admin preview offers acts),
W1-014 (`/admin/reset`), PST-003 (faint text contrast: 2.53:1 on the page, 2.82:1 on white; every signed-in view has
some), WRD findings on the site's words (the gmail contact included).

Severity: high (blocks a party or misleads on a decision), medium (a party can be misled or can't use a control as
meant), low (polish, a rule of the design broken without consequence).

## SCR-001 Six clickable words are drawn in a colour that doesn't exist, so they read as plain text

1. Party: importer, broker, shipping agent (the file's step list and the reader's review).
2. Page: `/trade/shipment` and `/broker/file`, Overview, "How this import goes": "Exempt from duty? Record the
   exemption", "Record PAI's exemption", "Ask another bank", "Record a shipping guarantee", "Record the original taken";
   `/admin/reviews` "View" toggle.
3. Where: `web/src/components/sila/guide.tsx:59,62,74,81,89` and `autofill.tsx:122` use the class `text-sea-700`. The
   theme defines sea-200 to sea-600 only (`web/src/app/globals.css:15-19`); the built CSS has no `.text-sea-700` rule
   (searched every CSS file in `web/out-live`: 0 matches; the class sits in two JS chunks).
4. Steps: sign in as fatima@gulfhorizon.com.kw, open SF-26-0418 (or SF-26-0412, SF-26-0405, SF-26-0409, SF-26-0415 as
   their importers), Overview, the last step.
5. What happened: the button renders in the body colour rgb(10, 26, 51) with no underline, like the sentence around it
   (`shots/importer_en1360_trade_shipment_id_SF-26-0418.png`, the line "Exempt from duty? Record the exemption"; the
   survey record lists it at 17.38:1 against white, the body text's own figures). Seen on 9 file views of 4 importers,
   in English and Arabic ("معفاة من الرسوم؟ سجّلوا الإعفاء"). Pressing it does open "Record a duty exemption for this
   shipment" (`shots/dlg_importer_en1360_trade_shipment_id_SF-26-0418_Exempt-from-duty-Record-the-ex_0.png`).
6. Should have: the clickable-word look (accent colour #2b5c9e, as "What happens" beside it).
7. Rule: CLAUDE.md design (a control is there when it should be); WCAG 2.2 SC 1.4.1 (use of colour) and the
   clickable-word rule proposed in `unknowns/SCR.md`. Grade: Practice.
8. Severity: medium (the only way to record a duty exemption, a PAI exemption or a shipping guarantee is invisible).
9. Fix: `text-accent-text` (or `text-sea-600`); a lint rule refusing colour classes the theme doesn't define.

## SCR-002 The filing package prints "?" wherever a label breaks onto a second line

1. Party: broker (licensed and clerk); customs, who receive the package attached in MicroClear.
2. Page: the filing package PDF (`/api/files/:id/package`), "Declaration values" and "Items".
3. Where: `server/src/pdf/kit.ts:39-43` (`wrap` runs `plain()` first, then splits on "\n"; `plain` turns "\n", which
   Helvetica lacks, into "?"), callers `server/src/pdf/filing.ts:75` (`${r.k}\n${boxesSaid(...)}`) and `:86` (`bx`).
4. Steps: sign in as khalid@almirqab.com.kw; GET `/api/files/SF-26-0398/package` (also SF-26-0377, SF-26-0389).
5. What happened: "Declaration type?Box 3", "Importer?Box 6: Importer / exporter", "Currency?Box 26: Currency: type",
   "Description?Box 23", "Rate?Box 29" on every label row: 27 "?" in SF-26-0398's package
   (`pdf/package-SF-26-0398.pdf`, `pdf/pkg0398-02.png`). Reproduced on three packages, and by calling `plain()`
   directly (`scripts/plain.mts`: "Declaration type\nBox 3" gives "Declaration type?Box 3").
6. Should have: the label and the box on two lines, as the declaration sheet shows them.
7. Rule: the package is the document the broker keys MicroClear from (ADR 0020); CLAUDE.md "names come from practice"
   (the form's own box labels). Grade: Practice.
8. Severity: medium (on the one printed document customs receive with every filing).
9. Fix: split on "\n" before `plain()` in `wrap`. Guarding test: the package's text has no "?" between a label and
   "Box".

## SCR-003 Sila's PDFs carry no embedded font and cannot print Arabic: Arabic text becomes "?"

1. Party: everyone who receives a PDF Sila makes (bank set, filing package, monthly brief); Arabic readers above all.
2. Page: `/api/files/:id/package`, `/api/bank-sets/:id/pdf`, `/api/briefs/:id/pdf`.
3. Where: `server/src/pdf/kit.ts:1,21-33` (the 14 standard PDF fonts; `plain()` writes "?" for what WinAnsi lacks).
   ADR 0020 records the cost ("so names are in English").
4. Steps: `pdffonts` on any package (`pdf/package-SF-26-0398.pdf`, `-0377`, `-0389`): Helvetica, Helvetica-Bold,
   Courier, Type 1, WinAnsi, emb "no". `scripts/plain.mts`: "شركة الأفق الخليجي للتجارة" gives "???? ????? ??????? ???????",
   Arabic-Indic digits "١٢٣٤٥" give "?????", a Chinese name gives "??".
5. What happened: the PDFs are A4 (595.28 x 841.89 pt, checked) but English only, with fonts the reader's machine
   substitutes. Any field typed in Arabic (a goods description typed by a supplier, an Arabic-only issuer) prints as
   question marks; the schedule never shows the Arabic names Sila holds for every party.
6. Should have: an embedded Unicode font pair (Inter and IBM Plex Sans Arabic, as the screens use), Arabic shaped and
   right to left, the parties' names in both languages.
7. Rule: CLAUDE.md principle 4 (Arabic-first, government-grade); PROMPT M11 ("PDFs: A4, fonts embedded, Arabic
   shaped"); PDF/A-2 requires embedded fonts for archiving. Grade: Practice. Conflicts with ADR 0020's accepted cost:
   to OWNER-DECISIONS (`unknowns/SCR.md` D3).
8. Severity: medium.
9. Fix: embed the fonts with pdf-lib's fontkit and a shaping step (or render the schedule through the same HTML print
   path Chromium shapes); keep English and Arabic both.

## SCR-004 On a phone in Arabic, the file's Customs tab scrolls sideways by 160 px

1. Party: importer (signatory and staff), broker and clerk; any file with an agency or customs question thread.
2. Page: `/trade/shipment/?id=SF-26-0377#customs`, `/broker/file/?id=SF-26-0377#customs`, also SF-26-0389.
3. Steps: Arabic, 390 px, open the file, tab "الجمارك".
4. What happened: the answer row under "أسئلة الجهات الحكومية" (an empty field, the "دون مستند" list, "ارفعوا مستنداً",
   "أرسلوا") keeps one line: the page is 550 px wide, the whole screen moves sideways
   (`shots/importer_ar390_trade_shipment_id_SF-26-0377_t2.png`). Reproduced on 5 views: importer, importer staff,
   broker, clerk on SF-26-0377, Al-Dhow on SF-26-0389. No other of the 714 views overflowed.
5. Should have: the row wraps (field on its own line, the three controls under it).
6. Rule: CLAUDE.md design (phones at 390 px); WCAG 2.2 SC 1.4.10 (reflow). Grade: Text (WCAG).
7. Severity: medium (the screen a party answers customs from).
8. Fix: `flex-wrap` on the answer row in the questions component; a live-suite check of `scrollWidth` at 390 px on
   every tab.

## SCR-005 "Declared" counts declarations that were approved and not yet filed; the Arabic says "under clearance"

1. Party: broker (licensed and clerk), customs head (integrity brief).
2. Page: `/broker/` summary line; `/customs/brief/` "Current files by stage".
3. Where: `web/src/app/broker/page.tsx:55` (`count("declared")` labelled `BROKER_DESK_UI.declared`); the stage
   `declared` means "Declaration approved" (`web/src/lib/sila/catalog.ts:206`).
4. What happened: the desk reads "2 declared" while its own "Needs you" list asks to "File the declaration in the
   customs system" for those two files (SF-26-0361, SF-26-0377), whose badge says "Declaration approved"
   (`shots/broker_en1360_broker.png`). The head's brief reads "Declared 3 · 50%" (`shots/head_en1360_customs_brief.png`).
   The Arabic desk says "2 قيد التخليص" (`shots/broker_ar390_broker.png`): a third meaning.
5. Should have: one name for the state, the badge's ("Declaration approved" / "اعتُمد البيان"); "declared" only once
   MicroClear's number is recorded.
6. Rule: CLAUDE.md design ("a status shows once per screen", "names come from practice": a declaration is declared
   when lodged in the customs system); principle 7 (filing is the broker's act in MicroClear). Grade: Practice.
7. Severity: medium (a broker and a customs head read approved declarations as filed).
8. Fix: label the count "approved, to file"; the brief's legend the same; Arabic matched.

## SCR-006 The order's route names the country twice, with a Latin comma in Arabic

1. Party: supplier with an account and on a link (the order they accept or decline).
2. Page: `/trade/shipment` (supplier's order card), `/request/?t=`.
3. Where: `web/src/lib/sila/link-words.ts:226` (`from` joins the place, which already ends in its country, with the
   country again, through `listIn(..., "en")` in both languages).
4. What happened: "Sea from Ningbo-Zhoushan, China, China to Shuwaikh Port" (Ningbo, SF-26-0412); "Sea from Aliağa,
   Izmir, Türkiye, Türkiye to Shuaiba Port" (Izmir's link, SF-26-0405); Arabic "من نينغبو-تشوشان، الصين, الصين" and
   "علي آغا، إزمير، تركيا, تركيا". Reproduced on 2 files, 2 seats, both languages, both widths.
5. Should have: "Sea from Ningbo-Zhoushan, China to Shuwaikh Port"; Arabic separator "،".
6. Rule: CLAUDE.md design (a row never repeats); Arabic-first. Grade: Practice.
7. Severity: low.
8. Fix: add the country only when the place doesn't name it; `listIn(..., l)`.

## SCR-007 Customs sees a flagged invoice and packing list under "Later, not due yet", and "still to come"

1. Party: customs pre-arrival desk, officer, head (Shuwaikh).
2. Page: `/customs/pack/?id=SF-26-0416`, tabs Review and Documents.
3. What happened: Documents lists the commercial invoice CL-2026-0871 and the packing list, each "Needs correction"
   with its red box (also on SF-26-0353), under the heading "Later · not due yet" and the line "Once the supplier
   accepts the order" on a file shipped 19 Nov; the Review card says "the commercial invoice, packing list and delivery
   order are still to come"; Key facts say "Documents in 4 of 7" while the tab counts 3
   (`shots/customs_en1360_customs_pack_id_SF-26-0416.png`, `_t1.png`). Same text for Noura, Al-Enezi and Al-Rashidi.
4. Should have: documents sent and flagged grouped as "Needs correction" (what customs should look at), never as not due.
5. Rule: CLAUDE.md design (a screen leads with where things stand; lists show what needs attention); principle 9 (a
   misaligned document flags). Grade: Practice.
6. Severity: medium (customs is told the documents aren't there while their signals cite them).
7. Fix: the pack's grouping takes a document's correction state before its due rule.

## SCR-008 A Sila staff seat without a permission gets raw codes and failed calls on admin pages

1. Party: Sila staff, rules editor (omar@sila.kw).
2. Page: `/admin/` (overview), `/admin/health/`, `/admin/desks/` (the last two opened by address; the menu hides them).
3. What happened: the overview calls `/api/ops` and gets 403 on every sign-in (the console error a staff member sees
   first); Platform health shows the raw code "no_permission" in red under "What Sila does by itself" and calls
   `/api/admin/chain` and `/api/admin/mail` (403); "Customs and agencies" says "The desks couldn't be loaded" (403
   `/api/preview/desks`) and is titled "Customs and agencies" with agencies switched off
   (`shots/rules_en1360_admin_health.png`, `rules_en1360_admin_desks.png`). Reproduced in English and Arabic.
4. Should have: the overview asks only for what the seat may see; a page the seat may not use says so in words.
5. Rule: PROMPT F2.2 ("refused with a clear reason"); W1-014's class. Grade: Practice.
6. Severity: low.

## SCR-009 Two primary acts on one screen

1. Party: broker; importer.
2. Page: `/broker/file/?id=SF-26-0361` (header "Declaration sheet" and the lead's "Open the declaration sheet", both
   filled, the same act); `/trade/shipment/?id=SF-26-0409#documents` ("Name the forwarder's agent at the airport" and
   "Send documents", both filled).
3. Evidence: `shots/broker_en1360_broker_file_id_SF-26-0361.png`, `importer3_en1360_trade_shipment_id_SF-26-0409_t1.png`;
   the control survey (`data/ctl-*.jsonl`) counts the filled buttons per view (SCREENS.md §3).
4. Should have: one filled act per screen, the lead's; the rest as clickable words or outlined.
5. Rule: CLAUDE.md design ("the one thing to do now"). Grade: Practice.
6. Severity: low.

## SCR-010 The keyboard focus ring is too faint to see against the page

1. Party: everyone using a keyboard.
2. Where: `web/src/app/globals.css:267` (`:focus-visible { outline: 2px solid var(--color-sea-400) }`, #6e98cf);
   fields: `web/src/components/ui.tsx:132` (`outline-none`, border to sea-400 and a 15% ring).
3. What happened: #6e98cf against the page #eef3fa is 2.67:1 and against a white card 2.98:1 (computed; WCAG asks 3:1
   for a focus indicator's colour against what is next to it). Runtime: `data/misc.log` FOCUS lines and
   `shots/focus_*.png`.
4. Should have: a ring of at least 3:1 on both surfaces (navy #0e2a4f, or a two-tone ring).
5. Rule: WCAG 2.2 SC 1.4.11 (non-text contrast), SC 2.4.7 (focus visible). Grade: Text.
6. Severity: medium (government-grade, keyboard users).

## SCR-011 Search fields and customs' question box are labelled by their placeholder only

1. Party: importer, broker, Sila staff, customs.
2. Page: `/trade/shipments/` and `/broker/files/` (search), `/admin/organisations/` (search), `/customs/pack` (the
   question's textarea, "e.g. The invoice doesn't state the goods' origin").
3. Evidence: the survey's field check (no `label for`, no `aria-label`, not inside a label) on 82 views of these pages,
   both languages (`data/*.jsonl`, `unlabelled`). The placeholder disappears once typing starts.
4. Should have: a visible label or an `aria-label`, as the wizard's supplier search has (`sr-only` label).
5. Rule: WCAG 2.2 SC 3.3.2 (labels or instructions), SC 1.3.1. Grade: Text.
6. Severity: low.

## SCR-012 The account page in Arabic lists the time zones in English

1. Party: every signed-in person, in Arabic.
2. Page: `/account/`, "المنطقة الزمنية".
3. What happened: 891 Latin words in the Arabic page, the zone names (Africa/Abidjan, Asia/Kuwait...), and the person's
   name and e-mail in Latin ("Fatima Al-Mutawa" where Sila holds "فاطمة المطوع")
   (`shots/importer_ar1360_account.png`, the survey's `latinWords`). Reproduced at 1360 and 390 px.
4. Should have: the zones by Arabic city and country name (Intl.DisplayNames), the person's Arabic name.
5. Rule: CLAUDE.md principle 4 (Arabic-first). Grade: Practice.
6. Severity: low.

## SCR-013 One press on a grey "End" ends the broker's appointment, with two files open, without asking

1. Party: importer (signatory); the broker it appointed.
2. Page: `/trade/partners/`, "Customs broker", Al-Mirqab Brokerage row, the word "End".
3. Steps: reset the demo; sign in as fatima@gulfhorizon.com.kw; open Partners and broker; press "End".
4. What happened: no dialog, no signature, no confirmation: the row turns to "Ended · Appoint again" and a notice says
   "Choose a broker for SF-26-0412 ... Al-Mirqab Brokerage's appointment ended", on a broker with "2 open files"
   (`data/direct.log` RUN1 and RUN2, `shots/direct_1_importer-ends-broker-appointment.png`; also the dialog run,
   `data/dialogs-importer.jsonl`). The control is a muted word 53 x 36 px, the faintest on the card
   (`shots/importer_en1360_trade_partners.png`).
5. Should have: a dialog naming the files that lose their broker and what the broker is told, confirmed (and signed,
   as the appointment it ends was signed); the opener styled as a destructive word.
6. Rule: CLAUDE.md principle 7 (an act's consequences shown to whoever takes it); PROMPT F2.2; the clickable-words rule
   (`unknowns/SCR.md` D1, point 2). Grade: Practice.
7. Severity: high (a mis-tap removes the broker from open files before arrival).
8. Fix: confirm dialog with the open files listed; sign as the appointment is signed.

## SCR-014 Most clickable words are below the 24 px minimum target and far below 44 px

1. Party: every party, on phones above all.
2. Page: every file screen ("What happens" 106 x 19, "3 documents, all in" 132 x 19, help "?" 20 x 20, party names
   124 x 17), the step list, "Correct the details" 130 x 19.
3. Evidence: the survey measured 3,129 word controls under 24 px tall on 714 views; `matrices/M11-controls.csv` marks
   401 distinct ones (finding SCR-014). On a 390 px phone the step list's "What happens" and "1 document, all in" sit
   on adjacent lines 18 px apart (`shots/importer_en390_trade_shipment_id_SF-26-0418.png`).
4. Should have: 44 x 44 px on touch (the target M11 sets), at least 24 x 24 px or 24 px spacing everywhere.
5. Rule: WCAG 2.2 SC 2.5.8 (target size minimum, AA; inline words in a sentence are exempt, the step list's and the
   card footers' are not); PROMPT M11 (44 px). Grade: Text.
6. Severity: low.

## SCR-015 The importer's lead button on SF-26-0418 does nothing when pressed

1. Party: importer (Gulf Horizon), English and Arabic.
2. Page: `/trade/shipment/?id=SF-26-0418`, Overview, the lead's filled button "Record the originals received"
   ("سجّلوا استلام الأصول").
3. Steps: reset the demo; sign in as fatima@gulfhorizon.com.kw; open SF-26-0418; press the lead's button.
4. What happened: no dialog, no notice, no change on the page or after a reload. Reproduced four times: the dialog run
   in English and in Arabic at 390 px, and `data/direct.log` RUN1 and RUN2
   (`shots/direct_1_importer-originals-received.png`).
5. Where (why, read after the runs): `web/src/lib/sila/workflow/act-plan.ts:115` gives the lead a `billsIn` button
   chosen apart from the plan; `web/src/components/sila/next-step.tsx:92` sets the flag, but `:164` mounts the
   `ReceiveBills` dialog only when the plan's own primary or secondary is `billsIn`, which it isn't here.
6. Should have: the button opens "Record the originals received", or (W1-001) the lead names what it waits on with no
   button.
7. Rule: PROMPT F2.2 ("does what it says"); CLAUDE.md ("the one thing to do now"). Grade: Practice.
8. Severity: medium (the screen's one primary act is dead; with W1-001 the importer has no working next step).

## SCR-016 Arabic-Indic digits and look-alike hyphens find nothing in the goods search and customs' look-up

1. Party: importer (new shipment), customs (look up and verify).
2. Page: `/trade/new/` step Goods (`#goods-search`); `/customs/lookup/`.
3. What happened (`data/abuse.log`, `data/misc.log`):
   - goods search: "9405" gives 10 lines, "٩٤٠٥" (Arabic-Indic) and "۹۴۰۵" (Persian) give none
     (`shots/abuse_en_wizard-goods-arabic-digits.png` against `..._latin-digits.png`);
   - customs look-up: "SF-26-0398" finds the file, "SF-26-٠٣٩٨" finds nothing; "SF‐26‐0398" typed with the Unicode
     hyphen U+2010 (as pasted from a PDF or Word) finds nothing; the air waybill "229-41877301" is found, the same
     number written "22941877301" (as many AWBs are quoted) is not.
   Two screens, two parties. Amount fields do read Arabic digits (`NumberField`, audit DAT-12): the rule exists, the
   search fields don't use it.
4. Should have: every search and look-up folds Arabic-Indic and Persian digits to Latin, hyphen look-alikes to "-",
   and compares references with and without separators.
5. Rule: CLAUDE.md principle 4 (Arabic-first); PROMPT F2.3. Grade: Practice.
6. Severity: medium (an Arabic keyboard user and a customs officer pasting a number get "no file").

## SCR-017 A password-protected PDF is taken as a document, with a blank preview and no warning

1. Party: supplier on a link (and anyone who uploads); then the broker, customs and the bank who must open it.
2. Page: `/request/?t=izm-7f3k2`, Submit · Commercial invoice, "Choose the file".
3. Steps: accept the order; Submit; choose a PDF carrying an `/Encrypt` dictionary (`files/protected.pdf`).
4. What happened: the file is accepted (no refusal from `/api/blobs`), the preview pane stays blank, the entry form
   opens as for any document. English and Arabic (`shots/upload2_en_protected.pdf.png`,
   `upload2_ar_protected.pdf.png`). Empty, wrong-type and over-25 MB files are refused with clear words in both
   languages (`data/upload2.log`).
5. Should have: refused ("This PDF is protected with a password; save it without one"), as the other bad files are.
6. Rule: PROMPT F2.3 (protected files); principle 3 (every flow leaves verified data: a document nobody can open
   isn't). Grade: Practice.
7. Severity: medium.
8. Fix: `server/src/lib/sniff.ts` / `scan.ts` refuse a PDF whose trailer has `/Encrypt` with a user password.

## SCR-018 Entry forms show "Required" in red before anything is typed

1. Party: supplier on a link, everyone who submits a document.
2. Page: Submit dialog (`/request/?t=`, `/trade/shipment`), the moment a file is chosen.
3. What happened: number, date, currency and the line description open red with "Required" / "مطلوب"
   (`shots/upload2_en_form_abused.png`, `upload2_ar_protected.pdf.png`), before the person has typed anything.
4. Should have: the footer's hint ("Enter the number on the document") and red only after a field is left empty or a
   send is tried.
5. Rule: WCAG 2.2 SC 3.3.1 (errors identified when they occur); CLAUDE.md (lists show what needs attention, calmly).
   Grade: Practice.
6. Severity: low.
