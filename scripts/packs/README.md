# Manual-run document packs

The PDFs the owner (or a tester) uploads by hand on the site, one pack per request. `kit.cjs` makes every pack the same
way and refuses one that misses a part:

- `README.md`: the site, the parties (the owner's own companies on the site unless asked otherwise), the supplier with
  its bank, then one section per shipment: goods, shipment, transport, opening the file, payment, the planted defect,
  other documents.
- One folder per shipment (`10-door-hardware-sea-advance-payment`), holding:
  - `00 What to select.pdf`: "New shipment, as {importer}" (each step's question and the answer to pick), "When Sila
    asks later" (numbers and choices asked after opening, and what differs on the site before a release), "Who uploads
    which file", "What Sila should catch";
  - the documents numbered in the order they are sent (`01 Proforma invoice.pdf`), a planted
    `(DEFECT - what is wrong)` beside its `(corrected)`.

Container numbers, air waybill numbers and IBANs carry valid check digits. The answers in the select sheet are the
screens' own words (`web/src/components/sila/new-shipment.tsx`); check them against the code when a screen changes.

    node scripts/packs/vas-10-11.cjs <out dir>     # writes <out dir> and <out dir>.zip

| Pack | Parties | Shipments |
|---|---|---|
| `vas-10-11.cjs` | Fawaz & co → Vas & co, Vas imports | Chinese door hardware from the seller's Saudi stock (the Saudi import declaration, duty paid at first entry): 10 by sea, paid in advance, the invoice giving origin, packages, weights and marks (Customs Instruction 43/2024); 11 by road, open account, the invoice giving none of them |
