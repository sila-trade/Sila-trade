# Next release (collecting since the release of 31 October, fourth)

Every change since `e75f183` (live since 31 October, 07:54 UTC), in the order it goes onto `sila-redesign`. It goes
live on the owner's word, in one deploy; this note then takes that day's date and a "Released" section.

## In it

The owner's word of 31 October, from hosted ("Request a document" refused a packing list already asked, and listed the
supplier alone): errors like it surfaced before people meet them, the parties asking each other for any document, and
the cases of Customs Instruction 43/2024 walked. Each fix with its before and after in `FIXES-2026-10-31.md`.

- F18: "Request a document" says what Sila won't take before sending (a document already asked of that company, named
  as it is asked), from the rule the server applies.
- F19: any company related to the shipment is asked by its e-mail ("Another company, by its e-mail"): on the file by
  what it is asked, it sees only that and what it sends; its view and the names the server sends it are trimmed.
- F20 to F23: what the correction form and the file offer is what Sila takes: the payment fixed while a bank acts on
  the file or once goods of no commercial value were sent; only the land border the goods come in at; FAS, FOB, CFR and
  CIF by sea only (refused off the sea on the server too); no telex release while the seller waits for the balance.
- F24: a document its asker named ("Product catalogue") is named so in the notices, not "Other document".
- F25: a refusal reads "Not done:", not "The change wasn't saved:".
- F26: a document asked beyond the law's reads "due before the goods arrive", as asked, not "within the free time after
  arrival".
- F27: opening a file, the packing list's row says it isn't needed if the invoice gives each line's packages and
  weights (none for food; under a credit, unless the credit calls for it).
- F28: the supplier's list (its link, and a file in its account) asks the commercial invoice before the packing list, as
  its step does: sent in that order, a detailed invoice stands for the packing list.

After the fifth release (live 12:23 UTC), found on hosted and by Net 1 pressing "Message":

- F29: messages offered only where Sila takes them: a company asked by its e-mail and whoever asked it write to each
  other, nobody else; a bank's conversation closes with its part, kept and saying so.
- F30: documents the parties asked of anyone but the supplier are a step of their own, "Documents the parties asked
  for", not under "The supplier's documents".
- The nets, in the tests: every option each party's screens offer is taken at every step of the picked walks (a refusal
  is a defect); the walks take three new turns (an invoice not certifying the origin, one without packages and weights,
  the parties asking each other and a company by its e-mail); the live suites fail on any refusal a person reads.

## Checks

- `choices` (four new cases: a company asked by its e-mail; the dialog's reason and the server's refusal one rule for
  every party, company and document; the correction form's limits); the walks' new turns; the message catalogue (two
  rows, the part "asked"); the release gate (`scripts/check.sh --full`).
