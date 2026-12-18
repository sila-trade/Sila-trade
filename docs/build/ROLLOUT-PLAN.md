# Rollout plan: one consolidated product, proven in every configuration from every seat

17 December 2026. The plan from here to a product we can roll out knowing it works: every shipment configuration run
as the importer, as the broker and as every other party, every window checked against what practice says it should
show. Each phase ends with `scripts/check.sh` passed and its commits pushed; the whole ends with CI's release run, Test,
and Production on the owner's word.

This is the working plan: it is followed step by step, top to bottom, and its status table below is updated with
every step's commit. After each phase, its phase check is run and recorded before the next phase starts.

Sources: this repo's guards and walks; the Russian adaptation (`sila-trade/Silatraderussia`, branch `sila-ru`): its
broker-runs-the-client's-file work (commits 5b6be442, 254b0228, 84386e83) and its consolidation roadmap
(`docs/build/CONSOLIDATION.md`, root causes RC-A to RC-F), which found the same kinds of defect we keep finding.

## Status

| Step | State | Commit | Note |
|---|---|---|---|
| 1.1 Record a client | done | b22b64e8 | `recordClient`: name, CR, import licence with its copy and validity, importer code, authorization; refused for a company on Sila |
| 1.2 Open a file for a client | done | b22b64e8 | `opensFor`; the broker is the file's broker, its appointment attached; payer as `billing.ts payerOf` |
| 1.3 A client off Sila | done | b22b64e8 | `opensOn`, `Shipment.clientOff`; no notices to it; only the broker sets its documents to go on by themselves (`setsSending`) |
| 1.4 One fact for who stands for the importer | done | b22b64e8 | `engine.ts importerSeat`, `importerHand`: 190 comparisons moved; ratchet `importer-hand` at 30, to 0 in 2.2 |
| 1.5 The broker's screens | done | b22b64e8 | Record a client (desk), New shipment (client page), `/broker/new/?for=`: wizard with no broker step, payments and bills its client's standing allows |
| 1.6 Walked before it ships | done | b22b64e8 | `broker: opens, alone` walked with all 165 turns; guard `opening-walked.test.ts` (5 opening fields wait for Phase 4: category, freeZone, goods, invoice, others) |
| Phase 1 check | done, Test part waits for the release | 5cd60fd6 | Rig, in the browser: client off Sila recorded (licence copy, authorization on its card); wizard for it offers advance, open account, no commercial value and no eBL, speaks of "your client"; file opened on the broker's desk with the broker as "You". Client on Sila: every payment offered. Found and fixed: wizard words in the buyer's voice, the last step reading a post not chosen yet, documents set to go on to the broker itself, the customs line said to the importer. Server: no notice or e-mail to a client off Sila; the client's bank steps refused to its broker (not_importer). Walks: all 165 turns with both ways; check.sh and the db lane green. Open on Test with the next release |
| 2.1 Who may act, from one table | done | 36a0e5c2 | `web/src/lib/sila/desks.ts COMMAND_DESKS` (114 commands) read by the registry, which writes no list by hand; `server/test/desks.test.ts` fails on one |
| 2.2 One way to tell the importer's side | done | 9ad74b4f | `importer-hand` 30 → 0 and locked (counts the reader's comparisons too); every event to the importer goes to `importerHand`, none to the company acting for it; no direct notify of the importer left; requests already told from the act table (earlier Phase 2 of the notices) |
| 2.3 Kuwait's cast in the walks | done | b4321b3c | Half the walks by a hash of their name run with every company as its people type it (legal forms, quotes, own scripts, people in Arabic, Chinese, Thai, Turkish). Found: a name's stop read as a sentence's end ("Ltd. Rejected"), Arabic names with a joined particle split by their stops, the eUCP line repeating its heading. Every walk with its screens (22,179): 3 failed, fixed in 2.4 part 1: the dishonour notice to the remitting bank missing from the catalogue (URC 522 Art. 26(c)(iii)), the declined agent's Arabic naming its part twice, a company the heading names listed again as "also waiting" |
| 2.4 Every message from the catalogue, typed | part 1 done; part 2 done, 0 left and the flag gone from the catalogue's type; part 3: 1 left (the plan read in English to set which asks show: not words), and a wider count, any Arabic still written in the code: 0, locked | ee9cb593 and the next | Values made in code 13 → 0, locked. Moved messages 273 → 170. New value kinds instead of text: a company off Sila by its name (`org.named`), a document with its number (`docType.number`), a person as owner (`person.owns`), a nested message opening a sentence (`msg.opens`); Arabic "ل" before a value joined in the renderer. Formulas made one: the bank's short-received list (`shortRef`), what a bank act adds (`bankActAlso`), what an instruction asks (`instructionSaid`), where the originals are (`originalsSaid`), what the agent delivers against (`deliveredAgainstSaid`), corrected terms by key (`DetailTerm`, `act.changeField`), references as a choice in the message (no `refIn` in a message). Found: names and labels passed in one language (Arabic screens read English names), "Still needed" joined in English for Arabic. Part 2: the 180 left, the event payloads that still carry rendered words. Part 2 (this commit): a `country` value kind; amounts as money; companies and people by id; moved messages 170 → 153, locked; proved by the walks' record of every notice and e-mail, 43,405 steps, no difference. The 153 left are mostly shared containers ("{company}: {what} · {file}") whose callers convert together, each family proved the same way. Part 2, next commit: 153 → 135. The seller's instructions to the bank (amounts as money, the party named as the seller named it, the drawee by its name on Sila; `goodsInstructionSaid`), the originals sent (what as a list, how as a message), the importer's answer to its bank (said, head and then as messages; what the bank records it as by key), the goods at the bank and their release (the party as a company or as named), a bank account's country, the bank's advice notice (bank and seller by id); file titles of a message (`fileTitled`, 34 notices); the eBL titles into the catalogue. Found by the record and fixed: a notice with no file in its context (the desk's withdrawn file, a deleted file) lost the company's part in Arabic, now said by key; a title rendered as the file was (a decline) keeps its snapshot. Part 3: a new count, words written in sentence code outside the catalogue (a `b(` or `tx(` with words of its own, or `{ en: "…", ar: … }`; label tables and reference data aside), 2,139 at its start, may only fall: the platform's own name once in the catalogue (35 fewer). Next commit: 135 → 102 moved, 2,104 → 2,092 words. New value kinds: a carriage word by key (`term`, 62 places), a post by its code (`post`), a company by its full name where a document gives it (`org.full`), a month (`date.month`), a message as a clause or a noun inside another (`msg.clause`, `msg.noun`). The bank's and the agencies' passes on (who asked, as a company), a credit honoured, the bank to name, financing asked, the seller's bank's part, the US lists, the screening decisions, the brief's month, a ban's kind, the invoice's certificate of origin, a decline's next step, a told-taken title, the duty exemption (its certificate by code), the advice's amounts. Found by the record and fixed: the issuers and the eBL's holder took a company's full name where the short one was said; proved by the record, 43,405 steps, no difference. Next commit: 102 → 81 moved, 2,092 → 1,974 words. One formula each: a bank's act (`bank.act`, read by its reader; a financed presentation said to the importer alone, as the window spec has it), a document on its file (`docNamed`: an agency's or an unknown document by its row; `docAs`, the copy as presented, reads it), a public body (a `body` value kind), a corrected version's changes (the field by key, a day in each language: an Arabic line read "1 Oct 2026"; where the goods are brought in from `mode-words.ts`). By key from the catalogue: the packing list's reason, the due diligence checks and findings, the closing steps, the checks' labels that name no document, a refusing bank's disposal and a document advised short. Found by the record and fixed: a collection against acceptance read "returned to the presenter"; a general certificate of origin named apart from its row on the same screen (the walks' guard). Found by the gate: the financed form said to the seller broke the window spec. Next commit: a line joined by hand in each language (its parts joined with " · " per language, or a template choosing its words by the language) is counted with the words in sentence code (12 left, may only fall); `msg.ts dotted` joins a line once for both. From messages: the bank's set line, who presented a set, the seller's instruction, a bank space's closed day and what it waits on (the `both()` helper is gone), the weights check and its mismatch, the rule's "applies when" line (all 42 rules compared, the same), the due-day line, the travel dates, the beneficiary's bank. A list join for "A and B" / "A، وB" (`each`). Moved 81 → 78 Next commit: words in sentence code 1,986 → 1. Every plain sentence of the core read from the catalogue (`catalogued(id)`, one entry for the same words in both languages; the same English with another Arabic kept apart, listed). A document named in a sentence is a value: two new forms, one of its kind (`a`: "a certificate of origin", "شهادة منشأ") and whose it is (`of`: "its proforma invoice", "فاتورته المبدئية"), so no sentence writes a document's name. Joins by `dottedIn`. Found and fixed: names off the library (the air waybill as "بوليصة", a bill of lading as "بوليصة شحن", the EPA's approval called an import licence, the scheme KUCAS named two ways), a duty request named like the trade's payment request, the agencies' texts losing their bodies spelled out (the test caught it; the catalogue keeps them spelled). Proved by the record of every notice and the gate Next commit: the count of words in sentence code missed helpers that take their words as arguments, so a wider count now reads the code itself: any Arabic string or template in the core outside the label tables, the reference data and the data Sila reads with (country and place names, the tariff's names and search words, legal forms, text patterns). About 900 at its start. The 672 refusals (`need(cond, code, words)`) and the 46 blockers and flags before a step now take their words from the catalogue (`refuse.*`, `block.*`), one entry for the same words; the same refusal said with a singular and a plural address made one (Sila speaks to a company in the plural); a document a refusal names is a value. The declaration sheet's table of how each document is got, each written four times by hand, is one message per row with "you" or "they" (`sheet.gets.*`). 126 left. Moved messages 78 → 49: the arrival notices to customs and the agencies list their documents by name; the act and lead lines take the bank's act, the guarantee, the credit request and the collecting bank as messages, not rendered words (`guaranteeSaid`, `creditRequestSaid`, `collectingBankSaid`, `heldNextSaid`, `doAgainstSaid`, `agencyDecidesSaid`); a company not on Sila named as given takes its name in both languages; the country risks and LEI statuses by key; the draft bill's figures from the catalogue; 16 whose values are data (names, references, terms, lines kept as said) unflagged. Found and fixed: a list of documents after a colon read in lower case (it opens with its capital, as one document does). Proved by the record of every notice and the gate. Arabic written in the code 126 → 0: the last word tables and helpers into the catalogue (the eBL actions, the bill's originals, the operator's checks, the inbox's roles, the tariff's units, the entry fields' names, the company checks waiting, the regulation instruments, the party cards, the item's timing, the draft bill's issuer); one list join for every list a module makes (`msg.ts listed`: the sanctions lists, a regulation's triggers and agencies, a benchmark's years, the origins by line, where each was joined by hand per language: three years read "2023 and 2024, 2025"); the authority to sign as a document value; the public site's two lines from data in its own words file, outside the core.. Moved messages 49 → 0: the rule for each, a message picks words by a value's gender, number or case (then typed) or places the catalogue's own words and data as they are (then said so in its note; the guards above prove no value can be words made in code); the " · " and "{a} {b}" layouts made one (`dotted`, `together`); the bank's pay-by day one message (`payBySaid`: a space was glued on in code before it), and the Murabaha notice's day as a date; who asked for a correction without a space glued on (the screen holds the gap); the broker's ask names the seller by its company. Found and fixed: the owner's note when a collection asks another amount than the invoice (8 November, Y7) had been lost on 29 November with the hand-written lead, its words left unused: it is back on the importer's step, on its bank page and in the seller's wait, from one formula (`askVsInvoiceSaid`), tested on the steps; the history's list of documents sent read with a capital after its colon (D671: it is lower case inside a sentence; only a list that is its line's own value opens with one, `list.noun`). |
| 2.5 Every other count to 0 | done: four at 0; transport places held, by decision | (this commit) | Sentences composed by hand 19 → 0 (legal citations through the catalogue's formatter, as the rules table is built before msg.ts loads; refusals as messages, a refusal's words made only when refused; company papers by type and number, the server keeping the number); notices outside the tables 4 → 0 (the four were the tables' own dispatchers, now named in the guard); first-picked 1 → 0 (the agency plan's starting path from the core, `pathAtStart`); mode words 1 → 0 (the arrival and declaration steps by air and road live with the carriage words). Core texts naming a transport place: 126 → 124. Transport places (124): read one by one, they describe sea-only documents and rules (the bill of lading, sea waybill, delivery order, FAS/FOB/CFR/CIF, containers and seals on the bill's form): a place word belongs there. What any file shows is held by the walks' carriage check on every party's screen at every step (G1: no sea word on an air or road file), and the guard's count can only fall. Decision recorded here (18 December) rather than moving them into mode-words.ts, which would change nothing a reader sees |
| 2.6 Freeze | locked, two counts above 0 | 70ca6379 | Every guard's baseline is locked: a count can only fall, a new case fails `check.sh`. At 0: composed sentences, counts, history lines, notices outside the tables, values made in code, the facts guard's 16 kinds. Above 0: transport places (136, by the decision in 2.5: the refusals and blockers, now in the catalogue, are counted there), words written in sentence code (1); messages moved as written at 0 (2.4 part 2); Arabic written in the code at 0 and locked (2.4 part 3) |
| Phase 2 check | three of four parts pass | (this commit) | A deliberate case of each guard's kind, planted one at a time: 15 kinds over the wording, values, reads, boundary, colours and facts guards, all caught but one, words written straight into an `{ en, ar }` value, now caught too (and its one case in the code given its own messages). The registry has no hand-written desk. Counts: all at 0 but the two in 2.6. CI's release run: with the next release |
| 3 Window spec | part 2 done, every act from practice | 4842ea79 and (this commit) | `server/test/spec/windows.json`, written from Incoterms 2020, UCP 600, URC 522, AAOIFI SS 8 and Kuwait customs. Acts: 42 by the part practice gives each, and when a step can't arise (a credit's acts only under a credit, booking the carriage only under EXW, FCA, FAS and FOB, a delivery order only by sea and air), checked on every party at every step of every walk. Never: six families of words practice keeps from some parties (the import loan, the bank's Murabaha sale to the importer, the importer's financing, customs' findings, the duty, a bank's decision on a credit), checked on the message catalogue (`windows-spec.test.ts`) and on every party's pages at every step. Both checks proved by deliberate regressions (51 and 114 findings). Found and fixed: the seller read the bank's Murabaha contract and the importer's agreement to it while waiting to be paid (its view now marks what it is shown, and a party outside the financing waits on the documents' payment); the eBL's surrender taken by the forwarder that issued a house bill is practice (spec corrected). Part 2: each agency's steps, the lead and buttons per party. Part 2: every act of the table has its part by practice (77 rows; `windows-spec.test.ts` fails on an act without one), the 35 new ones written from UCP 600, URC 522, Hague-Visby and eBL practice. Leads need no table of their own: `leadAct` derives each party's lead from its own open act, and the walks hold the step to it. Found: the approval opened while the sheet held it for a document the importer's seat owes (a client off Sila's freight invoice): the approval now waits on `procedure.ts approvalAwaits`, the one fact the sheet holds on; the sheet tells the broker "you" for what it sends in the client's seat. Phase check (every walk, every screen): four of the new rows named too few parts (the holder of an eBL may be a bank or the buyer; the seller's agent at origin sends its originals; the carrier itself takes a surrender), the financing words matched a bank named "Trade Finance", and customs' page repeated in "signed past" what Sila's signals say: each fixed |
| Phase 3 check | done | (this commit) | Every act of the table has its part by practice and the spec names none the table lacks (`windows-spec.test.ts`: 77 acts). Planted: the purchase order's acceptance given to the importer in the spec; the walks with screens failed at the first file opened ("order.accept is open for Ningbo Everbright Lighting, the supplier; practice gives it to the importer"), then restored; the quick lane doesn't read the spec (screens are walked in the release run), said here so a quick pass is never taken for it. Rows read against their sources: the credit's (UCP 600 Art. 2, 10(a), 10(c), 14(a), 16(b)), the collection's (URC 522 Art. 4, 10, 12(a), 16, 26(c)(iii)), the carriage's (Incoterms 2020 B4), the bill's (Hague-Visby Rules Art. III(3), (7)) and the declaration's (Kuwait customs): all hold. One reason argued the wrong article: the seller naming the line that issues the eBL cited A4 (the seller contracting carriage, which under F rules it doesn't); it rests on A6 (the transport document, or under F rules the usual proof of delivery, on which the seller is shipper), corrected in the spec and the act |
| 4 Walks over the matrix, manual runs | part 1 done (generated walks); part 2: the broker-opened runs on the rig, the live suite for them | (this commit) | Triples share (`journeys-triples-1..4`): every payment × transport document × who opens (72 walks) and every turn with the broker opening for a client on and off Sila (212), all screens with the window spec, 0 findings left. Opening fields all walked, `WAITING` empty: `others` (turn `suppliers-named`), `freeZone` (a seller shipping from a free zone, stated), `invoice` (full details); `goods`/`category` dropped from the API (the server names and classes the goods from the tariff alone and ignored them). Found and fixed at their formulas: a document's own number becomes the file's reference over one given at opening (invoice, B/L, waybill, CMR, delivery order); a further supplier hears its own documents and new dates only; a certificate is sent by a supplier of the same goods' origin; the mixed-origin certificate goes to the supplier whose goods they are; a further supplier owes no GCC or Arab certificate for goods of another origin; parted documents are compared once every part is in. Every turn walked with the broker opening for a client on and off Sila (290 walks): the server refused six acts at the broker's desk that the broker takes in the importer's seat (originals received, release, distribution, duty exemption, shipping guarantee), now open there and held by a standing walk check against `desks.ts`; for a client off Sila the declaration sheet flagged no missing document (`view.ts declaresFrom`, one fact for what the broker declares from). Part 2 (18 December): the 29 by-hand runs of 14 to 16 December (RUNS-2026-12.md C1 to C29) already cover every Incoterms rule, every payment with both financings and every carriage; left were the broker-opened runs, the agencies with a hold, a test and a refusal, and the turns. Broker-opened: run 4.1 by hand on the rig, and a live suite in the release run, `broker-clients.cjs` (48 checks: a client off Sila from its recording to its release, a client on Sila under a credit). Found and fixed, logged in RUNS-2026-12.md: the wizard's deal lines spoke to the broker as the buyer ("you pay", "your bank"); the release on a client off Sila's file was left to a client that isn't on Sila; such a file opened as declined for customs, a refusal nobody made; three wording points. Agencies (18 December): `agency-outcomes.cjs` (17 checks), PAFN's sample, undertaking, results, re-test and refusal, PAI's refusal; the goods lines said "Released by" a body before any release, and lists whose items hold commas ran together (one joiner, `listIn`, now parts them with semicolons). Turns (18 December): three already on screens (`defects`, `defects-money`, `broker-quits`); `turns.cjs` (14 checks) for cancellation after arrival, a ban at sea and its lift, a broker declining, a filed file unchanged; fixed: who cancelled and why on every party's file, the port of discharge on generated transport documents, nothing to add once filed, a suspension's reason in lower case. Left in this phase: a sample of C1 to C29 again on the current code. |
| Phase 4 check | | | |
| 5 Before rollout | security diff read; the rest after the manual runs | (this commit) | Security, the diff since the last release to Test (7d6a1dd9): who may send each command moved to one table (`desks.ts`), the registry's desks identical (`desks.test.ts`); the six acts opened at the broker's desk each require the importer's seat in their rule (`policy.ts` canReceiveBills, releaseDue, canSetDistribution, canRecordDutyExempt, canRecordGuarantee, canReturnGuaranteeToBank), which a broker holds only on a client off Sila's file: nothing widens; the client looked up by its registration number is a parameterised query; the opening takes no goods name of its own. Devices: every page of every workspace in Arabic on a 390px phone, nothing scrolling sideways even with a long company name, is the live suite `crawl.cjs` in CI's release run; it passes with the next release. Data (a restore tried on Neon) needs Neon's console or its API key, which this machine hasn't: the owner's, or a key |
| 6 Release | | | |

## Phase checks

Each phase ends with a check of its own claims against the code and the running product, not against this page:

- **Phase 1:** as the broker on the local stack and on Test, record a client off Sila and one on Sila, open a file for
  each by sea, air and land, run each to release window by window; the client off Sila gets no e-mail; the client on
  Sila sees its file and its own steps; the server refuses every act a broker may not take for a client (its bank's,
  its payment, an eBL); the walks with both choices green; `check.sh` and the db lane green.
- **Phase 2:** every guard's count read from its script (not from this page) is 0; the registry has no hand `ws`; a
  deliberate regression of each guard's kind fails `check.sh`; CI's release run green.
- **Phase 3:** every party in the list has rows for every step it takes part in; the walk check reads the spec on every
  party's screen at every step and fails on a planted mismatch; a sample of rows read against the practice source each
  cites.
- **Phase 4:** the walk report shows every pair and named triple reached; every manual run has its findings closed and
  its rerun recorded.
- **Phase 5:** each row of the table checked and its evidence linked.

## Phase 1. A broker opens and runs files for its clients

Today a Kuwaiti broker can't open a file: `createShipment` refuses it ("Your client opens its own shipments", the
owner's rule of 3 November). The owner, 17 December: brokers open files for their clients, as in the Russian platform.

Practice (decided here): a customs broker clears in its client's name under the client's authorization to it, which
Kuwait customs registers; the client stays the importer of record and keeps what is its own (its bank, its money, its
choice of broker).

| # | Step | Done when |
|---|---|---|
| 1.1 | **Record a client.** The brokerage records a client by its name, commercial registration number, customs importer code and the authorization it signed outside Sila (number, date, the file); in force at once. A client on Sila appoints its broker there, as now. (Russia: `recordClient`; command, policy rule, act-table row, server registry entry with its slice, history and audit lines from the catalogue.) | A walk records one and the server takes it on Postgres. |
| 1.2 | **Open a file for a client.** `createShipment` from the importer or its broker under an authorization in force (`opensFor`). The broker is the file's broker; the authorization is its appointment; the broker pays the opening. | Rule tests and the server's command test. |
| 1.3 | **A client off Sila.** What a broker can't do for it in Sila: its bank's steps and an eBL (both need the client itself). The opening offers advance or open account, and a paper bill, telex release or waybill (`opensOn`). A notice never goes to a company not on Sila (`clientOffSila`). | The walks of both. |
| 1.4 | **One fact for who stands for the importer.** `importerSeat` and `importerHand` (engine.ts): the importer, or the broker running its client's file off Sila. The act table, the importer's-side rules (release, originals received, exemption, the refusal of a request) and the notices read it; a guard (`importer-hand`) holds the hand-written `s.importer` comparisons and may only let them fall. | Guard in place, its count recorded. |
| 1.5 | **The broker's screens.** Clients page: record a client, see each as under authorization. "New shipment" for a client (`/broker/new/`): the wizard runs for the client with no broker step; the file opens on the broker's desk; its steps speak to the broker as "you" where it acts for the client. | Screens built from the page models; live suite for the broker opening a file. |
| 1.6 | **Walked before it ships.** `broker: "opens"` (client on Sila) and `broker: "alone"` (client off Sila) are walk choices, walked pairwise with every other choice; a guard fails when an opening field has no walk choice. | Walks green; guard in place. |

## Phase 2. One source for every fact, word and right (consolidation)

| # | Step | Done when |
|---|---|---|
| 2.1 | **Who may act, from one table** (RC-A). `policy.ts COMMAND_DESKS` read by the server's registry; the hand-written `ws` lists go; guard `hand-desks`. The server replay records each command once per desk. | No `ws` list left in the registry. |
| 2.2 | **One way to tell the importer's side** (RC-D). `tellImporter`; requests for documents from the act table's open rows; guards `hand-asks`, `importer-hand` to 0. | Both at 0. |
| 2.3 | **Kuwait's cast in the walks** (RC-E). Half the walks run with every company named as its people type it: Arabic with its legal form (شركة … ذ.م.م، ش.م.ك), W.L.L. and K.S.C. in English, quotes inside a name, suppliers in their own form, people in Arabic script. | Walks green in every lane. |
| 2.4 | **Every message from the catalogue, typed.** Values made in code 13 → 0; messages moved as written 273 → 0; words written in sentence code (outside the label tables and reference data) → 0. | All three at 0. |
| 2.5 | **Every other count to 0.** Core texts naming a port, airport, flight or sailing (126), sentences composed by hand (19), notices outside the tables (4), choices starting on the first (1), mode words outside mode-words.ts (1). | All 0. |
| 2.6 | **Freeze.** Every guard at 0 and locked: no baseline left to grow; a new case fails CI. | `facts-baseline`, `wording-baseline`, `values-baseline` all zero. |

## Phase 3. How every window should be (the window spec)

The walks check invariants (who acts, the act table against the rules, the server replay, Arabic, words). They don't
yet check each window against what practice says it should show. This phase writes that down, as data the tests read.

For every party and every step of a file:

- **Parties:** importer (owner, staff), supplier, second supplier, the supplier's forwarder at origin, the importer's
  forwarder, shipping line, shipping agent, air cargo agent, land carrier, broker (licensed, unlicensed staff), broker
  running a client's file, importer's bank, seller's bank, customs post, each agency (PAFN, PAAF, PAI, MOH, KUCAS, KDIPA,
  the others on Sila), Sila's staff.
