# Next release (collecting since the release of 1 November, seventh)

Every change since `be4c200c` (live since 1 November, 01:50 UTC), in the order it goes onto `sila-redesign`. It goes
live on the owner's word, in one deploy; this note then takes that day's date and a "Released" section.

## In it

- **No figure for what is paid before shipment.** The proforma form asked for an advance amount and Sila did arithmetic
  on it (the balance = total − advance), shown back to both parties. A sum written in words, in another currency or
  under terms that move cannot be read deterministically, and the amounts of a sale are the parties' business, not a
  document platform's: the box is gone. The seller still says, as it confirms the payment arrived, whether that settles
  what it asked or part of the price is still owed — its own word, no number — and that still opens the balance step,
  still holds the title and the delivery order by sea until the balance is confirmed. The transfer check keeps the half
  that is deterministic: the account and the currency the proforma names (§5f), so a transfer sent to an account the
  proforma does not name is still caught.

## Checks

- `scripts/check.sh`: types and lint clean, server core 1,640 passed.
- The walks cover the deposit path (`advance-paper-deposit`) and its turn: a transfer to an account the proforma does
  not name.
