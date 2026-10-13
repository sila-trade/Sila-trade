# Industrial readiness plan

Written 13 October 2026, overnight, before the work starts. The work follows this plan; progress and results are
appended at the end.

## Goal

Every party on a shipment file knows, at every stage, the one thing it has to do, gets asked for exactly what real
practice asks of it at the moment practice asks it, sees only what it is entitled to see, and is told what changed in
words that are true. The code holds no party, country, port, agency, rate or text that a deployment would need to
change in code. Screens carry no text that repeats a heading, explains the obvious or narrates the product.

Ground truth for practice: `TRADE-FLOWS.md` (chronology, who acts, who receives, rule citations) and the second
review's corrections in `REAL-FLOW-FIXES.md`.

## What is covered

Parties: importer, broker (and its licensed broker), supplier, forwarder (importer's or seller's), shipping line and
its agent, airline agent, road carrier, importer's bank (issuing or collecting), seller's bank (advising, nominated or
remitting), customs (KGAC officers by post), agencies (PAFN, PAI, PAAF, MOH and any agency a tariff line names), Sila's
staff.

For each party, six surfaces:
1. how it reaches the file (link or account) and how long that lasts;
2. what it is asked for, when, and through which request;
3. the fields of each document it sends (what the law and the next party need, nothing else);
4. what it is told (notices and e-mails: when, to whom, the words);
5. what it sees (documents, checks, history, other parties);
6. its next step on every screen, at every stage.

Scenario dimensions, combined: mode (sea, air, land); payment (advance, open account, letter of credit, documents
against payment, documents against acceptance); transport document (eBL, paper bill to order, straight bill, sea
waybill, telex release, air waybill, road note); goods (general, food under PAFN, conformity goods under PAI,
agricultural under PAAF, medical under MOH, restricted or prohibited); origin (GCC, Arab, other); Incoterms (E, F, C,
D groups); who arranges carriage (importer's forwarder, seller's, none); broker (appointed, invited, none yet); customs
pre-arrival review (on, off).

## Links and accounts: the decision

Sila serves two kinds of party, and the line between them is what they do, not who they are.

- **Accounts** are for parties that open, decide or answer for the file under the law: the importer (opens files,
  consents to sharing, owes the duty), the broker (licensed acts), customs and the agencies (official decisions), and
  any company that holds title to an eBL. They also suit any party that works on many files, because an account is one
  desk across all its files.
- **Links** are for everyone else to do their part with no sign-up: the supplier, the forwarder, the shipping line and
  its agent, the banks, issuing bodies. Each party gets **one link per file**. Every later request on that file lands
  on the same link. The link stays open while the party has something to do on the file, and closes when it has
  nothing more to do or the file closes. A bank's link runs while its credit or collection runs.
- **From link to account in one step.** Any link offers the company an account under the same company and e-mail.
  Once claimed, every file it is on appears on its desk. New requests go to the desk, with an e-mail that says what is
  asked, and no new links are sent. Nothing a link party did is lost or redone.
- **What only an account can do:** hold or pass an eBL's title; count as a confirmed bank without a licensed Kuwaiti
  bank's mail domain; act as a licensed broker; record a government decision. A link party that needs one of these is
  told so at the point it needs it, not before.
- Binding acts on a link are signed by a named person of the company, confirmed through the company's mailbox. The same
  acts in an account are signed in the account.

## Phases

### Phase 0: close out (me)
Finish the deploy of the second-review fixes, check them on hosted from every seat on my test file, and record any gap
as a finding for Phase 2.

### Phase 1: audit (5 agents, in parallel, read-only)
Each agent takes one domain, walks every scenario that touches it through Sila's core (scratch tests that seed a state
and call the commands), reads the screens' code, and reports concrete defects. Each defect carries:
- the party, scenario and stage;
- `file:line`;
- what happens now, proved by a test or the code;
- what practice requires, with its rule;
- the smallest fix.

