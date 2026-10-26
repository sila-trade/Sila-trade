# Stage B, consolidated: the plumbing, every party, every angle

Written 26 October 2026. Replaces the customs and agencies days of `PREPARATION.md` §4 and the open items of
`STAGE-B.md`. Every finding of the work below goes in one issue list with its screenshot, window and party.

## 1. Where it stands

- **The agencies were built two ways.** PAFN (the food scheme) and PAI (KUCAS) have a desk with an arrival plan, the
  certificates they read, their outcomes in their own terms and suggested tests from their law. Every other body runs on
  one generic shell: no plan, no certificates read, no suggested tests, outcomes "released" or "refused" only.
- **The stack scenario mirrors that.**
  - PAFN and PAI are set up in its first stage, and PAAF, the Ministry of Health, the Environment Public Authority and
    CITRA in a later one.
  - Its run with their files stopped partway.
  - The other eleven authorities are never set up at all.
- **This morning's screen review counts for nothing on the agency side.** It photographed the desks before the agency
  rules, the matrix and the suggested tests existed.
- **Proven so far:** the rules engine's walks (every configuration, every party's view at every step), and files
  reaching the customs posts, PAFN and PAI on the stack.
- **Not proven:** that every body gets the right file at the right time, sees the right things, is offered the right
  tests, and that every party gets the right messages.

## 2. One model for every body

Every authority the tariff names is set up the same way and has one written workflow, by the way it works.

| Way | Bodies (tariff numbers) | On Sila |
|---|---|---|
| **Decides from the documents before arrival, and plans its work on them** | <ul><li>PAFN (2)</li><li>PAAF: veterinary (1, 24) and agricultural (26) quarantine, one account, two views</li><li>PAI (5, 51–53)</li><li>Ministry of Health, drugs (29)</li><li>Environment Public Authority, chemicals (30)</li><li>CITRA (28)</li></ul> | <ul><li>A desk.</li><li>The file at shipment, or at the head's backstop (five days before arrival unless the head sets another).</li><li>Its documents already checked for the trade.</li><li>Its arrival plan and suggested tests from its law.</li><li>Its outcomes in its own terms, recorded on Sila optionally.</li><li>Holds after release.</li></ul> |
| **Acts only once the goods are here** | <ul><li>MOCI precious metals: assay and hallmark (27)</li><li>Interior Ministry traffic (86): named only on exhausts and silencers (8708.92), beside the ban on modified sports exhausts; not on cars</li><li>Ministry of Information: the printed-matter deposit (7), films and recordings (71)</li><li>Interior Ministry forensic laboratories (81)</li><li>NCCAL: the antiquity report within three days (19)</li></ul> | <ul><li>No desk.</li><li>Its step in the file's ending: what the importer does and by when, from its law.</li><li>Its result recorded from its notice, with its reference.</li></ul> |
| **Licenses before import** | <ul><li>Interior Ministry (8, 82, 83, 85)</li><li>DGCA (13)</li><li>Fire Force (14)</li><li>KPC (15)</li><li>Central Bank (10)</li><li>Defence (12, 88)</li><li>Ministry of Health licences (37, 38)</li><li>EPA ozone (31) and waste (32)</li><li>Ministry of Information broadcast equipment (72)</li></ul> | <ul><li>No desk.</li><li>Its approval on the trader's file before shipping, checked against the goods and in force on arrival (built today).</li></ul> |
| **Prohibits** | Line 99 and the bans in the law | Stopped on the trader's side before anything ships |

The Ministry of Communications (11) stays the body's own release until confirmed: its line on smartphones beside CITRA
looks like a leftover.