- **For each:** what the window leads with (where things stand, the one thing to do), the buttons it has and why each
  waits, what it must not see (another party's money, a bank's decision before it is made), the e-mails and notices it
  gets, the history lines.
- **Grounded in practice:** Incoterms 2020 per rule (who books, insures, pays freight, clears export and import), UCP 600
  and ISBP 821 (credits: documents examined), URC 522 (collections: documents only presented), KGAC's procedures, each
  agency's own steps.
- **As data:** `server/test/spec/windows.json`, one row per party, step and configuration family; a walk check reads it on
  every party's screen at every step.

## Phase 4. Every configuration, from every seat

### The matrix

| Dimension | Values |
|---|---|
| Who opens the file | importer; broker for a client on Sila; broker for a client off Sila |
| Incoterms 2020 | EXW, FCA, FAS, FOB, CFR, CIF (sea only for FAS, FOB, CFR, CIF), CPT, CIP, DAP, DPU, DDP |
| Payment | advance, open account, no commercial value, letter of credit (sight, usance), documents against payment, documents against acceptance |
| Financing | none, import loan against trust receipt, Murabaha |
| Carriage | sea FCL, sea in a shared container (house bill), bulk under charter, air, land, multimodal |
| Transport document | paper bill of lading, telex release, sea waybill, eBL, house bill, air waybill and house air waybill, CMR |
| Who books | supplier, importer's forwarder, the line door to door, the importer itself |
| Broker | named at opening, later, declines, ends, the forwarder or line names it |
| Suppliers | one, two; on Sila, invited by link, new |
| Agencies | none, each authority alone, several |
| Post | Shuwaikh, Shuaiba, Doha, the airport, Abdali, Nuwaiseeb |
| Origin | GCC, non-GCC |
| Turns | corrections, declines, cancellations, bans, returns, late presentation, discrepancies, questions from customs |

