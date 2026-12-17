# What produces the defects

The runs found 229 defects (N1 to N229, `RUNS-2026-12.md`). Each was mended where it showed, with a test of that one
case, so the mechanism that made it made the next one. This file sorts them by that mechanism. A mechanism is closed
when its formula takes the fact it was missing and a check on every party's screen at every step of every walk
(`server/test/journeys.test.ts`, `screens`) fails on the whole class, shown to fail on the old code.

| # | Mechanism | Defects it made | Formula fix | Check on every walk screen |
|---|---|---|---|---|
| G1 | Journey words keyed by the mode alone, not the kind of carriage: a chartered bulk vessel got the liner's words (line, booking, cut-off, containers) | N72, N73, N80, N81, N84, N221, N224, and the bulk messages written one by one | `modeTerms` takes the file; `Carriage` = sea, bulk, air, land | `OTHER_MODES_WORDS` by carriage |
| G2 | Names with no Arabic, set in Latin letters on Arabic screens | N20, N59, N69, N86, N94, N206 | Every place and company carries its Arabic name | Any Latin word on an Arabic screen that is no code, reference or figure fails |
| G3 | Goods named in sentences from the typed description, with its batch, dates and grade | N20, N30, N139, N150, N164, N194, N204, N218 | One goods-name function, the only goods value a message takes | No batch, no date inside a goods name |
| G4 | One fact computed in several places, each a little differently | Dues: N5, N112, N125, N166, N180 to N183, N186, N193. Steps: N217. Status and counts: N11, N13, N85, N103, N108, N172, N187, N189, N205, N207. Who acts and who issued: N7, N17, N56, N79, N90, N201, N223 | One function per fact; the copies removed | Every finished step dated; a status once per screen; one count per thing; a due day equals the due function's |
| G5 | Reader confidence set per rule, so a guess by position could read as sure | N26, N62, N65, N71, N100, N101, N109, N151, N152, N161, N174, N212, N216 | Sure only from the field's own label, its shape, and for amounts the total that agrees | The reference document set: every run's PDFs with their right values; a sure wrong value fails |
| G6 | The reader meets a wording no rule had | About 60 (boxes left empty for the sender) | Label words per field as data | Reading rate on the reference set: a figure, not a defect |
| G7 | A sentence made without a fact it depends on (the bill's kind, who reads it, how the originals travel) | N8, N35, N66, N68, N76, N104, N106, N110, N115, N121, N173, N198, N228 | Words take the file, not loose values | The existing text checks, run by carriage and bill kind |
| G8 | A check scoped to every line, not the lines its document covers | N156, N157, N160, N191 | Checks take the lines a document covers | |
| G9 | A guard on a helper the screen does not call | N165/N178, N201, N64 | Guards run on the screen model, not the helper | |

Progress is kept below as each closes.

## Progress
- **G1 closed (15 December).** `mode-words.ts` keys every journey word by `Carriage` (sea, bulk, air, land); every
  journey-word function takes the file, not its mode; the line's door delivery is offered only on a liner file. The walks
  check every screen against `OTHER_MODES_WORDS` by carriage (a change line "A → B" names both); the wording lint caps
  the liner's words (booking, cut-off, containers, shipping line) in the core. Shown to bite: `generators.test.ts`, and the
  walks found the forwarder's "Decline the booking" on bulk before the fix.
- **G2 closed.** The walks check every Arabic screen for a name Sila holds in Arabic (its companies, the countries, the
  posts, the file's places, the goods by tariff) said in Latin as a run of its own. Delivery terms are said through
  `termsWords` only (the wording lint refuses a raw `incoterm` value): it found "CIP Kuwait" on the credit request and
  "FOB Shuwaikh" in a corrected invoice's change line.
- **G3 closed.** A message names goods with the `goods` value (`msg.ts`): the tariff's words, a document's item by its
  place on it. The wording lint refuses a line's typed description in a sentence.
- **G4, step days.** The walks check every finished step has its day.
- **Message values typed (17 December).** A message takes each value as the thing itself, so the one formatter
  says it one way: a document's name ({ name } for a line that outlives its row, read as `row` reads it), a company
  ({ org }, with its part where it has no name), a day against today ({ when }: "today", "in 3 days"), an amount
  ({ money }), another sentence ({ msg }). Values made in code (check-values.mjs) 130 to 13; the "{a}: {b}" join used
  for a dozen different lines is a message per meaning. A document's name after a colon keeps its capital where it
  stands as a list's item, never where a clause goes on from it (msg-format.ts), one rule where each line had its own.
- **G5 closed.** The reference set (`server/test/fixtures/reference`, `reader-reference.test.ts`): the 157 documents the
  runs sent, each with the values its sender confirmed. A field the reader marks sure that differs from the document
  fails it; `scripts/check.sh` runs it whenever `server/src/reader` changed. On 15 December: 840 of 1,098 fields read sure
  (77%), none wrong. It found one on the code before: the Brazilian extract's certificate number read sure as its number.
  The rule mended: a number two of the type's labels give differently is held for the sender (r120); an extract is never
  numbered by its certificate's serial.
- **G6** is the reading rate above: a figure the reference set prints, not a defect.
- **G4, due days (closed).** A row's due day comes from one formula, `actions.ts redue`, which also records why
  (`dueFrom`: its milestone, before arrival, the credit's latest shipment date, its last day to present, the day to open
  the credit, the proforma's validity); it runs after every command on every file it changed. The seven copies that
  set the rule's days by hand, and the two that set the credit's and the advance's, are gone or call it; the request
  link says a day by its reason, never by comparing it with others. The wording lint caps where a due day is set.
- **G4, issuer (closed).** Who issued a document is `doc-words.ts issuedByOf` on every screen: the bank's set, the
  document's own page, the broker's filing package, the released-documents card (the last three named the sender, as
  N223 had on the set). The wording lint refuses naming it by hand.
- **G4, a row's status (closed).** Where a document's row stands is `list-page.ts rowBadge`; the screens only draw it.
- **G8 (closed).** Whether a goods line comes under the rules asking a document is `engine.ts lineUnder`: the analysis
  check and the declaration's maker take it (N156, N160); the lint refuses another test of a line against a rule.
- **G1, who carries (closed).** The full walks (every walk, every screen) found the eBL's issuer called "the line" on a
  chartered vessel's file in 16 messages and a document's help sheet. Who carries is a carriage term
  (`mode-words.ts carrier`: the line, the shipowner, the airline, the carrier) every one of them takes.
- **G2, the posts' Arabic (closed).** The full walks found "CIF Doha" in Latin: delivery terms translated Kuwait's places
  from a list kept by hand in `i18n.ts`, which lacked Doha. `catalog.ts termsWords` names them from the posts' own
  Arabic; the bank's set, the declaration sheet and the change line take it, never `termsIn` directly.
- **G7, how a bill is made out (closed).** The endorsement read a bill's own field where `engine.ts madeOutOf` is the one
  answer (a straight eBL read as to order); the lint refuses reading it by hand.
- **The notice catalogue's own formula.** The walks matched each notice against `server/test/spec/messages.json` with the
  file's bill named literally, so an eBL file's notices were missing rows. Every name a file gives its bill is now one
  placeholder on both sides.
- **G1, the agent and the F rules by carriage (closed).** The agent's part (`catalog.ts agentPart`) chose its words by
  mode in the catalogue (by road it read "the shipping agent"), and the FAS and FOB hints said "the ship you book" on a
  chartered vessel. Both take the carriage's own term (`theAgent`, `youBook`); a chartered vessel's sheet shows no
  containers, and its reading invents none.
- **G1, every mode word in one place (closed).** Words by mode were also held in tables and branches beside the
  vocabulary: `MODE` and `MODE_WAY` (catalog), the Incoterms hints' tables, the version line's place names, the desk card's
  "At sea", and the Arabic parts in `parties.ts partAr`, which named a truck's agent "الوكيل الملاحي" and a chartered
  vessel's owner "الخط الملاحي". All are `ModeTerms` fields now (`name`, `way`, `freight`, `transport`, `underway`,
  `handedTo`, `carrierPart`), and `check-facts.mjs mode-words` refuses a table by mode, or a text chosen by the mode,
  anywhere else (one left: `process.ts STEP`'s per-mode step details).
- **A payment no list allowed for (closed).** The API opens a file with no payment stated (the new-file form never
  does). Every order of the trade gated on the payments outside the banks named them by a hand list, and an unstated
  payment matched none: the eBL was issued to the seller and no step on any party told it to pass it on, while
  `titleNext` (by `throughBanks`) sent it straight to the buyer. One list (`types.ts OUTSIDE_BANKS`) replaces the five
  hand lists, and `workflow/flows.ts holds` takes an unstated payment as outside the banks for what holds for all of them.
  The deals' walks open one such file by every carriage (shown to fail on the old rule). The walks' focus now refuses a
  choice the walks don't know, where it had completed `"pay": "oa"` into a file with no payment unnoticed.
- **A status's tone, one formula (closed).** A badge's colour was picked where it was drawn: a risk "low" was green on the
  diligence card and grey on customs' list and the agency's line; a broker's appointment "requested" amber on the
  partners page and grey on the client's; a check that only warns read "Differs from the invoice" in red. Every tone comes
  from `tones.ts` (or a status table that holds its tone, `CHECK_STATE`), and `check-facts.mjs badge-tones` refuses a tone
  chosen on the spot, on a screen or in a page model.
- **G4, what a party owes now (closed).** A wait's title and its body counted a company's owed documents two ways (run
  C19b, N231): one set, `act-words.ts owedNow`.
- **G4, a due day's words by its reason (closed).** The day was set by one formula with its reason (`redue`, `dueFrom`),
  but only the links said it by that reason; the leads and the document sheets said "by" the credit's latest shipment
  date as a day to send the bill (N232). `engine.ts shippedByWords` says it wherever a row's day is said, and the walks
  check every screen for a document named "by" that day.
- **One document type, one financing (closed for the amount's prompt and the importer's act).** The bank's request, trust
  receipt and Murabaha contract share a type; what named them followed the file's financing in some places and not
  others (N233, N234). The prompt and the act's words in every form take it now.
- **A reference Sila makes reads as the trade's (closed).** The presentation's reference carried a random token (N235):
  the file's own reference, numbered in order; the walks refuse a reference with a random token on any screen.
  The broker appointment's reference was the server's 16-character identifier (N251): one formula, mandateId, makes it
  read as a deed's number; a test with the server's identifiers pins its shape, and the walks refuse a bare long token.
- **Screens deciding facts the core holds (ratcheted).** Who issues a document (N236) and today's date (N237) were read on
  screens; both come from the core now, and check-facts counts the screen reads of a row's owner and of the device's clock,
  which may only fall.
- **An Arabic pronoun for a document (closed).** A message given a document named it in Arabic and pointed back to it
  with a feminine pronoun ("حين يصدرها الناقل") while "سند الشحن" is masculine (N240). A message that may be given
  either gender chooses by the value's own (`{doc, select, f {…} other {…}}`); msg-catalogue.test checks every pronoun
  after a document value, against the one document a message is always given where it is listed.
- **Who issues a document, said by the same formula that names it (closed for the booking lead).** The forwarder's lead
  said "once the carrier issues it" while the file named the forwarder's agent from its own house bill (N239): both
  words come from `houseBillExpected` now.
- **A lead that states a fact the core decides (closed for "all the documents are in").** The broker's wait on the
  delivery order said every other document was in, read off the act's one wait, while the freight invoice was still to
  come (N242). The lead takes engine.ts preparable, and the walks check the claim against it on every screen.
- **A pronoun whose antecedent the sentence doesn't hold (closed for the endorsement).** "Signed by it" pointed at the
  importer from a message composed into another, but read as the endorser named right before it (N243). The endorsement
  names the importer by its part instead; the walks refuse "endorsed by … and signed by it" and "endorsed by … to it".
- **A button disabled for a reason the screen doesn't say (closed).** The eBL issue button waited for the on-board day
  with nothing under it (N245), and 151 controls did the same. A button that waits is `Btn` (components/ui.tsx) with
  `wait`: the fields still needed by their own labels (ui-words.ts needOf, stillNeededWords), or a rule's own sentence
  (the bill's missing fields from engine.ts blMissing, the codes' block from filing.ts codesBlockedWhy, the wizard's
  steps from wizard-page.ts). A box's own send button (a message, a reply, a search) uses `ask`: it says what it waits
  for when pressed. Busy is `busy`; a control that can't be used by this person isn't drawn as one (a rule's switch,
  a permission they don't hold, a tariff line already added). check-facts.mjs silent-disabled counts every `disabled=`
  left without words (busy, read-only, a preview, a pager's end and a step not reached need none): it is 0.
- **Two acts for one step, words on one of them (closed for the release).** The documents' release and, with an eBL,
  its endorsement are the same step; only the first had the words of the importer's payment (N246). Both take one
  function; the walks check the eBL's.
- **G1, a rule's words where the carriage decides them (closed for the collection).** The booking leads chose the
  collection's words by the rule alone (EXW), while by road FCA hands the goods over the same way (N248). The carriage's
  own fact (`mode-words.ts collectsAtPremises`) decides with the rule; the walks' land words take "cut-off".
- **A fact a view carries, read past by a formula built before it (closed for the release).** Every party's view
  carries the release as a bare fact (view.ts), but the journey's word and the outside parties' lead were written when
  it didn't, and still said "Arrived" and "the file stays open" (N252). The journey's word for a released file is one
  constant (`desk-card.ts RELEASED`, used by whereNow and the link page); plan.ts leaves the act table's own done line
  to a released file; the walks refuse "the file stays open" once released.
- **A lead offering an act the act's own rule refuses (closed for the lapsed broker licence).** The broker's lead said
  "Approve the customs declaration" while procedure.ts held the approval on its run-out licence (N256). The lead reads
  policy.ts licenceLapsed, the fact the refusal reads. Open class: every "do" lead against its act's blockers.
- **One rule kept twice (closed for a time said once and for a party's own word).** saysWhen was honoured by one of
  the two formulas that add a time (N255); OWN_ONLY was known to the hand-over rule and not to the issuer's (N254).
  Each second formula reads the first one's rule now.
- **A view without a fact, read by a formula that defaults (closed for the eBL's endorsement).** The carrier's view drops
  the collection's terms, and eblOrderHint fell to D/P's wording (N260). A formula whose input a view may lack says what
  that reader can know; one message keyed by the moment, "unknown" among them.
- **Two lists of one thing (closed for the collecting bank's steps).** The page model and the screen each decided which
  steps a collection has (N261); the screen draws the model's now, and the steps' words alone decide whether the draft
  step exists.
- **A state's words written for one way into it (closed for the bank's closed file and the consignee warning).** The
  closed page for a bank said only why a lapsed space closes ("the importer can send you the file again"), and the
  bank whose collection ended read it too (N267); the consignee warning was settled by nothing, so it stayed open after
  the seller was paid (N266). A closing state's words take every way into it: link-words.ts bankPartDone for a part
  ended, procedure.ts openNow for a risk the payment ends.
- **One fact read two ways (closed for the broker's licence and for a collection set still the seller's).** The act
  table's "broker:licensed" and the sheet's refusal read the licence differently, a person's against the company's (N270);
  the declaration card read the holds as the reader met them, not as the signer would (N271); a collection's set locked
  its documents as the bank's although the bank had none of them yet (N268). Each now reads one function:
  policy.ts licenceLapsed, the card's signer, money.ts unsentCollectionSet.
- **A fact carried in a document with no fields (closed for the repair invoice).** What a claim rests on was asked as an
  untyped document, so nothing read its figure and the duty rested on a typed value no rule checked (N272). A figure
  the duty or a check reads comes from a typed document, read by the reader and confirmed by its sender
  (engine.ts repairAdded).
- **A form rule in a screen (closed for a goods line's value).** entry.tsx recomputed a line's value whatever it held
  (N273); the rule is the core's (doc-fields.ts lineEdited) and is tested there.
- **A value left out of its formula (closed for the duty at stake).** The stake took the tariff's rate while the file
  pays the instructed anti-dumping duty too (N275): engine.ts stakeRate is the rate the file would pay, read by every
  signal and the origin claim.
- **A field the form asks that the reader never reads (closed for the certificate's form).** The form defaulted to the
  general certificate for a GCC one (N276); the row reads it (doc-fields.ts `read: "form"`, rules.ts).
- **A version kept by hand (closed for the reader).** Readings are kept per reader version, and the number wasn't raised
  by three rule changes, so a file read before kept its old reading (N277). The version is the sources' fingerprint
  (server/scripts/reader-sources.mjs), tested to follow every change to them.
- **Lines matched by place whatever they are (closed for other goods).** The last line left on each side, or lines in
  the same position, were paired although their codes and goods differed (N278); engine.ts otherGoods stops it, and a
  document added beyond the checklist is compared by the same function as one on it (goodsDiffs).
- **A field read only under its label (closed for the seller's bank).** Bank details written in a payment term's words
  were never read (N279); codes that prove themselves (IBAN, BIC) are read wherever printed, a name beside them for the
  sender to confirm.
- **One fact said two ways (closed for a document sent back).** The owed list and the correction line both named the
  returned invoice (N280); the owed list takes only what is still to send.
- **An earlier paper's value carried onto a new one as stated (closed for a line's origin).** The reading's overlay
  kept what the corrected document doesn't print from the version before, so an invoice without origins was signed as
  stating China (N281). On a document that states origins, one not printed stays blank.
- **An input a formula may be given or not (closed for the duty at stake).** An optional argument let some callers
  figure the stake without the anti-dumping duty (N282). A formula reads what it needs itself; the makers moved into the
  rules core so the rate can.
- **The act table and the rules saying two things (closed for a cancelled file; checked for every act).** An act stayed
  open that its rule refused (N283). On a cancelled file the table opens only acts marked afterCancel, and every walk
  step fails an open act its rule refuses.
- **A removed company still counted as one that acts (closed).** Reachability read membership, not removal (N284); a
  removed company acts on nothing, and its acts wait for the company named in its place.
- **A deferred write built from the form as it stood when it was set off (closed for the place picker and Autofill).**
  The place picker named a typed place 200 ms after the field lost focus, with the form as it stood at the blur, so a
  port and a consignee picked inside those 200 ms were written back over (N285, release run 468). Autofill did the same
  over its reading's wait. A handler that writes later reads the form as it stands then (a ref kept current), pinned in
  ebl-account-card.test.ts. The other writes after an await are uploads, which set the form before it is shown.
- **A formula only a screen calls (closed by tests on each).** Release run 468's coverage fell where the batch moved a
  caller away (testsOwed reads the agency's plan, so the desks' standing is read by the desk's page alone) or added
  formulas only screens call (rowBadge, openByIssuer, the many-seats page). Each is tested on its own
  (screen-formulas.test.ts, page-draw.test.ts), so the core lane reaches its branches.
