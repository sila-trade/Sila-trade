# Next release (collecting since the release of 30 October, evening)

Every change since `c4a0048` (live since 30 October, about 18:27 UTC), in the order it goes onto `sila-redesign`. It
goes live on the owner's word, in one deploy; this note then takes that day's date and a "Released" section.

## In it

1. **The duty-free price signal comes off.** The signal released on 30 October (a price under half of Kuwait's import
   price on goods the tariff rates at 0%, medium) rested on UN Comtrade's prices, by six-digit code and per kilo only:
   too coarse to say goods are other than declared, above all electronics. With no duty at stake, nothing is signalled
   again; the comparison on the value page still says where the price stands and that no duty is at stake. It comes back
   once Kuwait's own import figures by tariff line (brief R4) and customs' own tariff lines (R7) are in.

## Checks

- `scripts/check.sh`: types, lint, core tests (1,499); `reference.test.ts` on the database (14).
