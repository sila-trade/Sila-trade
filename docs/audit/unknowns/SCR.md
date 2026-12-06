# Unknowns SCR: owner decisions, questions for a native Arabic reader, to verify

Agent SCR, 6 December 2026. Evidence paths are relative to the session scratchpad's `audit/SCR/` (see
`findings/SCR.md`).

## Owner decisions (for OWNER-DECISIONS.md)

### D1 The clickable-words rule (the owner's direction: "Approve, or send it back", both verbs clickable)

What the screens do today (survey of every control on 714 views, refined on the English desktop views; counts in
`SCREENS.md` §3): four looks for an act, chosen screen by screen. Filled navy buttons (the lead's act, but also
"Send documents", "Name the forwarder's agent", "Declaration sheet", "Accept the order"); outlined buttons (History,
Messages, Request a document, "Open" on the broker's desk, "Decline it", "Add an invoice", "Add it to the list",
"Upload renewed", "Create my account"); accent words ("What happens", "Show the 9 checks", "Let it send them", "In
bulk, on a chartered vessel?", "Update", "Change"); and words in the body or muted colour with an icon or none at all
("Change dates", "Correct the details", "Close this file", "End" on the broker's appointment, "Remove" a teammate,
"Record the exemption" in a colour that doesn't exist, SCR-001). Destructive acts are sometimes the faintest control on
the screen ("End", "Remove", "Close this file"), and one ends a broker's appointment in a single press (SCR-013).

Proposed rule:
1. **Stays a button (filled):** the screen's one primary act, the lead's, and only it. One per screen (SCR-009).
2. **Stays a button (outlined or filled inside its dialog):** every act that signs, pays, files, presents to a bank,
   releases, accepts or refuses an order or an appointment, cancels or closes a file, ends an appointment, removes a
   person or a company, or deletes; such an act opens a dialog that names what it does and to whom, and is confirmed
   there (signed where the act table says so). On the screen, its opener may be a word; the act itself is the dialog's
   button.
3. **Becomes a clickable word:** everything secondary and reversible: opening and viewing (Open, View, History,
   Messages, What happens, Show the checks), corrections and changes (Change dates, Correct the details, Update,
   Change), adding to a list (Add it to the list, Add an invoice, Another supplier's invoice, Add a person), help
   ("What is CFR?"), and the alternative to the primary act in the same sentence ("Accept the order, or decline it";
   "Approve, or send it back"), where the alternative opens its own confirming dialog.
4. **How a clickable word looks:** the accent text colour token (`--color-accent-text`, #2b5c9e, 6.72:1 on white,
   5.9:1 on the page), weight 500, no box; underline on hover and on keyboard focus, always underlined inside running
   text so colour is never the only cue (WCAG 1.4.1); a destructive word in `--color-bad` and always underlined; an icon
   only where it adds meaning (lucide, the word's own size). Never body colour, never muted or faint.
5. **How it behaves:** a real `<button type="button">` for an act or a dialog, a real `<a href>` for a place; a target
   of 44 x 44 px on touch (padding or a pseudo-element, without moving the text) and at least 24 x 24 px everywhere
   (WCAG 2.5.8); the shared focus ring (with SCR-010's contrast fix); the same in a dialog's footer as in a page.
6. **Arabic form:** the verb in the polite plural imperative the app uses ("افتحوا", "صحّحوا التفاصيل", "اعتمدوا، أو
   أعيدوه"), agreeing with the company where a company is the subject ("تعتمد الشركة"); in a sentence, the word keeps
   its place in the right-to-left order with a comma "،"; icons that point (chevrons, arrows) mirror.
7. **What would change:** every control listed with "make a word" or "review" in `matrices/M11-controls.csv` (column
   `proposed`), about 40 distinct labels: the broker desk's four "Open" buttons, History and Messages in every file
   header, "Decline it" (supplier), "Add an invoice", "Another supplier's invoice", "Add it to the list", "Upload
   renewed", "Request a document" (opens a dialog), "Send a reminder", "Create my account"; and the other way, "End"
   (broker appointment), "Remove" (teammate), "Close this file" keep a word as opener but must open a confirming
   dialog with a button (the first doesn't, SCR-013).

Decide: the rule as written, or a variant; whether History and Messages leave the header as words.

### D2 A second type family for references

File numbers, invoice numbers, HS codes and fingerprints are set in JetBrains Mono (2,477 text runs on the views);
CLAUDE.md says "one sans family (Inter; IBM Plex Sans Arabic for Arabic)". Keep mono for references (it aligns digits)
or use Inter's tabular figures (`font-variant-numeric: tabular-nums`)?

### D3 The PDFs' fonts and language (ADR 0020 against Arabic-first)

ADR 0020 accepted "names are in English" by drawing PDFs in the standard fonts. M11 asks for embedded fonts and
shaped Arabic (SCR-003). Decide: bilingual PDFs with embedded Inter and IBM Plex Sans Arabic (and which language
leads), or English-only PDFs with embedded fonts.

### D4 Date fields

Date fields are the browser's own (`type="date"`): a browser set to US English shows 12/04/2026 for 4 December, where
every other screen says "4 Dec 2026" (`shots/dlg_importer_en1360_trade_shipment_id_SF-26-0418_Change-dates_0.png`).
Keep the native field, or a field that shows the day and month the way Sila writes them?

### D5 Step bars

Files show a four-part bar (Opened, Shipped, Arrives, Declaration) and the wizard a five-part one. CLAUDE.md forbids
"progress dots". These carry labels and dates, so they read as a step indicator, not decoration; confirm they stay.

## Questions for a native Arabic reader

1. "Look closely" and "Worth a check" are "يستحق التدقيق" and "يستحق التحقق" on customs' screens: are these two
   distinct enough for an officer scanning a list (`shots/customs_ar390_customs_pack_id_SF-26-0416.png`)?
2. The admin's screening screen uses the singular imperative ("افحص مجدداً", "احتسبه خطراً") where the rest of Sila
   uses the polite plural ("افحصوا"). Which is right for Sila's own staff?
3. The broker desk's count "قيد التخليص" for approved declarations (SCR-005): what does a Kuwaiti broker call a
   declaration approved in the office and not yet lodged in MicroClear?
4. Avatar initials: "فا" for فاطمة المطوع, "خا" for خالد المرقاب (first two letters of the first name). Would "ف م"
   be the expected form?
5. The language menu reads "عربي" on a phone and "العربية" on a desktop: one form?
6. The new e-mail footer "هذا الرابط لـنينغبو إيفربرايت" joins لـ to a foreign name: acceptable, or "هذا الرابط موجّه
   إلى ..."?

## To verify (suspected, not proved twice)

1. The public home page at 390 px shows about 3,000 px of empty space between the hero and the footer in a full-page
   capture (`shots/public_ar390_home.png`); likely sections that appear on scroll (`rise` animation), so a reader who
   scrolls sees them. Check by scrolling on a real phone and with reduced motion on.
2. The declaration sheet (`/broker/declaration/?id=SF-26-0398`, clerk) has 7 links with no accessible name (158 x 18
   px) in the "Or attach each document on its own" list.
3. SF-26-0398 (air): the declaration sheet and the package leave "Airport of arrival, Box 20" empty ("—") while the
   customs post is Kuwait International Airport (for DOC/M7).
4. The shipping line (Pearl Gulf) sees the importer's payment terms ("Advance payment") and the whole step list on
   SF-26-0377: need-to-know for a carrier? (for SEC/M10).
5. The new-shipment wizard accepts the importer's own name and e-mail ("Gulf Horizon Trading",
   fatima@gulfhorizon.com.kw) and a Cyrillic look-alike address ("ехроrt@everbright-light.cn") as a new supplier: Continue
   is enabled (`data/abuse.log`). The probe could not finish the wizard (the mode step), so whether opening the file
   refuses them is not known.
6. A commercial invoice dated 31 Dec 2099 or 1 Jan 1900 is taken by the entry form without a word before sending; the
   probe could not send (number empty). Check whether sending refuses it.
7. "Accept the order" (supplier) and "Checked with the issuer" (Sila staff) act at once on one press, without a dialog
   (`data/direct.log`, `data/abuse.log`); under D1 they would open a confirming dialog. Not a defect until the rule is
   decided.
8. Dates across midnight in Kuwait time were not run: every probe ran with the browser in UTC, and history times read
   "(UTC)". Run one file with the browser in Asia/Kuwait and an event between 21:00 and 24:00 UTC.
9. The public verify page and the shipments search gave no readable result to the probe (`data/misc.log`); check by
   hand that a document number and an Arabic-digit number are found.
10. Safari and Firefox were not available on this machine: only Chromium was run.