Combinations practice rules out are left out by rule, and the reason is written beside each: FOB/CFR/CIF/FAS by air or
land, an eBL or a bank's payment for a client off Sila, DDP with the importer as declarant.

The opening fields no walk sets yet (`server/test/opening-walked.test.ts`, its list may only fall) are walked here:
further suppliers named as the file opens (`others`), a free zone stated at opening for a supplier not registered in one
(`freeZone`), and an invoice number given at opening (`invoice`, an API client's). The goods' name and kind (`goods`,
`category`) left the opening: the server always names and classes the goods from the tariff. The list is empty.

### Coverage

| Layer | What | Bar |
|---|---|---|
| Generated walks | Every pair of values at least once; payment × transport document × who opens, every triple; every turn on every payment it applies to; the window spec checked on every party's screen at every step | 100% of pairs and named triples, in CI's release run |
| Live suites | The browser on the real stack: each party's sign-in and its main acts, the broker opening a file for each kind of client | All green on Test |
| Manual runs on Test | Real documents (the packs), every window of every party, read against the spec by a person | The run list below, every finding closed |

### The manual run list

Each run is done from every party's seat, window by window, on Test, with a document pack (`scripts/packs`):

1. Each Incoterms rule once (11 runs), spread over the payments and carriages.
2. Each payment twice more, with each financing (8 runs).
3. Each carriage and transport document not yet met (6 runs).
4. Broker-opened: client on Sila, and off Sila, by sea, air and land (6 runs).
5. Agencies: each authority with a hold, a test and a refusal (5 runs).
6. Turns: correction after declaration, supplier declines, broker declines, discrepant presentation waived, ban during
   shipment, cancellation after arrival (6 runs).

About 42 runs. Each finding is fixed at its formula with a guard or a walk that catches its class, and the run is
repeated.

## Phase 5. Before rollout

| Area | Check |
|---|---|
| Security | Seat rights (every command from every desk), sign-in, uploads (ClamAV), the evidence ledger, a review of the diff since the last one |
| Load | The nightly load run on `main`, and a test of the reader under several uploads at once |
| Data | Backups and a restore tried on Neon; retention |
| Language | Arabic read through on every window (a person), e-mails in both languages, PDFs |
| Devices | Phone widths on every window |
| Hosting | Where Production runs against the principle of hosting in Kuwait: the owner's decision, recorded |

## Phase 6. Release

CI's release run green on one commit; Test running it; the owner sees it there; `main` fast-forwards and Production
gets it on the owner's word (`docs/build/RELEASES.md`).

## Rollout criteria

All guards at 0 and locked; every pair and named triple walked with the window spec checked; every live suite green;
every manual run done with no finding open; phase 5 checked; the release run green on the commit that ships.

## Order

Phase 1 first (the feature the owner asked for, walked from its first commit), Phase 2 beside it (2.1 to 2.3 are what
make phase 1 safe), Phase 3 before Phase 4's manual runs, Phase 5 alongside Phase 4.
