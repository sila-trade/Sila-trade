# The workflow corpus

The order an import runs in, as the trade runs it, and the check that Sila keeps to it. The requirements registry
(`../regulation/`) says what a shipment needs; this says when each step may happen and after what.

| File | Holds |
|---|---|
| `flows.ts` | The orders: for each step, what must have happened first (`after`), under which choices the file was opened with (`when`), why, and the step of `docs/build/TRADE-FLOWS.md` and the rule it comes from. The events in words |
| `trace.ts` | What a file shows has happened, as events (`observe`), and the choices a file was opened with (`choicesOf`) |
| `check.ts` | A walk's trace (the step each event first held at) and the orders it broke (`breaches`) |
| `table.ts` | Each configuration's chronology, for the reviewed table `docs/build/WORKFLOW-TABLE.md` |
| `combos.ts` | The configurations to walk, generated: every combination, or a set meeting every pair of choices |

## What brings an order in

The choices made when the file is opened: the payment (advance, open account, documentary collection, letter of
credit), a collection's terms (against payment or against acceptance), the mode, the bill's form by sea (paper,
sea waybill, eBL), and who books the carriage (the seller under C and D terms, the importer's forwarder under E and F).
An order with no `when` holds for every file.

## Where it is enforced

- `server/test/journeys.test.ts` walks every payment by every form, each party acting when its own next step tells it
  to, at several paces: as told, the importer naming its bank late, the bank taking the collection on late, and the
  importer paying only after the goods arrive. `journeys-pairs.test.ts` adds walks generated from the choices a file is
  opened with (payment, Incoterms rule, carriage, goods, seller, pace: `combos.ts`) until every pair of their values is
  met by some walk. Every walk is checked against every order that holds for it, and every
  order must be reached by some walk. At every step, what the broker's screen and each sender's screen hold a step for
  must be what Sila holds it for.
- `server/test/workflow.test.ts` holds the orders to their form (events Sila records, a step and a rule each, no circle
  under any configuration) and the chronology to the reviewed table: a change fails until the table is reviewed and
  rebuilt (`npx vitest run test/workflow.test.ts -u` in `server/`).

## Adding an order

Write it in events `observe` records (`recorded` in `trace.ts` lists them), cite the step of TRADE-FLOWS.md and the
rule, and say under which choices it holds. Run the journeys: a walk that breaks it is a defect in Sila (a party told
or allowed to act too early), unless the walk itself acts out of turn. Then rebuild and review the table.
