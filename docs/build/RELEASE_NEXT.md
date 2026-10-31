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
     cement and tiles 22/2025, lead-acid batteries 64/2025) raise nothing until their texts come (brief R1), nor any GCC
     measure customs' circulars don't name (R2).
4. **The library, sorted rather than listed** (the owner, 30 October). Goods codes open by the tariff's categories: its
   sections, a section's chapters, a chapter's headings, a heading's lines, and a line with the way back up (the search
   stays on top; the goods picker on a new file browses the same way). Customs' circulars open by subject (import bans,
   duty and anti-dumping, the agencies' controls, declarations and brokers, …) with how many each holds and its latest;
   the instruments by kind (GCC laws, Kuwait's laws and decree-laws, decrees and resolutions, customs instructions,
   lists and guides, international rules, e-services); the requirements by authority, its departments within.
5. **Three more anti-dumping measures** (K15, from the full set fetched in Kuwait): car batteries of 35 to 115 Ah from
   Korea (41/2023; Kuwait's lines for those capacities, not AGM or EFB batteries, said with the duty), hydraulic cement
   from Iran and ceramic and porcelain tiles from China and India (22/2025, until the GCC's expiry review ends; the
   annex's rate for cooperating companies said beside the rate for the others), and lead-acid starter batteries from
   China and Malaysia (64/2025, from 13 January 2026). The duty estimate, customs' signal and the library's line all
   take them; the three instructions are in the corpus and their circulars point at them.
   - Rests on: customs' own instructions, read from their page images (64/2025 with the GCC secretariat's English
     translation it carries). One figure is unclear in print: DN Automotive's margin on Korean batteries, where the
     ministerial committee's copy reads 25%, as for all others. The tiles' annex of cooperating companies isn't in
     customs' PDF.
6. **CI costs a twelfth of what it did per push** (the owner, 30 October). A push runs the quick checks only (types,
   lint, build, the server's core tests on a fixed fifth of the walks and its database tests, the secret scan, the
   audits): about 12 Actions minutes, where every push ran the whole set, about 145. The whole set runs once per
   release, started by hand on the commit to deploy: every walk with each party's screens, what each party is told,
   the coverage floor, the contracts and the live suites; `scripts/deploy.mjs` refuses a commit without it. Gone: the
   retired demo's browser suite (12 minutes each run, gating nothing) and the image build (Render builds it at the
   deploy, and a failed build leaves the version before it live). CLAUDE.md says the routine.
7. **The Ministry of Health on every line of its occupational-health list** (Instruction 26/2026, from the full set
   fetched in Kuwait): the six of its 53 lines Sila's tariff had without the Ministry (2403.99.21, 3824.99.99.99.99,
   8543.40.10 to .90) now carry it, marked with the instruction. The review of the full set, item by item, with what was
   used and what wasn't (stale 2012 lists, a mislabelled tariff scrape): `KUWAIT-SOURCES-REVIEW-2.md`.
