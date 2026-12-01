# Consolidation roadmap (29 November 2026)

The owner, 29 November: every window and every text is produced by formula, consolidated and fed by the file's real data;
no variability brought back. Core first, the agencies last.

"By formula" means: what a party sees, is told or is e-mailed comes from one table and one catalogue, read from the file:
the act table (`workflow/acts.ts`) for who acts and when, its words (`workflow/act-words.ts`) for what is said, the
message catalogue (`msg-catalogue.ts`) for every sentence, the fact functions (money.ts, bills.ts, bank.ts, stage.ts)
for every state read, the page models for every window. A command changes the file; it says nothing of its own.

## Where it stands (30 November, on 929ba22)

| What | Done | Left (core) | Left (agencies) | Measured by |
|---|---|---|---|---|
| Acts on the table | 77 of 77 | 0 | 0 | `workflow/acts.ts` |
| A party's lead and step list from the table | all | 0 | 0 | the hand-written lead deleted (batch EE) |
| Notices from the table | all: the act table, and the event table (30 November); `notify` called only by the two tables and its own hold | 19 fallbacks on the event table, tagged to their act: the command's words where the act table told that company nothing of the file (the act probe; 26 deleted that it always covered, 3 folded into their rows) | (agencies tell nothing in the preview) | check-wording.mjs (4 calls: the tables' own); the act probe over every walk |
| Sentences from the catalogue | every sentence | 15: law.ts 13 (the law table's names, built while the rule tables load, before the message module exists: catalog.ts imports them, so they can't be catalogue messages, tried 1 December), the tariff heading and a diligence label (values joined, not sentences); seed.ts 7 (demo data) | 1: an agency's name in full with its initials (desk.ts called, a name, not a sentence) | check-wording.mjs (since 30 November every b( or tx( call with a template anywhere in its arguments) |
| History lines from the catalogue | all | 0 (the seed's demo lines in their commands' words, 30 November) | 0 | check-wording.mjs (addEvent with words of its own) |
| State read only in fact functions | all | 0 | 0 | check-reads.mjs |
| Facts read by formula | all but one | 0 | 1 first-picked: an agency's plan starts on its only path where it has one (agency.tsx) | check-facts.mjs |
| Transport places named by formula | the carriage, the sheet's labels, the agents (mode-words.ts) | 32 texts that belong to one mode by what they are: the Incoterms' and the sea and air documents' definitions, the shipping agent, an air file's steps, the law quoted, demo data | | check-wording.mjs |
| Windows drawn from their page models | every page | 0 | 0 | the walks read each model |
| Screens with text of their own | 0 | 0 | 0 | check-wording.mjs |
| Sentences said twice in values of different forms | 0 (54 messages folded or deleted, 30 November) | 0 | 0 | msg-catalogue.test.ts (the fold list is empty) |
| Messages moved as written (their values words made in code) | 1,266 typed (and counts, days, document types typed in others) | 307 | | check-wording.mjs (`moved: true`); the 83 values still made in code held by check-values.mjs (2 of them amounts formatted by hand, the proforma's amount said apart from its currency: since 1 December the `money` kind formats an amount, by its currency or the home one, 26 so far), and since 1 December 49 checklist rows named by copying their label (the `row` kind names a row by its key, read from the file: 23 messages so far, the declaration procedure's all; a row removed before its line is written, an exemption's, or a notice held until the command ends, keeps its label) (only shrinking) |
| Refusals and flags from the catalogue (need, blocker, flag) | 77 (1 December): the declaration procedure's and the commands' refusals, said by `needSaid`/`flagSaid` and the procedure's `holds`/`notes` | 19 composed by hand, all files (actions.ts 3, law.ts 13, desk.ts, diligence.ts, library-page.ts 1 each) | | check-wording.mjs (since 1 December the rule reads need(, blocker( and flag( too: 80 hid there) |
| A company not named yet said by its part | 38 names with a fallback read `or`: a message of the catalogue's parts (part.supplier, part.yourBank, ...) | conditional fallbacks (the reader's "your bank" or the importer's), 12 files | | msg.ts (org `or`) |
| A document named once, by the library | the bill (billOn), the bank's request (requestName), the transport document where the consignee is said, the release, gate pass and food release steps, the eBL's labels, the broker appointment's signing title (30 November) | 2 names the library gives two documents (owner's decision) | | ui-words.test.ts (D493), msg-catalogue.test.ts |

