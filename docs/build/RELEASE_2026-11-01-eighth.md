# Release of 1 November (eighth)

Every change since `be4c200c` (live since 1 November, 01:50 UTC), in the order it went onto `sila-redesign`.

## In it

- **The tariff's English says what its Arabic says.** All 10,657 published line texts read against their Arabic; 4,851
  English texts corrected (`scripts/tariff/en-from-ar.tsv`, applied by `en-from-ar.py` after the realignment). The
  Arabic is the originals' and never changes: the script refuses to write if anything but the English moved, and
  `tariff-english.test.ts` holds it. Left for the owner: 8 naming questions (`en-from-ar-questions.tsv`), chapter 3002
  (67 lines, not reviewed) and 9 lines with no English at all, which keep reading their name from the GCC tariff.
- **Packs 10 and 11:** the "Today's site, before the release" rows come off; the sheets match the site.
- **No figure for what is paid before shipment.** The proforma form asked for an advance amount and Sila did arithmetic
  on it (the balance = total − advance), shown back to both parties. A sum written in words, in another currency or
  under terms that move cannot be read deterministically, and the amounts of a sale are the parties' business, not a
  document platform's: the box is gone. The seller still says, as it confirms the payment arrived, whether that settles
  what it asked or part of the price is still owed — its own word, no number — and that still opens the balance step,
  still holds the title and the delivery order by sea until the balance is confirmed. The transfer check keeps the half
  that is deterministic: the account and the currency the proforma names (§5f), so a transfer sent to an account the
  proforma does not name is still caught.

- **The buyer says it has paid; the seller's confirmation is never held by a document.** (The owner, on hosted: a
  button to mark as paid on the importer's side, and the supplier's "confirm the payment received" buried.) The
  importer pays at its bank, outside Sila. Until now the only way to tell anyone was to upload the bank's transfer
  confirmation (MT103), so a buyer without a copy to hand stopped the file. Now its own word will do: **I have paid**,
  with the day, no document and no figure — Sila records it as the buyer's statement, tells the seller, and the MT103
  stays welcome (it is what the account-and-currency check reads) but optional. The same for the balance.
  On the supplier's side, confirming the payment was always open whether or not the transfer confirmation was in, but
  the step read "Waiting for … payment" and led with "Message them", with the confirmation as the second button:
  **"Confirm the payment arrived" is now the step's own button**, and once the buyer has said it paid the step reads
  "Confirm … payment reached you". Nothing else moved: the money in the seller's account is still what it ships on.

- **Released by customs: one button, and the file stays open until it's pressed.** (The owner, 1 November: the file
  ended at "filed in the customs system".) Once the declaration is filed, the importer and the broker each see "Mark
  as released" on their step, and the declaration sheet has it as its last step. Either may press it, once; the other
  is told. Until then the file stays on both desks; then it closes on "Released by customs". Nothing else after the
  filing comes back (no duty, no gate pass, no agencies).

## Checks

- `scripts/check.sh`: types and lint clean, server core 1,640 passed.
- The walks cover the deposit path (`advance-paper-deposit`) and its turn: a transfer to an account the proforma does
  not name.
- Core 1,649 passed after the second change; a new walk, `advance-paper-says-paid`, runs the whole import with no
  transfer confirmation ever sent; every advance walk re-run with `SILA_WALKS=full` (9 passed).
- The live suites that confirm an advance payment were updated for the new buttons (`everyone-meat`, `everyone-road`,
  `4-dairy`, `matrix`, `defects-money`, `balance`), and `balance` now checks that no figure of Sila's appears in either
  payment step. They run in CI's release run.

## Released

`fabcf61a` on `sila-redesign`, live on hosted 1 November 2026, 15:20 UTC (Render service `sila`, deploy
`dep-dbjlgk6c6qcc73bsp6s0`), on the owner's word ("Deploy when green").

- CI's release run 180 on `fabcf61a`: green. Runs 176 and 178 failed first and were fixed on the way: the tariff test
  read the old English names and long names were cut (`f160fd1b`); the transfer check lost the account the transfer
  was paid into when a document was sent on (`fabcf61a`); the live money suite tests the transfer to another account
  (`87c3d9b4`).
