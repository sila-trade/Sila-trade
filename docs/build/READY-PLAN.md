# From now to a product ready for real shipments

Written 27 October 2026, evening, after the owner's review of the workflow gaps. It follows `MVP-PLAN.md`: steps 1–9
there are done; step 10 (blockchain on Polygon) stays later; step 11 (release, the owner's run, the pilot) is the end
of this plan. Nothing merges into `sila-redesign` or deploys until the owner has gone through phase 5.

## Where it stands

- **Workflow gaps (`WORKFLOW-GAPS.md` §5.2):** seven of the nine built, tested, walked and committed on the work branch:
  deposit and balance, one credit over several shipments, original bills late outside the banks, bulk on a chartered
  vessel, one multimodal bill, other exemptions, goods of no commercial value. The supplier's forwarder sending its
  documents is written, not yet applied. Several suppliers on one shipment is set aside (the owner, 27 October).
- **Not yet done for the new work:** the full gate (`check.sh --full`), every window of the new screens in English and
  Arabic on a laptop and a phone, the owner's review.

## The owner's three concerns

**1. Who makes each choice, from where, and how it is changed.** Several of today's choices are made only by the
importer, only when it opens the file. The party that actually knows can't state them, and nobody can change them
afterwards:

| Choice | Made today | The hole |
|---|---|---|
| Bulk on a chartered vessel | The importer, at opening | Under C terms the seller charters the vessel; neither it nor its forwarder can say so from its link. Not changeable after opening |
| One multimodal bill | The importer, at opening | The forwarder that issues it can't say so. Not changeable after opening |
| Telex release | The importer, at opening | In practice the seller decides it when it releases the bill; it can't be agreed later |
| Drawing under a credit already issued | The importer, at opening | Can't be attached to a file already open; a broker opening a file for its client can't |
| Goods of no commercial value | The importer, at opening | Switching a file's payment to or from it is untested (the walks skip it) |
| The deposit | The supplier, on its proforma, from its link | Sound |
| The supplier's forwarder sending for it | The supplier, from its link, no account needed | Sound (once applied) |

**2. CargoX as the baseline.** `research/08_CARGOX_PARITY.md` was written before the eBL, DCSA interoperability and
the chain work; it is out of date. It is redone against today's product, capability by capability.

**3. Every defect, and how it is resolved.** Today each document check fails once on a planted defect in the walks and
is corrected. That is one kind of defect. The rest (a party that never answers, the wrong party named, a document
lost, a figure that disagrees across documents, a bank refusal, a title in the wrong hands) are covered piecemeal and
not catalogued.

## The plan

Each phase ends on its "done when". Estimates are working days of build, revised once phase 2's list is known.

### Phase 1. Finish the workflow, and the decision audit (1–2 days)

1. Apply and walk the supplier's forwarder sending its documents (gap 3): rules tests, walks, catalogue, live journey.
2. **The decision audit.** For every choice on a file (mode, transport document, bulk, multimodal, telex, payment,
   deposit, credit, collection terms, who books the carriage, who arranges the clearance, the broker, the parties,
   exemptions, dates): who makes it in practice, from an account or a link, when, how it is corrected later, and what
   follows from the change. Written as a table in `WORKFLOW-GAPS.md`, then built where it falls short, starting with
   the holes above.
3. The workflow table (`WORKFLOW-TABLE.md`) regenerated and checked against `TRADE-FLOWS.md`.

**Done when:** every choice in the table can be made by whoever makes it in practice, from wherever it works on Sila,
and corrected afterwards, each path with a rules test and a walk.

### Phase 2. CargoX as the baseline (2–3 days)

1. Every CargoX capability in `research/01` and `research/08` marked against today's product: built, built another
   way (and why that serves the Kuwaiti user), or left out (with the owner's decision).
2. Built: every capability in the MVP's scope that is missing. Known candidates: sending a document to a company
   outside a file, comments on a document, full-text search, a preparer and a signatory for trading companies,
   delegation windows (who acts for whom, until when), the eBL's amendment and the house eBL.
3. The outcome replaces `research/08`'s table.

**Done when:** no CargoX capability in scope is missing or undecided.

### Phase 3. Every defect, and how it is resolved (2–3 days)

1. **The defect catalogue,** kept as test data (`server/test/spec/`): every way a shipment goes wrong, by stage:
   - a document: missing, late, unreadable, wrong type, wrong party on it, figures that disagree with another
     document, a duplicate, expired, from the wrong issuer, dated wrongly;
   - a party: never answers, declines, named wrongly, leaves, is suspended, is replaced;
   - the money and the title: a payment short or in the wrong currency, the balance never paid, a credit overdrawn or
     expired, a bank refusal, originals lost or late, an eBL with the wrong holder;
   - the shipment: dates moved, the goods split or shipped short, cancelled at each stage, a ban that lands mid-way.
2. For each: who is told, who resolves it and how, and what stays on the record.
3. Each defect walked to its resolution, on every shipment type it applies to; anything that can't be resolved is a
   finding, fixed with a test that fails without the fix.

**Done when:** every defect in the catalogue is walked to its resolution, green.

### Phase 4. The whole platform consolidated (1–2 days)

1. The full gate: `check.sh --full` (every walk, with every party's screen checked at every step).
2. Every live journey, the crawl, and the stack from an empty database, twice.
3. Every window of every core party touched by phases 1–3, in English and Arabic, on a laptop and a phone, against the
   window checklist (`PREPARATION.md` §2).
4. The text audit; the message catalogue (`MESSAGES.md`) and the workflow table ready for the owner's review.

**Done when:** all of it is green, with the screenshots.

### Phase 5. The owner's review

A walkthrough of everything new since the last release: per gap and per decision, what each party sees and does, with
screenshots, the messages and the workflow table. Fixes follow the same day.

**Done when:** the owner signs it off.

### Phase 6. Release, and the owner's run (1 day, then the owner's time)

1. Merge into `sila-redesign`, CI, deploy to staging with the reader and the antivirus, the smoke check.
2. The owner's run as each party on staging; fixes the same day.

### Phase 7. Ready for real shipments (needs the owner's decisions)

1. Terms and privacy for the pilot.
2. Sila's eBL rulebook, in force before the first real eBL.
3. Support: who answers, how, and in what hours.
4. The first design-partner brokers and their importers, run alongside their current process.
5. The Kuwait hosting plan, and the outside penetration test against `READINESS.md`'s controls.

## Later, by decision

- Several suppliers on one shipment (set aside, 27 October).
- Agencies, and everything after the filing (set aside, 27 October).
- Blockchain on Polygon PoS (`MVP-PLAN.md` step 10).

## What the owner decides

1. Phase 2: each CargoX capability that is left out.
2. Phase 7: the pilot's terms, the eBL rulebook, support, the design partners, the hosting.
3. When several suppliers on one shipment comes back.
