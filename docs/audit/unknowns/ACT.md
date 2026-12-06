# Unknowns ACT: parties, acts and states (M8), G9

Each is a suspicion or a question this agent could not settle from here. None is a finding.

## To verify

1. ACT-U1 Who at customs reviews a file before arrival. `customs.review` is open to every customs officer at every post,
   heads and officers, and to the officer with no post (matrix: `customs.review × customs:*`, 2,261 states). Whether
   KGAC limits the pre-arrival review to its pre-arrival desk or the post of entry is customs' own delegation. Question
   for customs (RESEARCH-BRIEF), not a defect until answered.
2. ACT-U2 The broker's representative. GCC CCL Art. 113(2) has customs license the broker's representative. Sila knows
   only licensed or not: any person at the brokerage may record the filing number (`declaration.file × broker:clerk`
   permitted), only the licensed broker approves. Who keys the declaration into MicroClear, and whether the record
   should name a licensed representative: BROKER-QUESTIONS.
3. ACT-U3 The seller's presentation taken by Sila. `set.present` (receipt act) is completed by Sila when the last
   document arrives: 142 of its 193 completions in the runs came from a document sent by the forwarder,
   the carrier, a company the seller handed its documents to, or the importer, not from the seller (`doneBy.tsv`).
   UCP 600 Art. 2 makes presentation the beneficiary's act. Whether the seller agreed to this
   (an owner decision on automatic presentation) was not found in RUN-PLAN or the ADRs read; to check in
   `OWNER-DECISIONS.md`.
4. ACT-U4 The remitting bank told of non-payment. URC 522 Art. 26(c)(iii) has the collecting bank advise the remitting
   bank without delay. The notices recorded (`told.tsv`) show the importer and the seller told of `collection.unpaid`;
   whether a seller's bank named on the file is told was not separated in the record.
5. ACT-U5 Not reached by ACT's runs (picked, the four turns shares and pairs share 1, quick): the line's amendment of an
   issued bill (`bl.amend`, `ebl.amendAsk`), paper in place of an eBL (`ebl.issuePaper`, `ebl.toPaper`), the
   remitting bank forwarding an eBL (`ebl.forward`), short collections (`short.send`, `short.receive`), the arrival
   notice, consolidation, rail, the airport handler's release, Sila's verification and bank accounts, a company's
   suspension and removal with open files (E11), a commercial registration registered twice. 212 matrix cells read
   "unknown" for this reason: a lawful party never permitted in the states reached. Pairs shares 2 to 4 and the
   regulated shares would reach more; each costs about two minutes with the same probe.
6. ACT-U6 Notices verdicts. `M8-T-*` rows say who received a notice or e-mail when each act was done in the walks; they
   are not checked state by state against everyone the law says must be told, beyond the cases proved in ACT-001 and
   ACT-002 (the bank not told). 17 acts were never done in the corrected runs.
7. ACT-U7 Leads were read on each party's own view with `planFor` in English only; the Arabic leads and the step lists
   were not compared.

## Coverage

1. M8-parties-acts.csv: 77 acts × 51 kinds of party = 3,927 cells, plus 77 rows of who is told and 6 rows of leads.
2. M8-practice-acts.csv: 86 acts the trade needs, outside in, by party (trade, carriage, port, money, government,
   inspection, Sila, the public). Joining and leaving (registration, licence checks, screening, AML) is listed by row
   but was not exercised here.
3. G9-commands.csv: all 199 commands.