Of the commands' own notices, the largest families: the bank's acts outside the table (bankAct 8), the file closed (6),
the reminders (remindDue 5), the rules applied (3), documents added, sent back and corrected (addInvoice, returnItem,
correctDetails, submitDocument: 12), the company registered, verified, suspended or screened (9), the guarantees (4),
the broker's appointment, its end and its answers (10), the order changes (3), the credit's and the collection's answers
(5), the eBL's surrender and amendment (4), and one each in 60 more commands.

## The commands' fallbacks that still fire (probe of 1 December, every quick walk, on 3989a8a)

A command's notice of an act told from its row is held back and sent only where the table told that company nothing of
the file (`notify`'s hold, flushed after the command). Logged where it is sent, over every walk: 2,245 sends, 59 kinds,
41 acts. Each family moves onto its act row (the act's recipients and its words) and is proved by the walk record.

| Family | Acts | Command | Heard by | Sends |
|---|---|---|---|---|
| A document submitted or corrected, its act done already | send.* (13 document types) | submitDocument | the importer | ~650 |
| A presentation completed | set.present | submitDocument, issueBl, setCollectionTerms, recordBankAct, answerCollection | the bank, the importer | ~600 |
| The credit advised | credit.advise | sendAdvice | the importer | 400 |
| The collection honoured | importer.honour | honourCollection | the bank | 192 |
| The bank's acts recorded | credit.examine, credit.return, draft.record, documents.release, proceeds.remit, collection.unpaid, goods.instruct, unpaid.instruct, collection.present | recordBankAct, instructBankOnGoods, instructCollection, sendAdvice | the bank, the importer | ~180 |
| The collecting bank named | collection.bank | nameBank | the bank, the importer | 168 |
| Smaller | cancel.record, cancel.send, set.receive, order.accept, ebl.pass, goods.release, originals.receive, bl.issue, broker.accept, amendment.answer | their commands | | 79 |

## The order of work

Each phase moves one family at a time and is proved the same way: every walk's notices, e-mails, history and leads at
every step recorded before and after (`probe/record.sh`, extended to history and leads in phase 1), zero differences but
those named on purpose; `scripts/check.sh`; the release run. A guard ratchets each count so it never rises again.

1. **The record covers everything a party reads.** Extend the walk record from notices and e-mails to the history line,
   each party's lead and step list, and the windows' blocks (the page models' output). Without it a phase can't prove it
   changed nothing. Core, about a day.
2. **Every notice from the table (core).** The 158 commands' own notices, family by family, in the order above:
   - an exception that is an act not yet on the table (a document sent back, corrected or re-sent, an order change, a
     credit or collection answered, a guarantee, the eBL's surrender and amendment, the broker's appointment) becomes a
     row, or an event on its row, with its words in act-words.ts;
   - what is not an act on a file (a company registered, verified, suspended, screened; a reminder; the rules applied)
     goes to one event table beside the acts, keyed by the event, with its words and its readers;
   - then the commands' fallback words are deleted, family by family, once the record shows the table tells every case.
   End: `notify` is called only by the act table and the event table; a guard refuses a notice call anywhere else.
   Where it stands (30 November): reached. Every command's own notice is an event on the event table; the fallbacks
   the act probe found the act table always covered are deleted (26); 22 remain, each sent only where its act's row
   told that company nothing. Folded since: the applicant's answer to a refusal, the seller's bank on a presentation
   through it, the supplier told its Murabaha order stands (each a reader the row lacked); and a silent act no longer
   takes a company's one notice from a worded act of the same change. Left, by what the probe shows: the bank's advice
   under a credit and the goods instruction always fall back in the walks though their rows have words (to trace walk
   by walk), the collection sent to a bank that is itself the actor (the table never tells the actor), and the rest
   sometimes (a corrected document after its act is done, a bank's act to a party the row doesn't name).
   Traced (30 November): the bank's advice under a credit falls back because the importer's next step (importer.honour)
   opens with it, an act the command opens with its own words; those words are the same formula as the act table's
   (bank-words.ts adviceNoticeWords), told through the event table, so no text varies. Moving it would change only which
   table sends it.
3. **Every history line from the catalogue (core).** The 42 history lines with hand-written words become messages; then
   each act's history line comes from its row's done form (who, the act, its reference), as its notice does. End: a
   guard refuses `addEvent` with words of its own.
   30 November: reached. The last nine, the seed's demo lines, read as their commands write them (askDocument, sendDocs,
   shareOpened, planAgency, markAgencyChecked, transferEbl, answerSurrender, submitDocument), and the seed keeps each
   line's readers as it re-sorts the history (a bank's or the government side's line had read on every party's file).
   The wording guard holds history lines with words of their own at 0. Each act's history line is the command's message
   for it; the act table's done forms say the same act to the parties in their own words.
4. **Every sentence from the catalogue (core).** The 475 composed by hand, file by file by reach: actions.ts 60,
   engine.ts 31, bank-words.ts 25, file-words.ts 19, link-words.ts 19, bills.ts 15, request-message.ts 14, filing.ts 13,
   law.ts 12, then the rest (seed.ts's 13 are demo data, last). Each one a message with typed values, the same in both
   languages (the catalogue test). The wording guard's ratchet reaches 0.
5. **Facts and places by formula (core).** The 4 first-picked and 4 hand-money reads to their fact functions; the 50
   transport-place texts to the place formula (mode, post, carriage). Both guards reach 0.
   30 November: the hand-money and first-picked reads are done but one (an agency's plan starts on its only path, which
   is the agencies'). mode-words.ts says how the goods travel (carriageName), the declaration sheet's craft and loading
   labels, and the forwarder's agent under its house bill. The 32 texts left belong to one mode by what they are: the
   Incoterms' definitions, the sea and air delivery orders and arrival notices, the shipping agent's role, an air file's
   steps (process.ts, keyed by mode), the law quoted, and demo data. A text a file of another mode could read is not
   among them; the guard holds the count so it never rises.
6. **The document order from the table (core).** `process.ts` stepsOf still orders the documents; the table's step list
   (`stepsNow`) takes it over, and stepsOf's states go (PROCESS-MODEL.md step 5, the last of it).
   30 November: process.ts no longer works out where a step stands or who does it: stepsOf takes each step's state from
   the table (required) and only dates and orders the steps; who does a step is the table's (stepsFromActs), keeping two
   rules the old list held (the credit is never the supplier's for its proforma; before the agent is named the arrival is
   the agent's). One rule places a document in its step (process.ts stepOfRow), for the table's acts and the steps' days,
   with the multimodal entry declaration in the carriage. The tests read the table's step list, as the screens do (16
   files); a test that read steps for a party that never sees them reads the screen (guideSteps). The walk record holds
   each step's order, day and documents (`order`, `dates`, `rows`). Left: nothing of the documents' order outside the
   table; stepsOf is the days and the trade's order of the table's steps.
7. **The agencies, last.** The 60 sentences in agency.ts, agency-words.ts, conformity.ts and desk.ts to the catalogue;
   each desk's window by its page model with the goods it releases (`agency.ts` goodsFor, done); in the preview, the
   desk's subtitle says when it gets a file as the preview gives it (once customs has it), not as agencies on Sila would.
   Their notices go on the table once agencies act on Sila.
   30 November: the sentences are messages, all but an agency's name in full with its initials (desk.ts called, one
   formatter where there were two): the food and industry authorities' document checks and their reasons for a plan, the
   conformity proofs (a certificate named as the file names it, with its number), each authority's ban, measure and how
   it decides in its own system, the desk's places, status lines and requests. Left: the notices, once agencies act.

8. **Every message's values typed.** A message moved into the catalogue as code wrote it (`moved: true`) still takes
   its values as words made in code: a company's name where the company itself would say "you" to its own reader and
   its part in Arabic, a day already formatted, a count as text. Each value becomes its kind (org, date, n, docType)
   at every call, and the flag goes once nothing in the message is made in code. 30 November: 364 typed (27 company values, 5
   days, 2 counts, 4 names in one language; 341 whose values were typed already). Kept as words on purpose: a
   company suspended or removed (a party's view leaves it out, so it would read "—"), an authority whose Arabic verb
   agrees with its name, a circular's issuing body (no company on Sila). Later on 30 November: 121 more (the importer's
   waiting lines, 102 company names on screens and in leads, the bill and the transport document as their document
   types); names with a fallback of their own ("the supplier" where none is named yet) stay words, as the company kind
   reads "—" there. Left: 1,088; the rest text whose making the review can't see from the call. Then: the events
   carry the company, not its name (25 events); a company not named yet reads as its part, from the catalogue (the
   company value's `or`); and the converter, looking back to each function's start and at every message, typed 91
   more, the unflagged messages included. Kept as words: two Arabic lines whose verb comes before the name
   (requests.brokerAnsweredWords.1, act.transferEbl.4) and the unsharing notice to customs (it names no file, so the
   company's part could not be read). Left: 1,016. Then counts typed as counts (54 values), days as days (6), the
   bank's request and four other documents as their document types: 1,002 left.
   Late on 30 November, the owner's word ("maybe an agent?"): four groups of messages typed side by side, then merged;
   companies with their part as fallback, banks as `{org, or}`, references as the message's own select, words chosen in
   code as keys: 483 left. What stays and why, by kind: a company's name passed as text by a screen component; a
   fallback that reads other than "—" (the arranger rows, "its issuer"); an Arabic verb before the company; words still
   made in code (instructionWhat, originalsWhat, the mode words, the shipping agent's part); a value of two kinds at
   one call. Each needs a message or a kind of its own, not a patch.
   1 December: the shipping agent by its part from one catalogue entry (part.agent; the forwarder's agent's place
   words stay in mode-words.ts), the eBL's parties, the originals' courier and contents, the arrival-moved notice's
   kind and days, the presentation's words, the answer titles, the checklist's arranger and awaited broker
   (part.clearanceArranger), the declaration's bank lines and approval blockers (part.sender): 483 -> 382; values made
   in code 346 -> 240. Each batch proved by a walk record: zero differences but the unseen "Presented to —" words gone.
   Then the documents named by their type on the file (the certificate, the bill a straight or endorsed original is
   handed in for, the set's footer), the broker's ask and the set's lines as companies, a document's issuer
   (part.itsIssuer), the register names written in their sentences (LEI, VIES, SHA-256, UN Comtrade: kept in Latin in the
   Arabic as the trade writes them), the agency rules' importer and supplier, the asker of customs' and the agencies'
   questions, and a person with a part where none is named (the person kind's `or`): 376 left; values 190.
9. **A document named once.** A name written beside the library's drifts: the road consignment note read "إشعار الشحن"
   (the shipping advice's Arabic) where the consignee was said, the gate pass "تصريح الخروج" on the file's last steps,
   the eBL "سند الشحن" (the paper bill's) on five labels. billOn() and requestName() wrote again the names docOn()
   gives; both now read it (a probe over the core tests changed no name). The library gave "تقرير الفحص" to both KUCAS's
   inspection report and Sila's check report, and "Request for payment" to both the seller's payment request and the
   bank's request; settled by practice (the official name stays with the official document): Sila's check report reads
   "تقرير فحص صلة", the seller's request "Payment request". A test now refuses one name, in either language, for two
   documents.
## Found by the manual run of 29 November (agency desks in preview)

Fixed in batch FF: a file didn't open from an agency's list ("Not sent to you"); an agency's file named another body's
goods; PAFN's halal date rule flagged every compliant meat file (Art. 54.6 read against Art. 23); "Missing:" over
grounds to detain that weren't missing. Open:
- the desk's subtitle in the preview ("gets the file when the goods ship ... at the latest 5 days before arrival") says
  the rule for agencies on Sila; in the preview a desk has a file once customs has it (phase 7);
- a document's badge on the desk's Documents tab reads "Checked" (Sila's trade check) beside a ground to detain on the
  same certificate in the Review tab (phase 7: one status per document per screen);
- live animals of GCC origin: the GCC veterinary quarantine law (Art. 5) asks the veterinary health certificate and the
  master's report of consignments from outside the member states only, as the rules have it; practice for intra-GCC
  livestock to be confirmed with PAAF before any change (research).
