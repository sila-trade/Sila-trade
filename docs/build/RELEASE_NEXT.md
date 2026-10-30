# Next release (collecting since the release of 30 October, evening)

Every change since `c4a0048` (live since 30 October, about 18:27 UTC), in the order it goes onto `sila-redesign`. It
goes live on the owner's word, in one deploy; this note then takes that day's date and a "Released" section.

## In it

1. **The duty-free price signal comes off.** The signal released on 30 October (a price under half of Kuwait's import
   price on goods the tariff rates at 0%, medium) rested on UN Comtrade's prices, by six-digit code and per kilo only:
   too coarse to say goods are other than declared, above all electronics. With no duty at stake, nothing is signalled
   again; the comparison on the value page still says where the price stands and that no duty is at stake. It comes back
   once Kuwait's own import figures by tariff line (brief R4) and customs' own tariff lines (R7) are in.
2. **A signal on prices far above Kuwait's imports** (over-invoicing). A line priced at more than three times Kuwait's
   import price of the same goods: medium, whatever the duty (none is at stake). It says where the price stands and the
   two prices, nothing about why; that is customs' to judge. The value page says "Far above Kuwait's import price".
   - Rests on: UN Comtrade's prices for Kuwait's imports, by six-digit code, per kilo (none per piece yet), for the
     products files have brought so far. Thin where one code covers goods of very different prices (electronics): a
     dear item under a code of cheap ones can read as far above. Kuwait's own figures by tariff line (brief R4) replace
     them. The level (three times) is the owner's, from no published rule.
3. **Customs sees anti-dumping duties before arrival.** On a file whose goods a GCC anti-dumping duty in force covers,
   from its codes and origin as soon as it opens: medium, with the rate, whose rate it is (the producer the certificate
   of origin names, else the exporter, else the rate for the others), the instruction, the measure's goods and dates,
   and the amount once the invoice gives the value. None where the duty was paid at the first point of entry. The
   integrity brief counts files with each of the two new signals.
   - Rests on: customs' own instructions, in full for two measures: coated aluminium sheet from China (16/2025), and
     ceramic sanitary ware from China and India (25/2025). The three held by title only (batteries from Korea 41/2023,
     cement and tiles 22/2025, lead-acid batteries 64/2026) raise nothing until their texts come (brief R1), nor any GCC
     measure customs' circulars don't name (R2).
4. **The library, sorted rather than listed** (the owner, 30 October). Goods codes open by the tariff's categories: its
   sections, a section's chapters, a chapter's headings, a heading's lines, and a line with the way back up (the search
   stays on top; the goods picker on a new file browses the same way). Customs' circulars open by subject (import bans,
   duty and anti-dumping, the agencies' controls, declarations and brokers, …) with how many each holds and its latest;
   the instruments by kind (GCC laws, Kuwait's laws and decree-laws, decrees and resolutions, customs instructions,
   lists and guides, international rules, e-services); the requirements by authority, its departments within.

## Checks

- Item 1: `scripts/check.sh`: types, lint, core tests (1,499); `reference.test.ts` on the database (14).
- Items 2 and 3: `scripts/check.sh` (core tests: 1,500); `reference.test.ts` (far above at five times, nothing at twice,
  duty-free goods too) and `rules-in-force.test.ts` (from the file's opening, the amount with the invoice, another
  origin or line none) on the database: 22.
- The release gate on `1c12ce6`, `scripts/check.sh --full`: every walk with its checks on every party's screen (6,935
  tests), the text audit, the coverage floor and the web build; the database lane run alone once Keycloak was up (401).

## Not in it

- The paused upload checks (`wip/document-pairs-2026-10-30`): dropped by the owner, 30 October. The branch is deleted
  here; deleting it on GitHub was refused (403), so it stays there unmerged.
- Item 4: `scripts/check.sh` (core tests: 1,500); every view looked at on a phone's width.
