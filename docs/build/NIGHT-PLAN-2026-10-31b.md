# The second night of 31 October: the plan, recorded and followed

The owner, 31 October, with two screenshots from hosted: asking the supplier for its packing list ended in "The change
wasn't saved: It is already asked of them on this file", and "Request a document" listed only the supplier. The owner's
word: look closely at runs where the invoice stands for the certificate of origin and where it doesn't and more is
asked; have parties request documents of each other, since different parties hold different documents and any party
related to the shipment should be askable; develop a strategy that surfaces errors like this one so the owner doesn't
catch them; fix everything, test it, double check it and deploy it by morning, with a report of every fix.

As the night before, each fix is recorded with its before and after in `FIXES-2026-10-31.md` (cancellable one by one),
and staying true to the law and the workflow as consolidated comes before any fix. No subagents or workflows (the
project's rule; the ultracode setting is no request).

## The strategy: three nets, each catching what a person would otherwise meet

1. **Offered but refused (the class of the screenshot).** A screen offers an action or an option only where Sila's
   rules say it may be taken; the server refuses with its own checks. Where the two disagree, a person presses a button
   and reads "wasn't saved". At every step of the curated walks (every payment, every form of transport document,
   every timing), for every party, every option its screens offer is taken on a copy of the state, and any refusal is
   a defect: Request a document (every company it lists, a document already asked and one not), the order and a change
   to it accepted and declined, a request declined, a forwarder or agent named, documents handed over, passed on,
   returned, a sender chosen, a payment confirmed, the details corrected to each choice the form offers.
2. **Any refusal a person reads is a failure.** In the live suites (CI's release run) and the runs on hosted, an error
   toast on any screen fails the run with its text, wherever the script was.
3. **The cases the owner named, walked one by one.** The invoice certifying the origin and standing for the
   certificate, or not; detailed and standing for the packing list, or not (food, a partial shipment, a credit that
   calls for it); a GCC or Arab origin needing its own certificate; each party asking each other for a document. In
   the core (every party's step and screen at each turn) and on hosted as real users.

## Order

| # | What | Done when |
|---|---|---|
| 1 | Net 1 built into the walks; run; every finding listed | Findings recorded |
| 2 | Request a document: offered only what can be sent (already asked shown before sending), any company related to the shipment askable, "another company" by its e-mail | Tests pass |
| 3 | Net 3 in the core: the 43/2024 cases and the requests between parties | Findings recorded |
| 4 | Net 2 in the live suites' library and the hosted runs | Built |
| 5 | Every finding fixed, each in the ledger with its tests | Tests pass |
| 6 | Release: the gate, CI's release run, the deploy, the check on hosted | Live |
| 7 | Runs on hosted as real users: the 43/2024 cases and parties asking each other, every window read | Findings fixed and live |
| 8 | The report: every fix done and live, with its before and after | Written |

## Journal

- **Net 1 built and run** (`server/test/journeys.test.ts`, `offered`): the picked walks' every step, every party's every
  offered option taken on a copy. First run 2,868 refusals, all one cause (finding 86); second 1,776 (87, 89, and two
  of the sweep's own mistakes); third, the sweep's last mistake ("Name your bank" with a bank named). Fixed: F20 to F23.
- **Request a document** (F18, F19): one rule for the dialog and the server; any company related to the shipment, by its
  e-mail, which sees only what it was asked and sent (its view and the names the server sends it trimmed).
- **Net 3 in the core**: three new turns in the walks: "origin-uncertified" (the invoice doesn't certify the origin:
  the certificate is asked and sent), "invoice-undetailed" (no packages and weights: the packing list stays and is sent),
  "asks-around" (the importer asks an inspection company by e-mail; the supplier, the broker and the forwarder ask each
  other). Every walk's invoice now certifies the origin, as the form asks. Found: finding 90 (F24), and the message
  catalogue's two new rows.
- **Net 2 built**: the live suites' library fails a run on any "Not done" a person reads (`expectRefusal` for a suite
  that sets out to show one).
- Gate: types, core (1,610), database (401) passed.
- **Fixes F18 to F28; release 5** (`7f86889`, live 12:23 UTC): the gate (database 401, walks 7,165, text audit, coverage,
  build), CI's release run green. On hosted, runs 10 to 13: found 94 and 95 (F29, F30).
- **Release 6** (`0e1b404`, live 15:31 UTC): F29, F30, F27's hint under its row; the gate and CI's release run green. On
  hosted, run 14: found 96 (F31, committed, in the next release).
- **The report:** `MORNING-2026-11-01.md`, with every point the owner wrote checked.