Each agent also lists redundant text and hard-coded values in its domain.
1. Supplier, forwarder, shipping line and agent, airline and road carrier: their links, requests, document fields,
   e-mails, next steps, by mode, Incoterm and transport document.
2. Banks and the importer's banking: credits (issue, amend, present, examine, waive, release), collections (D/P, D/A),
   advance and open account; bank links, fields, notices, views; who sees what of the sale.
3. Customs and the agencies: what reaches them and when, their desks and file views, heads-up, questions, plans,
   decisions recorded with their own references, history they see; every agency the tariff names.
4. Importer and broker: opening a file, choosing parties, next steps across the whole chronology, notices and
   e-mails, the declaration sheet and filing, papers and appointments; links against accounts (one link per file,
   lifetime, claiming an account, desks for link parties that join).
5. Code: hard-coded org ids, countries, ports, agencies, rates, dates and texts; duplicated logic; dead code;
   redundant or explanatory UI text against the design rules in CLAUDE.md. Each comes with a data-driven replacement.

### Phase 2: decide (me)
I merge the five reports into one fix list (`INDUSTRIAL-FIXES.md`), decide every design question myself, and order the
fixes so that the core (chronology, requests, views) comes before the screens and the screens before the text.
Findings I reject are written down with the reason.

### Phase 3: build (me)
I make the fixes in batches by area, each with tests. A scenario-matrix test runs every combination above through the
core and asserts four things:
1. nobody is asked for a document before practice asks for it;
2. no party sees what isn't its own;
3. every party has exactly one next step at every stage until its part is done;
4. the file reaches the declaration.

Typecheck, lint and the full server suite pass after every batch.

### Phase 4: verify (3 agents)
1. An adversarial practice reviewer walks the finished build against `TRADE-FLOWS.md`, scenario by scenario.
2. A party-by-party review of the screens (next steps, wording, what is shown once, what collapses) from the code
   and from screenshots of a local run.
3. A code reviewer checks for anything still hard-coded, duplicated or redundant.

I fix what they find.

### Phase 5: ship (me)
Deploy, then replay on hosted with my own test companies and mailboxes:
- a sea import under a letter of credit;
- an air import on open account;
- a land import under a collection;
- one PAFN file and one PAI file.

Then report: what changed, what was found and fixed, what was rejected and why, and what stays open.

Agent budget: 10. Phase 1 uses 5, Phase 4 uses 3, and 2 are held back for a gap only an agent can cover.

## Rules for the night

- Design decisions are mine; agents report, they don't decide or edit product code.
- The look stays as it is: theme, logo, type, layout system.
- Real-world parties and the owner's files are not touched; tests use my own test companies and mailboxes, and no
  e-mail goes to the owner.
- Nothing is claimed fixed until it is deployed and checked.

## Progress

- Phase 0–1 done: deploy closed out, hosted checked, five audits (a1 link parties, a2 banks, a3 customs and agencies,
  a4 importer and broker, a5 code and text).
- Phase 2 done: decisions and the fix list in `INDUSTRIAL-FIXES.md`.
- Phase 3 done, in seven commits (e825042 to aaf9a32): links and accounts; chronology and carriers; banks for as long
  as their role runs; any agency by its body; importer and broker; banks by UCP 600 and URC 522; carriers by practice;
  no hard-coding and dead code out. Server suite: 621 tests green after each batch.
- Phase 4 done: the practice reviewer, the party-by-party screen review, the code reviewer; findings fixed or
  deferred with reasons in `INDUSTRIAL-FIXES.md`. Agents used: 8 of 10.
- Phase 5: the air open-account replay ran end to end on hosted (SF-26-01031), seven defects fixed and deployed on the
  way. The sea credit and land collection paths ran in the local scenario matrix and the hosted credit replay before
  this phase (SF-26-01030); a fresh hosted replay of both is the next run.