Tariff number 99 is no ministry: it marks prohibited goods (121 of its 123 lines carry the tariff's prohibition). Its two
lines without one, preserved orange and lemon (2008.30), are a data question resolved in the specs.

**Who uses Sila on the government side:** the bodies that act on a file before the goods arrive. Customs at all seven
posts (the pre-arrival desk ranks risk, officers prepare, heads oversee), and the six desks: PAFN (plans the inspection
and samples before the food lands), PAAF (plans the veterinary or plant quarantine's examination and space), PAI
(clears on the inspection report, or plans the port inspection and tests), the Ministry of Health (plans the release to
the licensed warehouse and the samples), the Environment Public Authority (plans the chemical samples for accredited
laboratories) and CITRA (checks the type approval and models before release at its office). Every other body's rule
reaches the trader as an approval on the file, a ban, or a dated step in the file's ending.

## 3. The spec: what each body's workflow should be

Each body gets a card, written from its law and the matrix (`GOVERNMENT-WORKFLOWS.md` §5), and kept as test data apart
from the app's code (`server/test/spec/bodies.ts`). The tests compare the app with the card. A disagreement means the
app or the card is wrong; each one is decided, never papered over.

A card holds:

1. **Goods:** its tariff numbers, and sample lines for each requirement group.
2. **Before shipping:** what the trader must have (documents and approvals), from whom, and by when.
3. **Sila's checks for the trade:** what each one checks, who gets a failing document back, and with what words.
4. **When the body gets the file:** the milestone, and what it sees there (the documents it reads, nothing else).
5. **On its desk:**
   - the arrival plan's options;
   - the suggested tests for these goods, each with its legal basis;
   - the questions it may ask.
6. **Its decision:** the outcomes in its own terms, and what each one does to the file and to the supplier's record.
7. **After arrival:** holds (lab results, circulation permit, temporary clearance), and dated obligations (deposit,
   report).
8. **Messages:** for each event, who is told, by notice or e-mail, and the words, in English and Arabic.

The same card format covers the customs posts (risk only before shipment, the whole file after it) and every trade
party (importer, broker, supplier, forwarder, line and agent, banks).

## 4. Build first, so nothing is tested twice

1. **Timing (built 26 October).**
   - Customs gets the file at the supplier's invoice and packing list, weeks before the goods ship, and may review it
     from then on. Before shipment its desk ranks a file on risk only (the origin claim, the export declaration,
     valuation, the supplier's sanctions and registry, measures, a duplicate); a document back with its sender for
     correction is the trade's, and ranks the file only if the goods ship with it. Each row says where the documents
     stand: in and checked, or how many are being corrected, so officers review the files that check out first.
   - Each agency gets it at whichever comes first: the goods ship (a transport document on the file), every document
     it uses is in and has passed Sila's checks, or its head's number of days before arrival (five unless set, on the
     desk's settings), which the daily round keeps.
   - The importer and its broker read on the file when each agency gets it; a release sent earlier is refused with
     the same words.
2. **Every desk's scheme from its law (built 26 October),** in one model: each desk is a record in
   `web/src/lib/sila/desk.ts` (what it reads, its plans, the rules that choose one, its checks, its decisions and which
   end its part, where its law lets the goods in), and `agency.ts` runs any desk from its record. PAFN and PAI moved
   onto it unchanged in behaviour; the four others are new:
   - PAAF: veterinary and agricultural, one account, two views on its desk. Live animals to the veterinary quarantine
     (and only at the six posts that have one: Shuaiba is stopped on the trader's side), semen, embryos and hatching
     eggs sampled, everything else inspected at the point of entry; its decisions include the hold in quarantine and
     the treatment within a week.
   - The Ministry of Health: release to the licensed warehouse, then samples for the permission to circulate (visual
     alone for repeat batches; release and circulation together for devices that need no examination). The release to
     the warehouse doesn't end its part; the permission to circulate does.
   - EPA chemicals: release on the licence (the invoice matched and signed), samples by a qualified company where it
     selects the consignment. Its release takes the bill of lading, the one agency the routing rules let see it.
   - CITRA: release on the type approval for the models it covers; not admitted where it doesn't cover them.

   Each desk has its suggested tests by goods, each cited. What can't be sourced is marked in the cards
   (`server/test/spec/bodies.ts`).
3. **The ending (decided and built 26 October).** After the declaration, the file goes on until the goods are free to
   sell (`web/src/lib/sila/ending.ts`, a step list on the file's customs tab and the broker's declaration page):
   duty paid, each body's decision, customs' release (or the re-export or destruction of refused goods) and the gate
   pass, the goods received, then the holds that outlast the release (the Ministry of Health's permission to
   circulate, a release under undertaking) and the dated obligations of the bodies that act once the goods are here
   (the printed-matter deposit within ten working days of receipt, the antiquity report within three days of
   arrival). A desk the file reached records its own decision; any other body's is recorded by the broker or importer
   from its notice, with its reference; a body's own release on the file counts as its decision. The importer and
   broker hear once when the goods are free to sell. Every walk now runs to that end.
4. **One onboarding for every body.** Sila's admin adds each authority the same way: the organisation, its tariff
   numbers, its head, and its officers by invitation.
5. **Customs:** the WCO office code for all seven posts.
6. **One message catalogue:** every event, who is told, how and in what words. The 158 notices and 30 helpers in the
   code are read into it once, and every message a test sees must match a row.

## 5. Test from every angle

| Angle | What it proves | How |
|---|---|---|
| A. Rules, per body | The checklist, the approvals, Sila's checks and the suggested tests for every sample line match the card | Core tests generated from the cards |
| B. Routing, per body | The file reaches the body at its milestone and not before; the body sees only what the routing matrix allows; goods leaving its scope take the file off its desk | Core tests, plus the leak check every walk already runs |
| C. Messages | Every party gets every message the catalogue says, once, in both languages, and nothing it doesn't say; no e-mail to a party not on Sila | Every walk records every notice and e-mail and matches it to the catalogue |
| D. Walks | Every configuration, now with every body's goods and every body on Sila, end to end including the new ending | The existing walk generator, extended |
| E. The stack | The real screens, real accounts and real e-mail, from an empty database | The scenario rebuilt (below), run alone |
| F. Screens | Every window shows the truth, the one thing to do now, the trade's words in both languages, and what follows | Every window of every party, English on a laptop, Arabic on a phone, each checked against the window checklist (`PREPARATION.md` §2) and `CUSTOMS-PROMISES.md` |

**The stack scenario, rebuilt:**

1. **One setup stage:**
   - Sila's admin onboards all seven customs posts (head, officers, the pre-arrival desk) and every examining body the
     same way;
   - the trade parties register and are verified.
2. **One file per body's goods.** Each examining body gets one, each licensing body's approval appears on one, and
   there are combined files (a fridge with PAI and EPA, a drone with DGCA and the Interior Ministry).
3. **Coverage of posts and modes:** sea, air and road, across all seven posts, Shuaiba and Doha included.
4. **Every party works every file through its own screens:** delivery is asserted on each desk at its milestone, and
   every message in the mailbox is matched to the catalogue.

## 6. Order

All of it on 26 October, in this order, each piece committed with its tests as it is done:

1. Timing, with the backstop, and customs' risk-only ranking before shipment.
2. One onboarding for every desk; the WCO office codes.
3. The schemes for PAAF, the Ministry of Health, EPA chemicals and CITRA, with their suggested tests.
4. The ending.
5. The cards and the message catalogue; angles A–D green.
6. The scenario rebuilt; angle E on the stack, alone; angle F, every window of every party, with the screenshots sent.
7. The full gate; one release to staging; the owner's run.

## 7. Decisions (26 October)

1. **The ending as in §4.3:** yes.
2. **The backstop:** an agency gets the file when the goods ship, known from the transport document; where that comes
   late (a carrier not on Sila, a consignment note uploaded at the border), it gets the file five days before the
   expected arrival anyway. Its head may set another number.
3. **Desks only where the body screens the file before arrival:** no desk for the forensic laboratories or the films
   (laboratories are told what to test and find the time; outside Sila's scope for now), nor for precious metals,
   traffic, the printed-matter deposit or NCCAL. Their steps are in the file's ending.
5. **Correction:** the traffic department (86) is on no car's line; the tariff names it only on exhausts and silencers.
   Imported cars carry no agency: customs examines them as any goods, and Sila checks the ten-year age limit from the
   invoice (MOCI Resolution 59/2010). Registration with traffic follows clearance, outside the import. The requirement
   that says "technical inspection of the vehicle" is corrected with the specs.
4. **The open steps:** researched by Sila from the laws, the bodies' e-services and their published procedures, not
   asked of contacts.
