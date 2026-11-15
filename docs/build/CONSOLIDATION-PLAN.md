# Consolidation and audit plan (night of 14–15 November 2026)

The owner, 14 November, going to sleep: "overnight consolidate the platform. Fix plumbing and minor shit, everything
major you leave to me for decision as workflow and functionality is sensitive. Have a comprehensive plan from where we
are to consolidating, then once this is done run manually as we did before, reviewing every screen, an audit, so that
we can comfortably say the platform is done."

Standing rules that hold all night: no release of any kind (Test included) until the owner says; nothing to
`sila-redesign` or `main`; commits go to `wip/library-2026-10-30` only (no CI runs there); no agents or workflows.

## What counts as minor (fixed tonight) and what as major (left for the owner)

Minor, fixed and listed in the run plan (RUN-PLAN.md) with what catches its class:
- plumbing that leaves what every party sees and can do the same: builders, guards, dead code, lint, tests;
- wording that breaks a rule already agreed: a document by the wrong name, a party named twice, a status said twice,
  the reader named as someone else, English left in Arabic, a mode's word on another mode's file, a tense slip;
- a screen that contradicts the rules the core already holds (a badge against the step, a button its rule refuses);
- layout faults: overflow, clipped text, wrong direction in Arabic, phone width.

Major, never changed tonight; written up for the owner with what was seen, why it matters and a proposal:
- who may act, when, or in what order (workflow), and anything a bank, carrier, customs or an agency decides;
- a new step, form, field, document or notice, or one removed;
- what a party is asked to do, or what Sila does on its own (automatic sending, releases, deadlines);
- anything touching money, title, the declaration's content, or another body's decision.

## Where things stand (start of the night)

- Consolidation steps 1–8 are done and on the work branch (last commit f9564232): a content rule for every signed act;
  a step's button from the block that carries its act; every page and desk drawn from its model and read by the
  walks; one list builder (hand-joined lists 0); one text check for every step, notice and e-mail; 20 tests moved to
  the server's rules; the facts guard's older kinds all at 0.
- Every walk share passes with every party's screen checked at every step; `scripts/check.sh` passes.
- Batch AZ (release run 383 on 49d74dac) and everything after it are held: Test and Production are unchanged.

## Phase 1: plumbing left (tonight, before the audit)

1. Notice titles outside the actions: move `fileTitle` / `fileLine` to a shared place and use them in the 8 left
   (request-message, file-words, appoint, trace). Guard kind `file-titles` to 0.
2. Lint: 17 warnings to 0. 13 are deliberate `_` names (allow the `_` prefix in the lint config, as the code means);
   2 `<img>` showing an uploaded page (stay `<img>`, said so where they are); 1 hook dependency and 1 navigation call,
   read and fixed if plain.
3. Dead code: 4 exports nothing uses (a hero still, a language hook, an agency helper, a ticks component) removed.
4. Value separators (" · " between a number and its issuer, a vessel and its voyage, about 100): left as they are; they
   list values, not sentences. Noted, not changed.
5. Each change: typecheck, `scripts/check.sh`, and the walks the change reaches; one commit per item group.

## Phase 2: verification of the consolidated code

1. Every walk share with screens checked (18 shares, about 45 minutes).
2. `scripts/check.sh --db`: the database lane, on the local Postgres and Keycloak, since the shared core changed.

## Phase 3: the audit, by hand, on a local copy of the platform

Test runs the old code and nothing is released, so the audit runs the consolidated code on this machine, as CI's live
job does: Postgres, Keycloak with the Sila realm, the server, and the live web build, all local. Every party signs in
and acts through the screens; every screen it reaches is captured and read: in English, in Arabic, and at phone width
for the screens a party works on.

Configurations, each to its end (released, or cancelled where that is the case):

| Run | Configuration | Parties acting |
|---|---|---|
| A1 | Everyday import: open account, sea, paper bill, CFR Shuwaikh, one supplier | importer, supplier, line, agent, broker, customs |
| A2 | Letter of credit, sea, paper bill to the bank's order, shipping guarantee | + issuing bank |
| A3 | Letter of credit under eUCP with an eBL | + bank, line issuing the eBL |
| A4 | Documentary collection D/P, sea, paper; one refused and protested | + collecting bank |
| A5 | Documentary collection D/A by air, collecting bank | + airline/forwarder |
| A6 | By road via Nuwaiseeb, GCC origin, CMR, border officer | + road carrier, customs at the border |
| A7 | Air, forwarder's house air waybill | + forwarder |
| A8 | Bulk cargo, charter party bill of lading | |
| A9 | Two suppliers, two invoices | + second supplier |
| A10 | Regulated goods: an agency's review, a certificate asked of the supplier | + agency |
| A11 | Cancel and close: a file closed untouched, a credit cancelled | |

Screens outside a file, each read once in English and Arabic and at phone width: sign-up and sign-in, the company's
verification, team and seats, settings, partners and suppliers, the library, look-up, the document verification page,
customs' tools (verification by number, look-up, the check report, heads-up notices, the monthly brief), the agencies'
desk, the admin pages, and the public website (home, product, use cases, customs, pricing, contact; English, Arabic,
Russian).

What each screen is read for: the clarity rules (where things stand and the one thing to do, nothing said twice, a
status once, finished work in one line), names from practice in both languages, Arabic as published, the reader's own
name, numbers and dates, buttons that work for whoever sees them, layout at phone width, and each e-mail and PDF a
step sends.

Findings are numbered (N1, N2, ...) in `docs/build/AUDIT-15NOV.md` with the screen, the party, what it says, and
minor or major. Minor ones are fixed on the work branch with their run-plan row and the check that holds the class;
the walks and `check.sh` rerun after each batch of fixes. Major ones wait for the owner.

## Phase 4: morning report

One short report: what the consolidation changed, the audit's coverage (runs, screens, languages), findings fixed,
findings left for the owner with proposals, and what is ready to release when the owner says.
