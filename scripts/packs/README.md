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

A pack can be in Arabic, for someone working on Sila in Arabic (\`select.rtl\`): its papers print right to left
(\`rtl\` in a document's spec, \`web/tests/e2e-live/scenario/docs.cjs\`), its select sheet is "00 ما تختارونه - What to
select.pdf" with the same four sections in Arabic, and a defect is "(خطأ - …)" beside its "(مصحح)".

Every pack is replayed through Sila's rules (\`server/test/packs-*.test.ts\`): each shipment opened as its select sheet
says, each document sent with what the sheet has the sender type, the planted defect caught by the check the sheet
names, the corrected copy clearing it, nothing else failing. A pack whose replay fails doesn't go out.

| Pack | Parties | Shipments |
|---|---|---|
| `vas-12-16.cjs` | Fawaz & co → Vas & co, Vas imports, Sila Test Bank | 12 routers by air, open account (CITRA's type approval missing a model); 13 frozen chicken by sea, paid on the buyer's word (the health certificate names another batch); 14 Saudi-made goods by road, GCC certificate of origin, an inspection company asked by e-mail (no producer named); 15 air conditioners by sea, documents against payment through Sila Test Bank (the G-mark expired); 16 cookware by sea, paid in advance (the transfer to another account) |
| `nour-17-19.cjs` (Arabic) | Nour test supplier → Nour Trading Co, its brokerage | 17 Qassim dates by road, open account, in riyals (the consignment note short 50 cartons); 18 chairs and sofas by sea, paid on the buyer's word (the container's check digit); 19 perfumes by air (an invoice without batches and dates, refused) |
| `nour-20-22.cjs` (Arabic) | Nour test supplier → Nour Trading Co, its brokerage, Nour shipping (the agent; the line that issues the eBL), Sila's test bank by its link | Three steps of difficulty: 20 (easy) food containers by sea, open account (line 2 of the invoice, its digits swapped); 21 (medium) long-life milk by sea, documents against payment through the bank, a paper bill to the shipper's order (the health certificate names last month's batch); 22 (hard) kitchen cabinets by sea under the bank's letter of credit, an eBL issued in Sila (the insurance dated after loading: the bank refuses, the supplier corrects it and presents again) |
| `vas-10-11.cjs` | Fawaz & co → Vas & co, Vas imports | Chinese door hardware from the seller's Saudi stock (the Saudi import declaration, duty paid at first entry): 10 by sea, paid in advance, the invoice giving origin, packages, weights and marks (Customs Instruction 43/2024); 11 by road, open account, the invoice giving none of them |