8. **The certificate of origin and the packing list as Customs Instruction 43/2024 asks them** (the owner, 30 October).
   - A certificate of origin only for a duty-free origin: the GCC certificate, the Arab certificate. For other goods the
     invoice states the origin, certified by the exporter, and the origin check reads it (a line stating none is
     flagged). One is still asked where PAAF's veterinary quarantine asks it (animals and their products from outside
     the GCC, attested by the Kuwaiti embassy), where a credit calls for one, or where a party requests it; on goods an
     anti-dumping measure covers, from a country it names, one naming the producer is good to add (its own rate).
   - The packing list is asked as the file opens, and comes off while unsent once the invoice gives each line's packages
     and gross and net weight. It stays for food (each item's batch and expiry), for an invoice shipped in parts and
     under a credit that calls for one; it comes back, its supplier told why, if a corrected invoice drops them. A
     further invoice's packing list follows that invoice. The declaration sheet takes the packages and weights from the
     invoice where there is no packing list.
   - Files already running take it as the release starts: an unsent certificate of origin the rules no longer ask, and
     a packing list a detailed invoice stands for, come off with the reason in the file's history; the importer and its
     broker are told.
   - The embassy's legalisation goes from the guide, the library, the FAQ and the document sheet, but for PAAF's own.
   - Rests on: Customs Instruction 43/2024 (18 August 2024), checked against Al-Rai's report of 19 August 2024; for food,
     PAFN Resolution 6/2023, Arts. 15 and 54; for PAAF's certificate, the GCC Veterinary Quarantine Law, Art. 5.
   - The run pack for shipments 1 to 3 (Shsh) says so: shipment 3's certificate, which carries its planted defect, is
     requested by the importer.
9. **The invoice's certification of the origin, and the certificate of origin where it has none** (the owner, 30
   October).
   - The invoice form asks whether the invoice states the goods' origin, certified by the exporter: a box its sender
     ticks, ticked for it where the reader finds the certification printed ("we certify that the goods are of the origin
     shown"; a bare "country of origin" isn't one). The form says what follows: no certificate of origin, or one asked.
   - Left unticked, on goods from outside the GCC and the Arab states with no certificate already on the file, a
     certificate of origin from the chamber of commerce is asked of that invoice's supplier (rule O-COO-INV), on its
     request, with the reason in its notice and the file's history; each invoice its own, as with the packing list. A
     corrected invoice that certifies it takes it off while unsent.
   - An invoice sent before this release says nothing either way and asks nothing: running files don't change.
   - The customs pack's origin card shows the certificate's column only where the file has one, and says so where the
     invoice doesn't certify the origin; a certificate only the credit called for, which reaches customs beyond its
     checklist, now shows there (it read "not yet"). The document sheet shows the certification on the invoice. The
     packing list's guide says when it isn't needed. The words across the product say "the invoice or packing
     list" where the invoice can stand for the list (the check law, the guide's transport documents, the waybill form's
     fill button, the checks page, the further supplier's invoice).
   - The reader's field list and rules change (fields v6, rules r30): its accuracy is measured afresh.
10. **The invoice form says in plain words what the invoice stands in for** (the owner, 31 October). Under the invoice's
    lines, one block, "Certificate of origin and packing list": the box "The invoice declares where the goods were
    made, and the exporter certifies it", with the line such an invoice usually carries; then each of the two documents
    with whether it is still needed and why (a certificate from a chamber of commerce, or not needed as the invoice
    stands in; the packing list, unless every line gives its packages and weights, or kept for food, a partial shipment
    or a credit calling for it). The invoice's "Only part of this invoice's goods" reads "Partial shipment", the trade's
    name, with what it means in one line.
11. **A window that missed a change, checked on every release** (the verification plan, stage 3): a new live suite
    (`stale.cjs`, in CI's release run) has two people at the importer on one file; one cancels it, and the other's
    window, its live updates cut, turns sending to customs off: Sila refuses, the screen says why and catches up, and
    nothing on the file changes. The server's tests gain the refusals of who may act no test provoked (18) and the
    daily round run over 40 days.

## Checks

- Item 1: `scripts/check.sh`: types, lint, core tests (1,499); `reference.test.ts` on the database (14).
- Items 2 and 3: `scripts/check.sh` (core tests: 1,500); `reference.test.ts` (far above at five times, nothing at twice,
  duty-free goods too) and `rules-in-force.test.ts` (from the file's opening, the amount with the invoice, another
  origin or line none) on the database: 22.
- The release gate on `1c12ce6`, `scripts/check.sh --full`: every walk with its checks on every party's screen (6,935
  tests), the text audit, the coverage floor and the web build; the database lane run alone once Keycloak was up (401).
- Item 4: `scripts/check.sh` (core tests: 1,500); every view looked at on a phone's width.
- Item 5: `rules-in-force.test.ts` and `library.test.ts` (17): each measure's lines, origins, named producers and their
  other names, the annex's rate, the open end, the lines it leaves out; the signal's words.
- Item 7: every one of the instruction's 53 lines carries the Ministry; only the six carry the instruction
  (`rules-in-force.test.ts`).
- Item 8: `origin-packing.test.ts` (8): the certificate by origin, PAAF's, the anti-dumping one good to add from the
  measure's countries only; the packing list off with a detailed invoice, back with one that isn't, its supplier asked
  and told why; kept for food and an invoice in parts; the release taking a running file with it, and a new tariff
  version asking nothing again. `several-invoices.test.ts`: each invoice's packing list follows that invoice, and a
  further invoice can be added once the first's came off (it couldn't: found by this test). Every core test with every
  walk (9,293), the walks' turns kept to what they test (a rule turned off is a goods or origin rule, a document handed
  on is one that stays); `scripts/check.sh --db` (core 1,511, database 409). The tests that sent the invoice before the
  packing list send it after, and those that used a certificate of origin as any document use the packing list or ask
  for one.
- Item 9: `origin-packing.test.ts` (15): the certificate asked of the supplier with its reason and notice, off with a
  certifying correction, kept once sent; a further supplier's uncertified invoice asking its own of that supplier; an
  invoice from before the release asking nothing, even as the rules publish; nothing more where a certificate is on the
  file (a duty-free origin's, the importer's own ask); neither a change of
  carriage nor a rule turned off and on brings back what the invoice stands for, and the rule's round trip leaves no
  trace in the file's history (it did: found by this test). `reader-rules.test.ts`: the certification read where
  printed, never from a declared origin or a certificate of origin named. The invoices the other tests send certify the
  origin.

- Items 10 and 11: the 16 live suites the invoice touches, on the redesigned form, here (every one passed; `empty`,
  `defects`, `live` and `everyone-exceptions` again after the wording); the release gate on `d5d0ae2`'s code,
  `scripts/check.sh --full`: every walk with every party's screens (6,954), the database lane (409, with the reader's
  field list corrected and run again), the text audit, the coverage floor and the web build.

## Not in it

- A changed order going back to the supplier (A, the owner's choice of 31 October): built after this release's run
  started; it goes in the next.

- The paused upload checks (`wip/document-pairs-2026-10-30`): dropped by the owner, 30 October. The branch is deleted
  here; deleting it on GitHub was refused (403), so it stays there unmerged.
